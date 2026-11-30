/**
 * User Context — who is acting (People slice, 2026-11-30).
 *
 * The current person is **chosen, not authenticated**: auth is design-only in
 * this phase (SPEC → *My Maintenance App & People*). The choice is a Solid
 * signal remembered per device in localStorage, switched by the badge.
 *
 * `getCurrentUserId()` is what storage stamps into `updatedBy`. It reads the
 * signal untracked — a write must never subscribe whatever reactive scope it
 * happens to run in — and falls back to `localUser` until a live person is
 * chosen (none yet, or the chosen one was deleted).
 */

import { createSignal, untrack } from 'solid-js';
import { USER_ID } from '../constants';
import { isPerson } from '../data/people';

export const CURRENT_PERSON_KEY = 'cmm:currentPerson';

function loadStoredPerson(): string | null {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage.getItem(CURRENT_PERSON_KEY);
    } catch {
        return null;
    }
}

const [chosenPersonId, setChosenPersonId] = createSignal<string | null>(loadStoredPerson());

/**
 * The person acting now, or null while nobody live is chosen. Reactive — the
 * badge, the Account page and per-person view state follow it.
 */
export const currentPersonId = (): string | null => {
    const id = chosenPersonId();
    return isPerson(id) ? id : null;
};

/** Become someone else. Remembered on this device. */
export function setCurrentPerson(id: string | null): void {
    try {
        if (typeof localStorage !== 'undefined') {
            if (id) localStorage.setItem(CURRENT_PERSON_KEY, id);
            else localStorage.removeItem(CURRENT_PERSON_KEY);
        }
    } catch {
        // Storage blocked: the switch still holds for this session.
    }
    setChosenPersonId(id);
}

/**
 * The id stamped into `updatedBy` on every write.
 *
 * @returns the current person's id, or `localUser` while none is chosen
 */
export function getCurrentUserId(): string {
    return untrack(currentPersonId) ?? USER_ID;
}
