/**
 * app.manifest.ts — the My Maintenance App chrome kinds (People slice).
 *
 * `app` is the pinned root (siblingOrder −2, above the Library); `app-section`
 * is a plain chrome section (App Settings, empty for now); `account` is the
 * current person's account page. All three are seeded by the `app-chrome`
 * bootstrap population (`services/bootstrap.ts`) and never user-picked. Like the
 * Library chrome they draw no Data Card, rename, delete or add surface, and grow
 * no provisioned lenses — chrome entailment via `isChromeKind` (`data/appChrome.ts`).
 */

import { KIND_CAPABILITIES } from './capabilities';
import type { KindManifest } from './types';

export const appManifest: KindManifest = {
    kind: 'app',
    pickerLabel: 'My Maintenance App',
    mintVia: 'provision',
    placement: 're-root',
    ...KIND_CAPABILITIES['app'],
};

export const appSectionManifest: KindManifest = {
    kind: 'app-section',
    pickerLabel: 'App section',
    mintVia: 'provision',
    placement: 're-root',
    ...KIND_CAPABILITIES['app-section'],
};

export const accountManifest: KindManifest = {
    kind: 'account',
    pickerLabel: 'Account',
    mintVia: 'provision',
    placement: 're-root',
    ...KIND_CAPABILITIES['account'],
};
