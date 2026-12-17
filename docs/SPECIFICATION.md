# Specification — Complete Maintenance Management

*Updated 2026-12-11.*

The technical contract: what the app is built from and how each feature
behaves. Why the product exists, who it serves and what it promises are in
`PRD.md`; the per-kind catalogue is in `ELEMENT-MODEL.md`; deferred work is in
`LATER.md`.

**Conventions.** Everything stated plainly here is built. **Next:** marks what
is decided and about to be built. A section headed *Decided …; not built*
(or *later*, or *describe*) is a decided shape whose build is further out;
its build notes live in `LATER.md`, as does anything undecided. `IMPLEMENTATION.md` records why non-obvious choices were made.

---

## Concepts & Vocabulary

Two registers. The user meets **surfaces**; the system stores one primitive,
the `Element`, and draws it with the manifest its `kind` selects. UI copy and
intent use surface words; data-model and runtime prose use storage words.

**Surfaces**

| Surface | What it is |
| --- | --- |
| **Node** | A navigable thing in the tree. Header (Title + Subtitle) and one Data Card. |
| **Data Card** | A Node's body: the list of its Fields, the Add Surface, and Node Details. |
| **Field** | One fact on a card: a `Label : Value` row, or a richer surface (image, link). |
| **Field Details** | A Field's bands: History, Config, Tools. |
| **Field History** | A Field's append-only value audit. |
| **Person** | Someone who uses the app; every edit is attributed to one. |
| **My Maintenance App** | The pinned area for the app itself: settings, account, Organisation. |
| **Library** | The shared Field Definitions, browsed as a pinned Node. |
| **View** | A named arrangement of the record (order, groups, hidden, highlighted) that anyone can use, fork and switch. |

**Storage & runtime**

| Term | What it is |
| --- | --- |
| **Element** | The single recursive record. Every surface is an Element. |
| **kind** | Immutable discriminant on an Element; dispatches into the registry. The only hard discriminant. |
| **manifest** | Module-level record keyed by `kind`: capability subset, descriptors, `Renderer`. Never stored. |
| **capability** | One of six composable behaviours a manifest draws from (see *The six capabilities*). |
| **placement** | `inline` (a Field-like row) or `re-root` (a Node-like navigable view). |
| **Renderer** | Code that draws an Element, selected by placement. |
| **FieldDefinition** | A Library entry: an Element in the `library` tree whose `kind` is the field kind it defines and whose config is its child Elements. Instances bind by `definitionId`. |

`TreeNode`, `DataCard`, `DataField`, `DataFieldDetails` are component names,
not storage entities. The only storage entities are `Element` and
`ElementHistory`.

**Design invariant.** Node-like and field-like are two regions of one
composition space, separated by `placement`. New surfaces arrive as new kinds
composing the six capabilities, never as new tables or primitives. A kind must
earn the registry (see *Earning a kind*).

---

## Data Model

### Element Entity

| Field | Type | Required | Description | Constraints |
| --- | --- | --- | --- | --- |
| id | string (UUID) | Yes | Unique identifier | Generated client-side |
| kind | string | Yes | Registry key; behaviour is looked up, never stored | `Kind` derives from the registry. Immutable after mint |
| name | string | Yes | The element's Title | Max 100 chars; non-empty |
| subtitle | string \| null | No | The element's Subtitle | — |
| value | JSON \| null | No | Typed value, shape by `kind` | `null` for containers, and for an unfilled field |
| parentId | string \| null | Yes | Canonical ("home") parent | `null` = tree root |
| siblingOrder | number | Yes | Order among siblings | Integer; see *Sorting policy* |
| treeType | enum | Yes | Routing tag | See *Populations are typed trees* |
| definitionId | string \| null | No | Binds an instance to its Definition | `null` for hand-created nodes |
| updatedBy | string | Yes | Person id of last editor | See *Attribution* |
| updatedAt | timestamp | Yes | Last change (epoch ms) | Client-assigned |
| deletedAt | timestamp \| null | Yes | Soft-delete marker | `null` = active |

`name` and `siblingOrder` are permanent columns: identity and order are uniform
across every kind. Capabilities add behaviour, not columns. The only planned
column-adds are the graph features (see *Graph features*), and they are
additive.

**Rules**

- Roots have `parentId: null`. Names are required and need not be unique.
- `value: null` on a value-bearing element is the **unfilled** state: a
  recorded intention, not a validation failure. A container holds `value: null`
  permanently.
- Values are stored in the kind's value shape; parsing and validation happen in
  the UI.

### Sorting policy

Every element gets the next integer `siblingOrder` after its last live sibling
at mint, so new elements append. Child nodes and inline fields each render
sorted by `siblingOrder` ascending. Gaps left by deletes are tolerated.

**Creation order, and views.** `siblingOrder` is creation order and nothing
more: written at mint, and when a move to a new parent appends there. Arranging
never writes it. There is no house order; every arrangement is a view (*My
Maintenance App & People → Views*), resolved over creation order in
`effectiveChildren`.

### The registry & manifest

All kind-specific behaviour lives in a module-level manifest keyed by `kind`.
An Element is data that round-trips through IndexedDB and Firestore; behaviour
is code.

```ts
type KindManifest = {
  kind: Kind;
  pickerLabel: string;
  mintVia: "add-surface" | "node-create" | "provision" | "config-only";
  placement: "inline" | "re-root";
  Renderer: Component<RendererProps>;

  // capabilities — each optional; absence = origin on that axis
  ownValue?: ValueSpec;
  children?: { spec: ChildrenSpec; validateChild?; onCreate? };
  edges?: { target: TargetSpec; validateTarget? };
  derivation?: { source: SourceSpec; compute? };
  action?: { spec: ActionSpec; run? };

  // node-oriented descriptors
  provision?: ProvisionSpec;
  container?: "physical" | "logical";

  arbiter?: ArbiterSpec;
  coherence?: (caps: CapabilitySet) => Result<void, string[]>;
  reads?: { resolver?: boolean; historyStream?: boolean };
  lazy?: boolean;
};

export const KIND_REGISTRY = { node, 'text-kv': …, job, jobs, … }
  satisfies Record<Kind, KindManifest>;
```

`Kind` and `Value` derive from the registry, so a missing kind is a compile
error. There is no privileged kind, only a privileged shell and root position.
Adding a kind means: a registry entry, a `<kind>.manifest.ts`, and a
`Renderer`.

### The six capabilities

| Capability | Descriptor | Sync contract |
| --- | --- | --- |
| **OwnValue** | `ValueSpec` | LWW `value` by `updatedAt` |
| **Children** | `ChildrenSpec` | each child LWW'd independently |
| **Edges** | `TargetSpec` | LWW the edge; target untouched |
| **Derivation** | `SourceSpec` | never stored, synced, or in history |
| **Action** | `ActionSpec` | emits commands; effects are ordinary mutations |
| **Reads** | `{ resolver?, historyStream? }` | none (read-only) |

A new kind recomposes these. A new capability is a framework change, warranted
only by a sync, read, compute or write path none of the six has. **Action** is
the only imperative capability: it needs `idempotencyKey` + `confirm`, and is
built last.

**Descriptors**

- **`ValueSpec`** — own value shape, validation, renderer input.
- **`ChildrenSpec`** — `{ mode, allowedKinds, cardinality, validateChild, onCreate }`.
  `mode: template` (fixed core) `| open` (user-grown, always an allowlist).
  `cardinality` defaults to `'one'`. `onCreate` provisions a multi-Element draft
  at mint, per sub-field either copying a value (owned) or leaving it absent
  (delegated).
- **`TargetSpec`** — `{ scope, appearance?, allowedKinds?, valid? }`.
  `scope`: `internal` (an Element id) `| external` (`{ url }`). A link is always
  live and may break. `appearance`: `citation` `| end` (the target becomes
  another physical parent: `other-end`; detach ≠ delete). A reference frozen at a revision is not a
  link option; it belongs to the `approval` kind (describe).
- **`SourceSpec`** — `{ relation, reach }`: `children` / `ancestors` / `edges`
  × `direct` / `transitive`. `children/transitive` is a subtree rollup (the
  gather behind a lens); `ancestors/transitive` is inheritance, nearest first.
- **`ProvisionSpec`** — `{ trigger, target, idScheme }`: ensure exactly one
  Element exists at each target place under a deterministic id, so concurrent
  creates converge. Declarative, not `Action`.
- **`container`** — `physical` (membership by `parentId`, cascade-delete)
  `| logical` (membership by Edges, many, no cascade).
- **`ArbiterSpec` / `ValiditySpec`** — resolve a contending capability pair;
  decide when a frozen reference still counts.

Node behaviour decomposes into these: aggregation = Derivation over
`children/transitive`; a **lens** = that gather provisioned at every level;
inheritance = Derivation over `ancestors/transitive`; membership = `container`.

### Earning a kind

A kind exists iff it composes non-trivial behaviour from the six capabilities,
or the app must find its Elements reliably by kind (`person`, chrome).

- `number-kv` (OwnValue + thresholds) and `jobs` (Derivation + Provision) earn
  kinds.
- `pump`, `vessel`, `team` compose nothing: they are `Type Of` values on
  `node`. A capability-empty kind is the degeneration anti-pattern.
- Being an Edges target does not earn a kind.

Users mint instances and coin `Type Of` values; they never author kinds.
Reclassifying a domain label is a `Type Of` edit; changing a behavioural kind
is delete-and-recreate.

Capabilities interact in three places: **arbitration** (`OwnValue +
Derivation` = inherit-unless-override, needs an `arbiter`), **validity**
(`coherence(caps)` rejects incoherent subsets, e.g. `Derivation +
historyStream`), and **identity** (`kind` is the one match key).

### Config is Elements

A field's secondary values (units, decimals, ranges, thresholds, options,
staleness) are **child Elements**, each minted from its own kind, editable,
history-tracked and LWW'd. There is no `config` blob. A Definition's config is
its child subtree in the `library` tree.

- **Config sub-fields are ordinary field kinds.** Units is an `enum-kv`,
  decimals a `number-kv`, `multiline` a `flag`, options a `string-list`. A
  kind's config schema is its `ChildrenSpec` over those kinds
  (`configSchema.ts`). `ValueSpec` carries only the own value.
- **One object-valued residue: `compound`.** `number-kv`'s thresholds
  `{LL, L, H, HH}` are one atomic `compound` sub-field, because the values
  co-vary and a torn merge (`L > H`) would be dangerous. Everything else is an
  independent scalar.
- **Locking** is structural only: `kind` immutability, and `template` presence
  (the core minted by `onCreate`, not removable). Who may change a value is
  access and approval (*People, positions and access*), not a property of the
  value.
- **Disposition** per sub-field: **owned** (copied at mint; Definition edits do
  not propagate) or **delegated** (absent at mint, read live). Every Phase 1
  config sub-field is read live from the Definition.
- **Renderers read sub-fields directly** as reactive signals. No derived
  config object is persisted.
- **Validation is advisory** for decomposed config: a tear under concurrent
  offline edits is allowed, flagged and revertible. Cross-field rules
  (`default ∈ options`, `currency ⇒ currencyCode`, the threshold chain) belong
  to the kind and run on every write.
- **Termination.** Each sub-field is a strictly smaller kind than its parent,
  down to one with no config. The recursion cannot cycle.

### The cascade — one arbiter, three jobs

`inherit-unless-override`: an own value shadows; when absent, the element
delegates to the nearest ancestor with a value (Derivation over
`ancestors/transitive`). One arbiter serves:

1. **Business value inheritance** down the asset tree (criticality, rating).
2. **Definition specificity** — general → narrow → instance; a narrow
   Definition stores only its overrides.
3. **App → org → person settings** — the pack, then the organisation's
   (vocabulary), then the person's (views, display style), each layer's
   settings being Fields on a Node. Positions, teams and roles hold none.

Config and settings file in **Library / overlay** history, never business
history. A Definition's **meaning is forked, never mutated**: changing it mints
a new id, and existing instances stay bound to the one they were minted from
until someone moves them (*The Library → Convergence*). Corrections that leave
the meaning intact (its name, an added option) are written in place.
`definitionId` is the version; migration is a deliberate act, never a runner.

The traversal (`gatherAncestors`) is built. **Next:** the arbiter honouring
`disposition` (ISSUES #22).

### Reach — saying which things

Decided 2026-12-10; partly built. A **reach** names a set of Elements in the
user's own words. The same four serve every feature that has to say *which
things*: one vocabulary for people to learn, one matcher to build, one rule
for which reach wins. It is the product's query language.

| Scope | The user's words | Matches by |
| --- | --- | --- |
| `element` | just this one | the Element's id |
| `subtree` | everything under here | a node id; its descendants |
| `definition` | everywhere this fact appears | `definitionId` |
| `type` | everything of this type | a `Type Of` value; offered only where one is filled |

- **Combining.** `subtree` narrows `definition` or `type` ("Serial Number,
  under Plant Room 2"). Nothing else combines.
- **Specificity**, when several reaches in one layer match: `element`, then
  `definition`/`type` within a `subtree`, then `definition`/`type`, then
  `subtree`.
- **Live.** A reach matches whatever fits it *now*: a rule made once applies
  to things added next year, and to a thing deleted and made again (all but
  `element`, ISSUES #81).
- **Lacking** (describe). A reach plus *lacks this fact type* matches the
  things in scope with no live Field of that Definition. This is how gaps are
  found (*Required facts* below).
- **One matcher**, `matches(reach, element)`: a pure read over `id`, the
  ancestors (`gatherAncestors`), `definitionId` and the classifier Field.
  Every consumer calls it; none restates it.

A reach says *which things*; each consumer adds *what then*:

| Consumer | The reach selects | Adds | Status |
| --- | --- | --- | --- |
| View rules (*Views*) | what a rule arranges | a declaration: position, group, hidden, highlight | decided |
| Lens sources (*Lenses → Anatomy*) | what a gathered lens holds | what it shows, filters | `subtree` + kind built |
| Gap reports | things owed a fact | *lacks*: the fact type | decided |
| Approval rules | edits that wait for an approver | which property: value, name, structure, config | later |
| Alert subscriptions | alerts that reach a person | how urgent, which channel | later |
| Confidential marks | facts that are restricted | — (`definition` only) | later |
| Held places | what a device holds in full | — (`subtree` only) | later |

**Required facts are a reach, not a lock.** Decided 2026-12-10 (ISSUES #75).
"Every physical thing has a Supplier" is met in two ways, and neither is
enforced. A type's bundle adds the fact at birth (LATER → *`typeOf` →
suggested-fields service*). A **gap report** lists every thing still missing
it: a lens whose source is a reach plus *lacks Supplier*. Deleting the fact
doesn't escape the requirement; the thing reappears on the report. Management
sets the standard and the product makes the gap visible, never blocking a save
(PRD principles 3 and 12).

### Populations are typed trees

`treeType` is a routing tag, not a navigational partition. There is one tree
and one navigation. The tag selects audit log and sync policy:

| `treeType` | Contents | History | Sync |
| --- | --- | --- | --- |
| `business` | assets, fields, jobs, logs, the org tree, app chrome | business | shared, LWW |
| `library` | Definitions + config subtrees, Library chrome | Library | shared, LWW |
| `config` | org / person settings, views | overlay | shared |
| `view-state` | expansion (`uiPrefs`) | none | device-local |

Views layer in at read time through one chokepoint,
`effectiveChildren(node, viewer)`, and are never written into the Elements
they arrange (*Views*). **Next:** the view resolution (ISSUES #19).

### ElementHistory Entity

Immutable, append-only audit of tracked Element changes: `value`, `name`,
`subtitle`, `parentId` (a move), `siblingOrder`, `definitionId` (a migration,
*The Library → Convergence*), and create/delete. `kind` is immutable, so never
logged.

**Append-only means grow-only.** Every append has a unique id, and two clients
merge by union. `rev` is a per-client sequence, so two offline edits can share
a `rev`; display order is `(rev, updatedAt, id)`.

| Field | Type | Required | Description | Constraints |
| --- | --- | --- | --- | --- |
| id | string | Yes | Primary key | `${elementId}:${rev}:${random}` |
| elementId | string (UUID) | Yes | The changed Element | — |
| parentId | string (UUID) \| null | Yes | Canonical parent at time of change | — |
| kind | string | Yes | Matches `Element.kind` | — |
| action | enum | Yes | What happened | `"create"` \| `"update"` \| `"delete"` \| `"observe"` (a reading taken unchanged, *Readings*) \| `"strike"` (*Striking an entry*) |
| property | enum | Yes | Which property changed | `"value"` \| `"name"` \| `"subtitle"` \| `"parentId"` \| `"siblingOrder"` \| `"definitionId"` |
| prevValue | JSON \| null | Cond. | Prior value | Shape per property |
| newValue | JSON \| null | Cond. | New value | Shape per property |
| updatedBy | string | Yes | Editor's person id | — |
| updatedAt | timestamp | Yes | When (epoch ms) | Client-assigned |
| rev | number | Yes | Per-client sequence per element | 0 on create; not unique across clients |
| note | string \| null | No | What the act was, where the values alone don't say | Written by convergence ("moved from *Pressure (psi)* to *Pressure (bar)*"); a strike's reason |
| targetId | string \| null | No | The history row this row is about | Set by `strike`; an additive column (describe) |

`name`, `subtitle`, `parentId`, `definitionId` → `string | null`; `siblingOrder` → `number`;
`value` → the kind's value shape, preserved exactly so any revision can be
restored.

### Indexes & relationships

- `elements`: by `parentId`, `updatedAt`, `kind`, `definitionId`, `treeType`.
- `elementHistory`: by `elementId`, `updatedAt`, `parentId`.
- `imageBlobs`: by `blobId`.
- An Element has 0..1 canonical parent and 0..n children. A field-like instance
  references 0..1 Definition. An image value references one `imageBlobs` row.

### Examples

```json
{ "id": "550e…0001", "kind": "node", "name": "Main HVAC Unit",
  "subtitle": "Building A Primary Cooling", "value": null, "parentId": null,
  "siblingOrder": 0, "treeType": "business", "definitionId": null,
  "updatedBy": "p_dana", "updatedAt": 1709856000000, "deletedAt": null }

{ "id": "660e…0004", "kind": "text-kv", "name": "Serial Number",
  "subtitle": null, "value": "HVAC-2024-001", "parentId": "550e…0001",
  "siblingOrder": 0, "treeType": "business", "definitionId": "fd_serial_number",
  "updatedBy": "p_dana", "updatedAt": 1709856000000, "deletedAt": null }
```

```json
{ "id": "660e…0004:1:k3x9", "elementId": "660e…0004", "parentId": "550e…0001",
  "kind": "text-kv", "action": "update", "property": "value",
  "prevValue": "HVAC-2024-001", "newValue": "HVAC-2025-002",
  "updatedBy": "p_dana", "updatedAt": 1709942400000, "rev": 1 }
```

### Graph features (describe)

The capability model already expresses these; their build is deferred
(LATER.md). Each is an additive column, never a migration.

- **Other ends (`virtualParents`)** — Edges with `appearance: end`. One
  canonical `parentId` plus further physical parents, each `{ parentId,
  siblingOrder }`, for things with more than one real end (hoses, cables,
  harnesses). Consumed by `other-end`. Lists and collections are not ends:
  they are `picked-lens` (ELEMENT-MODEL).
- **Reference edges (`references`)** — one-way `depends-on` links, needed the
  first time a value is computed from other elements.

---

## Storage Architecture

### Storage Abstraction

Components depend on domain service interfaces, never on a storage backend.
Stores: `elements` (every `treeType`), `elementHistory`, `imageBlobs`. Every
operation persists to IndexedDB (Dexie) first; Firestore is a sync mirror.

### Sync Strategy

- **Bidirectional, push-first**: local changes are pushed, then remote changes
  pulled.
- **Last-Write-Wins** on `updatedAt` (client-assigned).
- **Full collection sync** on startup; **delta sync** (changes since last sync)
  every 10 minutes and on the `online` event.
- **Sync queue**: local writes enqueue and process sequentially; failures are
  marked for retry and retried silently.
- **Routed by `treeType`** (see *Populations are typed trees*).
- **A pull is additive.** Absence of a row on the server never deletes it
  locally.

### Soft Deletion

Soft delete is the only delete. No client path removes an Element row.

- Deleting sets `deletedAt`; queries filter deleted rows by default.
- Children of a deleted parent are hidden by query, not cascade-deleted.
- Soft deletes sync as ordinary updates.
- Undo within the snackbar window; a deleted Field is restorable from its
  node's details. Deleted nodes are recoverable only in the cloud database.

Purging a row is a deferred admin capability. Resetting a development client
(`window.__wipeLocal()`) is a local act, not a data-model feature.

### Attribution

Every write stamps `updatedBy` with the current person's id (see *Who you
are*). `"localUser"` is the fallback while no person is chosen (ISSUES #62);
`"appDeveloper"` marks app-written rows (seeds).

---

## The Shell

### Screens

- **ROOT** — the root list, then the root CreateNodeButton. Order by
  `siblingOrder`: My Maintenance App (−2), Field Library (−1), business roots
  (0…). Empty state: "Create a new asset to get started".
- **BRANCH** — one Node in `isParent` at top, its children indented
  (`--child-indent`) below.

The FSM is the navigation model; there are no URLs.

### Core components

- **TreeNode** — NodeHeader (NodeTitle, NodeSubtitle, ⋮ details toggle,
  card chevron) and DataCard. One renderer for every node at every depth.
- **DataCard** — FieldList, AddFieldSurface, Node Details. Content-aware
  expand/collapse animation (IMPLEMENTATION → DataCard Animation).
- **DataField** — a row: label, the kind's Renderer, details chevron.
- **DataFieldDetails** — the Field's bands (see *Field Details*).
- **AddFieldSurface** — see *The Add Surface*.
- **UpButton** — on the `isParent` node; walks `parentId`, or to ROOT from a
  root.
- **Breadcrumbs** — the canonical address of the current node.
- **CreateNodeButton** — root and child variants (see *Node creation*).
- **Snackbar** — see *Snackbar & Undo*.
- **CurrentPersonBadge** — see *Who you are*.

### Manifest → chrome (one-way entailment)

Chrome is never an Element. Every affordance is derived from the kind's
manifest:

| Affordance | Entailed by | Stored as |
| --- | --- | --- |
| Up button | `re-root` + own `parentId` | nothing |
| Expand chevron | has children | device-local view state |
| Breadcrumb | `parentId` walk | nothing |
| Add surface | `Children(open)` + child kinds' `mintVia` | nothing |
| Field Details bands | the kind's capabilities (see *Field Details*) | config Elements |

The entailment runs one way: a renderer reads the manifest; nothing is inferred
from data. Chrome kinds (`library`, `definitions`, `kinds`, `app`,
`app-section`, `account`) draw no Data Card, rename, delete or provisioned
lenses — by entailment, not by permission checks (`isChromeKind`).

**Layout is entailed by value shape.** A kind declares one of `scalar | block |
stream | composite`: `scalar` renders inline with a centred chevron; `block` is
tall with the chevron pinned top; `composite` draws its own structure and
suppresses the label. A kind never declares layout. A new shape must carry a
distinct arrangement rule (`stream` has none yet — ISSUES #27).

### Navigation

- **Down** — tap a child node: it becomes `isParent`.
- **Up** — the UpButton: to the parent's `isParent`, or ROOT.
- **Reveal** — show an element where it already lives: bring its owner into
  view, open the card, centre the row, flash it once. The only way to navigate
  to a Field. A link's `→` always reveals, whatever the target's kind. The
  flash is ephemeral; the card expansion it causes persists as ordinary view
  state.

### Canonical element address

Segments are element names joined by ` / `, root first:

```
Node / sub-Node / Field              the element
Node / … / Field.value               its value
Node / … / Field/config.units        a config sub-field's value
Node / … / Field/config.options[]    an array-valued config sub-field
```

Only the `A / B / C` join is built, for display (breadcrumbs, reveal, link
values). The `.value`, `/config` and `[]` terminals are reserved; nothing
parses an address. A name is not an identity: anywhere a target is named, show
enough address to disambiguate. In a one-row space (a link's value), that is
the nearest ancestor plus the name, with the full address as tooltip.

---

## Nodes

### TreeNode States

- **isRoot** — on ROOT. Full width, no Up, tap to navigate.
- **isParent** — top of BRANCH. Up button, full card, children below.
- **isChild** — under the parent. Indented, full card, tap to navigate.
- **isUnderConstruction** — a new node with in-place Name and Subtitle inputs,
  in the CreateNodeButton's position.

Transitions: isRoot → isParent; isChild → isParent; isParent → parent's
isParent or ROOT; isUnderConstruction → isRoot or isChild.

DataCard `isExpanded` and Field `isMetadataExpanded` persist per person, per
device (see *Personal view state*).

### Node creation

- **CreateNodeButton.** Root variant: a full-width button at the end of ROOT
  ("Create New Asset"). Child variant: one button below the children, in the
  indent gutter ("Create New Sub-Asset Here"). The new node appends.
- **The picker offers what's already here.** Beside the admitted kinds, it
  lists the `Type Of` values the siblings carry, most used first. Picking one
  labels the button ("+ Add Team") and seeds `Type Of` into the draft. Picking
  a non-`node` kind labels it after the kind ("+ Add Person").
- **Construction.** Name is required; Subtitle optional. Enter creates, Escape
  cancels.
- **Create is the one batch.** Nothing is written until Create: then the node,
  then its construction defaults (unfilled), sequentially. Cancel leaves
  nothing. A failure partway leaves a valid node missing some defaults; the
  write is deferred, not atomic.
- **Construction defaults** come from the active pack's `constructionDefaults`
  binding: `Type Of`, `Description` (multiline), `Tags`. Once minted they are
  ordinary Fields.

### Node rename

Double-tap the title (or subtitle) of the `isParent` card. A child card cannot
be renamed: its first tap navigates. Renames are logged and propagate to every link's
rendered address. A Field is renamed through **Change…** (*The Library →
Convergence*).

### Node Details

Toggled by the header's ⋮. Bands:

- **Linked from** — only when something links here: every live
  `internal-link` targeting this node, grouped by link label (A–Z), owners A–Z
  ("**Role** ← Alex Moreau, Dana Okafor"). Each owner reveals on tap. Read by
  `linksTo(id)`, a scan.
- **Node Tools** — *Deleted fields* (only when there are any; each restorable)
  and **Delete Asset**.

### Node deletion

Delete Asset soft-deletes the node at once, raises an Undo snackbar, and
navigates to the parent. Descendants are hidden by query. The history row is
written on the snackbar's `onExpire` (see *Undo semantics*).

---

## Fields

### DataField States

- **isEditing** — the value is an active input. Component-local.
- **isMetadataExpanded** — details open. Persisted per person.
- **isUnfilled** — `value === null`. Derived, never stored. Drawn as a muted
  label so a card's labels read as a list of what is owed.

### Editing

- Double-tap a row to edit its value; double-tap again (or Enter) saves;
  tapping outside or Escape cancels. Starting an edit cancels any other.
- A save raises "Field updated" with Undo. Saving a value unchanged is a
  no-op and writes nothing, except on a reading (*Readings*).
- A link value follows on single tap and edits on double-tap.

### Readings

Decided 2026-12-10; not built. Some facts are **taken**, not just set: a
pressure, a level, a pass/fail check. Taking one again and finding it
unchanged is a real event ("checked, still fine"), and an inspection depends
on it being recorded. A **reading** is a Field whose kind records
**observations**, not only changes. Which kinds are readings, and how many it
takes, is ELEMENT-MODEL's business; the behaviour below is the same for all of
them.

- **Chosen when the Definition is authored**, by picking a reading kind in
  the Kind band. It is a property of what the fact *is* (an operating
  pressure, not a rated one), never a setting. A Definition authored as the
  wrong one is fixed by convergence (*The Library → Convergence → Change…*),
  since `kind` is immutable.
- **Every deliberate save is an observation**, changed or not. The gesture is
  the ordinary edit: double-tap, look, and commit (double-tap again or Enter)
  with the value untouched. Tapping outside and Escape still cancel, so
  nothing is recorded by accident. No new control on the row.
- **The snackbar says what happened**: *Confirmed — still 140 psi* for an
  unchanged save, *Field updated* for a changed one, each with Undo. As with
  deletes, the history row is written on `onExpire`, so Undo simply cancels it
  (*Undo semantics*).
- **History shows observations**: an unchanged one is a row of its own
  (*✓ 140 psi — confirmed by Dana, 3 Dec*), never hidden as a duplicate of
  the live value, and never offered as a revert target. `ElementHistory`
  records it as `action: "observe"`, `property: "value"`, `prevValue ===
  newValue`.
- **Freshness belongs to readings.** A reading's age is the time since its
  last observation, changed or not; nothing else about the Field (a rename, a
  restore, an arrangement, a migration) resets it (ISSUES #80). An expected
  interval, if the Definition sets one, turns an old reading **stale**.
- **Offline**: two people confirming the same reading both append; history
  merges by union and both observations stand. The value itself stays
  last-write-wins.
- **Everything else is unchanged.** A Field that is not a reading keeps the
  no-op: an unchanged save writes nothing and says nothing.

### Striking an entry

Decided 2026-12-10; not built. History is never edited, and a value found
later to be wrong is never erased: it is **struck**. Kept, legible, struck
through, with a reason.

- **Who.** The person who recorded the entry: whoever made a mistake is best
  placed to fix it, as in regulated paper records (one line through,
  initials, date, reason). And an Owner, for anyone's entry, just in case.
- **The act.** *Strike…* in the entry's own row in Field History, a reason
  required, then confirmed. Never a gesture on the value row: the snackbar's
  Undo stays the remedy for what is caught at once, and a strike is for what
  is found later.
- **Stored** as an appended `ElementHistory` row: `action: "strike"`,
  `targetId` the struck row's id, `note` the reason. It merges by union like
  every history row. A strike is undone by striking the strike.
- **Shown** struck through, with the reason and who struck it beneath. Never
  hidden, never offered as a revert target.
- **Effects.** Struck rows drop out of everything that reads values: charts,
  reports, alerts, freshness. Striking the entry that set the live value also
  writes the last unstruck value back, as an ordinary update. For a reading,
  freshness then runs from the last unstruck observation, so the fact goes
  honestly stale: there is no good reading until someone takes one.
- **Three kinds of wrong, three remedies.** A wrong value is struck. A wrong
  meaning is converged (*The Library → Convergence → Change…*). A thing in
  the wrong place is moved.
- **One shape for judgements.** A denied approval, and later a sign-off, are
  the same kind of row: appended, about another row, with a reason (LATER →
  *Verdicts: rows about rows*).

### Field Details

The Field's own card, drawn by the shared band renderer (`DetailBands`). Which
bands exist is entailed by the kind:

| Band | Entailed by | Holds |
| --- | --- | --- |
| **History** | tracked OwnValue / `Reads.historyStream` | the value audit; restore an earlier value |
| **Config** | `Children` (config sub-fields) | what the field means: units, thresholds, options |
| **Tools** | always | actions on the field (Delete) |

One band per source of content: data, value over time, actions. A fourth must
draw on a capability the three don't. A kind without config has no Config band
(`external-link`); a Derivation kind has no History. Bands stack inside the
Field's chevron, each with its own heading-chevron, in the order History →
Config → Tools, open state persisted per person.

**Config is resolved, not owned.** Every Phase 1 config sub-field is delegated,
so Config shows the Definition's values: a ghosted value plus a source chip
naming where it came from. That is the first of two states one widget will
draw:

| State | Reads as | Built |
| --- | --- | --- |
| **delegated** | ghosted value + source chip | yes |
| **shadowing** | solid value + `⟨this node⟩` + revert | needs the arbiter |

"This value is delegated" is read from the manifest, never inferred from a
null.

**The band is a view.** Changing what a Field means, or what it is called,
starts from **Change…** at the foot of the band (*The Library →
Convergence*).

### Deletion & restore

Delete in Tools soft-deletes the Field and raises Undo. The `delete` history
row (`property: "value"`, `newValue: null`) is written on `onExpire`. Deleted
Fields list under their node's *Node Tools → Deleted fields* and can be
restored there (restored order — ISSUES #56).

### Field reordering

Not built. **Next:** choose the gesture. It cannot use the row's chevron,
which is the Details toggle. It commits as a rule in the viewer's view, never
as a `siblingOrder` write (*Views → Moving*). The same gesture will later order
construction defaults in the `config` tree.

### Phase 1 field kinds

Specified per kind in **ELEMENT-MODEL.md**:

- `text-kv` — text, optional multiline
- `enum-kv` — one of a list of options, optional "other"
- `number-kv` — number with units, format, nominal value or range, thresholds,
  freshness
- `single-image` — one image with caption
- `internal-link` — a pointer to another Element, picked by search
- `external-link` — a URL

`flag` (boolean), `string-list` and `compound` are minted only as config
(`mintVia: 'config-only'`). **Next:** `single-image` splits into `image` +
`image-with-caption`, the caption becoming a sibling `text-kv` with its own
history (ELEMENT-MODEL → `image`).

---

## The Add Surface

The DataCard's create affordance, at the bottom of the FieldList. It renders
iff the node's kind composes `Children(open)` and admits at least one
field-like kind (`allowedChildKinds(kind) ∩ FIELD_KINDS`).

It is a Field row that has not decided what it is yet, drawn by the same row
shell as a persisted Field:

|  | glyph | name slot | value slot | bands |
| --- | --- | --- | --- | --- |
| **persisted** | ▸ | static label | the kind's Renderer | History · Config · Tools |
| **Add Surface** | ＋ | name input | the draft kind's Renderer | Config · Kind · Tools |

The Add Surface is not a kind: nothing about it is stored.

### The row

- **＋** sits in the chevron column and toggles the bands.
- **Name input** at rest in the label column, unboxed; placeholder `Add Field`
  in a darker-than-placeholder tone. Max 50 chars, trimmed, non-empty. Sizes to
  its content inside the shared label track.
- **Value slot** is the draft kind's real Renderer in `pendingMode`, buffering
  edits.
- **The draft starts as `text-kv`.** Name, then Create, mints an empty text
  Field.
- A kind that hides its label once persisted (`single-image`) still shows the
  name input while drafting.

### The bands

Config and Tools have no heading or chevron; Kind has both.

- **Config** — the draft kind's config rows (see *Authoring a Definition*).
  The first row is a **memo** (`authoringMemo`) naming the kind being created.
- **Kind** — one row per admitted kind. Selecting sets the draft's kind and
  marks it selected; the name and value survive, the config resets. Expanding a
  kind lists its Library Definitions by name (a gather on `kind`, not a
  re-parenting). Picking a Definition fills the name and shows its config
  read-only.
- **Tools** — Create, Cancel.

### Authoring a Definition

A Definition holds an ephemeral draft until Create, because it must be coherent
at birth: a `number-kv` with no units is meaningless, not incomplete.

**Config is one flat list of rows, one per knob**, in schema order. Variation
comes from data, never from a per-kind component:

- `visibleWhen` shows a row only when another value calls for it.
- `members` expands the `compound` thresholds into sibling rows
  (`Threshold LL` … `Threshold HH`).

A category that matters goes in the sub-field's label. Grouping config is a
spec change (LATER → *Config authoring: progressive disclosure*).

```
＋ [ Discharge Pressure ]   [ 145 ] psi
     Creating a Number field — pick a different Kind below to change that
     Units symbol      psi
     Decimals          1
     Nominal min       120
     Nominal max       160
     Threshold LL      —
     Threshold HH      —
     Refresh seconds   —
   ▾ KIND
       ▸ Text
       ▾ Number  ●
           Pressure
           Hours Run
       ▸ Enum   ▸ Image
     Create   Cancel
```

Validation has two layers: a single sub-field's own guard, and the kind's
cross-field rules (`enum-kv.options` non-empty, `number-kv` units, `default ∈
options`, `currency ⇒ currencyCode`, `LL ≤ L ≤ nominalMin ≤ nominalMax ≤ H ≤
HH`, or the equivalent chain around `nominalValue ± tolerance`). Create is
disabled while anything blocks it. No kind has a bespoke authoring form.

### Committing

- **Authoring** (a name typed, no Definition picked) — writes the Definition
  and its config subtree, then mints one instance from it.
- **Picking** (a Definition chosen) — mints the instance only.

The value slot rides along as the initial value; if empty and the Definition
has a `default`, that fills instead. The Field lands at the bottom
(`siblingOrder` = last + 1) and the surface returns to rest, raising "Field
added".

**Cancel** discards the draft. **Collapsing does not**: a collapsed row keeps
its name and value. A row holding a draft wears the under-construction tint,
open or closed. The draft is in memory only.

Duplicate Definitions are expected. The only brake on coining one is that
picking an existing one is fewer taps; convergence tidies up afterwards (*The
Library → Convergence*).

### Next

- **Search**: typing a name searches the Library first and lists Definitions
  with similar names above Create — the coin-time half of *Convergence*
  (LATER → *Search-to-pick*).
- **Keyboard**: arrow navigation within the bands (see *Keyboard & Accessibility*).

---

## The Library

### Definitions

Three layers, each the precondition for the next:

```
kind manifest           code: Renderer + capabilities + descriptors (dev-owned)
  └── FieldDefinition   library-tree Element; kind = what it defines; config = child Elements
       └── DataField    Element on a node: + value + definitionId
```

- An instance's `kind` is its Definition's. Its `name` is snapshotted at mint.
  It reads config live from the Definition.
- **What identifies a Definition**: a root (`parentId: null`) of the `library`
  tree whose `kind` is field-like. Identity rides on position, so Definitions
  cannot be grouped under folders.
- "Template" is reserved for a future set of Definitions applied together.

### One Library per organisation

An **organisation** is one deployment: one tree, one Library, one set of
people. Everyone in it (staff, contractors, guests) is a person in that
organisation, told apart by fields and access, never by a second organisation.

The Library is the `library` tree, shared through sync. Authoring is
contributing: a new Definition appears in every client's Kind band on its next
pull. No private/public scope, no moderation. Labels need not be unique.
Whatever a user authors is visible to everyone in the organisation (surfacing
that is a UX item in ISSUES). Definitions travel between organisations only by
export and import (LATER → *Definition Packs*), never through a shared
Library.

### Storage

- Definitions are Elements with `treeType: library`; they sync, history-track
  and revert like any Element. User-authored ones enqueue normally.
- **Seeds** (the pack) are written client-side on first run, idempotent by seed
  version, and **bypass the sync queue**: they are identical per client. Stable
  ids let code reference them by constant (`DEFINITION_IDS`).

### The Library surface

Seeded chrome Elements (`treeType: library`, constant ids):

- **`library`** — the `Field Library` root, `parentId: null`,
  `siblingOrder: -1`. ROOT admits it by kind.
- **`definitions`** — *Field Definitions*, a lens child.
- **`kinds`** — *Kinds*, a lens child.
- **`similar`** — *Similar*, a lens child (*Convergence*; not built).

They are kinds so that provisioned lenses never attach, chrome entailment
removes delete/rename/add, and Definition identity excludes them.

**Gathers** (pure reads, hardcoded for v1 — ISSUES #30):

- *Field Definitions* — every live field-like Definition, sorted by `name`.
  Policy Definitions (`fd_logbook_policy`) are excluded.
- *Kinds* — from the registry, not storage: each admitted field kind with its
  config schema and defaults.

### Previews

**A Definition** draws as a Node row (name; id as subtitle until Definitions
carry a description — ISSUES #47) over a one-field card holding a **live**
instance: the kind's Renderer in `pendingMode` over local state. It validates
and shows threshold states, and nothing reaches the command bus, storage,
history or sync. A manifest may declare `previewSeed(config)` for the opening
value (`enum-kv`: its first option). Details bands are present: History
(empty), Config (**schema-complete**: every knob, `—` where unset; display-only,
no Element created), Tools (the id, a disabled Delete).

**A Kind** draws as a live instance above the same live config rows the Add
Surface authors with, seeded from `defaultConfig()`. Turning a knob re-renders
the instance. No Details bands and no memo: a kind is an archetype, not an
object.

### Convergence

Cheap coining makes duplicates (*The Add Surface*); convergence is the other
half of that bargain. Three situations meet on one surface:

| Situation | Compared | Usual outcome |
| --- | --- | --- |
| Two Definitions for one fact ("Belt Tension" twice) | A and B | merge B into A |
| A Definition whose meaning was wrong (psi, should be bar) | A and a successor A′ | fork, then migrate |
| One fact called different things in different places | a Definition and its Fields' labels | pick a name, apply it here or everywhere |

**Converging is ordinary editing**: anyone who may edit may converge. Nobody
is stopped from coining again; convergence is how that freedom stays tidy. The
one exception is a **Standard** Definition: only a Steward may correct, rename,
retire or merge it away, and it is the default survivor in any group it is in
(*Access and house standards*).

It runs in four steps, all in the tree's own patterns: a lens, a re-root,
cards, bands, Tools and the Undo snackbar. No new surface type.

**1. Notice.**

- **At coin time** — the Add Surface's name slot lists Definitions with
  similar names above Create (*The Add Surface → Next*).
- **Similar** — the Library's third lens child. It gathers live Definitions
  into groups by similar name, one row per group (the name, then
  `3 definitions · 17 fields`). v1 similarity: names equal after normalising
  case, spacing, punctuation and a trailing *s*. A pure read, like its
  siblings. Pairs marked *not the same* (below) don't group.

**2. Compare.** Tapping a group re-roots on it: its Definitions as child cards,
stacked (side-by-side, at phone width, is one above the next). Each is its
usual preview (*Previews*) plus a **Used by** band, the blast radius: the count,
then every bound Field grouped by node, each revealing on tap, drawn like
*Linked from*. A Field whose label differs from its Definition's name shows its
label.

**3. Act** — each Definition card's Tools:

- **Merge into…** — pick the survivor: a sibling in the group, or by search. A
  confirm row states the cost ("17 fields on 9 things move to *Belt Tension*;
  their values stay"). Committing migrates every bound Field, retires the
  merged Definition and raises Undo.
- **Rename everywhere** — sets the Definition's name and every bound Field's
  label, count first. A correction, so written in place.
- **Not the same as…** — records the pair as distinct, so they stop grouping.
  They coexist, told apart by description (ISSUES #47).
- Doing nothing is always allowed. A duplicate harms search, not the record.

**Change… — fork and migrate from a Field.** The foot of a Field's Config band
offers **Change…**, which asks for intent first:

- **Fix it for everyone** — a correction: the Definition's name, or an
  addition (a new enum option). Written in place on the Definition, so every
  Field follows (config is read live).
- **It means something else** — anything else: units, ranges, decimals, a
  removed option. Opens the Add Surface's authoring rows, prefilled from the
  current Definition. Create mints the successor, then asks where it applies:
  **this Field only** or **all N Fields** (the count shown). The old Definition
  is retired once nothing is bound to it.
- **Rename this Field only** — writes the Field's label; the Definition is
  untouched. The drift then shows in *Used by* and *Similar*.

A Field never changes its Definition by being edited; only Change… does, on
purpose. Upstream propagation stays rejected.

**Migration** moves a Field to another Definition: it rewrites `definitionId`,
keeps `value`, and writes a `definitionId` history row whose `note` names both
Definitions. A value the new Definition reads differently (an option it lacks,
a number outside its range) stays as it was and shows the kind's usual
out-of-range or *other* state; nothing is dropped.

**Retiring** replaces deleting. A retired Definition carries a **Replaced by**
config sub-field (an `internal-link` to its survivor). It leaves pickers,
gathers and *Similar*, and still resolves for history and for any Field left
bound to it. Hard delete stays admin-only, in Firestore (`deletedAt`; no client
path sets it).

**4. Trail.** Every act is history: in the Library history (a Definition
corrected, renamed, retired, and what replaced it) and on each moved Field
(the migration row and its note). Undo covers the snackbar window; after that,
a merge is reversed by merging back.

**Nodes** (Next). The same four steps for things, because people will create
one thing twice: the hose made under the pump and again under the cylinder.

- *Notice*: two live nodes with the same value on an identifying Definition
  (Serial Number; equal after normalising), or the same name and `Type Of`
  under one parent. Gathered by a *Similar things* lens beside the
  organisation's tree, same shape as the Library's.
- *Compare*: the two cards stacked, with their fields, children and *Linked
  from*.
- *Act*: **Merge into…** moves the duplicate's children, jobs, log entries
  and the fields the survivor lacks; a field both carry keeps the survivor's
  value. The duplicate is retired (soft-deleted, with a *Replaced by* link),
  so a differing value stays readable on it, and links to it follow *Replaced
  by*. **Keep its place as another end** adds the duplicate's parent as an
  Other End (`other-end`): two half-recorded hoses become one hose with both
  ends. **Not the same as…** as for Definitions.

**Next:** converting values while migrating (a unit factor, an option map);
wider similarity (edit distance, same units); "not the same" undone from the
group.

### The starter pack

A bundled Definition Pack, compiled in (`src/data/packs/defaultPack.ts`, the
authoritative list): Definitions (`updatedBy: "appDeveloper"`) plus bindings.

- **33 rows.** 32 field Definitions: identity and description, maintenance and
  service, fluids and spares, nameplate values, `Email`, and three links
  (`Linked Doc`, `Role`, `Approver`). One policy Definition: `Logbook Policy`,
  bound by every provisioned Logbook. Kinds used: `text-kv`, `enum-kv`,
  `number-kv`, `single-image`, `internal-link`, `logbook`. Dates are `text-kv`
  ISO strings.
- **Bindings**, read through resolver functions:
  - `classifier` — `Type Of`, the field whose value says what a thing is.
  - `constructionDefaults` — `Type Of`, `Description`, `Tags`.
  - `lensPolicies` — lens kind → policy Definition (`logbook` →
    `fd_logbook_policy`).
  - `lensNames` — lens kind → container name (`Jobs`, `Logbook`).

Loading packs from a file, an org layer or an upload is deferred (LATER →
*Definition Packs*).

---

## My Maintenance App & People

### The area

**My Maintenance App** is a chrome root at `siblingOrder: -2`
(`treeType: business`, bootstrap population `app-chrome`):

| Row | Kind | What it is |
| --- | --- | --- |
| **App Settings** | `app-section` | Placeholder; the future home of the `config` tree. |
| **Account** | `account` | Who you are, a link to your person record, switch person. Sign-in and sign-out are drawn disabled: auth is design-only. |
| **Organisation** | `org` | Seeded once (`ensure` mode), then the organisation's own tree. |
| **Views** | `views` | Every view, the current one marked; where views are used, forked and switched (*Views*). Not built. |

### People, positions and access

- **A person is a `person` Element.** It is the identity anchor: the switcher
  lists people, `updatedBy` names one, per-person view state is keyed by one.
  Everything else about a person is ordinary fields and position in the tree.
- **A team is a node** wherever the organisation puts it.
- **Roles, in the loose sense, are content.** Duties, qualifications and
  appointments are ordinary nodes, fields and links. Today the pack's `Role`
  link and the demo's Roles node stand in; both are reworked when positions
  land.
- **Approval is groundwork.** The pack's `Approver` link can sit on anything;
  nothing resolves or enforces it.
- **Only the organisation and the person hold settings.**

**Next** (planned as People slice II; LATER → *Positions, access and approval*):

- **`position`** — a seat in the org: `Reports To` another position, `Held by`
  a person, may be vacant; one holder usual, not enforced.
- **Access** — see *Access and house standards* below.
- **Approval follows the seat.** An edit may need approval by the holder of
  the position yours `Reports To`, if that position holds the approval grant,
  given by the position above it. A pending edit is not held back: it is
  written and synced at once, marked pending by its history; approval commits
  it, and denial reverts it, as a strike with the reason *denied*. No answer
  by the deadline passes it up the reporting line rather than reverting it.
  **Only decisions wait** (a limit, a name, the structure, a Standard, a job
  closed): a reading records what was seen, and is countersigned, never
  denied (*Readings*). Routing rules are reaches (*Reach*). LATER → *Change
  approval — intent*.

### Access and house standards

Decided 2026-12-09; not built (enforcement is its own slice, LATER →
*Positions, access and approval*). One level per person, set on the person,
default Contributor, separate from position. The levels are a ladder: each
includes everything below it.

| Level | Adds |
| --- | --- |
| **Viewer** | Reads everything, and every personal act: uses, forks and switches views; own lenses; display style. |
| **Contributor** | Edits the shared record: create, edit, delete, coin Definitions, converge. |
| **Steward** | Settles house standards (below). |
| **Owner** | People and access: adds people and their accounts, changes anyone's level, resets sign-in. The last Owner cannot be removed. |

**Personal is never permissioned.** Anything that changes only the viewer's
own arrangement is open to every level.

**Grants sit beside the ladder, not on it**: approval (above) and
confidential access (below). A grant adds a power without moving anyone up
the ladder.

**Confidential facts** (decided 2026-12-10; later). Personnel data is guarded,
not hidden:

- A Steward marks a Definition *Confidential*. Its Fields and their history
  live outside the shared record.
- **Who sees them:** the person they are about, signed in, on their own
  record; and a holder of the *Confidential* grant (an Owner, or whoever an
  Owner gives it to) while it is **active**. Holding the grant makes a person
  eligible. They activate it for a time, after a warning that says what they
  are about to see and that it is recorded; a band on every screen says so
  (*Confidential access · ends 15:30 · End now*); it ends by itself. Every
  activation is kept. It works from a phone like anything else.
- **Everyone else sees nothing**, not even that such a fact exists.
- **In the database.** Firestore rules guard whole documents, never part of
  one, so a confidential Field can't be a flag on a shared row. Every Field is
  already its own document, so confidential Fields and their history rows live
  in a collection of their own. Its rules allow access if the account is the
  subject's, or holds an activation whose `until` is later than
  `request.time`. Activations are written only by grant holders, with a capped
  length, so the server enforces the time limit and no client can extend it.
- **On the device** they are held in memory, never in IndexedDB, and dropped
  when the activation ends or the person signs out (a shared tablet must not
  keep them). So confidential facts need a connection: the one deliberate
  exception to offline (PRD §12). Search, roll-ups, reports and *Linked from*
  never see them, because the store they read never holds them.
- **What remains:** whoever administers the hosting project can read
  everything, as with any hosted application. That is a terms-of-service
  matter; end-to-end encryption is not planned.

**House standards** are the organisation's final say on what is shared, held
by Stewards. Settling must be one tap where the thing is, or nobody will do it:

- **Starting view** — the view a new person starts on (*Views*).
- **Words** — the organisation's vocabulary (PRD §9). Nobody has personal words.
- **Positions** — the seats and the reporting lines between them.
- **Standard** — a mark on a Definition, set and cleared in its Tools. A
  Standard Definition can be corrected, renamed, retired or merged away only
  by a Steward; it ranks first at coin time and wins in *Similar*. Anyone may
  still coin a look-alike; convergence brings it home.

No value is locked. A Standard is a mark, and what it protects is decided by
access, as *Config is Elements → Locking* requires. A finer mark (one config
sub-field, so the thresholds are the house's while the options grow) waits for
instances that can shadow config (LATER → *Standard below the Definition*).

### Who you are

- The current person is chosen, not authenticated, and remembered per device
  (`cmm:currentPerson`).
- A badge at the bottom of the screen shows the current person; tapping it
  lists people and switches immediately.
- Wherever an editor appears (history, deleted-by, "coined by"), the person's
  name is shown, never the id.

**Next: sign-in and accounts** (decided 2026-12-10; not built). You *are* your
account; nobody chooses whom to act as.

- **Accounts.** An Owner adds a person's account with a temporary password,
  changed at first sign-in, and resets it when someone is locked out. Each
  account maps to its `person` Element by a deterministic id.
- **A device nobody has signed in on** shows sign-in and nothing else. The
  organisation's record reaches a device only after sign-in, so the first
  launch needs a connection.
- **A new organisation** starts with *Create an organisation*: your name, its
  name, its packs. You become its first person and first Owner in one step.
- **People leave; they are not deleted.** Leaving disables the account,
  records the date and vacates the person's positions. The person stays, so
  history still names them. Deleting a person is for one made by mistake.
  Nobody can remove themselves; the last Owner is protected.
- **Attribution is checked.** `updatedBy` is stamped on the device, and
  history written offline arrives later, so the rules accept a pushed row
  only if its `updatedBy` is the signed-in account's person.
- **A departed person's device** wipes its local store when it next learns,
  online, that the account is disabled. Edits made offline after that are
  refused at push.
- **Shared devices.** Several people can be signed in on one device and
  switch quickly: a plant-room tablet passed round a shift. Today's chooser
  is where that grows from.
- **Names.** A person has a *Known as*, which may be a nickname if the
  organisation agrees; every attribution shows it. Erasing someone who asks
  to be forgotten replaces their name and identifying facts; history keeps
  the id and reads *Former colleague* (LATER → *Forgetting a person*).

### Views

Decided 2026-12-09; not built (PRD §10). A **view** is a named arrangement of
the record: order, groups, hidden and highlighted. Views are shared business
data and work like forks on GitHub: anyone can use any view by name, and
anyone can fork one, under a new name, to change it.

**A view is an Element**: kind `view`, `treeType: config`, on the shared sync
lane. Its `name` is the view's name ("Mechanical Bias", "Tequila Sunrise");
names need not be unique, and the author shows beside one. Only its author
changes it. Its children are config Elements, as everywhere:

- **Note** — a multiline `text-kv`: how it's arranged, who it suits.
- **Based on** — an `internal-link` to the view it was forked from; empty for
  a view started from creation order. Cycles are refused.
- **Rules** — one `view-rule` child per rule: a **scope**, which is a reach
  (*Reach — saying which things*), and a **declaration**.

| Declaration | Value |
| --- | --- |
| `position` | `top`, `bottom`, or a number in the `siblingOrder` space |
| `group` | a label: the section tag |
| `hidden` | flag |
| `highlight` | flag |

**Resolution** happens in `effectiveChildren(node, viewer)`, a pure read,
memoised per node:

1. **The chain.** The viewer's current view, then the view it is based on,
   and so on, then creation order. A fork is live: what its bases change
   reaches it, except where it says otherwise.
2. **Per child, per declaration**, the first layer in the chain with a
   matching rule wins: inherit unless override, the cascade's arbiter (*The
   cascade*). Within one layer the most specific reach wins (*Reach*).
3. **Hide.** Hidden children drop out. Node Details offers them back
   (*Hidden here (3)*).
4. **Order.** Each child sorts by its `position` if it has one, else by its
   `siblingOrder`: one number space, so "between these two" is a number
   between their keys. `top` and `bottom` sort before and after every number,
   ties broken by the rules' own `updatedAt`.
5. **Group.** Children sharing a `group` label fold under one section heading
   (label and chevron, drawn like a band; open state per person in `uiPrefs`),
   placed at its first member. A section is only its members' labels, so an
   empty one never draws.
6. **Highlight** marks the row.

**Moving.** The reorder gesture (*Field reordering*) writes one `element` rule
in the viewer's view. Its confirmation snackbar offers the wider scopes that
apply (*Moved · Every card · Under Plant Room 2 · Undo*); choosing one rewrites
that rule. Group, Hide and Highlight are offered the same way from a row's
Tools, with the same scopes. A move stays one gesture; the reach is chosen
after it.

**Use and fork.**

- **Use** switches to any view by name, as it is. Trying Dana's, then Tom's,
  then Brandon's costs nothing and leaves nothing behind. Using a view means
  taking it as its author keeps it: their later changes reach you.
- **Fork** makes a new view, named by whoever forks it, *based on* the one in
  use. It starts identical, and every change made in it is an override that
  wins over its base. Your first change while using a view you didn't author
  offers the fork (*Fork as "Brandon's view (Dave)"?*, the name editable), so
  a change is still one gesture.
- **Cut loose** turns a fork into a standalone view: its base's rules are
  copied in and *Based on* is cleared, so later changes upstream no longer
  reach it.

So Brandon, asked for a manager's view, forks his own as "Plant Overview",
tailors it, and the manager uses it by name. If the manager wants it his own
way, he forks it in turn. Credit stays with each fork's author.

**Switching** lives in My Maintenance App → **Views**: every view as a row
(name; author · *used by N*), the current one marked. A view's card shows its
note, what it is based on, and its rules as readable rows (*Serial Number —
top — every card*), with Tools: *Use*, *Fork…*, *Cut loose* (author), and
*Make the starting view* (Steward). The current view is a `Current View` link
on the person, so it goes with them between devices. A new person starts on
the organisation's `Starting View`; with none set, creation order.

**Access.** Using, forking and switching views is open to every level. A
view affects only the people using it, and the forks based on it. Hiding is not access control.

**What views never touch**: `parentId`, `siblingOrder`, names, values, the
Library, the words. Being in the wrong place is an error in the record; a
view can be untidy, never wrong.

**Recreation.** `definition`, `type` and `subtree` rules apply to a recreated
element by themselves; only `element` rules are lost with the old id (ISSUES
#81).

### Personal view state

Device-local view state (which cards, fields and bands are open) is kept per
person in `uiPrefs`. Not synced (LATER → *Per-person settings that sync*).

---

## Lenses

Decided 2026-12-10; partly built. A **lens** holds things that are not its
children and are not told it exists: a step-parent. It **gathers** by rule
(`jobs`, `logbook`, the Library's lenses: built) or is **picked** by hand
(`picked-lens`: describe). Kinds are specified in ELEMENT-MODEL.

### Two homes

One set of lens kinds, two places to live. Where the lens is made decides
which; nothing else differs.

| Home | Stored as | Made from | Who sees it |
| --- | --- | --- | --- |
| **The tree** | `treeType: business`, an ordinary `parentId` | *+ Add* on a node or the home list, like any child (Contributor) | everyone, where it sits: part of the record |
| **A view** | `treeType: config`, `parentId` = the view | *+ Add lens* on the view's card or its shelf (any level, on a view you author) | anyone using the view, and its forks (live; hideable by rule) |

A view's lenses form its **shelf**, drawn on the home screen above the
business roots while the view is in use. Switching view switches the shelf.

The test for which home: *would someone else be wrong without it?* Yes, the
tree. A question someone keeps asking, a view. Moving one across is copy and
paste; a dedicated move-across action is LATER (*Lens move-across*).

### Anatomy

| Part | What it is | Built |
| --- | --- | --- |
| **Source** | picked members, or a gather: a reach (*Reach*), optionally *lacking* a fact type, matched by kind | gathers by kind, yes; the rest, no |
| **Shows** | the things, or one Field's value beside each, or that Field's history | the things, yes |
| **Filters** | a date range, who made the change (a person, or a lens of people such as a team), a value | no |
| **Order and groups** | the scoped rules of *Views*, reused | no |

A gather over **history** (`ElementHistory` rows, not Elements) is a new
`SourceSpec` relation, read through `Reads.historyStream`.

### Reports

A report is a lens with a name, usually on a view's shelf, often over history,
with filters set. There is no report kind. **Print** renders a lens as it
stands, filters applied, into a document and hands it to the browser's
print-to-PDF with a print stylesheet. Not built (LATER → *Reports*).

---

## Snackbar & Undo

A single global toast for transient feedback and brief undo.

### Snackbar component

- Fixed to the bottom of the viewport; message plus optional action.
- **Single-slot**: a new toast replaces the current one.
- Auto-dismisses (5s; 8s for errors); the timer pauses on hover or focus.
- `Esc` dismisses; the action button dismisses after running.

| Variant | Use | Duration | ARIA |
| --- | --- | --- | --- |
| `success` | saves and deletes, with Undo | 5s | `status`, polite |
| `error` | immediate storage failures | 8s | `alert`, assertive |
| `info` | reserved | 5s | `status`, polite |

| Trigger | Message | Action |
| --- | --- | --- |
| Field value saved | "Field updated" | Undo: previous value |
| Field added | "Field added" | Undo: delete it |
| Field deleted | "Field deleted" | Undo: restore |
| Field restored / reverted | "Field restored" / "Field reverted" | Undo |
| Node renamed / subtitle | "Node renamed" / "Subtitle updated" | Undo |
| Node deleted | "Node deleted" | Undo: restore |
| Storage failure | `StorageError.describeForUser()` | Retry if retryable |

Background sync failures are not surfaced.

### Component API

```ts
interface SnackbarService {
  show(toast: ToastInput): void;
  dismiss(): void; // closes without running `action`; `onExpire` still runs
}

interface ToastInput {
  message: string;
  variant?: "success" | "error" | "info";
  durationMs?: number;
  action?: { label: string; handler: () => void | Promise<void> };
  onExpire?: () => void | Promise<void>; // the window closed with the action untaken
}
```

- Reached via `getSnackbarService()` at handler time. One `<SnackbarHost>`
  near the root registers a signal-backed store.
- **Replacement**: `show()` while a toast is visible runs the prior toast's
  `onExpire`, cancels its timer and renders the new one.
- **`onExpire` runs whenever the window closes untaken**: timeout,
  replacement, or `dismiss()`. Only invoking the action skips it.
- **Coalescing** is supported but has no caller: a repeated same-kind action
  would extend the current toast ("3 fields added") and accumulate one
  reversal closure, the incoming `onExpire` superseding the prior one.

### Undo semantics

- Writes apply immediately; the UI never waits for the window.
- The toast holds only the reversal closure and the minimum data it captured.
  There are no record snapshots.
- Undo survives in-app navigation, not reloads. Only the latest action can be
  undone.
- **Deferred history**: a Field or node delete writes its `delete` history row
  on `onExpire`, so an undone delete leaves no audit trace and every other way
  the window closes still leaves one.

Undo is not restore. Past the window, recovery is *Deleted fields* (Fields) or
the cloud database (nodes).

### Placement & animation

Desktop: bottom-centre, max ~480px, 16px inset. Mobile: full width minus 8px,
above `env(safe-area-inset-bottom)`. 150ms slide-up and fade in, 150ms fade
out; instant under `prefers-reduced-motion`. Focus is never moved to the toast.

---

## Loading & Error States

- **Loading**: BRANCH shows "Loading…" while the parent and children load;
  ROOT gates Create on storage init; history loads on expand.
- **Errors**: `StorageError` normalises adapter failures (`not-found`,
  `validation`, `conflict`, `unauthorized`, `unavailable`, `internal`) with a
  `retryable` flag; immediate failures surface as an error snackbar. No retry
  states in components.
- **Sync feedback**: none. Sync runs silently (LATER → *Sync Status*).

---

## Keyboard & Accessibility

Every interactive element is keyboard-reachable.

- Semantic HTML (`<article>`, `<button>`, `<h2>`, `<label>`); no click handlers
  on bare `<div>`s.
- `aria-expanded` on every disclosure; `aria-label` on icon-only buttons.
- Field value: Enter/Space to edit, Enter to save, Escape to cancel.
- Node header: Enter/Space to navigate (body) or expand (chevron, ⋮).
- Node construction: Enter to create, Escape to cancel.
- `:focus-visible` ring everywhere; suppressed for pointer focus.
- **Next:** Add Surface arrow keys (ArrowUp/Down within a band, Enter to
  select, ArrowRight/Left to expand, Escape to dismiss), once the conflict with
  the tree's arrow keys is settled.

---

## Styling Design

Wireframe: [ROOT View](assets/root-view-wireframe.html).

### Style Guide

The look is a well-kept document: black borders, white backgrounds, no rounded
cards, gradients or shadows on primary elements. Hierarchy comes from weight,
indentation and whitespace.

- **Borders** solid black (`--border-default`), `--border-width: 1.5px`.
- **Colour** only for affordances: accent blue for focus and links, red for
  destructive actions.
- **Unfilled** is a muted label; the value column keeps its renderer's empty
  state.
- **Under construction** is the one background hue, worn by any row holding an
  uncommitted draft, open or collapsed. It must not read as the expanded-field
  shade.
- **Type**: Inter; body 16px (labels, values, inputs, buttons), secondary 14px
  (subtitles, breadcrumbs, history), metadata 13px (timestamps, ids, band
  headings; nothing smaller), titles 18px, glyphs 20px. All in `rem`.
- **Tap targets** ≥ 44×44 CSS px (`--tap-target-min`); small-looking controls
  get an invisible hit area (`styles/touch.module.css`). Stacked rows are 40px
  (`--row-min-height`), each its own target.
- **Wrapping**: values wrap (serials and URLs included); navigation and labels
  ellipsize. Labels sit in a fixed 136px column (`--label-width`).
- **Links** keep their colour with a fine accent underline
  (`styles/link.module.css`).
- **Controls** are bare (`.btn-reset`, `.input-reset`); inline editing is an
  underline, not a box.
- **Motion** is 100–150ms and functional.

**Tokens** (`src/styles/tokens.css`), three layers: primitives → semantic
(`--text-muted`, `--fs-body`) → component overrides in CSS modules. Components
never reference primitives. The override order — app, then org, then person —
is noted in `tokens.css`; per-person and per-org style settings are deferred.
