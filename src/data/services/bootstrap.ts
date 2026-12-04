/**
 * Bootstrap — the rows the app writes for itself at boot, one named
 * **population** at a time.
 *
 * A population is a batch of app-owned Elements with its own revision number and
 * its own write mode: the Library chrome trio (app structure, authored in
 * code), the My Maintenance App chrome and its Organisation root (the first
 * `ensure` population — the organisation edits it), and the active pack's
 * Definitions (pack data, read through `packDefinitions()`). Two of them used to share one `SEED_VERSION` key,
 * which meant re-authoring the pack also re-wrote the chrome, and a third
 * population could not join without dragging the other two along.
 *
 * Writes go straight to `db.elements` — no sync enqueue, no history. Legitimate
 * only because these rows are byte-identical per client and their ids are
 * deterministic: propagating them as sync ops would be N writes per N clients
 * with no gain. A population whose rows are *not* identical per client (a user
 * import) is authoring and must go through the command bus instead.
 *
 * **`mode`**:
 * - `upsert` — a re-run overwrites the row. Right for rows nobody edits.
 * - `ensure` — put-if-absent; a re-run only fills gaps. Required the day a
 *   seeded row is user-editable — first exercised by `app-org`, the
 *   Organisation root the organisation renames and fills.
 *
 * `retiredIds` is the other half of owning a population: an id the population
 * used to ship is deleted on the pass that retires it. Without it an upsert-only
 * seeder leaves a renamed row behind forever (that is how `library_root`
 * outlived the rename to `lib_root`).
 */

import { db } from '../storage/db';
import type { Element } from '../models';
import { AUTHOR_ID_APP_DEVELOPER } from '../../constants';
import { now } from '../../utils/time';
import { serializeConfig } from '../../kinds/configElements';
import { APP_CHROME_IDS, LIBRARY_CHROME_IDS } from '../definitionIds';
import { packDefinitions } from '../packs/activePack';
import { devLog } from '../../utils/devMode';

/** One row a population writes, minus the audit columns the runner stamps. */
export type BootstrapRow = Omit<Element, 'updatedBy' | 'updatedAt' | 'deletedAt'>;

/** How a re-run treats a row that already exists. See the module docblock. */
export type BootstrapMode = 'upsert' | 'ensure';

export type BootstrapPopulation = {
    /** Stable name; half of this population's syncMetadata key. */
    id: string;
    /** Per-population revision, fresh namespace, starts at 1. Bump to re-run. */
    revision: number;
    mode: BootstrapMode;
    /** A function, not an array: pack resolution must stay lazy (no work at import time). */
    rows: () => BootstrapRow[];
    /** Ids this population used to ship. Deleted on the pass, whatever the mode. */
    retiredIds?: readonly string[];
};

/** syncMetadata key holding the last revision written for one population. */
export const bootstrapKey = (populationId: string): string => `seeded:${populationId}`;

/**
 * The single pre-namespace key both populations shared. Deleted on the first
 * `runBootstrap()` that finds it; the new keys are absent on such a profile, so
 * both populations then run their first pass. That double-write is harmless
 * (upsert, byte-identical rows) and is exactly what carries the retired-id prune
 * to profiles that predate it.
 */
export const LEGACY_SEED_KEY = 'definitionsSeededVersion';

/**
 * The three Library chrome Elements (Library-As-Lens-Tree): the pinned `library`
 * root (siblingOrder −1, so it sorts above every business root) and its two
 * index-lens children.
 *
 * Authored here rather than in the pack on purpose: chrome is app structure, not
 * pack content — a pack that could remove the Library root could brick the app.
 */
const CHROME_SEEDS: Array<Pick<Element, 'id' | 'kind' | 'name' | 'parentId' | 'siblingOrder'>> = [
    { id: LIBRARY_CHROME_IDS.root, kind: 'library', name: 'Field Library', parentId: null, siblingOrder: -1 },
    { id: LIBRARY_CHROME_IDS.definitions, kind: 'definitions', name: 'Field Definitions', parentId: LIBRARY_CHROME_IDS.root, siblingOrder: 0 },
    { id: LIBRARY_CHROME_IDS.kinds, kind: 'kinds', name: 'Kinds', parentId: LIBRARY_CHROME_IDS.root, siblingOrder: 1 },
];

const chromeRows = (): BootstrapRow[] =>
    CHROME_SEEDS.map((chrome) => ({
        ...chrome,
        subtitle: null,
        value: null,
        definitionId: null,
        treeType: 'library' as const,
    }));

/**
 * The My Maintenance App chrome (People slice): the pinned `app` root at
 * siblingOrder −2 — above the Library's −1 — and its two chrome sections.
 * Business-tree rows, so ROOT's `business` gather admits the root unchanged;
 * chrome entailment (`isChromeKind`) keeps them free of Data Cards and lenses.
 */
const APP_CHROME_SEEDS: Array<Pick<Element, 'id' | 'kind' | 'name' | 'parentId' | 'siblingOrder'>> = [
    { id: APP_CHROME_IDS.root, kind: 'app', name: 'My Maintenance App', parentId: null, siblingOrder: -2 },
    { id: APP_CHROME_IDS.settings, kind: 'app-section', name: 'App Settings', parentId: APP_CHROME_IDS.root, siblingOrder: 0 },
    { id: APP_CHROME_IDS.account, kind: 'account', name: 'Account', parentId: APP_CHROME_IDS.root, siblingOrder: 1 },
];

/**
 * The Organisation root: an ordinary `org` Element under the app root, seeded
 * once and then the organisation's own — renamed, filled with teams, roles and
 * people. Its own population because it needs `ensure`: an upsert re-run would
 * overwrite the organisation's edits.
 */
const ORG_SEED: Pick<Element, 'id' | 'kind' | 'name' | 'parentId' | 'siblingOrder'> =
    { id: APP_CHROME_IDS.org, kind: 'org', name: 'Organisation', parentId: APP_CHROME_IDS.root, siblingOrder: 2 };

const businessRows = (seeds: Array<Pick<Element, 'id' | 'kind' | 'name' | 'parentId' | 'siblingOrder'>>): BootstrapRow[] =>
    seeds.map((seed) => ({
        ...seed,
        subtitle: null,
        value: null,
        definitionId: null,
        treeType: 'business' as const,
    }));

/**
 * Each pack Definition as a `library`-tree Element plus its config sub-field
 * children (deterministic `::cfg::` ids via `serializeConfig`). Parentage is
 * hardcoded — a Definition is a library root row by definition (`isDefinitionRow`).
 */
const definitionRows = (): BootstrapRow[] => {
    const rows: BootstrapRow[] = [];
    for (const seed of packDefinitions()) {
        rows.push({
            id: seed.id,
            kind: seed.kind,
            name: seed.label,
            subtitle: null,
            value: null,
            parentId: null,
            siblingOrder: 0,
            definitionId: null,
            treeType: 'library',
        });
        rows.push(...serializeConfig(seed.id, seed.kind, seed.config));
    }
    return rows;
};

/** Every population the app bootstraps, in write order. */
export const BOOTSTRAP_POPULATIONS: readonly BootstrapPopulation[] = [
    {
        id: 'library-chrome',
        revision: 1,
        mode: 'upsert',
        rows: chromeRows,
        // The pre-`lib_root` chrome row. It still passes `isDefinitionRow`, so on
        // a profile that predates the rename it lists as a 31st Definition.
        retiredIds: ['library_root'],
    },
    {
        id: 'app-chrome',
        revision: 1,
        mode: 'upsert',
        rows: () => businessRows(APP_CHROME_SEEDS),
    },
    {
        id: 'app-org',
        revision: 1,
        mode: 'ensure',
        rows: () => businessRows([ORG_SEED]),
    },
    {
        id: 'library-definitions',
        // 2: the People slice's Role / Approver / Email.
        revision: 2,
        mode: 'upsert',
        rows: definitionRows,
    },
];

/**
 * Write one population if its stored revision is behind. Returns how many rows
 * it wrote (0 = already at revision, or `ensure` found everything present).
 *
 * Rows, prune and the revision key land in one `rw` transaction, so a population
 * is never recorded as written without its rows.
 */
export async function runPopulation(population: BootstrapPopulation): Promise<number> {
    const key = bootstrapKey(population.id);
    const meta = await db.syncMetadata.get(key);
    const storedRevision = typeof meta?.value === 'number' ? meta.value : 0;
    if (storedRevision >= population.revision) return 0;

    const timestamp = now();
    const rows = population.rows();
    let written = 0;

    await db.transaction('rw', [db.elements, db.syncMetadata], async () => {
        for (const row of rows) {
            if (population.mode === 'ensure' && (await db.elements.get(row.id))) continue;
            await db.elements.put({
                ...row,
                // The app-developer provenance every bootstrapped row carries.
                updatedBy: AUTHOR_ID_APP_DEVELOPER,
                updatedAt: timestamp,
                deletedAt: null,
            });
            written += 1;
        }
        if (population.retiredIds?.length) {
            await db.elements.bulkDelete([...population.retiredIds]);
        }
        await db.syncMetadata.put({ key, value: population.revision });
    });

    devLog('[bootstrap]', population.id, 'revision', population.revision, '—', written, 'row(s)', population.mode);
    return written;
}

/**
 * Run every population. Idempotent: a steady-state boot reads one syncMetadata
 * key per population and writes nothing.
 */
export async function runBootstrap(): Promise<void> {
    const legacy = await db.syncMetadata.get(LEGACY_SEED_KEY);
    if (legacy) {
        await db.syncMetadata.delete(LEGACY_SEED_KEY);
        devLog('[bootstrap] Dropped legacy key', LEGACY_SEED_KEY, '— populations re-run once');
    }

    for (const population of BOOTSTRAP_POPULATIONS) {
        await runPopulation(population);
    }
}
