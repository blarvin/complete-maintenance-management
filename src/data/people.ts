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

export type PersonSummary = { id: string; name: string };

const byName = (a: PersonSummary, b: PersonSummary): number =>
    a.name.localeCompare(b.name) || a.id.localeCompare(b.id);

const [people, setPeople] = createSignal<readonly PersonSummary[]>([]);

/** Every live person, sorted by name. Reactive. */
export { people };

/** Rebuild the roster from a full element list (boot). */
export function initializePeople(elements: Pick<Element, 'id' | 'kind' | 'name' | 'deletedAt'>[]): void {
    setPeople(
        elements
            .filter((el) => el.kind === 'person' && el.deletedAt === null)
            .map((el) => ({ id: el.id, name: el.name }))
            .sort(byName),
    );
}

/** Apply one storage event to the roster. Exported for tests. */
export function handlePeopleEvent(event: StorageEvent): void {
    if (event.type !== 'ELEMENT_WRITTEN' || event.element.kind !== 'person') return;
    const { id, name, deletedAt } = event.element;
    setPeople((prev) => {
        const rest = prev.filter((p) => p.id !== id);
        return deletedAt === null ? [...rest, { id, name }].sort(byName) : rest;
    });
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
