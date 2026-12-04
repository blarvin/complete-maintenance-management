/**
 * viewSession — where you were, kept across a reload (ISSUES #53).
 *
 * The FSM's position (`view` + `history` for Back) is written to
 * **sessionStorage**: a reload of this tab lands where it was, while a fresh
 * launch — a new tab, the installed app opened again — still starts at ROOT.
 * Not per person: a reload does not change who is acting. A saved node that no
 * longer resolves is the caller's to drop (App, after storage boots).
 */

import type { ViewState } from './appState.types';

export const VIEW_SESSION_KEY = 'cmm:view';

export type SavedView = { view: ViewState; history: string[] };

const ROOT: SavedView = { view: { state: 'ROOT' }, history: [] };

export function loadViewSession(): SavedView {
    try {
        if (typeof sessionStorage === 'undefined') return ROOT;
        const raw = sessionStorage.getItem(VIEW_SESSION_KEY);
        if (!raw) return ROOT;
        const parsed = JSON.parse(raw) as Partial<SavedView>;
        const history = Array.isArray(parsed.history) ? parsed.history.filter((h): h is string => typeof h === 'string') : [];
        const v = parsed.view;
        if (v && v.state === 'BRANCH' && typeof v.elementId === 'string') return { view: { state: 'BRANCH', elementId: v.elementId }, history };
        return ROOT;
    } catch {
        return ROOT;
    }
}

export function saveViewSession(view: ViewState, history: readonly string[]): void {
    try {
        if (typeof sessionStorage === 'undefined') return;
        if (view.state === 'ROOT') sessionStorage.removeItem(VIEW_SESSION_KEY);
        else sessionStorage.setItem(VIEW_SESSION_KEY, JSON.stringify({ view, history }));
    } catch {
        // Storage blocked: a reload lands on ROOT, as before.
    }
}
