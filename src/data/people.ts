/**
 * people — the in-memory roster of `person` Elements, as a Solid signal.
 *
 * The switcher, the badge and every "by whom" label read it synchronously, so it
 * is kept the way the node index is (`nodeIndex.ts`): seeded from Dexie at boot
 * (`initializeStorage`) and kept current by the storage event bus. A person is
 * found by `kind` alone — identity keys on the hard discriminant, never on tags
 * or field presence (ELEMENT-MODEL → *person*).
 *
 * `personName` maps the two reserved author ids to words, so no raw id ever
 * reaches the screen for app-written or pre-person rows.
 */

import { createSignal } from 'solid-js';
import type { Element } from './models';
import type { StorageEvent } from './storageEventBus';
import { storageEventBus } from './storageEventBus';
import { AUTHOR_ID_APP_DEVELOPER, USER_ID } from '../constants';
import { isReRoot } from '../kinds/placement';

export type PersonSummary = { id: string; name: string };

const byName = (a: PersonSummary, b: PersonSummary): number =>
    a.name.localeCompare(b.name) || a.id.localeCompare(b.id);

const [people, setPeople] = createSignal<readonly PersonSummary[]>([]);

/** Every live person, sorted by name. Reactive. */
export { people };

/**
 * The navigable rows the roster needs to judge liveness: people, and every
 * node that could be one's ancestor. Deleting a node tombstones that node only
 * — its subtree is hidden, not tombstoned (SPEC → *Soft delete*) — so a person
 * under a deleted Organisation still carries `deletedAt: null` and is found
 * dead only by walking up (ISSUES #58).
 */
type RosterRow = Pick<Element, 'id' | 'kind' | 'name' | 'deletedAt'> & { parentId?: string | null };
const rows = new Map<string, RosterRow>();

/**
 * Whether a row or any known ancestor is tombstoned. An ancestor not (yet)
 * known — a sync pull can land a child before its parent — counts as live:
 * hiding someone on missing data would drop the acting person mid-sync.
 */
function isHidden(row: RosterRow): boolean {
    const seen = new Set<string>();
    let current: RosterRow | undefined = row;
    while (current && !seen.has(current.id)) {
        if (current.deletedAt !== null) return true;
        seen.add(current.id);
        current = current.parentId ? rows.get(current.parentId) : undefined;
    }
    return false;
}

function rebuild(): void {
    const next = [...rows.values()]
        .filter((r) => r.kind === 'person' && !isHidden(r))
        .map((r) => ({ id: r.id, name: r.name }))
        .sort(byName);
    const prev = people();
    const same = next.length === prev.length && next.every((p, i) => p.id === prev[i].id && p.name === prev[i].name);
    if (!same) setPeople(next);
}

/** Rebuild the roster from the navigable rows (boot). Other rows are ignored. */
export function initializePeople(elements: RosterRow[]): void {
    rows.clear();
    for (const el of elements) {
        if (isReRoot(el.kind)) rows.set(el.id, { id: el.id, kind: el.kind, name: el.name, parentId: el.parentId, deletedAt: el.deletedAt });
    }
    rebuild();
}

/** Apply one storage event to the roster. Exported for tests. */
export function handlePeopleEvent(event: StorageEvent): void {
    if (event.type !== 'ELEMENT_WRITTEN' || !isReRoot(event.element.kind)) return;
    const { id, kind, name, parentId, deletedAt } = event.element;
    const prev = rows.get(id);
    rows.set(id, { id, kind, name, parentId, deletedAt });
    // Only a person, or a node whose place or life changed, can move the roster.
    if (kind === 'person' || (prev && (prev.deletedAt !== deletedAt || prev.parentId !== parentId))) rebuild();
}

/** Subscribe the roster to the singleton event bus. Returns unsubscribe. */
export function subscribePeople(): () => void {
    return storageEventBus.subscribe(handlePeopleEvent);
}

/** Whether an id names a live person. Reactive. */
export const isPerson = (id: string | null | undefined): boolean =>
    !!id && people().some((p) => p.id === id);

/**
 * The words to show for an author id. Reactive: a rename re-renders every label.
 * An id that is no (longer a) live person shows as itself, rather than lying.
 */
export function personName(id: string | null | undefined): string {
    if (!id) return '';
    if (id === AUTHOR_ID_APP_DEVELOPER) return 'App';
    if (id === USER_ID) return 'Local user';
    return people().find((p) => p.id === id)?.name ?? id;
}
