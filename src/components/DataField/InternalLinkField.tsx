/**
 * InternalLinkField — renderer for the `internal-link` kind (#6b minimal set).
 *
 * `Edges(internal, live) + Reads.resolver`: the value is the target Element's id;
 * display resolves it live (via `resolveEdge`) and shows the target's name. First
 * consumer of the Edges resolver in the capability engine.
 *
 * **Two targets, two acts** (2026-08-16), the same split as `external-link`: the
 * resolved name is the value surface and double-taps into the editor, while the
 * `→` beside it is the only thing that travels. It appears **only once the target
 * resolves** — there is nowhere to go otherwise — which mirrors `external-link`
 * withholding its `↗` from a value that is not a safe URL.
 *
 * The one deliberate asymmetry: **no `→` while drafting.** Opening an external
 * URL puts it in a new tab and leaves the draft standing; leaving the current
 * view would discard an in-memory draft that has not been committed. Leaving is
 * safe, travelling is not.
 *
 * **`→` reveals, it does not re-root** (2026-08-16). One glyph, one behaviour,
 * whatever the target's kind: `revealElement` brings the *owner* into view, opens
 * its card, and the arriving row centres and flashes itself. A node target is
 * then one tap from being re-rooted, and a Field target works at all — travelling
 * to a Field with `navigateToNode` rendered a branch with no parent node, because
 * `TargetSpec.allowedKinds` is declared here (`node`/`org`/`job`) and enforced
 * nowhere, so a Field id pastes in and resolves happily.
 *
 * **The value carries its nearest ancestor** (`Tony / Color`), full path in the
 * `title`: a bare name is not unique — every pump has a Pressure. The whole
 * breadcrumb does not fit the value cell, and any future target picker will need
 * the same disambiguation for the same reason.
 *
 * **The target is picked by typing** (2026-11-30, People slice). The editor is
 * a search box over the node index (`searchNodes`), each result addressed the
 * same way the value cell is. Only a pick commits: tap a result, or Enter for
 * the top one; Enter on an empty box removes the link. Blur and Escape cancel,
 * so stray text can never be written as a target. Pasting an id still finds it.
 * Not yet: Definition hints that rank results, and Fields as results (LATER).
 */

import { For, Show, createSignal, createEffect, onCleanup, type Accessor } from 'solid-js';
import { useAppTransitions } from '../../state/appState';
import { useValueSlot } from '../../hooks/useValueSlot';
import type { Element, InternalLinkValue } from '../../data/models';
import type { PendingMode } from '../../kinds/types';
import { getElementQueries } from '../../data/queries';
import { initializeStorage } from '../../data/storage/initStorage';
import { storageEventBus } from '../../data/storageEventBus';
import { affectsElement } from '../../data/storageEventRelevance';
import { resolveEdge } from '../../data/services/capabilityEngine';
import { getAncestorPath, searchNodes } from '../../data/nodeIndex';
import { isReRoot } from '../../kinds/placement';
import styles from './DataField.module.css';

export type InternalLinkFieldProps = {
    id: string;
    value: InternalLinkValue | null;
    rootRef: Accessor<HTMLElement | undefined>;
    pendingMode?: PendingMode<InternalLinkValue>;
};

const formatTarget = (v: InternalLinkValue | null): string => v?.targetId ?? '';

const parseTarget = (raw: string): InternalLinkValue | null => {
    const trimmed = raw.trim();
    return trimmed === '' ? null : ({ targetId: trimmed } as InternalLinkValue);
};

export const InternalLinkField = (props: InternalLinkFieldProps) => {
    const { revealElement } = useAppTransitions();

    const {
        isEditing,
        displayValue,
        hasValue,
        editValue,
        setEditInputRef,
        valueTap,
        valueKeyDown,
        inputPointerDown,
        inputKeyDown,
        inputChange,
        save,
        cancel,
    } = useValueSlot<InternalLinkValue>(props, { format: formatTarget, parse: parseTarget });

    // === Search-to-pick ===
    // The box holds a *query*, never the edit buffer: the buffer only ever
    // receives a picked id, which is what makes stray text uncommittable.
    const [query, setQuery] = createSignal('');
    createEffect(() => {
        if (isEditing()) setQuery('');
    });
    const results = () => (isEditing() ? searchNodes(query()) : []);

    const pick = (targetId: string | null) => {
        inputChange(targetId ?? '');
        void save();
    };

    const queryKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const top = results()[0];
            if (top) pick(top.id);
            else if (query().trim() === '') pick(null); // empty box + Enter = remove the link
            return;
        }
        inputKeyDown(e); // Escape cancels, as on every field
    };

    const shortPath = (path: string[]) => path.slice(-3, -1).join(' / ');

    /** The whole resolved Element, not just its name: the path needs `parentId`
     *  and `kind`, and `→` needs `parentId` to know where to stand. */
    const [target, setTarget] = createSignal<Element | null>(null);

    /**
     * Live resolution, keyed off the *edit state's* current id rather than
     * `props.value`, so the name follows an edit as soon as it commits. Runs in
     * `pendingMode` too: a draft row previewing `Pump P-101` is the row being
     * the Field, where the bare id it was typed from is not.
     *
     * **Subscribed, not sampled.** `TargetSpec.pin: 'live'` is a claim about the
     * *target*, so re-reading only when this link's own value changes was not it:
     * any write to the target has to reach the row without waiting for it to
     * remount. Writes emit and readers subscribe here as everywhere else
     * (`useElementById` is the same shape).
     *
     * **What that does not yet buy** (corrected 2026-08-16). The subscription
     * fires, but `resolveEdge` → `getElementById` is a bare `db.elements.get`,
     * which — unlike `getChildren` beside it — returns soft-deleted rows. A
     * deleted target therefore keeps resolving and keeps rendering as live, `→`
     * and all; only an id that never existed reaches `(unresolved: …)`. That is
     * the resolver-status item in ISSUES → Architecture.
     *
     * The rename half **is** live as of 2026-08-22: inline node rename gave
     * `UPDATE_ELEMENT_NAME` its first production caller, and a link's rendered
     * address follows the target's new name off this subscription (hand-tested
     * against the demo data).
     *
     * Stale-async guard: an in-flight resolve must not land after the tracked id
     * changed (effects capture their values at run time).
     */
    createEffect(() => {
        const id = displayValue();
        let disposed = false;
        if (!id) {
            setTarget(null);
            return;
        }
        const resolve = async () => {
            await initializeStorage();
            const resolved = await resolveEdge(id, getElementQueries());
            if (!disposed) setTarget(resolved);
        };
        const unsubscribe = storageEventBus.subscribe((event) => {
            if (!affectsElement(event, id)) return;
            void resolve();
        });
        onCleanup(() => {
            disposed = true;
            unsubscribe();
        });
        void resolve();
    });

    const labelId = () => `field-label-${props.id}`;

    /**
     * The target's canonical address, root first, as segments. Synchronous — the
     * in-memory node index is what breadcrumbs already read. `getAncestorPath`
     * is nodes-only, so a Field's path is its owner's path plus its own name.
     *
     * Rendered as nearest-ancestor-plus-name; the full join goes in the `title`.
     * The whole breadcrumb does not fit the value cell, whose right end already
     * belongs to the metadata column. `TreeBreadcrumbs` is
     * deliberately not reused: it renders navigable buttons and its own chrome.
     */
    const pathSegments = (): string[] => {
        const t = target();
        if (!t) return [];
        return isReRoot(t.kind)
            ? getAncestorPath(t.id).map((s) => s.name)
            : [...getAncestorPath(t.parentId ?? '').map((s) => s.name), t.name];
    };
    const pathLabel = () => pathSegments().slice(-2).join(' / ');
    const pathTitle = () => pathSegments().join(' / ');

    /** Travel to the target — a reveal, not a re-root, so it costs you nothing
     *  if it wasn't what you wanted. An FSM transition, not a URL, hence a
     *  button. Offered only for a resolved target on a persisted row. */
    const canTravel = () => !props.pendingMode && !!target();

    const travel = () => {
        const t = target();
        if (!t) return;
        // The owner either way: a Field's parent is the node that holds it, a
        // node's parent is the branch it sits in. `null` lands on ROOT view.
        revealElement({ elementId: t.id, branchId: t.parentId });
    };

    return (
        <Show
            when={isEditing()}
            fallback={
                <div class={styles.datafieldLinkRow}>
                    <div
                        classList={{
                            [styles.datafieldValue]: true,
                            [styles.datafieldValueUnderlined]: hasValue(),
                            [styles.datafieldValueEditable]: true,
                            'no-caret': true,
                        }}
                        onTouchStart={valueTap.onTouchStart}
                        onTouchEnd={valueTap.onTouchEnd}
                        onClick={valueTap.onClick}
                        onKeyDown={valueKeyDown}
                        tabIndex={0}
                        role="button"
                        aria-labelledby={labelId()}
                        aria-description="Press Enter to edit"
                        title={target() ? pathTitle() : displayValue()}
                    >
                        <Show
                            when={hasValue()}
                            fallback={<span class={styles.datafieldPlaceholder}>No link</span>}
                        >
                            {target() ? pathLabel() : `(unresolved: ${displayValue()})`}
                        </Show>
                    </div>

                    <Show when={canTravel()}>
                        <button
                            type="button"
                            class={styles.datafieldLinkOpen}
                            title={`Show ${pathTitle()}`}
                            aria-label={`Show ${pathTitle()}`}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                                e.stopPropagation();
                                travel();
                            }}
                        >
                            →
                        </button>
                    </Show>
                </div>
            }
        >
            <div class={styles.linkPicker}>
                <input
                    ref={setEditInputRef}
                    type="search"
                    // Enter picks the top result — it does not advance to a next field.
                    enterkeyhint="go"
                    classList={{
                        [styles.datafieldValue]: true,
                        [styles.datafieldValueUnderlined]: !!query(),
                    }}
                    placeholder={editValue() ? 'Search to change…' : 'Search by name…'}
                    value={query()}
                    onInput={(e) => setQuery(e.currentTarget.value)}
                    onPointerDown={inputPointerDown}
                    // Blur cancels: only a pick commits (see the docblock).
                    onBlur={() => cancel()}
                    onKeyDown={queryKeyDown}
                    aria-labelledby={labelId()}
                    aria-autocomplete="list"
                    aria-controls={`link-results-${props.id}`}
                    autocomplete="off"
                    autofocus
                />
                <Show when={results().length > 0 || (query().trim() !== '')}>
                    <ul class={styles.linkResults} id={`link-results-${props.id}`} role="listbox">
                        <For each={results()} fallback={<li class={styles.linkResultEmpty}>No matches</li>}>
                            {(r) => (
                                <li role="option" aria-selected="false">
                                    <button
                                        type="button"
                                        class={styles.linkResult}
                                        title={r.path.join(' / ')}
                                        // Keep the input focused (no blur → no cancel) through the tap.
                                        onPointerDown={(e) => e.preventDefault()}
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => pick(r.id)}
                                    >
                                        <span class={styles.linkResultName}>{r.name}</span>
                                        <Show when={shortPath(r.path)}>
                                            <span class={styles.linkResultPath}>{shortPath(r.path)}</span>
                                        </Show>
                                    </button>
                                </li>
                            )}
                        </For>
                    </ul>
                </Show>
            </div>
        </Show>
    );
};
