/**
 * Whether the person switcher is open. Module-level so the Account page's
 * "Switch person" and the badge itself open the same list.
 */
import { createSignal } from 'solid-js';

const [switcherOpen, setSwitcherOpen] = createSignal(false);

export { switcherOpen, setSwitcherOpen };
