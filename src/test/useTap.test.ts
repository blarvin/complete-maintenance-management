/**
 * useTap — a tap is judged when it *ends*, so a touch that became a scroll is
 * never a tap, and one touch is one tap even though the browser follows it
 * with a synthesised click.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { useTap, GHOST_CLICK_MS } from '../hooks/useDoubleTap';

const touch = (x: number, y: number) => ({ clientX: x, clientY: y });
const touchStart = (x: number, y: number) => ({ touches: [touch(x, y)] }) as unknown as TouchEvent;
const touchEnd = (x: number, y: number, cancelable = true) =>
    ({ changedTouches: [touch(x, y)], cancelable, preventDefault: vi.fn() }) as unknown as TouchEvent;
const click = (x: number, y: number) => ({ clientX: x, clientY: y, preventDefault: vi.fn() }) as unknown as MouseEvent;

describe('useTap', () => {
    afterEach(() => vi.useRealTimers());

    it('fires on a touch that ends where it started', () => {
        const onTap = vi.fn();
        const tap = useTap(onTap);
        tap.onTouchStart(touchStart(100, 100));
        tap.onTouchEnd(touchEnd(102, 101));
        expect(onTap).toHaveBeenCalledWith(102, 101, expect.anything());
    });

    it('ignores a touch the browser turned into a scroll (uncancelable touchend)', () => {
        const onTap = vi.fn();
        const tap = useTap(onTap);
        tap.onTouchStart(touchStart(100, 100));
        tap.onTouchEnd(touchEnd(100, 100, false));
        expect(onTap).not.toHaveBeenCalled();
    });

    it('ignores a touch that moved past the slop', () => {
        const onTap = vi.fn();
        const tap = useTap(onTap);
        tap.onTouchStart(touchStart(100, 100));
        tap.onTouchEnd(touchEnd(100, 160));
        expect(onTap).not.toHaveBeenCalled();
    });

    it("drops the click a touch synthesises, so one touch is one tap", () => {
        vi.useFakeTimers();
        const onTap = vi.fn();
        const tap = useTap(onTap);
        tap.onTouchStart(touchStart(10, 10));
        tap.onTouchEnd(touchEnd(10, 10));
        tap.onClick(click(10, 10));
        expect(onTap).toHaveBeenCalledTimes(1);

        vi.advanceTimersByTime(GHOST_CLICK_MS + 1);
        tap.onClick(click(10, 10));
        expect(onTap).toHaveBeenCalledTimes(2);
    });

    it('fires on a plain mouse click', () => {
        const onTap = vi.fn();
        useTap(onTap).onClick(click(5, 6));
        expect(onTap).toHaveBeenCalledWith(5, 6, expect.anything());
    });
});
