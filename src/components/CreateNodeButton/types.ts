import type { Kind } from '../../data/models';

/** What the create surface asks for: a kind, and optionally a `Type Of` to prefill. */
export type CreateChoice = { kind: Kind; typeOf?: string };
