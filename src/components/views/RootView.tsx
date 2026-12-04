/**
 * RootView - Displays top-level tree nodes.
 * Uses centralized FSM state for navigation and construction.
 */

import { createMemo, createResource, For, Show } from 'solid-js';
import { TreeNode } from '../TreeNode/TreeNode';
import { CreateNodeButton } from '../CreateNodeButton/CreateNodeButton';
import { useAppState, useAppTransitions, selectors } from '../../state/appState';
import { useNodeCreation } from '../../hooks/useNodeCreation';
import { useChildTypes } from '../../hooks/useChildTypes';
import { useElementChildren } from '../../hooks/useElementChildren';
import { initializeStorage } from '../../data/storage/initStorage';
import { isLensSurfaced } from '../../kinds/childrenPolicy';
import { RE_ROOT_CREATE_KINDS } from '../../kinds/registry';

export const RootView = () => {
    const appState = useAppState();
    const { navigateToNode } = useAppTransitions();

    // Root = children of null. Reloads arrive via the storage event bus.
    const { children: nodes, isLoading } = useElementChildren(() => null, 'nodes');

    const { ucNode, start, cancel, complete } = useNodeCreation(() => null);
    // What the roots already are, offered as "Create New Pump" beside the kinds.
    const rootTypes = useChildTypes(() => null);

    /**
     * Whether there is a command bus yet for a Create to reach.
     *
     * Not `isLoading()`, which cannot answer this: `useElementChildren` sets it
     * only *after* `await initializeStorage()`, so through the whole init window
     * it reads false — the same false as "finished". That is exactly the window
     * this guards, so it needs the promise itself. `initializeStorage()` resolves
     * on failure too, so a broken boot re-enables the button rather than
     * stranding it; the Create then fails loudly through `complete()`'s own
     * error path.
     */
    const [storageReady] = createResource(() => initializeStorage().then(() => true));

    // Filter out the UC node from the list to prevent dual rendering — the bus
    // reload can land the newly created node in `nodes` while `underConstruction`
    // is still set (complete() awaits CREATE_ELEMENT + the draft commit before
    // completeConstruction). In Solid it is this filter, not a namespaced key,
    // that prevents the dual render: the UC card renders in its own <Show>
    // position and is never identity-matched against the <For> rows. Plus any
    // lens-surfaced kinds — jobs live in a lens, never as stray roots.
    const displayNodes = createMemo(() => nodes().filter(n => {
        const uc = ucNode();
        return (!uc || n.id !== uc.id) && !isLensSurfaced(n.kind);
    }));

    // Mirror BranchView's loading guard so the root list doesn't flash empty
    // before data resolves. Guard on empty nodes so background reloads don't
    // replace the live list with "Loading...".
    return (
        <Show
            when={!(isLoading() && nodes().length === 0)}
            fallback={<main class="view-root">Loading...</main>}
        >
            <main class="view-root">
                <For each={displayNodes()}>
                    {(n) => (
                        <TreeNode
                            id={n.id}
                            name={n.name}
                            subtitle={n.subtitle ?? ''}
                            nodeState={selectors.getDisplayNodeState(appState, n.id)}
                            kind={n.kind}
                            onNodeClick={() => navigateToNode(n.id)}
                        />
                    )}
                </For>
                <Show when={ucNode()} keyed>
                    {(uc) => (
                        <TreeNode
                            id={uc.id}
                            name={uc.name}
                            subtitle={uc.subtitle}
                            nodeState="UNDER_CONSTRUCTION"
                            onCancel={cancel}
                            onCreate={complete}
                        />
                    )}
                </Show>
                {/* Disabled, not withheld, until storage is up: the tree keeps
                    painting immediately and this is the only thing that waits. */}
                <CreateNodeButton
                    variant="root"
                    availableKinds={RE_ROOT_CREATE_KINDS.filter((k) => !isLensSurfaced(k))}
                    types={rootTypes()}
                    onClick={start}
                    disabled={!storageReady()}
                />
            </main>
        </Show>
    );
};
