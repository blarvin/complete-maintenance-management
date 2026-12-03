/**
 * App — root Solid component.
 *
 * Provides the appState store/actions via context, initializes IDB storage and
 * the SyncManager on mount, and hosts the global snackbar. Renders
 * RootView/BranchView off the FSM view state.
 */

import { createEffect, on, onMount, Show } from 'solid-js';
import { createAppState, AppStateContext, selectors } from './state/appState';
import { initializeStorage, getBootState } from './data/storage/initStorage';
import { getSnackbarService, PERSISTENT_DURATION } from './services/snackbar';
import { SnackbarHost } from './components/Snackbar/SnackbarHost';
import { SyncTargetBadge } from './components/SyncTargetBadge/SyncTargetBadge';
import { CurrentPersonBadge } from './components/CurrentPersonBadge/CurrentPersonBadge';
import { currentPersonId } from './context/userContext';
import { RootView } from './components/views/RootView';
import { BranchView } from './components/views/BranchView';
import { devLog } from './utils/devMode';
import { saveViewSession } from './state/viewSession';
import { getElementQueries } from './data/queries';

export const App = () => {
    const appState = createAppState();

    // Per-person view state: whenever the acting person changes — a switch, or
    // the roster arriving at boot and confirming the remembered person — load
    // that person's arrangement. Deferred: the initial state already loaded it.
    createEffect(on(currentPersonId, () => appState.actions.loadPersonView(), { defer: true }));

    // Where you are survives a reload (ISSUES #53; viewSession.ts).
    createEffect(() => saveViewSession(appState.state.view, appState.state.history));

    onMount(async () => {
        // Initialize storage
        await initializeStorage();

        // A reload restored a branch: if its node is gone (deleted, or wiped
        // since), land on ROOT rather than on an empty view.
        const view = appState.state.view;
        if (view.state === 'BRANCH' && getBootState() === 'ok') {
            const node = await getElementQueries().getElementById(view.elementId).catch(() => null);
            if (!node || node.deletedAt !== null) appState.actions.navigateToRoot();
        }

        // A degraded boot renders an app with no Library and no command bus:
        // every write throws and every new node is born field-less. It used to
        // be indistinguishable from a clean boot, so say so.
        // This `await` is also what guarantees SnackbarHost has registered its
        // store — App's onMount is queued before its children's, and only the
        // suspension lets theirs run first.
        if (getBootState() === 'degraded') {
            getSnackbarService().show({
                variant: 'error',
                message: 'Storage failed to initialize — reload to retry',
                durationMs: PERSISTENT_DURATION,
                action: { label: 'Reload', handler: () => window.location.reload() },
            });
        }

        // Log service worker registration status. Not awaited: `ready` only
        // resolves once a SW activates, and dev never registers one (the SW is
        // PROD-gated in entry.client.tsx) — an inline await would block.
        //
        // This is the one trace worth keeping here: the SW is the app's update
        // mechanism, and `preview:pwa` is the only place it runs. Network-state
        // logging used to live alongside it as two listeners with console.log
        // bodies; SyncLifecycle already logs the `online` transition it acts on,
        // which is the one that has consequences.
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then(
                (registration) => devLog('[App] ServiceWorker registered:', registration.scope),
                (err) => console.error('[App] ServiceWorker registration check failed:', err),
            );
        } else {
            console.warn('[App] ServiceWorker not supported in this browser');
        }
    });

    return (
        <AppStateContext.Provider value={appState}>
            <Show
                when={selectors.isRootView(appState.state)}
                fallback={<BranchView parentId={selectors.getCurrentNodeId(appState.state)!} />}
            >
                <RootView />
            </Show>
            {/* Before SnackbarHost on purpose — equal z-index, so the later
                element paints on top and a toast is never hidden. */}
            <SyncTargetBadge />
            <CurrentPersonBadge />
            <SnackbarHost />
        </AppStateContext.Provider>
    );
};
