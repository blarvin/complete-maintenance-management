/**
 * useFieldEdit<T> - Generic hook for DataField edit state across Components.
 *
 * Parameterized on the typed value T (string for text/enum, number for
 * measurement, etc). The edit signal is always a string (user types into a
 * text input); `parse` converts it to T | null on save, `format` converts
 * T | null back to display string.
 *
 * Handles:
 * - Edit mode state (via appState FSM)
 * - Double-tap to edit; double-tap-while-editing cancels
 * - Commit on Enter or blur; cancel on Escape, outside-click, or double-tap
 * - Focus management + outside-click cancel
 * - No-op gate: identical newVal/prevVal skips dispatch (no history, no sync)
 * - Snackbar + error handling on save
 *
 * Cross-component writes (e.g. revert from DataFieldHistory) update the
 * renderer's `currentValue` via `useFieldValueSync`, not through this hook.
 *
 * Timing notes: the FSM write mounts the input synchronously, so `beginEdit`
 * seeds the edit buffer BEFORE `startFieldEdit`; the autoFocus mount task needs
 * no deferral — the focus-manager effect fires on the FSM write, after render.
 * Don't reintroduce a `setTimeout(0)` here.
 */

import { onMount, onCleanup, createMemo, type Accessor } from 'solid-js';
import { getSnackbarService } from '../services/snackbar';
import { commitFieldValue } from '../data/services/commitFieldValue';
import { useDoubleTap, useTap, DOUBLE_TAP_THRESHOLD_MS, type TapHandlers } from './useDoubleTap';
import { useFocusManager, BLUR_SUPPRESS_WINDOW_MS } from './useFocusManager';
import { useAppState, useAppTransitions, selectors } from '../state/appState';
import { useEditableValue } from './useEditableValue';
import type { DataFieldValue } from '../data/models';
import type { PendingMode } from '../kinds/types';

export type UseFieldEditOptions<T extends DataFieldValue> = {
    /** Mount-time constant — rows remount per field (`<For>` reference-keyed). */
    fieldId: string;
    initialValue: T | null;
    /** Render T | null to a display string. */
    format: (value: T | null) => string;
    /** Parse the raw edit input to a T | null (return null for empty). Throw to reject invalid input. */
    parse: (raw: string) => T | null;
    /** Optional post-parse validation (throw to reject). Runs before dispatch. */
    validate?: (value: T | null) => void;
    /** Read accessor to the outer DataField row; used for outside-click cancel. Owned by the dispatcher. */
    rootRef: Accessor<HTMLElement | undefined>;
    /**
     * When set, save does NOT dispatch UPDATE_ELEMENT_VALUE or show a Snackbar —
     * it forwards the parsed value to `onChange` (see `PendingMode`). `autoFocus`
     * additionally auto-enters edit mode and focuses the input on mount.
     */
    pendingMode?: PendingMode<T>;
    /**
     * A link kind's travel act. When it returns an action, a *single* tap on the
     * display value follows the link and a double-tap still edits — the web's
     * look, with the accidental-brush guard kept (see `valueTap`). Returning
     * null (nothing to go to: unresolved target, unsafe URL, a draft row) leaves
     * the value as an ordinary double-tap-to-edit surface with no delay.
     */
    follow?: () => (() => void) | null;
};

export type UseFieldEditResult<T extends DataFieldValue> = {
    isEditing: Accessor<boolean>;
    displayValue: Accessor<string>;
    hasValue: Accessor<boolean>;
    /** The edit buffer (no external writer — writes go via inputChange). */
    editValue: Accessor<string>;
    currentValue: Accessor<T | null>;
    /** Renderers pass this to useFieldValueSync. */
    setCurrentValue: (value: T | null) => void;
    /** JSX `ref=` for the edit input/textarea. */
    setEditInputRef: (el: HTMLInputElement | HTMLTextAreaElement) => void;
    beginEdit: () => void;
    save: () => Promise<void>;
    cancel: () => void;
    /** Tap handlers for the display value: wire all three (see `useTap`). */
    valueTap: TapHandlers;
    valueKeyDown: (e: KeyboardEvent) => void;
    inputPointerDown: (ev: PointerEvent | MouseEvent) => void;
    inputBlur: () => void;
    inputKeyDown: (e: KeyboardEvent) => void;
    inputChange: (value: string) => void;
};

export function useFieldEdit<T extends DataFieldValue>(options: UseFieldEditOptions<T>): UseFieldEditResult<T> {
    const appState = useAppState();
    const { startFieldEdit, stopFieldEdit } = useAppTransitions();

    const isEditing = createMemo(
        () => selectors.getDataFieldState(appState, options.fieldId) === 'EDITING',
    );

    // Plain closure ref — nothing tracks it; the union type absorbs the
    // textarea variant.
    let inputEl: HTMLInputElement | HTMLTextAreaElement | undefined;
    const setEditInputRef = (el: HTMLInputElement | HTMLTextAreaElement) => {
        inputEl = el;
    };

    const {
        current: currentValue,
        setCurrent: setCurrentValue,
        edit: editValue,
        setEdit,
        displayValue,
        hasValue,
    } = useEditableValue<T>(options.initialValue, options.format);

    const { checkDoubleTap } = useDoubleTap();

    const { suppressBlurUntil } = useFocusManager(
        () => inputEl,
        () => appState.editingElementId === options.fieldId,
    );

    // Auto-enter edit mode on mount when used in the FieldComposer (pendingMode)
    // with no value yet — i.e., the user just checked the row's box. Mirrors the
    // EnumKvField auto-open UX: tick → ready to type. Outside-click / blur in
    // pendingMode commits the (possibly empty) value back to the pending row, so
    // dismissing without typing leaves the row checked with a null value.
    onMount(() => {
        if (!options.pendingMode?.autoFocus) return;
        if (options.initialValue !== null) return;
        if (appState.editingElementId === options.fieldId) return;
        setEdit(options.format(null));
        startFieldEdit(options.fieldId);
    });

    // === Edit Flow Handlers ===

    const beginEdit = () => {
        if (appState.editingElementId === options.fieldId) return;
        // Seed the buffer BEFORE the FSM write — Solid mounts the input
        // synchronously on startFieldEdit, so the buffer must hold the right
        // text first.
        setEdit(options.format(currentValue()));
        startFieldEdit(options.fieldId);
    };

    /**
     * Re-entrancy latch. The FSM guard on the first line of `save` is what stops
     * a second commit, but it reads state `stopFieldEdit` only writes *after*
     * the await — so two events landing in that window would both commit. The
     * window became reachable when blur started saving: a phone's action key can
     * deliver an `Enter` keydown *and* a blur, and each calls `save`.
     */
    let saving = false;

    const save = async () => {
        if (saving) return;
        if (appState.editingElementId !== options.fieldId) return;
        saving = true;
        try {
            const fieldId = options.fieldId;
            const prevVal = currentValue();
            let newVal: T | null;
            try {
                newVal = options.parse(editValue());
                if (options.validate) options.validate(newVal);
            } catch (err) {
                getSnackbarService().show({
                    variant: 'error',
                    message: err instanceof Error ? err.message : 'Invalid value',
                });
                return;
            }
            // No-op gate: identical value skips dispatch (no history, no sync, no
            // snackbar). Ahead of the commit because only a persisted row can
            // produce one — a buffered row's host wants every keystroke it settles.
            if (!options.pendingMode && newVal === prevVal) {
                stopFieldEdit();
                return;
            }
            const ok = await commitFieldValue<T>({
                fieldId,
                prev: prevVal,
                next: newVal,
                pendingMode: options.pendingMode,
            });
            if (ok) {
                setCurrentValue(newVal);
                stopFieldEdit();
            }
        } finally {
            saving = false;
        }
    };

    const cancel = () => {
        if (appState.editingElementId !== options.fieldId) return;
        stopFieldEdit();
        setEdit(options.format(currentValue()));
    };

    // Cancel edit on outside click — but in pendingMode, auto-commit to the
    // pending row so typed values aren't lost when the user clicks Save in the
    // composer footer (or moves to another row). Always-on at hook setup with
    // the first-line FSM guard (the `useOnDocument` shape); onCleanup removes.
    const onDocumentPointerDown = (ev: Event) => {
        if (appState.editingElementId !== options.fieldId) return;
        const target = ev.target as Node | null;
        // A detached target means this very tap swapped the DOM mid-dispatch —
        // the double-tap that begins an edit removes the display element
        // synchronously, so by the time this document listener runs the target
        // is outside the row *because it's outside the document*. That can't be
        // an outside click; a real outside target is still connected.
        if (target && !target.isConnected) return;
        const container = options.rootRef();
        if (container && target && !container.contains(target)) {
            if (options.pendingMode) {
                void save();
            } else {
                stopFieldEdit();
                setEdit(options.format(currentValue()));
            }
        }
    };
    document.addEventListener('pointerdown', onDocumentPointerDown);
    onCleanup(() => document.removeEventListener('pointerdown', onDocumentPointerDown));

    // === Input Event Handlers ===

    const inputChange = (value: string) => {
        setEdit(value);
    };

    /**
     * Blur **saves**, on a persisted row exactly as on a `pendingMode` one.
     *
     * It used to branch: `pendingMode` saved, persisted discarded the buffer.
     * On a desktop the only way to blur is to click away, so discarding read as
     * "cancel" and nobody noticed — but on a phone the on-screen keyboard's
     * action key *is* a blur, which left no reachable way to commit at all
     * (the mobile-cannot-persist report). Cancel is still reachable, by the two
     * gestures that always meant it: Escape, and tapping outside the row.
     *
     * Tapping outside keeps cancelling because `pointerdown` lands before
     * `blur`: `onDocumentPointerDown` closes the FSM first, so the guard below
     * fails and this never saves. That ordering is the whole mechanism — don't
     * move the outside-click listener to `click`.
     */
    const inputBlur = () => {
        if (Date.now() < suppressBlurUntil.value) return;
        if (appState.editingElementId !== options.fieldId) return;
        void save();
    };

    const inputKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            void save();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancel();
        }
    };

    const inputPointerDown = (ev: PointerEvent | MouseEvent) => {
        if (appState.editingElementId !== options.fieldId) return;
        const x = ev.clientX ?? 0;
        const y = ev.clientY ?? 0;
        suppressBlurUntil.value = Date.now() + BLUR_SUPPRESS_WINDOW_MS;
        if (checkDoubleTap(x, y)) {
            cancel();
        }
    };

    // === Display Value Event Handlers ===

    /**
     * Double-tap guards a *persisted* value: the row is there to be read, and an
     * accidental brush must not put it into edit. A `pendingMode` row is the
     * opposite — it exists only to be filled in, nothing is committed until
     * Create, and there is no value yet to protect. So one tap opens it, matching
     * the always-open controls in the authoring surface's config rows.
     *
     * `checkDoubleTap` is skipped rather than ignored: its tap state feeds only
     * this decision, and nothing else reads it.
     *
     * Judged on a *completed* tap (`useTap`), not on pointerdown, so a touch
     * that becomes a scroll never opens the editor and the value can let the
     * page pan from it.
     *
     * **Links: one tap follows, two edit.** A single tap can only be told from
     * the first half of a double once the double-tap window has passed, so the
     * follow waits `DOUBLE_TAP_THRESHOLD_MS` and a second tap inside it cancels
     * the wait and edits instead. That wait is the whole cost: the follow lands
     * ~0.3s after the finger lifts.
     */
    let followTimer: ReturnType<typeof setTimeout> | undefined;
    const clearFollow = () => {
        if (followTimer !== undefined) clearTimeout(followTimer);
        followTimer = undefined;
    };
    onCleanup(clearFollow);

    const valueTap = useTap((x, y, ev) => {
        if (appState.editingElementId === options.fieldId) return;
        const isDouble = options.pendingMode ? false : checkDoubleTap(x, y);
        const go = options.pendingMode ? null : options.follow?.() ?? null;
        if (go && !isDouble) {
            clearFollow();
            followTimer = setTimeout(() => {
                followTimer = undefined;
                go();
            }, DOUBLE_TAP_THRESHOLD_MS);
            return;
        }
        if (options.pendingMode || isDouble) {
            clearFollow();
            // On a touchend this cancels the synthesised mouse events and click
            // (which would land on the input that has just replaced the display
            // element) and the second tap's default action — on Android, a word
            // selection that steals focus from the editor and drops the keyboard.
            ev.preventDefault();
            beginEdit();
        }
    });

    const valueKeyDown = (e: KeyboardEvent) => {
        if (appState.editingElementId === options.fieldId) return;
        // On a link, Enter follows (as on the web) and Space edits.
        const go = options.pendingMode ? null : options.follow?.() ?? null;
        if (go && e.key === 'Enter') {
            e.preventDefault();
            go();
            return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            beginEdit();
        }
    };

    return {
        isEditing,
        displayValue,
        hasValue,
        editValue,
        currentValue,
        setCurrentValue,
        setEditInputRef,
        beginEdit,
        save,
        cancel,
        valueTap,
        valueKeyDown,
        inputPointerDown,
        inputBlur,
        inputKeyDown,
        inputChange,
    };
}
