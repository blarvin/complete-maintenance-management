/**
 * CurrentPersonBadge — who you are, always on screen, and the way to be
 * someone else (People slice).
 *
 * Auth is design-only in this phase, so identity is a choice and this badge is
 * honest about it: it shows the acting person bottom-right (the EMULATOR marker
 * stacks above it) and opens a list of every person. Picking one switches at
 * once, with no reload — writes stamp the new id and the view state follows
 * (`loadPersonView`, wired in App.tsx).
 *
 * Shown always, not dev-gated: it is how the app is used day to day while
 * people are chosen rather than signed in.
 */

import { For, Show, onCleanup, onMount } from 'solid-js';
import { people, personName } from '../../data/people';
import { currentPersonId, getCurrentUserId, setCurrentPerson } from '../../context/userContext';
import { switcherOpen, setSwitcherOpen } from './switcher';
import styles from './CurrentPersonBadge.module.css';

export const CurrentPersonBadge = () => {
    const label = () => {
        const id = currentPersonId();
        return id ? personName(id) : personName(getCurrentUserId());
    };

    const choose = (id: string) => {
        setCurrentPerson(id);
        setSwitcherOpen(false);
    };

    onMount(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && switcherOpen()) setSwitcherOpen(false);
        };
        document.addEventListener('keydown', onKey);
        onCleanup(() => document.removeEventListener('keydown', onKey));
    });

    return (
        <>
            <Show when={switcherOpen()}>
                {/* Tap-away closes; a button so it is reachable and announced. */}
                <button
                    type="button"
                    class={styles.backdrop}
                    aria-label="Close person switcher"
                    onClick={() => setSwitcherOpen(false)}
                />
                <div class={styles.panel} role="dialog" aria-label="Switch person">
                    <div class={styles.panelTitle}>Act as</div>
                    <Show
                        when={people().length > 0}
                        fallback={
                            <p class={styles.empty}>
                                No people yet. Add them in My Maintenance App → Organisation.
                            </p>
                        }
                    >
                        <ul class={styles.list}>
                            <For each={people()}>
                                {(p) => (
                                    <li>
                                        <button
                                            type="button"
                                            class={styles.option}
                                            classList={{ [styles.optionCurrent]: p.id === currentPersonId() }}
                                            aria-current={p.id === currentPersonId() ? 'true' : undefined}
                                            onClick={() => choose(p.id)}
                                        >
                                            {p.name}
                                        </button>
                                    </li>
                                )}
                            </For>
                        </ul>
                    </Show>
                </div>
            </Show>
            <button
                type="button"
                class={styles.badge}
                classList={{ [styles.badgeNobody]: !currentPersonId() }}
                aria-haspopup="dialog"
                aria-expanded={switcherOpen()}
                aria-label={`Acting as ${label()}. Switch person`}
                data-testid="current-person-badge"
                onClick={() => setSwitcherOpen(!switcherOpen())}
            >
                <span class={styles.dot} aria-hidden="true" />
                {/* Its own box: an ellipsis needs a block holding the text, and
                    a bare text node in a flex button gets none (ISSUES #61). */}
                <span class={styles.name}>{label()}</span>
            </button>
        </>
    );
};
