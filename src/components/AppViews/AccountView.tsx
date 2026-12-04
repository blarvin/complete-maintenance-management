/**
 * AccountView — the `account` chrome's re-root body (People slice).
 *
 * Who you are acting as, a way to your own record, and a way to be someone
 * else. Sign-in itself is **design only** in this phase (SPEC → *My Maintenance
 * App & People*): the sign-in method and sign-out rows are drawn so the page can
 * be designed around them, and are disabled so nothing pretends to work.
 */

import { Show } from 'solid-js';
import { useAppTransitions } from '../../state/appState';
import { currentPersonId } from '../../context/userContext';
import { personName } from '../../data/people';
import { setSwitcherOpen } from '../CurrentPersonBadge/switcher';
import styles from './AppViews.module.css';

export const AccountView = () => {
    const { navigateToNode } = useAppTransitions();

    return (
        <section class={styles.panel} aria-label="Account">
            <div class={styles.row}>
                <span class={styles.label}>Signed in as</span>
                <Show
                    when={currentPersonId()}
                    fallback={<span class={styles.valueMuted}>Nobody yet — edits are recorded as Local user</span>}
                >
                    {(id) => <span class={styles.value} data-testid="account-person">{personName(id())}</span>}
                </Show>
            </div>

            <div class={styles.actions}>
                <Show when={currentPersonId()}>
                    {(id) => (
                        <button type="button" class={styles.button} onClick={() => navigateToNode(id())}>
                            Open my record
                        </button>
                    )}
                </Show>
                <button type="button" class={styles.button} onClick={() => setSwitcherOpen(true)}>
                    Switch person
                </button>
            </div>

            <div class={styles.divider} />

            <div class={styles.row}>
                <span class={styles.label}>Sign-in method</span>
                <span class={styles.valueMuted}>Not set up</span>
            </div>
            <div class={styles.actions}>
                <button type="button" class={styles.button} disabled title="Sign-in is not built yet">
                    Sign out
                </button>
            </div>
            <p class={styles.note}>Sign-in is a design placeholder: for now you choose who you are.</p>
        </section>
    );
};
