# People slice, part 2: Type Of create labels, search-to-pick, "Linked from"

## Context

Part 1 (PR #23) added people, My Maintenance App and the switcher. In the UI, roles
are still awkward: you can't see who holds a role, giving someone a role means
pasting an id, and every create button says "Add Sub-Asset". Agreed in chat
(2026-11-30):

1. **The create label comes from what's already there.** The create picker
   offers the `Type Of` values already used by the node's children. Picking one
   says "Add Team" and creates a node with Type Of filled in. Nothing is configured
   and nothing is locked in. Settings that flow down and templates can layer on later.
2. **Link targets are picked by typing.** A search over the in-memory node index,
   with addressed results. It's the first Search, and the same function later
   serves global search and searching the Library.
3. **Reverse links.** `linksTo(id)` scans on demand, and a **"Linked from"** band
   in node details lists the links grouped by their label. That makes "Role ←
   Dana, Alex" fall out with no role-specific code.

**`Type Of` becomes the app's classifier.** It's still an ordinary field (soft,
user-grown, multi-valued in spirit), but the app now reads it. That answers
ELEMENT-MODEL Open Question 9 (*canonical classifier tag*). Following the
pack-binding pattern, its Definition id is resolved through a new pack binding,
`classifier`, not a code constant.

## Design

### 1. Type Of options in the create picker

**Classifier binding.**
- Add `classifier: DEFINITION_IDS.typeOf` to `DEFAULT_PACK` and the pack `types.ts`.
- Add a resolver `classifierDefinition()` in `src/data/packs/activePack.ts`, next
  to `constructionDefaults()`.

**Query: `childTypes(parentId)`** in a new `src/data/services/childTypes.ts`,
component-free and unit-tested with fake-indexeddb.
- Read the parent's re-root children, skipping lens kinds (`isLensSurfaced` and
  provisioned lenses).
- For each child, read its live Field bound to the classifier Definition. A
  non-empty trimmed string value counts.
- Return `{ kind, typeOf, count }[]`, keyed by kind plus case-folded typeOf,
  sorted by count descending and then name. The pairing with kind matters: a
  "Technician" seen on `person` rows creates a person.

**Hook: `useChildTypes(parentId)`** in `src/hooks/`. It reloads on storage events
under the parent, using `storageEventRelevance` helpers where they fit.

**`CreateNodeButton`** gains an optional `types` prop (the `childTypes` result).
- The `<select>` lists a "Here" `<optgroup>` of types (option label = the typeOf
  value) above the existing kinds group.
- The select now appears whenever there is more than one option in total.
- The chosen option decides the button label:

| Chosen | Root variant | Child variant |
| --- | --- | --- |
| A type | "Create New Team" | "+ Add Team" |
| A non-`node` kind | "Create New Person" | "+ Add Person" (`pickerLabel`) |
| `node` | "Create New Asset" (unchanged) | "+ Add Sub-Asset" (unchanged) |

- `aria-label` follows the label.
- `onClick` passes `{ kind, typeOf? }`.

**`useNodeCreation.start({ kind, typeOf })`** becomes async.
- Before `startConstruction`, it calls `seedPendingDraft(id, constructionDefaults())`
  and then sets the classifier row's `value` to `typeOf` via `savePendingForms`.
- The construction surface is stored-draft-wins, so it opens showing Type Of = Team.
- Callers to update: `RootView.tsx` and `BranchView.tsx`. Both pass
  `useChildTypes` (ROOT passes `null`, meaning roots).

**Demo fixture.** `demoPeople.ts` gains Type Of values (teams "Crew", roles
"Role", people "Staff") so Organisation shows the effect immediately.

### 2. Search-to-pick for `internal-link` (ISSUES #26)

**Node index.** `NodeSummary` gains `kind`, so the index can drop lens containers
(otherwise every node's "Jobs" and "Logbook" would flood the results). Touches
`src/data/nodeIndex.ts`, `nodeIndexSubscriber.ts` and `initStorage.ts`
`seedNodeIndexFromDb`.

**`searchNodes(query, limit = 8)`** in `nodeIndex.ts`. Pure and synchronous.
- Case-insensitive.
- Ranking: exact match, then name starts with the query, then a word starts with
  it, then the name contains it. Ties go to the shorter address, then the name.
- Excludes provisioned lenses and chrome.
- Each result carries `{ id, name, kind, path }`, where `path` comes from
  `getAncestorPath`.
- A query equal to a known element id returns that element first, so pasting an
  id keeps working.

**`InternalLinkField` edit mode.**
- The input becomes a **query box** with placeholder "Search by name…".
- A result list renders under it, inside the row (`rootRef`), so tapping a result
  isn't an outside click. Each row shows the name plus a muted address (the last
  two segments, full address in the tooltip, as the value cell already does).
- Tapping a row, or pressing Enter for the top result, calls
  `inputChange(targetId)` then `save()`.
- `onPointerDown` on a row calls `preventDefault`, so the input keeps focus.
- The edit codec changes: `parse` accepts only a known id or an empty string. Any
  other leftover text **rejects** (`validate` throws), so blurring on stray text
  doesn't write `{targetId: "Supervi"}`. Escape and outside-tap still cancel.
- An empty query shows no list. An empty query committed clears the link, as today.

**Kept out on purpose:** Definition hints (look for Type Of / start in), Field
targets in results (Fields aren't in the index; pasting a Field id still works),
and browse-to-pick. These are noted in LATER.

### 3. `linksTo` and the "Linked from" band

**`IDBAdapter.listLinksTo(targetId)`.**
- `db.elements.where('kind').equals('internal-link')`, then keep rows with
  `deletedAt === null` and `value?.targetId === targetId`.
- It's a scan, which is the first fork in LATER → *Edges have no inverse*.
- Exposed as `IElementQueries.getLinksTo`.
- This one query is the seam: if links become rows later, only it changes.

**`groupBacklinks(links)`** is a pure helper, unit-tested. It turns the links into
`{ label: link.name, owners: ownerId[] }[]`, grouped by the link field's own
`name` (its Definition label snapshot), labels A–Z.

**`useLinksTo(id)`** hook. It reloads on any `ELEMENT_WRITTEN` whose kind is
`internal-link` or whose id is the target.

**The band.** `TreeNodeDisplay.detailBands()` gains a band `{ id: 'links', title:
'Linked from', present: links().length > 0 }`.
- The body is one line per group: **Role** ← Dana Okafor, Alex Moreau.
- Each owner's name comes from the node index and is a button that calls
  `revealElement({ elementId: ownerId, branchId: owner.parentId })`, the same
  travel `→` already uses.
- Chrome is excluded, as the Tools band is.

## Steps (commit and push after each)

1. Docs:
   - SPEC: CreateNodeButton variants (labels from Type Of), a node details
     "Linked from" band, and the classifier binding in *The starter Library*.
   - ELEMENT-MODEL: `internal-link` gets search-to-pick and backlinks; Open
     Question 9 is resolved as the `Type Of` classifier binding.
   - LATER → *Edges have no inverse*: scan chosen and shipped.
2. `linksTo`, `groupBacklinks`, `useLinksTo` and the "Linked from" band.
3. `kind` in the node index, `searchNodes`, and the `InternalLinkField` search picker.
4. Classifier binding, `childTypes`, `useChildTypes`, CreateNodeButton types and
   labels, `start({kind, typeOf})` prefill, and the demo fixture's Type Of values.

## Critical files

`src/data/storage/IDBAdapter.ts`, `src/data/storage/storageAdapter.ts`,
`src/data/queries/{index,types}.ts`, `src/data/nodeIndex.ts` (+ subscriber,
`initStorage.ts`), `src/components/DataField/InternalLinkField.tsx` (+ CSS),
`src/components/TreeNode/TreeNodeDisplay.tsx`, new `src/hooks/{useLinksTo,useChildTypes}.ts`,
new `src/data/services/{childTypes,backlinks}.ts`, `src/components/CreateNodeButton/CreateNodeButton.tsx`,
`src/hooks/useNodeCreation.ts`, `src/components/views/{RootView,BranchView}.tsx`,
`src/data/packs/{defaultPack,activePack,types}.ts`, `src/data/fixtures/demoPeople.ts`,
`docs/{SPECIFICATION,ELEMENT-MODEL,LATER}.md`.

## Verification

- `npm run typecheck && npm run lint && npm run test`. New unit tests cover:
  - `searchNodes` ranking, lens exclusion and id paste
  - `listLinksTo` (live, deleted, other targets) and `groupBacklinks`
  - `childTypes` (counts, kind pairing, empty and whitespace values, lens exclusion)
  - `classifierDefinition()`
- Playwright on the emulator at 375×667, after `__mintDemoTree()` and
  `__mintDemoPeople()`:
  1. On Supervisor, the "Linked from" band shows Role ← Dana, Alex and Approver ←
     Technician, and tapping Dana reveals her card.
  2. On a person, open a Role link, type "tech", and the results show "Roles /
     Technician". Tap it, and it commits and resolves. Stray text plus blur doesn't
     commit.
  3. In Mechanical crew the picker offers "Staff" and the button reads "+ Add
     Staff". Create a person, and the construction card shows Type Of = Staff.

  Send screenshots at `deviceScaleFactor: 2`.
- `npx cypress run` headless. The `add-surface`, `core-loop` and `node-rename`
  specs exercise the create button and the aria-labels that must stay
  "Create New Asset" and "Add Sub-Asset" for `node`.

## Project Context Management

After the user confirms parts 1 and 2 work:
1. **docs/ISSUES.md**:
   - Delete #26 (picker landed).
   - Narrow #19 (the overlay now has a viewer) and #33 (per-person settings sync,
     now urgent).
   - Add hand-test observations.
2. **docs/IMPLEMENTATION.md**:
   - The org tree is business-tree.
   - Identity is a signal read untracked by storage.
   - `app_org` seeds in `ensure` mode.
   - `person` is a kind, but roles and teams aren't.
   - Type Of is the classifier via a pack binding.
   - Backlinks are scanned, behind one query.
   - The picker's parse rejects stray text.
3. **docs/LATER.md**:
   - Teams as a cascade layer.
   - Real auth, and the Firestore rules expiry on 2027-01-31.
   - Approval resolution and enforcement.
   - Permissions held by roles.
   - Per-person view-state sync.
   - Definition hints for the picker, browse-to-pick, and Field targets in search.
   - Words as settings (1C) and templates per type.
   - A "Linked from" band for Fields.
   - Retire the "Identity as a resolver seam" bullet and the *Single-user*
     simplification (both done).
