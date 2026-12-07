/**
 * EllipsisButton - Vertical three-dot button for TreeNodeDetails toggle
 *
 * Uses double-tap interaction (same pattern as DataField editing).
 * Keyboard support: Enter/Space toggles with single press.
 */

import { useDoubleTap, useTap } from '../../hooks/useDoubleTap';
import styles from './EllipsisButton.module.css';

export type EllipsisButtonProps = {
    onDoubleTap?: () => void;
    isExpanded?: boolean;
};

export const EllipsisButton = (props: EllipsisButtonProps) => {
    const { checkDoubleTap } = useDoubleTap();

    // Judged on a completed tap (`useTap`), so two scroll flicks that start on
    // the ⋮ can't open the panel.
    const tap = useTap((x, y, ev) => {
        if (!props.onDoubleTap) return;
        if (checkDoubleTap(x, y)) {
            // On a touchend: no synthesised click follows to bubble anywhere.
            ev.preventDefault();
            props.onDoubleTap();
        }
    });

    const handleClick = (e: MouseEvent) => {
        // Stop click from bubbling to parent (which triggers navigation)
        e.stopPropagation();
        tap.onClick(e);
    };

    const handleTouchEnd = (e: TouchEvent) => {
        // The header's own tap-to-open listens for click, which the first tap
        // of a pair still produces; stopping here keeps the touch to ourselves.
        e.stopPropagation();
        tap.onTouchEnd(e);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (!props.onDoubleTap) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            props.onDoubleTap();
        }
    };

    return (
        <button
            type="button"
            class={styles.ellipsisButton}
            onTouchStart={tap.onTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            aria-expanded={props.isExpanded}
            aria-label={props.isExpanded ? 'Collapse node details' : 'Expand node details'}
        >
            ⋮
        </button>
    );
};
