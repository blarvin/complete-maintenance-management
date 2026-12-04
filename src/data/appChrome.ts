/**
 * appChrome — component-free predicates for chrome kinds (People slice).
 *
 * "Chrome" is app structure drawn as tree nodes: seeded, never user-picked, and
 * entailing no Data Card, rename, delete or provisioned lenses. Two families: the
 * Library's (`library` / `definitions` / `kinds`, `data/libraryChrome.ts`) and
 * the My Maintenance App's (`app` / `app-section` / `account`). Views and the
 * provisioner ask `isChromeKind`; Library identity questions (what is a
 * Definition) keep asking `isLibraryChrome`, since only that family lives in the
 * `library` tree.
 */

import type { Kind } from './models';
import { isLibraryChrome } from './libraryChrome';

const APP_CHROME_KINDS: ReadonlySet<Kind> = new Set<Kind>(['app', 'app-section', 'account']);

/** Whether a kind is one of the My Maintenance App chrome kinds. */
export const isAppChrome = (kind: Kind): boolean => APP_CHROME_KINDS.has(kind);

/** Whether a kind is chrome of either family. */
export const isChromeKind = (kind: Kind): boolean => isLibraryChrome(kind) || isAppChrome(kind);

/** Which My Maintenance App body a chrome kind routes to (BranchView), if any. */
export const appChromeView = (kind: Kind): 'account' | 'settings' | null =>
    kind === 'account' ? 'account' : kind === 'app-section' ? 'settings' : null;
