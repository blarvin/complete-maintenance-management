# ISSUES.md — Active Work Queue

Live queue of open work, ordered by priority within each section. Completion lives in git history, not here.

**House rules:**

- **Only open items.** When done, **delete** — don't check off. The code is the record.
- **One-line outcomes**, not task breakdowns. "Delete with undo" beats five bullets about dialogs + snackbars + cascades. Say where it came from — "surfaced in the Phase IV hand-test", "same in the Qwik original". An item with no provenance is a guess.
- **One screen where it counts.** Bugs and Features stay scannable — prune to LATER.md or delete. The themed sections and Tech Debt are long tails; sweep them when they stop being read.
- **Sections group; position is a hint, not a queue.** Work is picked by what's worth doing, not by order. No statuses. Section membership is a label, not part of an item's identity — moving one between sections changes nothing about it.
- **Agents append to the bottom** of a section, taking one past the highest number ever issued (see *Item numbers* below), and only file what they observed. Reordering is the dev's.
- **Bugs first**, then Features, then Tech Debt.
- For deferred ideas see LATER.md. For product scope see SPECIFICATION.md.
- **Item numbers are stable ids, unique across the whole file.** One sequence runs
through every section; deletions leave gaps and nothing ever renumbers. A new
item takes **one past the highest number ever issued** 
- **The high-water mark.** *Highest ever issued* is normally just the highest
number present, and stops being that the moment the top item is resolved. So
**deleting the highest-numbered item leaves its bare number behind**

---

## Bugs

59.) **The first tap on + Add Field just after committing an edit is ignored — not reproduced** — seen once under Playwright (C9 #3: a tap within ~0.5s of an Enter commit did nothing; a second ~1s later worked). Re-run 2026-12-03 with mouse, touch and offline, tapping 0–1000ms after the commit: the first tap opened the row every time. Its sibling sighting (C2 #12, double-tap on a link value) was the double-tap pairing bug, now fixed. Confirm by hand on a phone; close if it never shows.

80.) **A reading's freshness is measured from any write to the Field, not from when the value was last taken** — `NumberKvField` computes `stale` from the Element's `updatedAt` (`computeNumberKvState(…, props.updatedAt)`), and `updatedAt` moves on every write. Reachable today: `restoreElement` (`IDBAdapter.ts`) stamps `updatedAt: now`, so restoring a deleted, long-stale reading shows it fresh. Reordering (a `siblingOrder` write), a Field rename and a convergence migration will do the same once built. Freshness should read the time of the last value write (the newest `value` history row), or, once readings land, the last observation (SPEC → *Fields → Readings*). Read from the code, 2026-12-09, after the user asked for it to be filed.

83.) **A deleted person's edits show as raw ids** — `personName` (`src/data/people.ts`) resolves only live people, so once a person, or an ancestor of theirs, is deleted, every history row, *deleted by* and *coined by* they authored shows a bare id. SPEC → *Who you are* promises a name, never an id. Resolve names over deleted people too (perhaps *Dana (left)*). Read from the code answering PRD §13 (forgetting a person), 2026-12-10.

84.) **Deploy the new Firestore rules before 2027-01-31** — `firestore.rules` no longer expires (IMPLEMENTATION → *Firestore rules without sign-in*), but rules don't ship with Netlify: until the file is published (Firebase console → Firestore → Rules, or `firebase deploy --only firestore:rules`) production still runs the open starter rule, which refuses every read and write after that date. Delete this item once deployed. Rules replaced 2026-12-17.

86.) **The app never asks for persistent storage** — nothing in `src/` calls `navigator.storage.persist()`, so the browser may evict IndexedDB under storage pressure (and Safari has cleared storage for sites unused for a week unless installed to the home screen), taking any unpushed writes with it: against principle 5. Ask for it (on install or first write) and show the answer near sync status. Needs an installed-PWA check. Read from the code answering PRD §13 (holding the whole organisation), 2026-12-10.

## UI, styling, layout

4.) **Left or Right chevrons??** - A/B testing is the only real way to know. Earlier iterations attempted to follow the informational tiers... but who knows?

63.) **A Field Library Definition card's ⋮ does nothing** — the card shows the ⋮, but `DefinitionsIndex.tsx` passes `NodeHeader` no `onDetailsToggle`, so neither a double-tap nor Enter opens anything. A Definition's provenance ("Coined … by") is only reachable in Add Field → Kind → its kind's list. Either give the card a details panel (where "Coined … by" would naturally live) or drop the ⋮. People-slice re-run, C1 #11 (Playwright, 2026-12-03).

64.) **Common field labels ellipsize at body size** — the label column stayed 120px (`--label-width`) when body text went 11→16px, so it holds ~14 characters: *Operating Pre…*, *Filter Part Nu…*, *Service Interv…*, *Last Service …* in the demo tree. Chosen over a narrower value column; the full name is still the row's `title`. If it grates on the phone: widen the column, or stack label over value below some width. Readability pass, 2026-12-06.

65.) **Field values keep a text-height tap area (22px, not 44)** — passes WCAG 2.5.8 (AA) by spacing at 44px row pitch. The old blocker is gone: the value now carries `touch-action: manipulation` and judges taps on completion (`useTap`), so a hit area grown to the row's height would no longer stop the page scrolling. Growing it is now a sizing-only change, pending a phone check of the B+A gesture work. Readability pass, 2026-12-06.

66.) **Node ⋮ and chevron are 44×30 each** — kept stacked by decision, in a 60px header, so each gets half the height. Passes WCAG 2.5.8 (24px), not 44. Readability pass, 2026-12-06.

67.) **The under-construction node name input renders regular weight at body size, not as a title** — `input.nodeTitle`'s `font: inherit` (TreeNode.module.css) outranks `.nodeTitle`'s weight and size, so the name being typed doesn't look like the title it becomes. Seen in the readability pass screenshots, 2026-12-06.

68.) **A deep breadcrumb trail is tall** — each crumb line is a 44px tap target, so the 7-deep stress chain's trail is ~180px at the top of node details (crumbs ellipsize at 10em, two per line at 411px). Fine for now; a collapsed middle (`A / … / F / G`) would cap it. Stress fixture, readability pass, 2026-12-06.

## Features

10.) **Copy-As-Template** — node-details affordance cloning skeleton-only (no history/readings/memberships), org-scoped, persisted on demonstrated reuse.

15.) **Should TreeNodeDetails' subsections be reorderable?** - It could easily be part of the authoring config. But should it?

16.) **Change TreeNodeDetails/Config to /"Settings"?** - Decide what, if anything, can be edited from there. If nothing, then why show it? Even though it shows info from config, user-facing idea is "settings".

18.) **Single Image Field / History is just the history of the caption.** - Decide composite Field structure and layout. 

47.) **A** `Definition` **carries no version and no description, so two of the five facts #17 asked a Kind-band row to show could not be shown** — the row now carries `id`, `updatedAt` and `authorId` (rendered *Coined when by who*, correct because a Definition is written once — fork-never-mutate, SPEC → *The cascade*). The other two have no home: there is no `version` column, and under forking there is nothing for one to count — a successor is a new Definition with a new id, which is why the id is doing the disambiguating. `description`/`byline` is now also how two Definitions marked *not the same* are told apart (SPEC → *The Library → Convergence*); adding either is a data-model change, not presentation. Read from `models.ts` while implementing #17, 2026-08-22. **Library card (user, 2026-12-04):** the Field Definitions card's second line should ideally carry this description plus a usage count, replacing today's raw id (SPEC → *The Library → Previews*); the id moves to a details panel, which waits on #63.

62.) **Drop "act as nobody": every write should have a person** — user decision 2026-12-03 (answering the people-slice test run's "should there be a way back to Local user?": no, and acting as no one is no longer needed). Today `localUser` is the state before anyone is chosen and the fallback when the acting person is deleted, directly or under a deleted ancestor (#58's fix kept that fallback). Removing it needs three answers first: what a fresh device with no person chosen shows (a forced pick? the first person?); what happens when the acting person is deleted (pick again? block deleting yourself?); and what a brand-new app with no people yet does (Account → create yourself?). Existing `Local user` history stays as it is. **Decided 2026-12-10:** real sign-in answers all three (SPEC → *Who you are → Next: sign-in and accounts*), so no interim forced pick is built; this closes when sign-in lands.

74.) **Broken links need a look of their own, and a way to be known broken** — since 2026-12-07 a link value is drawn as a link (accent underline) whenever it has somewhere to go, so a dead one looks exactly like a live one until it is tapped. Two halves:
- *Display*: a distinct broken style (e.g. muted text, dashed or struck underline, a marker), plus what a tap on it does — still try, or open the editor straight away.
- *Detection*, which differs by kind. **Internal** is knowable locally: the target id resolves or not. Today only an id that never existed shows `(unresolved: …)`; a soft-deleted target still renders live (#28 — fix that first). **External** cannot be known until something tries the URL, and the browser cannot check it for us (cross-origin requests return opaque responses, so a 404 is invisible). Usual patterns: a server-side checker (scheduled or on save) that records status plus last-checked time; flagging on failure when a user follows it; a user-reported "mark broken"; or showing *last checked* rather than claiming *broken*. Needs a decision on where the status lives (on the Field's value, or beside it as metadata) and whether a server-side check is in Phase 1 scope at all.
Raised by the user in the link restyle, 2026-12-07. **User, 2026-12-10 (PRD §13):** through the prototype phases a broken external link is found by someone trying it; no checker. What remains is the display, and internal detection (#28 first).

75.) **Required facts: build the gap report** — decided 2026-12-10 (SPEC → *Reach → Required facts are a reach, not a lock*): no presence lock; a fact is expected by a type's bundle at birth, and a gap report (a lens whose source is a reach plus *lacks this fact type*) lists every thing still missing it. What remains: the *lacking* match, and a lens source that uses it. Raised by the user in PRD review, 2026-12-09.

77.) **Build Convergence** — specced 2026-12-09 (SPEC → *The Library → Convergence*), replacing #11, #13, #29 and #73: the *Similar* lens, *Used by*, Merge into / Rename everywhere / Not the same as, Change… on a Field's Config band, migration history (`definitionId` rows with a `note`), retiring by *Replaced by*. Prerequisite: the pack's Definition population goes `ensure` (LATER → *Definition Packs*). Decided by the user answering PRD §13 Q3–5, 2026-12-09.

79.) **Node convergence** — specced as Next (SPEC → *Convergence → Nodes*): two things with one serial number merged, or kept as one thing with two ends (`other-end`, #21). Raised by the user, 2026-12-09: "two hoses with THE VERY SAME SERIAL NUMBER".

82.) **Build readings** — specced 2026-12-10 (SPEC → *Fields → Readings*; ELEMENT-MODEL → *readings*, which kinds still open): an unchanged save on a reading records an observation (`action: "observe"`), the snackbar says *Confirmed — still …*, history shows confirmations and never hides them as duplicates, and freshness runs from the last observation (fixes #80 for readings). `number-kv`'s `expectedRefreshSeconds` moves to the reading kinds. Settles PRD §13's last question, user decision 2026-12-10.

81.) **Deleting and recreating loses one-off arrangements** — the model makes delete-and-recreate the cheap fix (a kind is immutable; a wrong Field is deleted and re-added), and a recreated element has a new id. Views (SPEC → *Views*, 2026-12-09) shrink this a lot: rules scoped to a fact type, a type or a subtree apply to the recreated element by themselves. What is still lost is every `element`-scoped rule (*just this one*), in every view that had one, and the new element lands at the end of creation order. Directions to weigh: a successor inherits its predecessor's `element` rules whenever a *Replaced by* link exists (resolved at read time, so nobody's view is rewritten); and a "replace" act that recreates in place rather than delete-then-add. Raised by the user, 2026-12-09.


## Architecture

The registry/manifest model is decided (SPECIFICATION.md → Data Model; per-kind specs in ELEMENT-MODEL.md). Each item below is a widening, not a rewrite. What already landed is recorded in IMPLEMENTATION.md, not here.

19.) **Views: resolve the view chain in** `effectiveChildren` — redesigned 2026-12-09 (SPEC → *My Maintenance App & People → Views*): no house order and no per-viewer overlay; a view is a shared `config` Element of scoped rules that can follow another view. The seam is in, and since the People slice (2026-11-30) there is a viewer (`currentPersonId()`, `src/context/userContext.ts`). What remains: the `view` / `view-rule` kinds, resolution, the Views row in My Maintenance App, and the scope snackbar on moves. The inherit-unless-override step is the arbiter (#22).

20.) **Chrome entailment — remaining regions** — rich lens rows (the per-job status/priority/owner "primary line"; waits on `Action`) and the manifest-driven shell regions (meta-field children → Details/Settings, grouping-tag → section header).

21.) **The rest of the catalogue (ELEMENT-MODEL catalogue)** — the `Edges` family (`other-end` / `approval`), `asset-gallery`, `picked-lens` (was `logical-container`). (`person` landed with the People slice, 2026-11-30.) Specs in ELEMENT-MODEL.md. The fourth Edges member landed separately as `external-link` (2026-08-12); these still wait on the overlay (#19) or on `ElementHistory` reads.

22.) **The cascade / arbiter** — `inherit-unless-override` honoring the config-sub-field `disposition` (owned / delegated), reading `ancestors/transitive` — the traversal itself is built (`gatherAncestors`, nearest-first), so what remains is the arbitration. The disposition vocabulary is already encoded on the schema; this wires it. Identity is no longer a blocker: the People slice (2026-11-30) gave the cascade its user (`currentPersonId()`, `src/context/userContext.ts`) and roles as plain org nodes a person links to, so what remains is the arbitration itself.

23.) **Cross-ancestor rollup duplication (by design)** — the transitive gather shows one job in every ancestor's Jobs rollup. Not a bug; revisit with depth-scoping / de-dup if it bites. The nested-job half is gone (sub-jobs decided against 2026-08-12, ELEMENT-MODEL §job); what remains is one deep job appearing in every ancestor above it.

24.) `KindAdornment` **re-gathers the whole subtree on every write** — a BFS over the parent's subtree per (debounced) `storageEventBus` emit, plus a `FieldList` subscription per expanded `NavigableRow` — O(subtree) per write. Fine at prototype scale; revisit if sluggish.

25.) `NavigableRow` **"peek" is read-only for adding but not editing** — `hideAddSurfaces` hides the add surfaces, but fields in the expanded `FieldList` stay double-tap-editable. Intentional; revisit if a truly inert preview is ever wanted. **The Library lens was the first surface to want one and decided against it** (2026-08-20): its previews are *live but write-free* — the real Renderer in `pendingMode` over preview-local state, with no Element behind the row — which reads better than inertness and needs no new render path. The truly-inert variant still has no caller.

27.) `stream` **shape member + arrangement law** — named in the SPEC value-shape vocabulary but carries no arrangement law yet; joins `ValueShape` with its first consumer (e.g. a logbook feed).

28.) `resolveEdge` **cannot tell a deleted target from a live one** — `getElementById` is a bare `db.elements.get(id)` (`IDBAdapter.getElement`), unlike `listChildElements` directly beside it, so a soft-deleted `internal-link` target keeps resolving: the row renders its address and still offers `→`, which reveals into a card whose filtered child list no longer contains it. Soft delete not cascading (SPEC → *Soft Deletion*) adds a second case no per-row check catches — a target beneath a deleted ancestor carries `deletedAt: null` and looks healthy while being unreachable. Widen `resolveEdge` to a status (`live | deleted | unreachable | missing`) and render the four distinctly, keeping the last-known name on a tombstone rather than collapsing to a bare id. `missing` **must never read as deleted** — an unresolvable id may simply not have synced down yet, the same reasoning as IMPLEMENTATION.md → *Retention over reconciliation*. This is also the seam `ValiditySpec` plugs into when `approval` lands. Read from the code 2026-08-16; the docstring in `InternalLinkField.tsx` asserted the opposite and was corrected in the same pass.

**A child card cannot be renamed, by construction.** Rename is offered only where the tap is not already spoken for — on a clickable card the *first* tap of the double-tap re-roots, so there is no gesture left. Getting to a node's PARENT card costs the one tap that was in the way, so this is a shape, not a gap; it becomes a gap only if a card ever needs renaming without being entered. Landed with the node half, 2026-08-22.

**A node with no subtitle has nothing to double-tap.** `NodeSubtitle` renders an empty div, so an absent subtitle cannot be added in place — only replaced once it exists. The fix is a placeholder in the empty case (the shape `DataField` uses for an unfilled value), which is chrome the rename decision deliberately declined; worth doing if adding a subtitle after the fact is ever wanted. Observed while building the node half, 2026-08-22.

30.) `listRootElements` **hardcodes an implicit population gather** — `treeType === 'business'` at `IDBAdapter.ts:218` *is* the ROOT view's definition, and the Library lens adds a second population read (`library`-tree roots) beside it. `SourceSpec.relation` only speaks `children | ancestors | edges`, so "every root of a typed tree" has no explicit form; a population relation would let ROOT and the Library ride one primitive instead of two hardcoded filters. Fine as an implicit default for now. Surfaced in the Library-As-Lens-Tree design discussion, 2026-08-20.

31.) **The Library's two lens children are seeded; they could be provisioned** — v1 seeds all three Library chrome Elements (the `library` root plus `definitions` and `kinds`) as constant-id idempotent seed writes, because a boot-time singleton is exactly the seeder's job. The other way: the two children declare `provision` capabilities and ride the existing `KIND_CAPABILITIES`-derived schedule (`${parentId}::definitions`, the `jobs` pattern), triggered by the `library` root's creation — no new machinery, but nothing needs it while the trio is fixed. Decided seed-for-now in the Library-As-Lens-Tree design discussion, 2026-08-20.

33.) `per-user` **config sync is declared but collapses to shared** — `treeSyncMode('config')` returns `'per-user'` (`treePolicy.ts:35`), and the only consumer is `shouldSyncTreeType`, which asks "does it sync at all" and gets `true`. Nothing scopes the push, so the first `config`-tree row would ride the same shared lane as business content — a user's private prefs pushed to everyone, which is the one failure mode the typed-trees seam exists to prevent. Inert today only because Phase 1 has no `config` producer (the module docblock says so), which means **the first config producer is also the first test of this routing**: land those rows local-only and turn sync on deliberately rather than discovering the guard and the feature at once. Read from `treePolicy.ts` while scoping the per-population bootstrap, 2026-08-21. **Likely obsolete (2026-12-09):** views, the planned first `config` producer, are shared business data (SPEC → *Views*), so nothing planned needs the per-user lane; decide whether to remove the declaration rather than wire it.

87.) **A job can still hold a job, one node down** — sub-jobs were decided against (ELEMENT-MODEL → *job*), but `ensureProvisionedLenses` skips only lenses, lens-surfaced kinds and chrome (`provisionLenses.ts:44`), so a plain node inside a job grows its own Jobs lens and job → node → job can be made. Found reading the code while drafting `DRAFT-WORK-RECORDS.md` (Depth), 2026-12-12; not hand-tested.

## Tech Debt

35.) **Single 605 kB bundle, precached atomically** — one chunk (168 kB gzip, Firebase-dominated) trips Rollup's size warning, and the SW precaches via `cache.addAll`, which is all-or-nothing: one failed fetch on a cold install caches nothing. Fine at prototype scale; split the vendor chunk if offline install ever proves flaky. Untouched deliberately — code-splitting is a real decision, not a mop-up nicety: this is a route-less FSM app, so the natural seams are the kind renderers and the Firebase SDK. (Consolidated 2026-08-14 from a duplicate LATER entry under *PWA & Build*.)

37.) **Four** `ConfigForm`**s are now unread by any live surface** — `TextKv`/`EnumKv`/`NumberKv`/`SingleImage` config forms, plus `LogbookConfigForm` and the required `ConfigForm` field on `InlineManifest`. Definition authoring is tree rows driven by `configSchema`, and cross-field invariants moved to `CONFIG_VALIDATORS`, so nothing reads them except the dormant composer's `DefinitionAuthoringForm`. They live and die with the composer stack rather than separately — retiring them alone would break its restorability, which is the whole reason it is kept. Observed 2026-08-15 finishing Phase II.

38.) **Config nesting depth, at phone width** — a `number-kv` goes band → group → compound → member, each indent one `--chevron-col-width`, inside a Data Card already indented under a node. Re-checked 2026-08-15 after the rework, at a 638px card (≈ `--container-max`): it reads comfortably, and the retired picker's `border-left` plus its `space-4 + space-2` indent are gone, so a level came off. **Actual phone width is still unverified** — Chrome would not shrink below ~674px inner width, so this stayed a hand-test on a real device. Cheapest fixes if it ever bites: drop the indent for the innermost level, or let a group row's children align with the group label rather than past it.

56.) **Restoring a deleted Field reinstates its stale** `siblingOrder`**, so it can land out of order or tie with a newer Field** — `nextSiblingOrder` (`IDBAdapter.ts`) deliberately counts only live siblings, so a soft delete releases the slot and the next Field added takes the same number; `restoreElement` then only clears `deletedAt`, leaving the old `siblingOrder` in place. The restored Field ties with whatever took its slot, and its position against later additions is whatever the stale number says. Restore should either re-mint at the end (`nextSiblingOrder`) or renumber the run. Filed in the 2026-08-24 Issues pruning; cause read from the code 2026-11-30.

70.) **Dead `.historyChevron` rules** — `DataFieldDetails.module.css` still styles a history chevron (triangle, mobile pinning) that no component renders; history entries draw inline now. Found when a hit area added to it in the readability pass had nothing to attach to, 2026-12-06.

71.) **Disclosure triangle math still copied in four modules** — `DataField`, `NavigableRow`, `LensCreate` and `DataFieldDetails` restate the border-trick widths instead of reading `--chevron-glyph-right` / `--chevron-glyph-down`, so a per-user glyph override would miss them. Read in the readability pass, 2026-12-06.

72.) **`core-loop` flaked once on a full run** — the ⋮ detached mid-`trigger` (Enter to open node details) in one full headless run on 2026-12-06, and passed on the immediate re-run alone and on the next full run. Readability pass; not reproduced since.

76.) **Code still carries `pin`** — `Disposition` includes `'pinned'` and `TargetSpec` has `pin?: 'live' | 'revision'` (`src/kinds/types.ts`), and `capabilities.ts` sets `pin: 'live'` on `internal-link`. The docs dropped both 2026-12-09 (links are always live; locking is access and approval). Remove them and their comments.

78.) **Code still says `appearance: 'portal'`** — `TargetSpec.appearance` is `'citation' | 'portal'` (`src/kinds/types.ts`); the docs renamed the second to `'end'` on 2026-12-09, when general portals were dropped for picked lenses and only physical other ends kept the overlay. Rename with #76's clean-up.

85.) **Every launch pulls the entire organisation** — `initStorage.ts` runs `syncFull()` at startup, and `FullCollectionSync` pulls every Element and every history row and applies them all. Fine at demo size; at the scale in LATER → *Holding the whole organisation* it is millions of billed document reads and minutes per launch, per device. A full pull belongs to a first install or a repair; a launch with a cursor wants delta. Read from the code answering PRD §13, 2026-12-10.
