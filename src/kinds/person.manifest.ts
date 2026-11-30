/**
 * person.manifest.ts — the `person` kind (People slice, 2026-11-30).
 *
 * `Children(open)` / `re-root`, behaving exactly like `node`. It earns its kind
 * as the identity anchor, not on new capabilities: the switcher lists people by
 * kind (`data/people.ts`), `updatedBy` names one, and per-person view state is
 * keyed by one. Everything else about a person — email, the roles they hold
 * (one `Role` link per role), their team (position) — is ordinary fields and
 * placement. Roles and teams are plain nodes, never kinds (ELEMENT-MODEL →
 * *What is not a kind*).
 */

import { KIND_CAPABILITIES } from './capabilities';
import type { KindManifest } from './types';

export const personManifest: KindManifest = {
    kind: 'person',
    pickerLabel: 'Person',
    mintVia: 'node-create',
    placement: 're-root',
    ...KIND_CAPABILITIES['person'],
};
