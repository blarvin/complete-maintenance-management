/**
 * childTypes — what the children of a place already are (People slice).
 *
 * The create picker offers these beside the kinds: under Organisation "Team",
 * "Role"; under a crew "Staff". Read from the classifier field (`Type Of`, the
 * pack's `classifier` binding), so the options grow from what the organisation
 * builds — nothing is configured, and a new type is just typed once.
 *
 * Each type is paired with the kind that carries it, so "Staff" seen on
 * `person` rows creates a person. Matching is case-insensitive; the first
 * spelling met is the one shown. Most used first, then A–Z.
 */

import type { IElementQueries } from '../queries';
import type { Kind } from '../models';
import { classifierDefinition } from '../packs/activePack';
import { isReRoot } from '../../kinds/placement';
import { isProvisionedLens } from '../../kinds/provisionPolicy';
import { isLensSurfaced } from '../../kinds/childrenPolicy';
import { isChromeKind } from '../appChrome';

export type ChildType = { kind: Kind; typeOf: string; count: number };

export async function childTypes(parentId: string | null, q: IElementQueries): Promise<ChildType[]> {
    const classifier = classifierDefinition();
    if (!classifier) return [];

    const children = parentId === null ? await q.getRootElements() : await q.getChildren(parentId);
    const tally = new Map<string, ChildType>();
    for (const child of children) {
        if (!isReRoot(child.kind) || isProvisionedLens(child.kind) || isLensSurfaced(child.kind) || isChromeKind(child.kind)) continue;
        const fields = await q.getChildren(child.id);
        const field = fields.find((f) => f.definitionId === classifier);
        const typeOf = typeof field?.value === 'string' ? field.value.trim() : '';
        if (!typeOf) continue;
        const key = `${child.kind}|${typeOf.toLowerCase()}`;
        const seen = tally.get(key);
        if (seen) seen.count += 1;
        else tally.set(key, { kind: child.kind, typeOf, count: 1 });
    }
    return [...tally.values()].sort((a, b) => b.count - a.count || a.typeOf.localeCompare(b.typeOf));
}
