/**
 * useChildTypes — `childTypes` for one place, kept current.
 *
 * Reloads (debounced) on any write under the place or under one of its
 * children: a child added, or a child's `Type Of` edited.
 */

import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js';
import { getElementQueries } from '../data/queries';
import { initializeStorage } from '../data/storage/initStorage';
import { storageEventBus } from '../data/storageEventBus';
import { childTypes, type ChildType } from '../data/services/childTypes';

const RELOAD_DEBOUNCE_MS = 50;

export function useChildTypes(parentId: Accessor<string | null>): Accessor<ChildType[]> {
    const [types, setTypes] = createSignal<ChildType[]>([]);

    createEffect(() => {
        const pid = parentId();
        let disposed = false;
        let timer: ReturnType<typeof setTimeout> | null = null;
        let childIds = new Set<string>();

        const load = async () => {
            await initializeStorage();
            const q = getElementQueries();
            const next = await childTypes(pid, q);
            const children = pid === null ? await q.getRootElements() : await q.getChildren(pid);
            if (disposed) return;
            childIds = new Set(children.map((c) => c.id));
            setTypes(next);
        };

        const unsub = storageEventBus.subscribe((event) => {
            if (event.type !== 'ELEMENT_WRITTEN') return;
            const parent = event.element.parentId;
            if (parent !== pid && !(parent !== null && childIds.has(parent))) return;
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

    return types;
}
