# Manual test plan: People slice (PR #23)

Preview: https://deploy-preview-23--complete-maintenance-management.netlify.app  
Branch: `ccr-0fb9e63c-pc7v2h`. The same content is in `TEST-PLAN-people-slice.csv` for a spreadsheet.

**How to use it.** Charters are ordered riskiest first; each is 15–30 minutes. Work the numbered steps, mark Result Pass, Fail or Unsure, and jot anything odd in Notes. Anything off-script goes in the Parking lot at the end.

**Things to know before starting.**

- The preview syncs against the real (production) Firestore. Nothing is in production, so test data there is fine; a wipe is always an acceptable clean-up.
- The ⋮ button that opens a node's details needs a **double-tap**.
- New nodes don't show their default fields until you press Create, so a typed create shows its Type Of only afterwards.
- Who you are is a **choice per device**, not a sign-in. Auth is design-only in this slice.

## Shared test data

Shared roster (build once, reuse in every charter). Desktop shortcut: open the preview with ?devtools=true, then run await __mintDemoTree() and await __mintDemoPeople() in the console. By hand on a phone: under My Maintenance App → Organisation create a node 'Roles' (Type Of: Role list) holding nodes Technician, Supervisor, Maintenance Manager (Type Of: Role each); a node 'Mechanical crew' (Type Of: Crew) holding Person Dana Okafor and Person Sam Lindqvist (Type Of: Staff); a node 'Electrical crew' (Type Of: Crew) holding Person Alex Moreau (Type Of: Staff). Give Dana a Role link → Supervisor and a second Role link → Maintenance Manager; Alex a Role link → Supervisor; Technician an Approver link → Supervisor.

## Charters

| Charter | Title | Timebox | Risk |
| --- | --- | --- | --- |
| C1 | Attribution: every edit is stamped with the acting person | 25 min | High: wrong or missing attribution corrupts the audit trail (PRD §12 'attribution is real') |
| C2 | Link target picker: only a deliberate pick ever commits | 25 min | High: a stray or wrong commit silently re-points a role or approver |
| C3 | Two devices: people, names and links sync; personal choices do not | 30 min | High: sync is where offline-first breaks; a person's 'who am I' must stay per device |
| C4 | Create from Type Of: '+ Add Staff' creates the right thing | 20 min | Medium-high: wrong kind or wrong Type Of on create pollutes the org tree |
| C5 | Linked from: who holds this role, what points here | 20 min | Medium: wrong or stale backlinks mislead approval and role decisions |
| C6 | Per-person view: each person keeps their own open/closed state | 15 min | Medium: one person's arrangement leaking into another's breaks the PRD §10 rule |
| C7 | My Maintenance App: chrome, Account, Organisation | 20 min | Medium: chrome that can be renamed/deleted, or a lost Organisation, would strand the org tree |
| C8 | Badge and switcher on the preview and the installed app | 15 min | Medium-low: layout only, but the badge is the only way to switch people |
| C9 | Regression sweep: the core loop still works | 20 min | Low-medium: shared code (create button, field editor, node details) changed |

## C1. Attribution: every edit is stamped with the acting person

**Timebox:** 25 min  
**Risk:** High: wrong or missing attribution corrupts the audit trail (PRD §12 'attribution is real')  
**Setup:** Preview open on phone. Shared roster exists. Badge visible bottom-right.  
**Test data:** People: Dana Okafor, Sam Lindqvist. Any asset with a text field (e.g. Pump with Description).

| # | Action | Expected result | Result (Pass/Fail/Unsure) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Before choosing anyone, look at the badge. | Badge reads 'Local user' with a grey dot. |  |  |
| 2 | Edit any text field and open its history (field chevron). | Newest history entry ends with 'Local user'. |  |  |
| 3 | Tap the badge. | 'ACT AS' panel opens above the badge listing every person A–Z; screen behind dims. |  |  |
| 4 | Tap 'Dana Okafor'. | Panel closes; badge reads 'Dana Okafor' with a blue dot. No page reload. |  |  |
| 5 | Edit the same field again; open its history. | Newest entry shows 'Dana Okafor'; the earlier one still shows 'Local user'. |  |  |
| 6 | Double-tap ⋮ on that asset to open Node details. | 'Updated … by <name>' shows whoever last changed the node itself (editing a field doesn't count; e.g. 'Local user' if it was created before people) — a name, never a raw id. |  |  |
| 7 | Switch to Sam via the badge; rename the asset (double-tap its title on the parent card). | Rename saves; node details now show 'by Sam Lindqvist'. |  |  |
| 8 | Delete a field as Sam; open Node details → NODE TOOLS. | Deleted field is listed with Sam's name, not an id. |  |  |
| 9 | Reload the page. | Badge still reads 'Sam Lindqvist' (remembered on this device). |  |  |
| 10 | Rename Sam's person node to 'Sam L.'. | Badge and every history line that named Sam now read 'Sam L.'. |  |  |
| 11 | In the Field Library, open a Definition you coined while acting as Dana (or coin one now via Add Field). | Its card reads 'Coined … by Dana Okafor'. |  |  |
| 12 | While acting as Sam L., delete Sam's own person node. | Badge falls back to 'Local user'; Sam no longer appears in the ACT AS list. |  |  |
| 13 | Edit any field now. | History entry reads 'Local user' (writes fall back, never name a deleted person). |  |  |
| 14 | Undo the delete from the snackbar. | Sam reappears in the ACT AS list, and the badge returns to 'Sam L.' by itself (the choice was still remembered). |  |  |

## C2. Link target picker: only a deliberate pick ever commits

**Timebox:** 25 min  
**Risk:** High: a stray or wrong commit silently re-points a role or approver  
**Setup:** Shared roster exists. Acting as Dana.  
**Test data:** Dana's Role field (→ Supervisor). Nodes named Technician, Supervisor; at least one asset with Jobs/Logbook boxes.

| # | Action | Expected result | Result (Pass/Fail/Unsure) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Open Dana's card; double-tap her first Role value. | Value turns into a search box with placeholder 'Search to change…'; keyboard opens. |  |  |
| 2 | Type 'tech'. | A list appears under the box: 'Technician' with 'Organisation / Roles' beneath it (max 8 results). |  |  |
| 3 | Type more so nothing matches (e.g. 'techzzz'). | List shows 'No matches'. |  |  |
| 4 | Clear the text, type 'jobs', then 'logbook', then 'library'. | No Jobs/Logbook boxes, no Field Library, no My Maintenance App chrome ever appear. |  |  |
| 5 | Type 'super' and tap outside the card. | Edit closes; value still 'Roles / Supervisor'. Nothing written (history unchanged). |  |  |
| 6 | (Desktop) Double-tap again, type 'super', press Escape. | Edit cancels; value unchanged. |  |  |
| 7 | Double-tap again, type 'Supervi' and tap the phone keyboard's Go/Enter key. | Top result is picked; value stays 'Roles / Supervisor'. A history entry may be added even though the target didn't change — note it if so. |  |  |
| 8 | Double-tap, type 'mana', tap 'Maintenance Manager' in the list. | Commits; value reads 'Roles / Maintenance Manager' with a blue →; 'Field updated' snackbar. |  |  |
| 9 | Open that field's history. | New entry attributed to Dana; previous value listed. |  |  |
| 10 | Tap the →. | App reveals Maintenance Manager (its card flashes in its parent). |  |  |
| 11 | Back on Dana: double-tap the Role, clear the box completely, press Enter. | Link removed; value reads 'No link'. |  |  |
| 12 | Double-tap, paste a node id (copy from Node details ⧉ of Technician) and press Enter. | Technician is the top result and is picked. |  |  |
| 13 | On a person, Add Field → pick the 'Role' Definition; fill its value by search, then Create. | Search works the same in the draft row; after Create the new Role field is linked. (Unsure is fine — note exactly what happens.) |  |  |
| 14 | Rename 'Technician' to 'Tech Lead' elsewhere, then return. | Every link to it now reads '… / Tech Lead' without a reload. |  |  |

## C3. Two devices: people, names and links sync; personal choices do not

**Timebox:** 30 min  
**Risk:** High: sync is where offline-first breaks; a person's 'who am I' must stay per device  
**Setup:** Two devices (phone + desktop, or two browsers/profiles) on the preview. Both online.  
**Test data:** Shared roster. A new person you will create: 'Riley Test'.

| # | Action | Expected result | Result (Pass/Fail/Unsure) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Device A: pick Dana. Device B: pick Alex. | Each badge shows its own person; neither changes the other. |  |  |
| 2 | Device A: under Mechanical crew create Person 'Riley Test'. | Riley appears in A's ACT AS list at once. |  |  |
| 3 | Device B: reload (or wait for sync). | Riley appears in B's ACT AS list. |  |  |
| 4 | Device B (as Alex): edit a field on Pump. | B's history shows 'Alex Moreau'. |  |  |
| 5 | Device A: reload and open that field's history. | Entry shows 'Alex Moreau' (a name, not an id) on A too. |  |  |
| 6 | Device A: give Riley a Role link → Supervisor. | Saves on A. |  |  |
| 7 | Device B: reload, open Supervisor's Node details. | 'Linked from' lists Role ← … Riley Test. |  |  |
| 8 | Device A: expand some cards. Device B: reload. | B's open/closed cards are B's own (personal view is per device, not synced). |  |  |
| 9 | Device A: go offline (airplane mode), edit a field as Dana, come back online. | Edit syncs; on B (after reload) history shows Dana for it. |  |  |
| 10 | Device B: delete Riley. Device A: reload while acting as Riley (pick Riley first if needed). | A's badge falls back to 'Local user'; Riley gone from the list. |  |  |

## C4. Create from Type Of: '+ Add Staff' creates the right thing

**Timebox:** 20 min  
**Risk:** Medium-high: wrong kind or wrong Type Of on create pollutes the org tree  
**Setup:** Shared roster with Type Of values (Crew, Staff, Role). Acting as anyone.  
**Test data:** Mechanical crew (people typed Staff); Organisation; Roles node (children typed Role).

| # | Action | Expected result | Result (Pass/Fail/Unsure) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Open Mechanical crew; look at the create row under the children. | Button reads '+ Add Staff'; the select shows 'Staff'. |  |  |
| 2 | Open the select. | A 'Here' group (Staff) above a 'Kinds' group (Node, Organization, Person …). |  |  |
| 3 | Choose Node. | Button reads '+ Add Sub-Asset'. |  |  |
| 4 | Choose Person. | Button reads '+ Add Person'. |  |  |
| 5 | Choose Staff again, tap '+ Add Staff', name it 'Jordan Test', Create. | Jordan appears in the crew. Its card has Type Of: Staff, Description, Tags. |  |  |
| 6 | Tap the badge. | Jordan Test is in the ACT AS list (Staff came from Person rows, so Jordan was created as a Person). |  |  |
| 7 | Open Roles. | Button reads '+ Add Role' by default. |  |  |
| 8 | Create a Role 'Inspector' with it. | Inspector has Type Of: Role and is a plain node (not in the ACT AS list). |  |  |
| 9 | In Organisation, create a Node and type 'Committee' into its Type Of; wait a moment. | The select in Organisation now offers 'Committee'. |  |  |
| 10 | Create another child and type 'committee ' (lowercase, trailing space) into Type Of. | Still one 'Committee' option (case and spaces ignored). |  |  |
| 11 | Make 'Committee' the most used type here (more of them than any other), then leave Organisation and come back. | The default choice and button become '+ Add Committee'. |  |  |
| 12 | Go to the home list (ROOT). | If no top-level asset has a Type Of, the button reads 'Create New Asset'; otherwise 'Create New <most used type>'. |  |  |
| 13 | Open any asset whose children have no Type Of values. | Create row behaves as before: '+ Add Sub-Asset'. |  |  |
| 14 | Start a typed create, then Cancel. | Nothing is created; no orphan node appears after reload. |  |  |

## C5. Linked from: who holds this role, what points here

**Timebox:** 20 min  
**Risk:** Medium: wrong or stale backlinks mislead approval and role decisions  
**Setup:** Shared roster with Role and Approver links.  
**Test data:** Supervisor (held by Dana, Alex; approver of Technician). Maintenance Manager (held by Dana).

| # | Action | Expected result | Result (Pass/Fail/Unsure) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Open Supervisor; double-tap its ⋮ to open Node details. | A 'LINKED FROM' band sits above NODE TOOLS. |  |  |
| 2 | Read the band. | 'Approver ← Technician …' and 'Role ← Dana Okafor, Alex Moreau' — labels A–Z, names as blue buttons. |  |  |
| 3 | Tap 'Dana Okafor'. | App moves to Dana's crew and her card flashes. |  |  |
| 4 | Open Node details on a node nothing links to (e.g. an asset). | No 'LINKED FROM' band at all. |  |  |
| 5 | Re-point Alex's Role to Technician (C2 picker), then return to Supervisor and reopen its details. | Alex is gone from Supervisor's band; Technician's band now lists Role ← Alex Moreau. |  |  |
| 6 | Delete Dana's Role field that points to Supervisor. | Dana drops out of Supervisor's band. |  |  |
| 7 | Undo that delete from the snackbar. | Dana is back in the band. |  |  |
| 8 | Rename Dana to 'Dana O.'. | Band shows 'Dana O.'. |  |  |
| 9 | Link a pump's 'Linked Doc' to Supervisor. | Band gains 'Linked Doc ← Pump …' as its own line. |  |  |
| 10 | Collapse and reopen the band heading. | Opens and closes like other bands; remembered per person. |  |  |

## C6. Per-person view: each person keeps their own open/closed state

**Timebox:** 15 min  
**Risk:** Medium: one person's arrangement leaking into another's breaks the PRD §10 rule  
**Setup:** At least Dana and Sam exist.  
**Test data:** Any branch with several cards and fields.

| # | Action | Expected result | Result (Pass/Fail/Unsure) | Notes |
| --- | --- | --- | --- | --- |
| 1 | As Dana: expand two cards and one field's details. | They open. |  |  |
| 2 | Switch to Sam. | Those cards/details are closed for Sam (Sam's own state). |  |  |
| 3 | As Sam: expand a different card. | It opens. |  |  |
| 4 | Switch back to Dana. | Dana's two cards and field details are open again; Sam's card is closed. |  |  |
| 5 | Reload as Dana. | Dana's arrangement is still there. |  |  |
| 6 | Open the ACT AS panel. | There is no 'Local user' entry: once you pick someone you always act as a person. Note whether you want a way back. |  |  |
| 7 | Start editing a field as Dana, then switch to Sam mid-edit. | The edit closes without saving; nothing is written under either name. (Unsure is fine — note what happens.) |  |  |

## C7. My Maintenance App: chrome, Account, Organisation

**Timebox:** 20 min  
**Risk:** Medium: chrome that can be renamed/deleted, or a lost Organisation, would strand the org tree  
**Setup:** Fresh-ish preview session; shared roster optional.  
**Test data:** My Maintenance App root; Account; App Settings; Organisation.

| # | Action | Expected result | Result (Pass/Fail/Unsure) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Look at the home list. | 'My Maintenance App' is first, above 'Field Library'. |  |  |
| 2 | Open My Maintenance App. | Children: App Settings, Account, Organisation. No '+ Add' row here. |  |  |
| 3 | Double-tap the My Maintenance App title. | No rename editor appears. |  |  |
| 4 | Double-tap ⋮ on My Maintenance App / App Settings / Account. | Details show breadcrumb and id; no NODE TOOLS / Delete band. |  |  |
| 5 | Open App Settings. | 'App settings will live here.' |  |  |
| 6 | Open Account with nobody chosen. | 'Signed in as: Nobody yet — edits are recorded as Local user'; only 'Switch person' button. |  |  |
| 7 | Tap 'Switch person', pick Dana. | Panel opens; after picking, Account shows 'Signed in as Dana Okafor' and 'Open my record'. |  |  |
| 8 | Tap 'Open my record'. | App re-roots to Dana's person node. |  |  |
| 9 | Check 'Sign-in method' and 'Sign out'. | 'Not set up'; Sign out is greyed and does nothing. |  |  |
| 10 | Rename Organisation to your company name; reload. | New name sticks after reload (not reset by the app). |  |  |
| 11 | Open Organisation's ⋮ details. | Shows a descendants count chip on the card and a normal Node Tools band. |  |  |
| 12 | OPTIONAL, destructive, do last: delete Organisation, then reload. | Known gap to confirm: it does not come back on its own — note what you see. |  |  |

## C8. Badge and switcher on the preview and the installed app

**Timebox:** 15 min  
**Risk:** Medium-low: layout only, but the badge is the only way to switch people  
**Setup:** Preview on phone in the browser, then installed to home screen (Add to Home Screen).  
**Test data:** Shared roster with 6+ people.

| # | Action | Expected result | Result (Pass/Fail/Unsure) | Notes |
| --- | --- | --- | --- | --- |
| 1 | In the browser preview, look at the bottom of the screen. | Badge sits bottom-right, fully above Netlify's toolbar; nothing overlaps it. |  |  |
| 2 | Tap the badge. | ACT AS panel opens above the badge, readable, scrolls if the list is long. |  |  |
| 3 | Tap the dimmed area outside the panel. | Panel closes, nothing else is tapped. |  |  |
| 4 | Install the preview to the home screen and open it. | Badge clears the gesture bar. It is still lifted for Netlify's toolbar (same preview address) even if no toolbar shows — note whether that looks too high. |  |  |
| 5 | Rotate to landscape. | Badge and panel stay on screen and usable. |  |  |
| 6 | Raise the phone's text size to large. | Badge text truncates with … rather than spilling; panel still usable. |  |  |
| 7 | Trigger a snackbar (edit a field). | Snackbar paints over the badge briefly; badge is usable again after. |  |  |
| 8 | With a long person name (rename someone to 30+ characters). | Badge truncates; full name in the panel. |  |  |
| 9 | (Desktop) Press Tab to the badge, Enter, Escape. | Badge focus ring visible; Enter opens, Escape closes. |  |  |

## C9. Regression sweep: the core loop still works

**Timebox:** 20 min  
**Risk:** Low-medium: shared code (create button, field editor, node details) changed  
**Setup:** Any data. Acting as anyone.  
**Test data:** A throwaway top-level asset 'Regression Pump'.

| # | Action | Expected result | Result (Pass/Fail/Unsure) | Notes |
| --- | --- | --- | --- | --- |
| 1 | On ROOT create 'Regression Pump' with the default choice. | Created with Type Of, Description, Tags fields. |  |  |
| 2 | Edit Description; check history. | Value saves; history shows your person's name. |  |  |
| 3 | Add a field from the Library (Add Field → pick a Definition). | Field lands at the bottom with its value. |  |  |
| 4 | Coin a new Definition by typing a new name in Add Field. | Definition is created and appears in Field Library. |  |  |
| 5 | Delete a field; restore it from NODE TOOLS. | Field returns with its value. |  |  |
| 6 | Open Jobs on the pump, create a job; open Logbook, add an entry. | Both work as before. |  |  |
| 7 | Edit an external link field (Add Field → a web link Definition). | Saves, opens in a new tab via ↗. |  |  |
| 8 | Go offline, edit a field, come back online. | Edit is kept and syncs. |  |  |
| 9 | Delete 'Regression Pump', then Undo from the snackbar. | Pump returns. |  |  |
| 10 | Delete it again for cleanup. | Gone. |  |  |

## Parking lot

Anything found off-script: bugs, questions, ideas.

| # | Charter / where | What happened | Severity | Notes |
| --- | --- | --- | --- | --- |
| P1 |  |  |  |  |
| P2 |  |  |  |  |
| P3 |  |  |  |  |
| P4 |  |  |  |  |
| P5 |  |  |  |  |
| P6 |  |  |  |  |
| P7 |  |  |  |  |
| P8 |  |  |  |  |
| P9 |  |  |  |  |
| P10 |  |  |  |  |
| P11 |  |  |  |  |
| P12 |  |  |  |  |
