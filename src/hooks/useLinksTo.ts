/**
 * useLinksTo — the live backlinks of one Element, grouped by link label, with
 * each owner resolved (name + parent, for the reveal) and listed A–Z.
 *
 * Reloads on any write to an `internal-link` (a link was added, repointed or
 * deleted anywhere) or to one of the owners it shows (a rename). Debounced like
 * `useElementChildren`, so a sync batch costs one scan.
 */

import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js';
import { getElementQueries } from '../data/queries';
import { initializeStorage } from '../data/storage/initStorage';
import { storageEventBus } from '../data/storageEventBus';
import { byOwnerName, groupBacklinks } from '../data/services/backlinks';
import type { Element } from '../data/models';

export type BacklinkOwner = Pick<Element, 'id' | 'name' | 'parentId'>;
export type ResolvedBacklinkGroup = { label: string; owners: BacklinkOwner[] };

const RELOAD_DEBOUNCE_MS = 30;

/** `targetId` null = not wanted now (e.g. the details panel is closed): no scan, no subscription. */
export function useLinksTo(targetId: Accessor<string | null>): Accessor<ResolvedBacklinkGroup[]> {
    const [groups, setGroups] = createSignal<ResolvedBacklinkGroup[]>([]);

    createEffect(() => {
        const id = targetId();
        if (id === null) {
            setGroups([]);
            return;
        }
        let disposed = false;
        let timer: ReturnType<typeof setTimeout> | null = null;
        let ownerIds = new Set<string>();

        const load = async () => {
            await initializeStorage();
            const q = getElementQueries();
            const grouped = groupBacklinks(await q.getLinksTo(id));
            const resolved: ResolvedBacklinkGroup[] = [];
            for (const g of grouped) {
                const owners: BacklinkOwner[] = [];
                for (const ownerId of g.ownerIds) {
                    const owner = await q.getElementById(ownerId);
                    if (owner && owner.deletedAt === null) {
                        owners.push({ id: owner.id, name: owner.name, parentId: owner.parentId });
                    }
                }
                if (owners.length > 0) resolved.push({ label: g.label, owners: owners.sort(byOwnerName) });
            }
            if (disposed) return;
            ownerIds = new Set(resolved.flatMap((g) => g.owners.map((o) => o.id)));
            setGroups(resolved);
        };

        const unsub = storageEventBus.subscribe((event) => {
            if (event.type !== 'ELEMENT_WRITTEN') return;
            if (event.element.kind !== 'internal-link' && !ownerIds.has(event.element.id)) return;
            if (timer !== null) clearTimeout(timer);
            timer = setTimeout(() => {
                timer = null;
                void load();
            }, RELOAD_DEBOUNCE_MS);
        });
        onCleanup(() => {
            disposed = true;
            unsub();
            if (timer !== null) clearTimeout(timer);
        });
        void load();
    });

    return groups;
}
