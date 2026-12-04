/**
 * Application State Transitions
 * 
 * This module defines all state transition functions following the FSM pattern.
 * Transitions are guarded and ensure invalid states are impossible.
 */

import type { AppState, RevealTarget, UnderConstructionData } from './appState.types';
import { loadUIPrefs, saveUIPrefs } from './uiPrefs';
import { guards } from './guards';

function persistUIPrefs(state: AppState): void {
    saveUIPrefs({
        expandedCards: state.ui.expandedCards,
        expandedFieldDetails: state.ui.expandedFieldDetails,
        expandedNodeDetails: state.ui.expandedNodeDetails,
        toggledBands: state.ui.toggledBands,
    });
}

/**
 * Navigation Transitions
 * 
 * Valid transitions:
 *   ROOT → BRANCH(nodeId)     [navigateToNode]
 *   BRANCH → BRANCH(childId)  [navigateToNode]
 *   BRANCH → BRANCH(parentId) [navigateUp]
 *   BRANCH → ROOT             [navigateUp when at root-level node]
 *   * → ROOT                  [navigateToRoot]
 *   * → ROOT | BRANCH(owner)  [revealElement]
 */
export const transitions = {
    /**
     * Load the current person's arrangement (People slice). Runs whenever the
     * acting person changes — a switch, or the roster arriving at boot and
     * confirming the remembered person. Any in-place edit is dropped: it belonged
     * to whoever was acting.
     */
    loadPersonView: (state: AppState): void => {
        const prefs = loadUIPrefs();
        state.ui = {
            expandedCards: prefs.expandedCards,
            expandedFieldDetails: prefs.expandedFieldDetails,
            expandedNodeDetails: prefs.expandedNodeDetails,
            toggledBands: prefs.toggledBands,
        };
        state.editingElementId = null;
    },

    /**
     * Navigate into a node (ROOT→BRANCH or BRANCH→BRANCH)
     */
    navigateToNode: (state: AppState, elementId: string): void => {
        if (!guards.notUnderConstruction(state)) return;

        // Push current to history if in BRANCH view
        if (state.view.state === 'BRANCH') {
            state.history = [...state.history, state.view.elementId];
        }

        // Transition to BRANCH view
        state.view = { state: 'BRANCH', elementId };

        // Clear any editing state
        state.editingElementId = null;
        state.revealedElementId = null;
    },

    /**
     * Navigate up (BRANCH→BRANCH or BRANCH→ROOT)
     */
    navigateUp: (state: AppState, parentId: string | null): void => {
        if (!guards.inBranchView(state)) return;
        if (!guards.notUnderConstruction(state)) return;
        
        if (parentId === null) {
            // Transition to ROOT
            state.view = { state: 'ROOT' };
            state.history = [];
        } else {
            // Transition to parent's BRANCH
            state.view = { state: 'BRANCH', elementId: parentId };
            // Pop history
            state.history = state.history.slice(0, -1);
        }

        // Clear any editing state
        state.editingElementId = null;
        state.revealedElementId = null;
    },

    /**
     * Navigate directly to ROOT view
     */
    navigateToRoot: (state: AppState): void => {
        if (!guards.notUnderConstruction(state)) return;

        state.view = { state: 'ROOT' };
        state.history = [];
        state.editingElementId = null;
        state.revealedElementId = null;
    },

    /**
     * Reveal an element: show it *where it already lives*, rather than making it
     * the new branch root. Brings the owning node into view, opens its card, and
     * marks the element so the row that eventually mounts can centre and flash
     * itself (see `useRevealOnArrival`).
     *
     * This is what `→` on an `internal-link` does, whatever the target's kind —
     * one glyph, one behaviour. Re-rooting a node target as well would give one
     * affordance two meanings depending on what is behind it; revealing a node
     * still leaves it one tap from being re-rooted, and doesn't cost you your
     * place if that isn't what you wanted.
     *
     * `branchId` is resolved by the caller, not derived here: transitions are
     * synchronous and pure, and a Field is not in the node index.
     */
    revealElement: (state: AppState, target: RevealTarget): void => {
        if (!guards.notUnderConstruction(state)) return;

        if (target.branchId === null) {
            state.view = { state: 'ROOT' };
            state.history = [];
        } else {
            state.view = { state: 'BRANCH', elementId: target.branchId };
            // Open the owner's card so a Field row is actually on screen when it
            // arrives. Card expansion is device-local view state, so unlike the
            // reveal itself this one does belong in the persisted half.
            const newSet = new Set(state.ui.expandedCards);
            newSet.add(target.branchId);
            state.ui.expandedCards = newSet;
        }

        state.editingElementId = null;
        state.revealedElementId = target.elementId;

        persistUIPrefs(state);
    },

    /**
     * Drop the pending reveal. Called by the flashing row once its animation is
     * done, and by every navigation transition so a stale flash can't outlive
     * the view it belonged to.
     */
    clearReveal: (state: AppState): void => {
        state.revealedElementId = null;
    },

    /**
     * Start creating a new node
     */
    startConstruction: (state: AppState, data: NonNullable<UnderConstructionData>): void => {
        if (!guards.notUnderConstruction(state)) return;
        
        state.underConstruction = data;
    },

    /**
     * Cancel node construction
     */
    cancelConstruction: (state: AppState): void => {
        state.underConstruction = null;
    },

    /**
     * Complete node construction (called after save)
     */
    completeConstruction: (state: AppState): void => {
        state.underConstruction = null;
    },

    /**
     * Toggle card expansion (DataCard: COLLAPSED ↔ EXPANDED)
     */
    toggleCardExpanded: (state: AppState, nodeId: string): void => {
        const newSet = new Set(state.ui.expandedCards);
        if (newSet.has(nodeId)) {
            newSet.delete(nodeId);
        } else {
            newSet.add(nodeId);
        }
        state.ui.expandedCards = newSet;

        persistUIPrefs(state);
    },

    /**
     * Toggle field details expansion (DataFieldDetails: COLLAPSED ↔ EXPANDED)
     */
    toggleFieldDetailsExpanded: (state: AppState, fieldId: string): void => {
        const newSet = new Set(state.ui.expandedFieldDetails);
        if (newSet.has(fieldId)) {
            newSet.delete(fieldId);
        } else {
            newSet.add(fieldId);
        }
        state.ui.expandedFieldDetails = newSet;

        persistUIPrefs(state);
    },

    /**
     * Toggle node details expansion (TreeNodeDetails: COLLAPSED ↔ EXPANDED)
     */
    toggleNodeDetailsExpanded: (state: AppState, nodeId: string): void => {
        const newSet = new Set(state.ui.expandedNodeDetails);
        if (newSet.has(nodeId)) {
            newSet.delete(nodeId);
        } else {
            newSet.add(nodeId);
        }
        state.ui.expandedNodeDetails = newSet;

        persistUIPrefs(state);
    },

    /**
     * Flip one band's open state away from (or back to) its working default.
     *
     * Stores the *override*, not the value — see `UIPrefs.toggledBands`. Lives
     * here rather than in `DetailBands` because the details region remounts on
     * every collapse (`<Show>` in DataField), which discarded component-local
     * band state every time the field was closed.
     */
    toggleBandOpen: (state: AppState, bandKey: string): void => {
        const newSet = new Set(state.ui.toggledBands);
        if (newSet.has(bandKey)) {
            newSet.delete(bandKey);
        } else {
            newSet.add(bandKey);
        }
        state.ui.toggledBands = newSet;

        persistUIPrefs(state);
    },

    /**
     * Start editing a field (DataField: DISPLAY → EDITING)
     */
    startFieldEdit: (state: AppState, elementId: string): void => {
        // Per SPEC: "If another DataField is already editing, it is cancelled"
        state.editingElementId = elementId;
    },

    /**
     * Stop editing a field (DataField: EDITING → DISPLAY)
     */
    stopFieldEdit: (state: AppState): void => {
        state.editingElementId = null;
    },
};
