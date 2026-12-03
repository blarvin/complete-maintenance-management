/**
 * internal-link.manifest.ts — the `internal-link` kind (#6b minimal set).
 *
 * `Edges(internal, live) + Reads.resolver` / `inline`. A live-resolved link to
 * another Element: the value is the target's id, the Renderer resolves its name.
 * No config knobs in v1 (a target-kind filter / real picker is deferred), so it
 * reuses the inert config stub. `mintVia: 'add-surface'` — authored as a Definition
 * like the other field kinds.
 *
 * Named for its composition, not its use (renamed from `asset-doc`, 2026-08-12).
 * "Linked Doc" is the *Definition* label in the seeded library; O&M Manual,
 * Drawing, Parent Assembly are others of this one kind. The internal twin of
 * `external-link`: the two exercise both halves of `TargetSpec.scope`.
 */

import type { Component } from 'solid-js';
import { ConfigFieldStubConfigForm } from './configFieldStub';
import { InternalLinkField } from '../components/DataField/InternalLinkField';
import type { FieldRendererProps } from './types';
import type { DataFieldValue, DefinitionConfig, InternalLinkValue } from '../data/models';
import { KIND_CAPABILITIES } from './capabilities';
import { nodeAddress } from '../data/nodeIndex';
import type { KindManifest } from './types';

export const internalLinkManifest: KindManifest = {
    kind: 'internal-link',
    pickerLabel: 'Internal Link',
    authoringMemo: 'Creating an Internal Link field — pick a different Kind below to change that',
    mintVia: 'add-surface',
    placement: 'inline',
    ...KIND_CAPABILITIES['internal-link'],
    // Localized cast — see the note in `external-link.manifest.ts`.
    Renderer: InternalLinkField as unknown as Component<FieldRendererProps>,
    ConfigForm: ConfigFieldStubConfigForm,
    defaultConfig: (): DefinitionConfig => ({}),
    // History reads this: a node target by its address, as the live value shows
    // it (ISSUES #60); anything the index cannot name stays its id.
    displayPreview: (v: DataFieldValue | null) => {
        if (v === null || v === undefined) return null;
        const id = (v as InternalLinkValue).targetId;
        return `→ ${nodeAddress(id) ?? id}`;
    },
};
