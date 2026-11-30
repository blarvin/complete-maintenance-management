/**
 * UI Preferences Store
 * Persists UI state to localStorage:
 * - Card expansion state (isExpanded per node)
 * - Field details expansion state (isMetadataExpanded per field)
 * - Band open/closed overrides inside a Field's details region
 *
 * **Per person** (People slice): each person's arrangement is kept under its own
 * key, so switching person switches what is open. Device-local, not synced yet.
 * The `localUser` fallback keeps the unsuffixed key, so prefs from before people
 * existed survive as Local user's.
 */

import { getCurrentUserId } from '../context/userContext';
import { USER_ID } from '../constants';

export const STORAGE_KEY = 'treeview:ui:prefs:v2';

/** The localStorage key holding one person's prefs. */
export const uiPrefsKey = (userId: string): string =>
    userId === USER_ID ? STORAGE_KEY : `${STORAGE_KEY}:${userId}`;

export type UIPrefs = {
    expandedCards: Set<string>;      // node IDs
    expandedFieldDetails: Set<string>; // field IDs
    expandedNodeDetails: Set<string>; // node IDs
    /**
     * Bands whose open state is **flipped from their working default**, keyed
     * `${persistKey}:${bandId}` (see DetailBands). Overrides rather than values,
     * so a band nobody has touched keeps following whatever `defaultOpen`
     * currently says — which is what lets the working defaults be changed while
     * stacking is still unsettled (SPEC → Field Details → *Stacking is open*).
     */
    toggledBands: Set<string>;
};

type StoredUIPrefs = {
    expandedCards: string[];
    expandedFieldDetails: string[];
    expandedNodeDetails: string[];
    toggledBands: string[];
};

const emptyPrefs = (): UIPrefs => ({
    expandedCards: new Set(),
    expandedFieldDetails: new Set(),
    expandedNodeDetails: new Set(),
    toggledBands: new Set(),
});

/**
 * Load UI preferences from localStorage.
 * Returns empty sets if no prefs exist or data is invalid.
 */
export function loadUIPrefs(userId: string = getCurrentUserId()): UIPrefs {
    try {
        const raw = localStorage.getItem(uiPrefsKey(userId));
        if (!raw) return emptyPrefs();

        const stored: StoredUIPrefs = JSON.parse(raw);
        return {
            expandedCards: new Set(stored.expandedCards ?? []),
            expandedFieldDetails: new Set(stored.expandedFieldDetails ?? []),
            expandedNodeDetails: new Set(stored.expandedNodeDetails ?? []),
            toggledBands: new Set(stored.toggledBands ?? []),
        };
    } catch {
        // Invalid JSON or other error - return defaults
        return emptyPrefs();
    }
}

/**
 * Save UI preferences to localStorage.
 * Converts Sets to arrays for JSON serialization.
 */
export function saveUIPrefs(prefs: UIPrefs, userId: string = getCurrentUserId()): void {
    const stored: StoredUIPrefs = {
        expandedCards: [...prefs.expandedCards],
        expandedFieldDetails: [...prefs.expandedFieldDetails],
        expandedNodeDetails: [...prefs.expandedNodeDetails],
        toggledBands: [...prefs.toggledBands],
    };
    localStorage.setItem(uiPrefsKey(userId), JSON.stringify(stored));
}

/**
 * Clear all UI preferences.
 * Useful for testing or reset functionality.
 */
export function clearUIPrefs(userId: string = getCurrentUserId()): void {
    localStorage.removeItem(uiPrefsKey(userId));
}
