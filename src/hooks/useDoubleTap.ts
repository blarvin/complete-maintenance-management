// Default thresholds
export const DOUBLE_TAP_THRESHOLD_MS = 280;
export const DOUBLE_TAP_SLOP_PX = 6;

export type UseDoubleTapOptions = {
    thresholdMs?: number;
    slopPx?: number;
};

/**
 * Tap state for detection algorithm
 */
export type TapState = {
    lastDownAt: number;
    lastDownX: number;
    lastDownY: number;
};

/**
 * Pure function for double-tap detection. Single source of truth —
 * `checkDoubleTap` delegates here. Returns [isDouble, newState].
 */
export function detectDoubleTap(
    state: TapState,
    x: number,
    y: number,
    now: number,
    thresholdMs = DOUBLE_TAP_THRESHOLD_MS,
    slopPx = DOUBLE_TAP_SLOP_PX
): [boolean, TapState] {
    const withinTime = now - state.lastDownAt <= thresholdMs;
    const dx = Math.abs(x - state.lastDownX);
    const dy = Math.abs(y - state.lastDownY);
    const withinSlop = dx <= slopPx && dy <= slopPx;
    const isDouble = withinTime && withinSlop;

    // A completed double consumes both taps: a third tap must start a new pair,
    // not pair with the second. Otherwise a double-tap made within the threshold
    // of the one that opened an editor opens it on its first tap and cancels it
    // on its second (ISSUES #59).
    const newState: TapState = isDouble
        ? { lastDownAt: 0, lastDownX: 0, lastDownY: 0 }
        : { lastDownAt: now, lastDownX: x, lastDownY: y };

    return [isDouble, newState];
}

/**
 * Hook for detecting double-tap/double-click gestures.
 * Handles time-based detection (two taps within threshold)
 * and position-based detection (taps within slop distance).
 *
 * Returns a handler to call on pointerdown events that returns
 * whether the tap completed a double-tap gesture. Synchronous —
 * tap state is plain closure state, no reactivity needed.
 */
export function useDoubleTap(options: UseDoubleTapOptions = {}) {
    const thresholdMs = options.thresholdMs ?? DOUBLE_TAP_THRESHOLD_MS;
    const slopPx = options.slopPx ?? DOUBLE_TAP_SLOP_PX;

    let state: TapState = { lastDownAt: 0, lastDownX: 0, lastDownY: 0 };

    /**
     * Call this on pointerdown. Returns true if this tap completes a double-tap.
     * Also updates internal state for next detection.
     */
    const checkDoubleTap = (x: number, y: number): boolean => {
        const [isDouble, newState] = detectDoubleTap(state, x, y, Date.now(), thresholdMs, slopPx);
        state = newState;
        return isDouble;
    };

    return { checkDoubleTap };
}

/** How long after a touchend the browser's synthesised click is ignored. */
export const GHOST_CLICK_MS = 800;

export type TapHandlers = {
    onTouchStart: (ev: TouchEvent) => void;
    onTouchEnd: (ev: TouchEvent) => void;
    onClick: (ev: MouseEvent) => void;
};

/**
 * Fire `onTap` on a **completed** tap — never on a touch that turned into a
 * scroll. Gestures used to act on `pointerdown`, the moment a finger lands,
 * before the browser knows whether it is a tap or the start of a scroll; that
 * forced `touch-action: none` onto every value (so a scroll could not start
 * there) and still let two quick flicks read as a double-tap.
 *
 * - **Touch** is judged on `touchend`. A touch that scrolled is not a tap: the
 *   browser makes its `touchend` uncancelable once panning starts, and one
 *   that moved past the slop is rejected too. The element can therefore keep
 *   `touch-action: manipulation` — panning allowed, double-tap zoom off.
 * - **Mouse** (and Cypress) is judged on `click`. The click a touch synthesises
 *   is dropped for `GHOST_CLICK_MS`, so one touch is one tap.
 *
 * `onTap` receives the ending event. Calling `preventDefault()` on it when it
 * acts (a touchend) cancels the synthesised mouse events and click, and any
 * default the browser would attach to the second tap of a double — the word
 * selection that used to steal focus from a just-opened editor on Android.
 */
export function useTap(
    onTap: (x: number, y: number, ev: TouchEvent | MouseEvent) => void,
    slopPx = DOUBLE_TAP_SLOP_PX * 2,
): TapHandlers {
    let startX = 0;
    let startY = 0;
    let lastTouchEndAt = 0;

    return {
        onTouchStart: (ev) => {
            const t = ev.touches[0];
            if (!t) return;
            startX = t.clientX;
            startY = t.clientY;
        },
        onTouchEnd: (ev) => {
            lastTouchEndAt = Date.now();
            const t = ev.changedTouches[0];
            if (!t || !ev.cancelable) return; // scrolled: not a tap
            if (Math.abs(t.clientX - startX) > slopPx || Math.abs(t.clientY - startY) > slopPx) return;
            onTap(t.clientX, t.clientY, ev);
        },
        onClick: (ev) => {
            if (Date.now() - lastTouchEndAt < GHOST_CLICK_MS) return; // a touch's own click
            onTap(ev.clientX, ev.clientY, ev);
        },
    };
}
