# People slice: identity seam, person switcher, "My Maintenance App"

## Context

PRD §8.2 says the next tier is where the product stops being single-user. Today
every write is stamped with the constant `localUser`
(`src/context/userContext.ts` → `USER_ID`). Nothing can be per-person until
there is a person. This branch is **UI/UX-first**. Auth is fake. People exist
so the user can **switch between them** and build per-person views, reports,
logbook work, filters and permissions on top later.

Decisions made in chat (2026-11-30):
- **Option A:** no real auth. The account and sign-in screens are UI and design only.
- **Role, not Team, and both are just Elements.** A team is a node, and so is a
  role. A role is the org's own content, like an asset or a Field Definition:
  - Users create roles wherever they belong: under Organisation, inside a job or
    project, or as a temporary role.
  - A person can hold any number of roles.
  - The code never needs to know what a role is.

  So there is **no `role` kind**. A Teams cascade layer goes to LATER.
- **No hardcoded approvers.** Approval is groundwork only: an `Approver` link
  Definition in the starter pack, which a role (or anything else) can carry as an
  ordinary field. Nothing resolves or enforces approval yet.
- **The person switcher always shows** at the bottom, like the EMULATOR badge.
- **Per-person view state is local**, per person per device. Syncing it per person
  comes soon after (ISSUES #33).

**Why `person` is still a kind** when roles and teams aren't: it is the one thing
the code must find reliably. Who you can switch to, whose id stamps `updatedBy`,
and who owns a per-person view all key on it. ELEMENT-MODEL already says it earns
the kind as the identity/overlay anchor, and identity keys on `kind` (the hard
discriminant), never on tags or field presence. Everything about a person
*besides* that (roles, email, team) is ordinary fields and position.

## Design

**Identity seam.** `userContext.ts` becomes `currentPersonId()`, a Solid signal
persisted in localStorage (`cmm:currentPerson`), plus `setCurrentPerson(id)`.
`getCurrentUserId()` keeps its name and reads the signal, untracked, so storage
callers don't change (`IDBAdapter.ts` ×5, `historyHelpers.ts`,
`useElementChildren.ts`). If no person is set, or the person has been deleted, it
falls back to `localUser`. `USER_ID` stays as that fallback constant.

**Names, not ids.** Add a `personName(id)` resolver plus a `usePersonName(id)`
accessor hook. They read the person Element's `name` and map `appDeveloper` →
"App" and `localUser` → "Local user". Use them wherever `updatedBy` is rendered:
- `DataFieldHistory.tsx:109`
- `DeletedFields.tsx:100`
- `DataFieldDetails.tsx:114`
- `TreeNodeDisplay.tsx:243`
- the Kind-band "Coined … by …" row

**One new kind: `person`.** Re-root, `mintVia: 'node-create'`, `Children(open)`,
physical container, behaving exactly like `node` otherwise. It's touched in the
usual five places: a manifest, `registry.ts`, `capabilities.ts`, `placement.ts`
and `mintVia.ts`.
- The node's `name` is the person's name.
- It gets the same provisioned lenses as any node. No special-casing.
- `person` is added to `internal-link`'s `edges.target.allowedKinds` (today
  `['node','org','job']`). Role nodes are plain `node`s and are already linkable.

**How someone holds a role.** A person carries one `Role` field per role: an
`internal-link` pointing at whatever node is the role, wherever it lives. Several
roles means several fields. Job-scoped roles point into the job.

**Starter-pack Definitions** (`defaultPack.ts`). These are ordinary Library
vocabulary. Users can ignore them or coin their own.
- `Role`: an internal-link.
- `Approver`: an internal-link.
- `Email`: text-kv.

**"My Maintenance App" chrome.** Add a third bootstrap population, `app-chrome`,
in `services/bootstrap.ts`, following the `library-chrome` pattern. Its ids go in
`definitionIds.ts` next to `LIBRARY_CHROME_IDS`. The rows are `treeType: 'business'`.

| Row | Kind | Parent | Order | Mode |
| --- | --- | --- | --- | --- |
| `app_root` "My Maintenance App" | `app` (new chrome kind, template children) | null | **−2**, above the Library | upsert |
| `app_settings` "App Settings" | `app-section` (chrome) | app_root | 0 | upsert |
| `app_account` "Account" | `account` (chrome) | app_root | 1 | upsert |
| `app_org` "Organisation" | `org` (existing kind) | app_root | 2 | **ensure**, user-filled |

Notes on the chrome rows:
- `listRootElements` (`IDBAdapter.ts:218`) already admits business roots, so
  `app_root` appears without changes.
- Chrome kinds can't be deleted or renamed, because their manifests don't draw
  those affordances (the Library precedent).
- App Settings is an empty placeholder for now. It's the future `config`-tree home.
- Everything under Organisation is the org's own: teams, roles and people, in
  whatever shape the org chooses.

**Account view.** The `account` kind's re-root body is a small renderer with:
- "Signed in as **Dana**".
- **Open my record**, which re-roots to the person node.
- **Switch person**, which opens the switcher.
- A disabled, fake **Sign out** and **Sign-in method** row. This is design only.

**Switcher badge.** A new `CurrentPersonBadge` component, mounted beside
`SyncTargetBadge` in `App.tsx:70`. It reuses that component's fixed-bottom styling
and sits offset so the two don't overlap.
- It shows **"● Dana"**.
- Tapping it opens a short list of every live `person` (a new `listPeople()`
  query, by kind). Picking one calls `setCurrentPerson` with no reload.
- With no people, it shows "Local user" and the hint "Add people in My
  Maintenance App → Organisation".

**Per-person local view state.** `uiPrefs.ts` keys storage by person
(`treeview:ui:prefs:v2:<personId>`). Switching person reloads the `ui` slice
through an appState transition, so card and field expansion is per person. This
is the first per-person view, and the seam that hide, pin and personal order
(#19) build on.

**Demo roster.** Add `__mintDemoPeople()` in `sync/devTools.ts`. It builds the
fixture `src/data/fixtures/demoPeople.ts`, which is minted through the command bus
so it syncs and has history. It shows the shapes rather than fixing them:
- Under Organisation, a `Roles` node holding Technician, Supervisor, Manager and
  App admin. Each role carries an `Approver` link to another role.
- Teams as nodes: Maintenance › Mechanical / Electrical, with people inside.
- About 6 people with `Role` links (one holds two roles) and an `Email`.
- One job in the demo asset tree with a job-scoped role ("Authorised person")
  that a person links to.

## Steps (each one is visible; commit and push after each)

1. **SPEC, ELEMENT-MODEL and PRD**:
   - SPEC: replace the three "single-user / `localUser`" statements (§914, the
     history `updatedBy` row, the Phase-2 note). Add a *My Maintenance App &
     People* section covering the chrome, the switcher, fake auth, "roles and
     teams are plain nodes", Approver groundwork, and per-person local view state.
   - ELEMENT-MODEL: give `person` a real entry, add `app`, `app-section` and
     `account`, note `org` as the Organisation root, and add "a role is not a
     kind" to *What is not a kind*.
   - PRD: Team → Role in §5, §7.7 and §8.2.
2. Identity seam, the `personName` resolver, and names in history and "Coined by".
3. The `person` kind, the internal-link widening, and the starter-pack Definitions.
4. The `app-chrome` population, the Account view, and Organisation as an `org` root.
5. `CurrentPersonBadge`, the switcher, and per-person `uiPrefs`.
6. `__mintDemoPeople()` and its fixture.
7. **Follow-on, ask before starting:** the internal-link target picker (ISSUES
   #26). Until it lands, giving a person a role in the UI means pasting an id.
   The demo roster hides that.

## Critical files

`src/context/userContext.ts`, `src/constants.ts`, `src/kinds/{registry,capabilities,placement,mintVia}.ts`
plus new manifests (`person`, `app`, `app-section`, `account`),
`src/data/services/bootstrap.ts`, `src/data/definitionIds.ts`,
`src/data/packs/defaultPack.ts`, `src/state/uiPrefs.ts` + appState transition,
`src/App.tsx`, new `src/components/CurrentPersonBadge/`, the history/details
components listed above, `src/data/sync/devTools.ts`, new
`src/data/fixtures/demoPeople.ts`, `docs/{SPECIFICATION,ELEMENT-MODEL,PRD}.md`.

## Verification

- `npm run typecheck && npm run lint && npm run test`. New unit tests cover:
  - `personName` fallbacks
  - the `app-chrome` population (rows, ensure mode for `app_org`)
  - `listPeople()`
  - per-person `uiPrefs` keying
- Browser check: `npm run emulator` and `npm run dev` in the background, then a
  Playwright script at 375×667 with `?emulator=true`:
  1. Call `__mintDemoTree()` and `__mintDemoPeople()`.
  2. Confirm My Maintenance App sits above Field Library.
  3. Open Organisation and check that teams, roles and people render, and that a
     person's Role links resolve to their role nodes.
  4. Switch to Dana through the badge, edit a field, and check that History reads
     "Dana".
  5. Switch to another person and check that their card expansions are
     independent.
  6. Check that Account shows the current person.

  Send screenshots at `deviceScaleFactor: 2`.
- `npx cypress run` headless, to show existing specs still pass.
- No installed-PWA concerns: there are no service worker, manifest or storage
  persistence changes. Only localStorage keys change.

## Project Context Management

After the user confirms it works:
1. **docs/ISSUES.md**: narrow #19 (the overlay now has a viewer) and #33 (now
   urgent: per-person settings sync). Add hand-test observations.
2. **docs/IMPLEMENTATION.md**:
   - Why the org tree is `treeType: 'business'` (an org's people and roles are
     audited shared content, and it avoids a fifth treeType).
   - Why identity is a signal read untracked by storage.
   - Why `app_org` seeds in `ensure` mode.
   - Why `person` is a kind but role and team aren't.
3. **docs/LATER.md**:
   - Teams as a cascade layer.
   - Real auth: Firebase Auth, the uid ↔ person mapping, and the Firestore rules
     that expire 2027-01-31.
   - Approval resolution and enforcement over Approver links.
   - Permissions held by roles (including who may create roles).
   - The reverse lookup "who holds this role" (it needs the edge inverse, LATER
     → *Edges have no inverse*).
   - Syncing per-person view state.
