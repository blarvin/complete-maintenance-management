# ELEMENT-MODEL.md — The Kind Catalogue

This catalogues every **kind** the framework is meant to reach — one self-contained spec per kind. A kind is a `name` + a capability subset + descriptors + a renderer; it earns its place in the registry by composing non-trivial behaviour from the closed capability vocabulary.

**For the substrate, registry, manifest shape, the six capabilities, the descriptors, config-as-Elements, the cascade, typed trees, and chrome entailment — see `SPECIFICATION.md → Data Model`.** This file assumes that machinery and specifies only the kinds built on top of it. It uses storage words (`Element`, `kind`, `manifest`, `Renderer`, capability names); see `SPECIFICATION.md → Concepts & Vocabulary` for the surface↔storage mapping.

**Entry shape.** Each kind below gives: its **composition** (capability subset + descriptors), **placement** (`inline` row vs `re-root` view), **value shape** (if any), **config sub-fields** (for field-like kinds; config is child Elements, never a blob), **UX** (edit / display / validation), and **status**:

- `current` — built and settled.
- `describe` — composition settled, build deferred.
- `open` — a design question remains (see Open Questions).

---

## Catalogue at a glance

| Kind                          | Composition                                                       | Example                        | Placement        | Status   |
| ----------------------------- | ---------------------------------------------------------------- | ------------------------------ | ---------------- | -------- |
| (origin)                      | `{}`                                                             | a bare titled row              | inline           | current  |
| text-kv / enum-kv / number-kv | `OwnValue`                                                       | `Depth = 12.4 m`               | inline           | current  |
| node                          | `Children(open)`                                                 | `Pump P-101`                   | re-root          | current  |
| image                         | `OwnValue(blob)`                                                 | a nameplate photo              | inline           | describe |
| image-with-caption            | `Children(template: image + text-kv)`                            | photo + "south face"           | inline           | describe |
| internal-link                 | `Edges(internal, live) + Reads.resolver`                         | → O&M Manual (live)            | inline           | current  |
| external-link                 | `Edges(external)`                                                | → supplier's web page          | inline           | current  |
| other-end                     | `Edges(internal, virtual) + Reads.resolver`                      | a hose's `Other End : Cyl C-4` | inline / re-root | describe |
| approval                      | `Edges(internal, revision) + Reads.resolver`                     | "approved @ rev 4 (now rev 7)" | inline           | describe |
| asset-gallery                 | `Derivation(children/transitive → image) + Reads.resolver`       | every photo below, one place   | inline           | describe |
| value-chart                   | `OwnValue + Reads.historyStream`                                 | pressure, last 90 days         | inline           | describe |
| readings                      | `OwnValue` + observation history                                 | `Discharge Pressure ✓ 140 psi` | inline           | open     |
| inherit-unless-override       | `OwnValue + Derivation(ancestors/transitive) + arbiter`          | `Criticality ← parent`         | inline           | describe |
| logbook                       | `Derivation(children/transitive → log-entry) + Provision` (lens) | all entries below here         | re-root          | current  |
| log-entry                     | `Children(template: body + tag/flag tails)`                      | "replaced seal" `#done`        | inline           | current  |
| job                           | `Children(open)`                                                  | Replace bearing (Open→Done)    | re-root          | current  |
| jobs                          | `Derivation(children/transitive → job) + Provision` (lens)       | all jobs below here            | re-root          | current  |
| org                           | `Children(open) + Derivation(children/transitive)`               | Maintenance Dept (12)          | re-root          | current  |
| person                        | `Children(open)` + identity anchor                               | Dana (her fields, her access)  | re-root          | current  |
| position                      | `Children(open)` + reporting anchor                              | Team leader, Mechanical        | re-root          | describe |
| picked-lens                   | `Edges(members, multi) + Reads.resolver`                         | Critical Spares (hand-picked)  | re-root          | describe |
| cross-tree action             | `Action(cross-tree)`                                             | "close all child jobs"         | inline           | open     |
| view                          | `Children(template: note, based-on, view-rule*, lens*)` + `Reads` at render | George's fitter view           | re-root          | describe |
| library                       | `Children(template)` (seeded root)                               | Field Library, pinned on ROOT  | re-root          | current  |
| definitions                   | population gather → field Definitions (lens)                     | every Definition, live preview | re-root          | current  |
| kinds                         | registry gather (code, no Elements)                              | each kind as a live archetype  | re-root          | current  |
| app / app-section / account   | `Children(template)` (seeded chrome)                             | My Maintenance App, pinned     | re-root          | current  |

---

# Field-like kinds (inline; lean on `OwnValue` / `Edges` / `Derivation`)

A field-like kind draws an inline row on its Node's Data Card and is edited in place. A field-like kind minted from the Library binds to its Library Definition by `definitionId`; its config lives as that Definition's child sub-field Elements (see `SPECIFICATION.md → Config is Elements`). The binding is kind-agnostic: a re-root *policy container* (`logbook`) binds a Definition through the same column, while leaf re-roots (`node`, `job`) carry null.

## origin

The empty composition — `{}`, a bare titled row (just `name`). Every kind is the origin displaced by a capability subset. **Status: current.**

## text-kv

**Purpose**: Free-form text. The Phase-1 default field.

**Composition**: `OwnValue(string)`. **Placement**: inline.

**Value shape**: `string | null`.

**Config sub-fields**:

| Sub-field   | Kind        | Default | Notes                     |
| ----------- | ----------- | ------- | ------------------------- |
| maxLength   | number-kv?  | 500     | Hard limit on input       |
| multiline   | flag        | false   | `true` renders a textarea |
| placeholder | text-kv?    | —       | Shown when value is empty |

**Edit UX**: Single-line input (or textarea if `multiline`). Double-tap activates edit. Enter saves, Escape cancels. If `multiline`, Enter inserts a newline and Cmd/Ctrl+Enter saves.

**Display UX**: Plain text; multi-line renders with preserved line breaks.

**Validation**: length ≤ `maxLength`.

**Status: current.**

## enum-kv

**Purpose**: Selection from a fixed option list (Status, Condition, Category, …).

**Composition**: `OwnValue(string ∈ options)`. **Placement**: inline.

**Value shape**: `string | null` — must match an `options` entry unless `allowOther`.

**Config sub-fields**:

| Sub-field  | Kind     | Default    | Notes                                                  |
| ---------- | -------- | ---------- | ------------------------------------------------------ |
| options    | list     | two blanks | **Required, minimum two.** Selectable values.          |
| allowOther | flag     | false      | If `true`, user may enter an ad-hoc value              |
| default    | enum-kv  | —          | Pre-selected on new instance. Authored as a picker over `options`     |

**Two options is the floor, not one** (decided 2026-08-16). An enum is a *choice*, and a one-option enum is a constant with nothing to select. Two is also meaningful rather than arbitrary: a two-option enum is how a user makes a yes/no field, because `flag` is `mintVia: 'config-only'` and is never offered as a Definition. So the authoring draft seeds **two blank option rows** — showing the minimum shape rather than an empty list whose `+ Add option` button has to be discovered — and the kind's cross-field validator holds Create until two are non-blank. Blank rows are stripped by the `options` sub-field's `pack` and never reach storage.

**Authoring UX**: options are ordinary config rows (`Option 1`, `Option 2`, …), each with a remove control; `+ Add option` sits at the **bottom of the whole config band**, past the other knobs, because it grows the config rather than filling a knob in. `default` is a **picker over the options entered above it** (`ConfigSubField.dynamicOptions`), never a free text box — the cross-field rule is `default ∈ options`, so offering anything else would be offering a validation error. Removing an option that is currently the default leaves the picker blank and the validator naming the stale value; it is not silently cleared.

**Edit UX**: Dropdown. If `allowOther`, the final item is "Other…" which reveals a text input.

**Display UX**: Plain text. Option styling (badges, colours) is deferred.

**Validation**: value ∈ `options` (or `allowOther === true`).

**Status: current.**

## number-kv

**Purpose**: A numeric quantity with semantic units, display formatting, an expected nominal (range or discrete with tolerance), ISA-18.2-style alarm thresholds (L/LL/H/HH), and an optional freshness expectation. Covers Pressure, Temperature, Current, Voltage, Flow Rate, Weight, Power Rating, currency-denominated values, percentages, etc.

This is the deliberately rich field-like kind — its breadth of config exercises the Library-authoring UI's progressive-disclosure and value-driven conditional-reveal patterns. Other field kinds stay deliberately thin.

**Composition**: `OwnValue(number)` + a config subtree. **Placement**: inline.

**Value shape**: `number | null`. Units, format, thresholds and refresh expectation are **not** stored per-instance — they are the Definition's config, read live; under fork-never-mutate a Definition never changes, so the live read is indistinguishable from copy-at-mint (`disposition: owned` is the encoded, unwired copy-at-mint pin). Unit conversion is deferred.

**Config sub-fields**:

| Sub-field                | Kind / shape | Required | Notes                                                                                          |
| ------------------------ | ------------ | -------- | ---------------------------------------------------------------------------------------------- |
| `unitsSymbol`            | enum-kv      | Yes      | Short unit token affixed to the value (`"V"`, `"psi"`, `"°C"`, `"kg"`, `"%"`, `"$"`); options keyed to quantity-kind |
| `unitsLongForm`          | text-kv?     | No       | Full unit name shown in Field Details / authoring preview (`"Volts"`, `"pounds per square inch"`) |
| `affixPosition`          | enum-kv      | No       | `"prefix"` / `"suffix"`                                                                          |
| `decimals`               | number-kv?   | No       | Display precision (default 2). Storage is full IEEE-754                                          |
| `displayFormat`          | enum-kv      | No       | `"decimal"` (default) / `"currency"` / `"percent"` / `"scientific"` / `"engineering"`           |
| `currencyCode`           | text-kv?     | Cond.    | **Required iff** `displayFormat === "currency"`. Free-text in Phase 1 (`"USD"`, `"EUR"`)         |
| `nominalMode`            | enum-kv      | No       | `"range"` (default) / `"discrete"`                                                               |
| `nominalMin` / `nominalMax` | number-kv? | Cond.   | Range-mode only. Bounds of the expected operating range                                         |
| `nominalValue` / `tolerance` | number-kv? | Cond.  | Discrete-mode only. Expected exact value ± acceptable deviation                                  |
| thresholds `{LL,L,H,HH}` | compound     | No       | Atomic compound sub-field (co-varying; one LWW'd object). ISA-18.2 thresholds                    |
| `expectedRefreshSeconds` | number-kv?   | No       | If set, a value older than this renders as **stale**. Stored in canonical seconds               |

The `{LL,L,H,HH}` cluster is the one place an object-valued config survives (a small atomic compound), because the values co-vary and a torn merge (`L > H`) would be dangerous. Everything else is an independent scalar sub-field. (A 2026-08-17 retirement of `compound` rode the rejected Library-as-a-place design and was never cashed in code — reversed 2026-08-20; see SUPERSEDED.)

**Config invariants** (enforced at authoring time — the kind's cross-field validator gates Create):

- **Range mode**: `LL ≤ L ≤ nominalMin ≤ nominalMax ≤ H ≤ HH`. Any subset may be omitted; provided values must satisfy the chain.
- **Discrete mode**: `LL ≤ L ≤ (nominalValue − tolerance)` and `(nominalValue + tolerance) ≤ H ≤ HH`. `tolerance ≥ 0`.
- `decimals ≥ 0`. `expectedRefreshSeconds > 0` if set.
- `displayFormat === "currency"` ⇒ `currencyCode` non-empty.

**Authoring form — one flat list** (the canonical exercise for the conditional-reveal patterns the wider Library-authoring UI reuses). Every knob is a sibling row in schema order, `unitsSymbol` first because it is the one required knob. The four thresholds are four rows (`Threshold LL/L/H/HH`) — a presentation of the one atomic `thresholds` compound in storage.

The three collapsible tiers this kind used to specify — Required / Common (*Display & nominal*) / Advanced (*Alarms & freshness*) — were **built and then removed, 2026-08-16**; see SUPERSEDED for the original text and reasoning, and LATER → *Config authoring: progressive disclosure* for what would bring them back. This kind is still the exercise; what it exercises is now `visibleWhen` alone.

**Value-driven conditional reveal**:

- `displayFormat === "currency"` → reveal `currencyCode`; auto-default `affixPosition` to `"prefix"` (overridable).
- `nominalMode === "range"` → show `nominalMin`/`nominalMax`; hide `nominalValue`/`tolerance`. `"discrete"` flips it.
- `expectedRefreshSeconds` pairs a numeric field with a unit picker (`sec`/`min`/`hr`/`day`); resolves to canonical seconds on Save.
- Threshold inputs are four sibling rows; a violating chain blocks Create with the kind's cross-field validator message. (The specced "one visual chain" rendering, where `LL ≤ … ≤ HH` reads at a glance and the offending input is marked, is **unbuilt** — the flat rows and a single error line are what ships.)

**Edit UX**: Numeric input with the units affix shown statically. Helper text summarises the active nominal (`"Nominal 20–25 °C"` / `"Nominal 24 ±0.5 °C"`). For `percent`, the input accepts the underlying number (`0.42` displays `42%`); for `scientific`/`engineering`, decimal in, formatted on blur.

**Display UX**: `{prefix}{value}{suffix}` per `displayFormat` and `decimals`. Visual state, in precedence order:

- **stale** (shown if `expectedRefreshSeconds` set and `now − updatedAt > expectedRefreshSeconds`) — dimmed, subtle "stale" affordance. Takes precedence because freshness is a separate signal axis.
- **alarm** — outside `[LL, HH]` (or discrete equivalent). Strongest visual.
- **warn** — outside `[L, H]` but inside `[LL, HH]`.
- **ok** — inside the nominal band.

Subtle background colour in Phase 1; no icons.

**Validation**: input rejected outside `[LL, HH]` (or the discrete equivalent) if set. `L`/`H` and the nominal band are informational, not blocking.

**Status: current** (value path built; the full config subtree is `describe` pending config-as-Elements).

## image

**Purpose**: One image attached to a field (Asset Main Image, Nameplate Photo, Field Observation).

**Composition**: `OwnValue(blob pointer)`. **Placement**: inline. The bytes live in blob storage; the Element holds the reference.

**Value shape**:

```ts
{
  blobId: string;       // key into blob storage
  mimeType: string;     // "image/jpeg" | "image/png" | "image/webp"
  width: number;        // px
  height: number;       // px
  byteSize: number;
} | null
```

**Config sub-fields**:

| Sub-field   | Kind       | Default | Notes                                     |
| ----------- | ---------- | ------- | ----------------------------------------- |
| maxSizeMB   | number-kv  | 5       | Reject uploads above this size            |
| aspectHint  | text-kv?   | —       | e.g. `"4:3"` — display hint, not enforced |

**Storage**: blob payload in a separate Dexie table (`imageBlobs`), keyed by `blobId`; the Element stores only the metadata above. Firestore blob sync is deferred — Phase-1 images are local-device only.

**Edit UX**: Double-tap → file picker. Preview with "Replace" / "Remove". Save commits the new blob and writes history.

**Display UX**: Image at container width, respecting `aspectHint` if set. Tap opens a full-size modal (no zoom in Phase 1).

**Validation**: MIME in allowed set; `byteSize ≤ maxSizeMB · 1024 · 1024`.

**History**: stores the metadata object (including `blobId`), not the bytes. Replacing writes history; the prior blob is retained (orphaned-blob GC deferred).

**Status: describe** (Phase-1 ships a display stub; real blob upload deferred — see ISSUES.md). The old `single-image` kind — which crammed image + caption into one value object — is **superseded by `image` + `image-with-caption`** (the caption becomes a sibling `text-kv`, giving per-sub-value history for free).

## image-with-caption

**Purpose**: A captioned image — proof that a "single field" can be two sub-fields without a bespoke kind.

**Composition**: `Children(template: image "Image" + text-kv "Caption")`. **Placement**: inline. A `template` entry names only child **kind + label**; the structure is declared, the sub-field values are the children's own.

**UX**: the image renders per `image`; the caption per `text-kv`. Each carries its own history stream keyed by its own `elementId`.

**Status: describe.**

## internal-link

**Purpose**: A live link to another internal Element, resolved at read time — it shows the target's current state, never a copy.

**Composition**: `Edges(internal, live) + Reads.resolver`. **Placement**: inline.

**Value shape**: an Element `id` (the target), always resolved to the target's current state.

**Named for its composition, not its use** (renamed from `asset-doc`, 2026-08-12). "Linked Doc" is the *Definition* label in the seeded library; "O&M Manual", "Drawing", "Parent Assembly" are others of this same kind. Nothing about the behaviour is document-specific — it is a live internal reference, and that is the whole of it. The internal twin of `external-link`.

**UX**: an inline reference row rendered from the resolved target, drawn as a link (the shared accent underline, `styles/link.module.css`). **One tap follows, two edit** (2026-12-07, the same as `external-link`): a single tap travels (a reveal), a double-tap opens the editor, so the follow waits out the double-tap window (~0.3s). This replaced a separate `→` beside the value, which split the two acts onto two targets but read as a glyph, not a link. The value is a link only once the target resolves — there is nowhere to go otherwise — and never while drafting, because leaving would discard an uncommitted draft; then a single tap does nothing. Keyboard: Enter follows, Space edits.

- **The value carries an address, not a bare name** — nearest ancestor plus name (`Tony / Colour`), full address in the tooltip. A name alone is not an identity; see `SPECIFICATION.md → Canonical element address`.
- **`→` reveals, it does not re-root** — it brings the *owner* into view, opens that card, and the target row centres and flashes itself. One behaviour for every target kind, which is also what makes a Field target work at all (`SPECIFICATION.md → Navigation Logic → Reveal`).

- **The target is picked by typing** (2026-11-30). The editor is a search box over the node index; results carry the same address and commit on tap (or Enter for the top one). Stray text never commits: the value is a known id or nothing. Pasting an id still works.
- **Backlinks.** Every node lists what links to it in its details (*Linked from*), grouped by link label.

**Status: current** (#6b 2026-06-28; edit path + travel affordance 2026-08-16; address + reveal 2026-08-16; search-to-pick + backlinks 2026-11-30). Still open: Definition hints that rank the search (look for a `Type Of`, start under a node), Fields as search results, and whether `TargetSpec.allowedKinds` (declared `['node','org','job','person']`, enforced nowhere) should be enforced. See LATER → *§6b minimal kind set*.

## external-link

**Purpose**: A link *out* of the app — a stored URL. The external twin of `internal-link`.

**Composition**: `Edges(external)`. **Placement**: inline. The value is `{ url }`; it opens in a new tab; there is no resolver (nothing internal to resolve). Together `internal-link` and `external-link` exercise both halves of `TargetSpec.scope`.

**Named for its composition, not its use** (renamed from `part-supplier-link`, 2026-08-12). "Part Supplier Link", "Datasheet" and "Manufacturer Page" are *Definitions* of this one kind, authored in the library and bound by `definitionId` — the same relationship "Linked Doc" has to `internal-link`. A supplier is domain typology, and by this file's own rule (→ *What is not a kind*) domain typology never becomes a kind. The behaviour is what earns the registry entry, and the behaviour here is "an external URL, opened, never resolved" — nothing about it is supplier-specific.

**UX**: the row shows the link scheme-less (`supplier.example/part/9`) drawn as a link; **one tap opens it in a new tab, two edit** (2026-12-07, as `internal-link` — it replaced a `↗` beside the value). The stored value is exactly what was typed; normalization happens at display, so a half-typed value survives a reload. A bare host is read as `https`. A value that isn't `http(s)` renders as plain text and never follows — the guard that keeps a typed `javascript:` from becoming a live link (`safeHttpUrl`, `src/utils/url.ts`).

**Status: current** (2026-08-12 — no config sub-fields; editing a saved link rides on the general field-edit surface).

## other-end

**Purpose**: A thing with more than one real end (a hose, a cable, a pipe; a harness or a manifold has many) appearing as a child under **every** parent it physically connects to, without ever being copied. The `virtualParents` overlay.

**Composition**: `Edges(internal, virtual) + Reads.resolver`. **Placement**: inline on the thing's own card; the appearance it creates is an ordinary re-root child under the other end.

- **It is a Field on the multi-ended thing**: `Other End : Cylinder C-4`, picked by search like `internal-link`. Filled, the thing also appears as a child of Cylinder C-4. Unfilled, it is an owed fact like any other: the reminder to connect the other end. A harness carries one per extra end.
- **One home, more ends.** `parentId` stays the end it was created under: its canonical address, breadcrumb and reveal target. Each other end is an appearance `{ parentId, siblingOrder }` layered on top (`appearance: 'end'`). To the user the ends are equal: the thing's card names all of them.
- **Under each end it is an ordinary child row**, drilled into like any child; edits write through to the one Element. A quiet marker says it has other ends, each a tap away.
- **Detach ≠ delete.** Clearing an Other End detaches that end. Delete from any end deletes the thing everywhere, and says how many ends it has first.
- **Authored from either end.** On the hose, fill Other End. From the cylinder, *Attach an existing thing…* in the create flow (search-to-pick) writes the same Field on the hose. One edge, never a duplicate.
- **Gathers follow ends.** A hose's jobs and log entries roll up under every end's ancestors (one item in several rollups is already accepted, ISSUES #23).
- **Reminder by type.** A `Type Of` that implies ends (hose, cable, harness) is born with an empty Other End, via the `Type Of` → suggested-fields service (LATER → *Node Creation*). Until that exists, people add the Field by hand.
- **Guard**: an end may not be the thing itself or one of its descendants.
- **Repair is convergence.** The hose created once under the pump and again under the cylinder is two nodes with one serial number; merging them yields one hose with both ends (SPEC → *Convergence → Nodes*).

**Not a list.** Putting a thing on Critical Spares or Dave's round is `picked-lens` membership. Ends are physical parents; lenses are views.

**Implementation note**: listing a node's children must now also find things whose Other End points at it: the inverse the edge model lacks (LATER → *Edges have no inverse*). Likely a multi-entry `endParentIds` index beside `parentId`, maintained on write, so the children query stays one indexed read.

**Status: describe.**

## approval

**Purpose**: A sign-off: a reference frozen at a *specific revision*, not a live target — answers "what exactly was signed." Not the change-approval routing of SPEC → *People, positions and access → Next*.

**Composition**: `Edges(internal, revision) + Reads.resolver`. **Placement**: inline.

**Value shape**: `{ targetId, rev }`, resolving to `${targetId}:${rev}` in history. The edge is **immutable once set** — re-approving mints a *new* approval against the new rev rather than repointing.

**UX**: the resolver-aware renderer compares the frozen rev against the target's current rev and draws **valid** vs **stale** ("approved @ rev 4 / target now at rev 7"). It is the first **edge-side** consumer of `ElementHistory` (the mirror of `value-chart`'s stored-side read), and the only kind holding a revision reference (links are always live) + `ValiditySpec` (`frozen-rev-is-current`).

**Status: describe.** (Whether validity may also gate on target *state* is an open question.)

## asset-gallery

**Purpose**: A wall of every photo found *below* this point — walks the descendants, collects each `image` / `image-with-caption`, lays them out as one gallery. Always current; nothing stored.

**Composition**: `Derivation(children/transitive → image) + Reads.resolver`. **Placement**: inline. The field-scoped twin of the lens (see Node-like kinds): re-aim the match at `log-entry`, `job`, or a signed doc and the same machinery becomes an "every X beneath here" panel.

**Status: describe.**

## value-chart

**Purpose**: Plots its *own* value's history (pressure, last 90 days).

**Composition**: `OwnValue + Reads.historyStream`. **Placement**: inline. The "self over time" case that needs no scope — it reads its own value's history, not a Derivation.

**Status: describe.**

## inherit-unless-override

**Purpose**: A value that delegates up the tree — present ⇒ shadows; absent ⇒ reads the nearest ancestor with a value, arbitrated. The engine behind business-value inheritance and Definition specificity.

**Composition**: `OwnValue + Derivation(ancestors/transitive) + arbiter`. **Placement**: inline. The sync rule flips with state (value present ⇒ OwnValue LWW'd; absent ⇒ Derivation recomputed), so a static descriptor can't hold it — `arbiter` is required.

**Status: describe.**

## readings

**Purpose**: Facts that are *taken*, not just set, where an unchanged value confirmed is recorded as an observation and freshness runs from the last one. The behaviour is specced once for all of them: `SPECIFICATION.md → Fields → Readings`.

**Composition**: the plain kind's `OwnValue`, Renderer and config, plus one manifest descriptor saying its history records observations (unchanged saves append `action: "observe"`). Freshness (`expectedRefreshSeconds` today, on every `number-kv`) moves to the reading kinds.

**Open**: which kinds, and how many. The obvious first pair is a number reading and a choice reading (covering pass/fail); whether they are separate kinds or one descriptor on `number-kv` / `enum-kv` chosen at authoring is a build decision, as long as it is fixed per Definition and never a setting someone toggles later.

**Status: open.**

---

# Node-like kinds (re-root; lean on `Children` / `Derivation` / `Edges` / `Provision`)

A node-like kind draws its own re-rooting view (it is *navigated into*, not edited in a row). It is not a bare container; each earns the registry by composition. `node` itself registers like any other kind — its recursion and navigation are framework-owned via the **shell**, not a kind privilege.

## node

**Purpose**: The base — a titled container with open children: a physical asset, sub-asset, or logical division.

**Composition**: `Children(open)`. **Placement**: re-root. What it *is* beyond "node" (pump vs vessel) is a soft `typeOf` tag, never a kind. Minting a node spawns **no Library Definition** — a node is self-contained from creation; node "templating" is **Copy-As-Template** (clone an existing node's skeleton — structure + seed values, never history/readings/memberships — org-scoped, ephemeral until reuse justifies persistence).

**Status: current.**

## The lens — `jobs`, `logbook`

The canonical node behaviour. A **lens** is a node-like Element that holds no content of its own: it *gathers* every Element of one target kind within a scope and shows them in one navigable place. **Jobs** and **Logbook** are one lens aimed at different kinds.

**Composition**: `Derivation(children/transitive → <target>) + ProvisionSpec`. **Placement**: re-root.

- **Gather (down)** — a `Derivation` reading `children/transitive`, matched to the target kind. Membership *is* this computation — current by construction, nothing stored. The target Elements live in their own physical home wherever created; the lens reads, never owns.
- **Provision (up)** — a `ProvisionSpec`: when a target Element appears anywhere, a lens is reconciled into existence at each ancestor, keyed by a deterministic id (`${nodeId}::jobs`), so concurrent creates converge on one lens, never duplicates. Each lens still gathers over *its own* subtree.

The target kind is the only parameter — an org that works in "work orders," "tasks," or "tickets" is the same lens aimed at a different kind. Hand-picked membership is a different thing: the `picked-lens`.

- **jobs** — the lens aimed at `job`: every Jobs box shows all jobs beneath it; one appears at each ancestor when a job is added anywhere below.
- **logbook** — the same lens aimed at `log-entry`: all entries beneath the point you're viewing.

**v1 (#6b, 2026-06-28).** `jobs` is built as **a lens child on every node** (deterministic id `${nodeId}::jobs`), each gathering its *own* subtree — a **pure rollup**, reaching the same visible result as upward provisioning (a Jobs box at every ancestor level) without the write-time ancestor-walk. **Decision: pure rollup is right for `jobs` now.** Container behaviour landed with the #5 container half (2026-06-30): `jobs` is a **hybrid** — it owns its own DataFields *and* rolls up jobs; each `job` is authored inside the container (parented to the owning node) and renders field-like yet re-rootable — a compact `NavigableRow` under a node, a Node-like CHILD card when re-rooted into — the **inline-yet-navigable placement** made concrete. `logbook` inherits the same rollup-and-container shape; once job-subtypes (Task/Work Order/Project) arrive, a subtype may force its own kind.

**Deferred:** **rich gathered rows** — a row's status/lifecycle "primary line" — wait on `Action` (ISSUES → chrome entailment); picking which *descendant* a new job lands under — Phase-1 parents every job to the lens owner (LATER).

**Lifecycle (settled 2026-08-12).** **Backfill** is built: `backfillProvisionedLenses` reconciles every declared lens onto already-stored container nodes at startup, so a node minted before a lens kind existed grows one (`logbook` arriving after `jobs` is the case that already happened). Idempotent, keyed on the same deterministic id. **An empty lens stays visible** — the only door to creating the first job is inside its own box, so hiding an empty one hides the door. **De-provision/GC** follows from that: a lens is not removed when its last entry goes, and in any case it owns its own DataFields, which a GC would take with it.

**Status:** `jobs` **current** (v1 rollup #6b + the hybrid-container half of #5, 2026-06-30); `logbook` **current** (#6c + the Definition-binding seam, 2026-07-01: rollup-and-container with a bound policy Definition — entry label + staleness — stamped at mint from the seeded `fd_logbook_policy`).

## The Library lenses — `library`, `definitions`, `kinds`

**Purpose**: The Library surface (SPEC → *The Library*): the vocabulary made walkable. Three chrome kinds, three seeded Elements (`treeType: library`), and no per-Definition storage — every listing is gathered.

- **`library`** — the `Field Library` root pinned on ROOT (`parentId: null`, `siblingOrder: -1`). **Composition**: `Children(template: definitions + kinds)` — its only children are the two seeded lenses, and it is the one place a `mintVia: 'provision'` kind legitimately appears in an allowlist, because the seeder owns those rows and no picker ever offers them. It draws no add surfaces, no delete, no rename: chrome entailment, not permissions.
- **`definitions`** — the lens over the Definition population: every active field-like Definition (a `library`-tree root of a field kind), sorted by `name`. Renders each as an ordinary Node card — name over its id in the subtitle — whose DataCard holds one **live** instance of the field: the Definition's own kind's Renderer in `pendingMode` over preview-local state, with the three Details bands and a disabled Delete. Never minted, never stored. **Composition**: `Reads.resolver` — deliberately *not* `Derivation`, which would enrol it in `isLensSurfaced` and hide the gathered kind from the tree. The population source is not yet a `SourceSpec` relation — hardcoded, like ROOT's `business` gather (ISSUES → Architecture).
- **`kinds`** — the lens over **code**: the registry's admitted field kinds, each an ordinary Node card whose DataCard holds the kind as an **archetype** — a live instance above the live config rows the Add Surface authors with, seeded from `defaultConfig()`. Turning a knob re-renders the instance. No Derivation over Elements at all; no Element behind any row. Same `Reads.resolver` composition as `definitions`, and for the same reason.

**Placement**: re-root, all three. Never user-minted (`mintVia: 'provision'`, seeded; the two children could ride the provisioner instead — ISSUES). All three carry `KindValueMap` entries of `never`. **Write-free, not inert**: the surfaces are manipulable and nothing they do reaches storage, history, sync or the command bus (SPEC → *The Library → Previews*).

**Status: current** — specced and built 2026-08-20 (the Library-As-Lens-Tree design; previews made live in the same pass).

## job

**Purpose**: A layered, asset-like task node — open children for its detail Fields, navigable like any asset.

**Composition**: `Children(open)`. **Placement**: re-root. Status/priority/owner/due-dates are ordinary **Fields** (scoped by the `children` allowlist), *not* an OwnValue — so `Children + OwnValue` never arises (the parked `intrinsic-node-scalar` shape). `job` composes the same capability as `node`; it **earns its kind as the trigger the `jobs` lens provisions against** — the framework reacts to its existence, behaviour keyed on the kind, not a passive `typeOf` label (the SPEC *Earning a kind* boundary, a deliberate call). Org variants — task, work-order, ticket — are soft labels on `job` for now; if any ever needs distinct behaviour it becomes its own kind (and `jobs` may then need container behaviour — see the lens note). First-class validated transitions wait on `Action` (built last).

**Sub-jobs: no** (decided 2026-08-12). `job` admitted `job` in its `children` allowlist, but nothing ever minted one — `LensCreate` parents every new job to the lens's owning node — so the claim was untested, and a nested job would also have been counted in every ancestor's Jobs rollup. `job` is now absent from its own allowlist. Restoring it is one line; job-subtypes (Task / Work-Order / Project) remain the other fork.

**Status: current** (v1 stub, #6b — node shell; status lives as a Field).

## log-entry

**Purpose**: One logbook entry — a template body with tag/flag tails. The thing the `logbook` lens gathers.

**Composition**: `Children(template: body + tag/flag tails)`. **Placement**: inline.

**Status: current** (v1 stub, #6c 2026-07-01 — plain entries authored in the `logbook` lens, labeled per the bound policy Definition; the template body + tag/flag tails still to build).

## org

**Purpose**: An organisation: the container for its people, positions and teams, with engineered aggregation (a `children/transitive` rollup of its members).

**Composition**: `Children(open) + Derivation(children/transitive)`. **Placement**: re-root. (Concrete sub-specs design-pending — see Open Questions.)

**Status: current** (v1 stub, #6b 2026-06-28 — node shell + a descendant-node count, the first consumer of the `children/transitive` traversal; the real people/role sub-specs remain design-pending — see Open Questions).

## person

**Purpose**: An identity/account Element — the anchor for the per-user config/overlay cascade and a reliable edge target.

**Composition**: `Children(open)`, plus the identity-anchor role. **Placement**: re-root. Earns its kind on that role (who is acting, whose view, whose account) rather than on new capabilities; targeting is the bonus `kind`'s hardness provides, not the justification.

**Status: current** (v1, 2026-11-30, the People slice). Behaves exactly like `node` (same allowlist, same provisioned lenses); the kind is what the switcher lists (`listPeople()`), what `updatedBy` names, and what a per-person view is keyed by. The node's `name` is the person's name. Everything else a person has is ordinary fields: `Email`, one `Role` link per role held, and whatever the organisation adds. An `internal-link` may target a `person`. Not yet: real accounts (auth is design-only), and the reverse lookup "who holds this role", which needs the edge inverse (LATER → *Edges have no inverse*).

## position

**Purpose**: A seat in the organisation, the node the reporting line and approval routing run through (SPEC → *People, positions and access → Next*).

**Composition**: `Children(open)` over fields, plus the reporting anchor. **Placement**: re-root. Earns its kind as `person` does, on being found reliably (the Positions box, the chart, approval routing), not on new capabilities. `Reports To` (→ `position`) and `Held by` (→ `person`) are ordinary `internal-link` fields from the pack. Admitted only by `org`.

**Status: describe** (2026-12-08). Replaces the People slice's role nodes and `Role` links.

## My Maintenance App chrome — `app`, `app-section`, `account`

**Purpose**: The area for the app itself (SPEC → *My Maintenance App & People*). Three chrome kinds over three seeded Elements (`treeType: business`, bootstrap population `app-chrome`), plus a fourth seeded row of the ordinary `org` kind.

- **`app`** — the `My Maintenance App` root pinned on ROOT (`parentId: null`, `siblingOrder: -2`, above the Library). **Composition**: `Children(template: app-section + account + org)`.
- **`app-section`** — a plain chrome section. `App Settings` is the only one, and holds nothing yet: the future home of the `config` tree.
- **`account`** — the current person's account page: signed in as whom, open my record, switch person, and a disabled sign-out / sign-in-method pair (auth is design-only).
- **`Organisation`** is not chrome: it is an `org` Element seeded once in `ensure` mode, then the organisation's own tree of teams, positions and people.

**Placement**: re-root, all three. `mintVia: 'provision'` (seeded). Like the Library chrome they draw no Data Card, no add surface, no rename and no delete, and grow no provisioned lenses: chrome entailment, not permissions.

**Status: current** (2026-11-30).

## picked-lens

**Purpose**: A container of things that are not its children, chosen by hand: Critical Spares, Dave's weekly round, the three machines on my round. The *picked* counterpart to the gathered lens (`jobs`, `logbook`), which chooses by rule. Renamed from `logical-container`, 2026-12-09.

**Composition**: `Edges(members, multi) + Reads.resolver`. **Placement**: re-root. Members draw as ordinary node rows; a tap reveals the member where it lives. Removing a member never deletes it. Order is the lens's own.

A picked lens is either **shared** (an Element in the business tree) or **personal** (in the person's `config` tree). Making a personal one is open to every access level, Viewers included (SPEC → *Access and house standards*).

**Status: describe.**

---

# Cross-cutting kinds

## cross-tree action

**Purpose**: The only imperative capability — e.g. "close all child jobs."

**Composition**: `Action(cross-tree)`. **Placement**: inline. Non-idempotent under replay → needs `idempotencyKey` + `confirm`. Built last; likely never user-authorable.

**Status: open.**

## view

**Purpose**: An arrangement of the record (order, groups, hidden, highlighted) that anyone can use, fork and switch. Renamed from *saved view*, 2026-12-09; the full design is `SPECIFICATION.md → My Maintenance App & People → Views`.

**Composition**: `Children(template)`: a Note (`text-kv`), Based on (`internal-link` to the view it was forked from) any number of lens children (the view's **shelf**, `SPECIFICATION.md → Lenses → Two homes`), and any number of `view-rule` children, each a scope (`element` / `subtree` / `definition` / `type`) and a declaration (`position` / `group` / `hidden` / `highlight`). `treeType: config`, shared lane. **Placement**: re-root, listed under My Maintenance App → Views. It is read by `effectiveChildren` at render; it never writes the Elements it arranges.

"My open jobs" as a stored query is a lens, not a view: a gathered lens with a person's filter, or a `picked-lens`.

**Status: describe.**

---

# Config leaves

The leaves of config subtrees (see `SPECIFICATION.md → Config is Elements`). Most **reuse the field-like kinds outright**; only the compound earns a new kind:

- `units` — an `enum-kv` keyed to quantity-kind.
- `quantity-kind` — a fixed-option enum (e.g. `length-unit`, options {m, ft, in}), locked by `kind`-immutability.
- `staleness` — a `number-kv` in seconds.
- flags — `flag` (`multiline`, `requireCaption`, `allowOther`).
- option lists — `string-list` (`enum-kv.options`).
- thresholds — one atomic `compound` (`{LL,L,H,HH}`), co-varying values LWW'd as a single object; the one config leaf that earns a kind of its own, by necessity (atomicity), not by default.

**`flag` and `string-list` are not a config-only species.** They are the **boolean** and **list** field kinds; config is simply the only place they have been needed so far, which is what `mintVia: 'config-only'` records. If they are ever offered as standalone Data-Card rows they need real editable renderers (a toggle, a chips list) — deferred with that offer (LATER → *Config-only kinds excluded from the picker*).

These are leaves, never new primitives.

**A `memo` is not a leaf.** A kind may declare one line of prose to lead its config rows while authoring — naming the kind being created, pointing at where to change it (see `SPECIFICATION.md → The Add Surface → The bands`). It has nothing to enter, nothing to validate and nothing to store: it is authoring chrome on the kind, never a config sub-field Element.

---

# What is *not* a kind

- **Domain typology stays soft.** Pump, vessel, relay, road-bridge — and org variants like task or work-order — are user-grown `typeOf` tags on the relevant kind, never kinds and never a schema column. Identity and lens-matching key on `kind` (the one hard discriminant); the soft layer (tags, position, field-presence) feeds search / filter / sort / facet. The behaviour-free domain typology ships as **forkable seed `typeOf` data** (tag + default field bundle), read by one generic service that suggests fields from a node's `typeOf`.
- **A field Definition is not its own kind.** It is an Element of the very kind it defines, living in the `library` tree and bound to instances by `definitionId`. The Library is a population, not a kind — its *surface* is the three chrome kinds (`library` / `definitions` / `kinds`), never a kind per Definition. (This holds for re-root policy Definitions too: `fd_logbook_policy` is a `library`-tree Element of kind `logbook`.)
- **A role is not a kind, and neither is a team.** Roles in the loose sense (duties, qualifications, appointments) and teams are ordinary nodes, fields and links the organisation creates, names and places for itself. The app never needs to know what one means, so nothing about one earns the registry. A *position* is different and does earn one (see `position`). Today's `Role` link fields and role nodes are the People slice's stand-in for positions.
- **A section is not a kind.** A section heading is the fold over children that share a `group` label in the current view (`SPECIFICATION.md → Views`). It is never stored as an Element, and it can't be a parent.
- **A logical container is not a kind.** A Production Line, the hydraulic system, a priming system: anything that groups real things without being one is a plain `node` whose `Type Of` says so. A container of things that are *not* its children is a lens (`jobs`, `picked-lens`).
- **The Add Surface is not a kind.** It renders as a Field row and shares that row's shell, but nothing about it is ever stored, so it has no manifest, no placement and no entry in `FIELD_KINDS` — a phantom kind would need excluding from `allowedChildKinds`, sibling ordering and every storage query in turn. What varies between it and a persisted row (glyph, name slot, value slot, which bands) is a **role** on the shared shell. See `SPECIFICATION.md → The Add Surface`.

---

# Open Questions

1. **`ProvisionSpec` triggers** — the reconciler's remit is settled (one node per place, deterministic id, idempotent, convergent); open is the trigger vocabulary (target-appears-in-scope, schedule) and *when* recompute fires (same invalidation question as Q2).
2. **Aggregation materialization** — recompute-on-read with a memo vs materialized rollup invalidated on descendant change; acute at node scale (a `jobs`/`org` rollup over a large subtree).
3. **`person`/`org` sub-specs** — the concrete composed behaviours beyond the sketch above.
4. **Arbiter classification** — is `ArbiterSpec` a closed set of pairwise rules or a general resolver?
5. **`treeType` granularity** — policy keyed by tree root, by `treeType` enum, or per-kind?
6. **Action exactly-once** — offline-replay idempotency (keys, dedupe window), when Action is built.
7. **Sub-field granularity** — per cross-field invariant, the line between independent sub-fields and one atomic compound sub-field. (A 2026-08-17 "fully decomposed" resolution rode the rejected place-design and was reversed 2026-08-20 — the compound stands; see SUPERSEDED.)
12. **`treeType` on a container that holds mixed subtrees** — the tag is stamped per Element, not inherited. The `Field Library` root, its two lens children, and every Definition with its config subtree all carry `library`, so nothing is mixed today. When an app-level Node holds the Library (`library`) beside App Defaults (`config`), that Node is neither. Decide before the second such container exists, not before the first.
8. **Disposition encoding** — is owned/delegated an authored flag on the Definition-side sub-field (and where), or entailed by template-vs-open? (`pinned` was dropped 2026-12-09: locking a value is access and approval.) Plus the read-time cost of assembling a Definition's config subtree vs the old blob (memo / materialization — bounded, but measure).
9. **Canonical classifier tag** — **resolved 2026-11-30 (People slice):** the classifier is the `Type Of` field, named by the pack's `classifier` binding. It stays an ordinary, user-grown, optional field — nothing is required or controlled — but the app reads it (create-picker types today; search, filters and templates next). Identity still stays on `kind`.
10. **Approval validity predicate** — is `ValiditySpec` only rev-staleness, or also target-*state* predicates (an `approval` valid only while its target Job is in state X)? Scoped to rev-staleness for now.
11. **`approval` cannot freeze by `rev`** — the value shape above (`{ targetId, rev }`, pinning `${targetId}:${rev}`) assumes `rev` names one revision globally. It does not: `rev` is minted from a local-only read, so two clients editing the same element offline both reach rev 5 (ISSUES Tech Debt #4, fixed 2026-08-13 by making the history *id* unique — which repaired convergence but confirmed `rev` is only a per-client sequence). "Approved @ rev 4" therefore promises a precision the storage layer cannot deliver. Two routes when this kind is built: pin the full history row id (unique, immutable, already a stable handle), or drop the pointer entirely and have the approval **snapshot** what it approved into its own child subtree, with staleness read from the target's server-stamped `updatedAt` rather than a revision counter. The second removes `approval`'s dependency on the history log altogether and would leave `rev` with no consumer.
