# DRAFT — Work Records: Logbook, Issues, Jobs, Checklists, Alerts

**A working draft, not the spec.** Started 2026-12-12 to hash out how the app
records work; revised 2026-12-13 from the user's comments on the doc copy, then
simplified (the Logbook holds only what people write) and given checklists. Nothing
here is settled until it moves into SPECIFICATION.md (the framework and UX) and
ELEMENT-MODEL.md (the kinds), and this file is then deleted. Where it disagrees
with those files, they win.

Kind entries use ELEMENT-MODEL's status words: `describe` (composition settled,
build deferred) and `open` (a design question remains). **Decided** marks what
the user has settled in discussion.

---

## 1. Principles

1. **Doing comes first.** Nobody needs a work order to act. Fixing a fault,
   adding a node for a thing that doesn't exist yet, changing a status: each of
   these is a paper trail just by being done. Issues and jobs are for when
   something has to be *said* (raised, planned, handed on), never a gate in
   front of the work.
2. **Nodes are concrete things.** The app encourages a node for each real,
   material thing, and gives other shapes (fields, log entries, sections) to less concrete
   ideas. **The one deliberate exception is the job**, kept as a node because it
   gathers work products: photos, deliverables, sub-nodes. *(Decided.)*
3. **Records attach to things.** People appear in them as the ones who did,
   raised or took part, never as the record's subject.
4. **Three tenses.** An issue and a job end differently, which is why they stay
   separate. A job done while its issue stays open (*fixed, still not pumping*)
   is the most useful fact in maintenance, and a merged ticket would hide it.

   | Record | Tense | Says | Shape | Ends when |
   | --- | --- | --- | --- | --- |
   | **Event** (log entry or edit) | past | *this happened* | a row in the Logbook, a history row | never: it stays true |
   | **Issue** | present | *this is wrong* (or *needed*) | a field on the thing | the thing is OK again |
   | **Job** | future | *this is to be done* | a node | the work is done |

5. **The Logbook holds what people write; history holds everything.**
   *(Decided.)* The Logbook is human entries only: notes, observations, decisions.
   Checklists stay where they sit. Every write is in history, and a report lens over
   history shows the event stream to whoever wants it.
6. **Evidence goes where people will look for it.** A photo or a note can be
   attached to the issue itself, or to a log entry. *(Decided: an issue must be
   able to hold a photo.)*
7. **Offered, never forced.** *(Decided; PRD principle 15.)* Sections, categories,
   the job pack, checklists and the alert marks below are what the starter pack
   suggests. An organisation can change or drop any of them.
8. **No loose checkboxes.** A tick on its own invites the worst habits: an *I
   read the Risk Assessment* box on a machine. *(Revised 2026-12-16.)* A yes/no
   fact about a thing is a reading, which records who looked and when. A tick
   that isn't about a thing belongs to an occasion, so it lives in a checklist,
   and checklists live only in jobs (§5). The RA box on a machine has no
   occasion, so it has no home there.
9. **Reports may be about people, and should be complete.** Managers will report
   on people; the app does not stop them. It makes sure a report about a person
   can show *everything* they did (edits, log entries, issues resolved), not only
   the jobs they closed. *"23 edits, 45 log entries, 2 jobs closed."* *"I fixed
   every fault. You didn't raise jobs for them."* The full report makes that
   point for them.
10. **A job is not an edit request.** Making a job only to get someone to edit the
   app is the record wagging the work. A job is real-world work. The app's help
   text should teach this; it has no home yet.
11. **"How do I…?" Usually: a field or a lens, not a service.** *(A loose rule
   of thumb, 2026-12-13/14.)* A schedule is a Deliverable that goes stale; a
   pause is its interval emptied; an issue, a deliverable, a checklist and a status are fields;
   a mistake caught at once is Undo, and one found later is struck (SPEC →
   *Striking an entry*); a problems list, a report and a
   notification feed are lenses. When a new need turns up, try a field (and its
   Definition in the Library) or a lens before a new feature, screen or state.
   Don't add side computation either: no background jobs, no timers, no
   notification service. Due dates, alerts, approvals and mentions are read from
   values and history when someone looks. (SPEC's one exception is approval
   escalation: whichever client notices a passed deadline writes it, with a
   deterministic id so two writes merge.) Not every answer is a field or a lens,
   but most are. **Sophistication goes inside a field**, not between fields: a
   field can grow into a rich component (charts, widgets, buttons, functions of
   its own), declared by its manifest. What to avoid is machinery that couples
   fields to each other behind people's backs.
12. **Jobs are optional; the app quietly teaches doing.** *(The user, 2026-12-14.)*
   Systems that try to control people fail. What's needed is that people find
   and raise issues, fix them, set and add facts, and that the record says who
   did what, when. None of that needs a job. Managers will want some job and
   task assignment, and it's there for them (§14), but the app's defaults, its
   order of buttons and its help text lean towards *just do it, and raise what
   you can't* (§3.6).
13. **Live unless it says so.** *(Proposed 2026-12-14.)* Everyone is always
   looking through a view, so no view may show a false picture. Anything that
   isn't the live value says what it is, where it sits (§15).
14. **Facts about things live on the things; facts about the doing live in the
   doing.** *(Decided 2026-12-16.)* A thing's state, checked over and over, is
   a reading on the tree; many readings taken together are a round, a lens over
   them. The steps of a piece of work are a checklist, in its job. Test: would
   the answer still interest someone looking at the thing after the job is
   over? Then it belongs on the thing (§5).

---

## 2. The Logbook

**A Logbook holds what people write about a thing and everything below it,
newest first.** *(Decided 2026-12-13.)* Notes, observations (*checked, all
fine*, *smells of burning*), decisions. Nothing is added to it automatically:
a checklist's answers stay in the checklist (§5), not the Logbook. *(Decided
2026-12-13.)*

**It is where people ask and tell:** one-liners to ask someone (*@Tom, can you
replace the relay?*) or say what you did (*Replaced seal*), with mentions (§11)
and links to the thing or issue. Work that wants more than a line is a job (§4).

- **The event stream is a report lens, not the Logbook.** "Every change below
  here, last week" is a lens over history (SPEC → *Lenses → Reports*), on
  someone's view or in the tree. It needs the gather over history, which SPEC
  already names (*Lenses → Anatomy*: a new `SourceSpec` relation, not built).
- **Issues are raised from the issues surface** (§3.3), not from the Logbook.
- **Filters** later: by person, date, tag. Few are needed while the Logbook is
  only human entries. Preset filter buttons and custom filters and sorts belong
  to report lenses, which aren't specced yet (LATER → Reports).

An earlier draft made the Logbook every event, with bursts of edits grouped
into one line. It was dropped: grouping needed time windows and act ids, and a
report lens does the job without them.

**Status:** current (the entry gather); **describe** (the history report lens).

---

## 3. Issues

**An issue is a field-like fact about a thing, not a node.** *(Decided:
2026-12-13, the shape to prototype first, because it uses what exists.)*

### 3.1 The `issue` field kind

Each issue is one Element on the thing it is about, minted on that node like any
Field.

- **Value:** category, a short statement (*not pumping*), and state (Open,
  Resolved). Categories come from an organisation-owned Definition. Starter
  pack: Breakdown, In Service Fault, Remedial, Service Needed, Safety Hazard,
  and **Need Request** (something missing rather than broken: *the station needs
  a fifth pump*, a project to organise). *(The user, 2026-12-15: clunky but
  unambiguous; an organisation can rename it like any category.)*
- **Notes and photos, problem and resolution.** *(Decided; revised 2026-12-14.)*
  A good issue field has sub-fields: problem notes, problem photos, resolution
  notes, resolution photos. They are its children, field kinds only (no tree
  nodes, jobs or issues), shown in its Field Details, not on the Data Card row. A note
  can carry a mention (§11); a person-linking *Assignee* sub-field is parked in
  LATER → *Issue assignee*. Yes, this overlaps a job; that's fine. If a job
  fixed it, someone may write *Resolved via → Job: Replace relay* in the
  resolution note, or just resolve it, right in the Issue field. Nothing forces
  the entry, and no job resolves an issue by itself.
- **Anyone with Contributor access or higher may resolve.** *(Decided
  2026-12-15.)* Resolving is an edit to the shared record, which is what
  Contributor means (SPEC → *Access and house standards*). There's no
  *raiser confirms* step. An organisation that wants a check marks resolving
  that category to approval (§10).
- **Raising needs an account.** *(Decided 2026-12-15.)* Only a person in the
  organisation raises an issue. No anonymous raising, no QR-code intake.
- **Resolving is editing the value, never deleting.** Double-tap the row, pick
  *Resolved*; the snackbar says *Resolved · Undo*. The row leaves the open list
  and appears under *Past issues*. Delete stays for mistakes (an issue on the
  wrong thing), restorable like any Field.
- **Field Details are its story.** History shows raised, resolved and reopened,
  with who and when. *Linked from* lists the jobs that address it. (Today
  *Linked from* is only on Node Details; it would come to Field Details.)
- **Raising an issue** *(the user, 2026-12-14)*: just like adding any fact field,
  add an issue using the Add Surface, reworded in context as *Raise issue* and
  scoped to issue kinds. Reuse: the Add Surface offers previous (closed) issues
  first, or a new one can be named.

### 3.2 Where issues sit on the card

A node shows **the thing** (header), **facts** (Data Card), and its
**condition**. Fields that tell state (Status, Availability, open issues,
readings) can share a section on the Data Card.

- **The starter pack puts the section last**, after the static facts (nameplate
  first), with readings and then issues at its end. *(The user's preference;
  packs and views can rearrange it.)*
- **A section is a view rule** (SPEC → *Views*, step 5): a `group` label on the
  Definitions, carried by the starting view. Any view can set or remove it.
- **No locked sections.** *(Decided 2026-12-15.)* A view changes only what its
  users see. A view that drops the issues section leaves them scattered among the
  readings and facts: untidy, never false (§15). The baseline is SPEC's
  **Starting View**, which a Steward sets, and packs can ship a view with
  sections in it. With no rule at all, the section defaults from the kind (LATER
  → *Sections*). A scattered card is its own nudge: open Views and use one that
  groups issues into a section. A real *must see it this way* is LATER →
  *Required views*.
- **Prototype:** views aren't built yet (ISSUES #19), so the prototype draws open
  issues as a fixed group at the bottom of the Data Card, keyed on the kind. That
  is the "default the section from the kind" idea already in LATER → *Sections*.
- **Past issues, behind one chevron.** The last row of the group, folded: *Past
  issues (12)*. Opened, it lists resolved issues newest first, with when raised,
  when resolved, and how often each came back. It's a lens over this node's
  `issue` Fields with state Resolved, so it needs a lens that filters by a value
  (SPEC → *Lenses → Anatomy*, Filters: not built).
- **Readings go where the organisation puts them.** *(Decided.)*

### 3.3 Raising, and a fault that comes back

| From | Gesture | Writes |
| --- | --- | --- |
| **The issues group** on the card | *+ Raise issue*: the Add Surface, scoped to issues (§3.1) | the issue |
| **The issue's row** | Tools → *Create job* (folded) | mints a job on the same thing, with an **Addresses →** link to the issue |

**Create job is the one convenience,** and a simple one with no side effects: it
mints a job and adds one link field. The fields come from a previous job copied
as a template, or from ticking the ones wanted. The link is an ordinary field,
with no protection against removal. *(Decided 2026-12-15.)* SPEC locks no
values, and its history shows who removed it.

**Raising shows the past first.** Raising is adding (§3.1), so the Add Surface's
search-to-pick lists this thing's issues, open and past, before anything new:
*Not pumping (resolved 3 weeks ago).* **Picking** one reopens it (or adds to an
open one); **naming** a new one raises it. Nothing new to build: it's the
search-to-pick and convergence the app already has.

The person who sees the fault says whether it is the same one, when they see it.
That is the opposite of SAP, where (as I understand its Plant Maintenance module)
each occurrence is a new coded notification, and recurrence is found afterwards
by analysts counting codes. History then tells three cases apart:

1. **The fix didn't work:** reopened soon after resolving.
2. **It failed again the same way:** reopened after good service. The gap is the
   time between failures for this fault on this thing.
3. **Same symptom, different cause:** the raiser says No.

A reopened issue lists every job that addressed it, so the next person sees what
was tried.

**Merging two issues happens on the card.** *(Decided 2026-12-15.)* Duplicates
(two people raising the same fault offline) sit side by side on the same thing,
so the merge belongs there, not in the Library. The issue's Tools offer *Merge
into…*, picking another open issue on this thing. Its notes and photos move to
the survivor (a `parentId` change each, kept in history); the merged one is
resolved with a history note, *merged into Not pumping*, as convergence writes
notes; and it doesn't count as the fault coming back. Spotting duplicates can
reuse the Library's *Similar* name matching, shown as a hint in the issues
section. Category is the only pick list; cause codes are an optional Field.

### 3.4 Alternatives considered

| Option | Why not (for the first prototype) |
| --- | --- |
| **On the header card** | the header is the thing; condition is its own layer. (The header does get **badges**, §7.) |
| **A fold in Node Details** | behind ⋮; an open breakdown should be visible without asking |
| **A node-like record** | an issue is not a thing; it would put a non-material node beside the pumps |
| **A text Field named for the category** | no state, so closing means deleting |
| **One "Issues" list Field per thing** | a link *could* point at one item in a list (§3.5), but each issue needs its own history, attachments and reopen count, which a list item doesn't have |
| **A log entry marked open** | puts a changing state on a past-tense event |

### 3.5 Links that point at fields

**An `internal-link` may target a Field.** *(Decided: yes.)* *Addresses →* on a
job is the first use. This settles LATER → *Is a Field a legal `internal-link`
target?*, which is to be updated when this draft lands.

Finer targets are the direction: one item in a list, a Field's value, something
in its Details, a history row. *(Direction, for LATER.)*

### 3.6 Fixing an issue without a job

*(Proposed 2026-12-14, from principle 12; revised twice that day, the user's
flow.)* Issues and Logbooks are on every part of the tree and both cascade, so
both are always near to hand. Nothing writes for anyone; the issue doesn't
touch the Logbook, and no button exists between them:

1. **Dana raises** *Relay K4 burnt* on the relay. She needn't write in the
   Logbook too, and has no reason to. She may mention Nigel in the issue's
   problem note.
2. **Nigel sees it** bubble up to the asset (or gets the mention). He taps the
   badge on the asset, or on the panel, anywhere above the relay, and lands on
   the issue.
3. **Nigel asks** in the relay's Logbook, a one-liner he writes himself: *I'm
   assigning this to @Tom, please replace the relay*, with a link to the issue.
   It shows in Tom's activity.
4. **Or, for more control,** Nigel uses *Create job* on the issue (call it a
   work order or task order, they're words), and puts Tom in *Lead* or
   *Participants*, whatever his organisation is used to.
5. **Tom fixes it and resolves the issue**, with a resolution note if he likes.
   History says who and when.

Ordinary records only. Work that wants more than a line (photos, parts, time,
several steps) is a job, and a technician can make one after the fact (*job*,
§4). How the app nudges this way, with nothing enforced:

- Badges take people straight to the issue, and the Logbook is right there.
- *Create job* is folded under the issue, not the first thing on it.
- A person's activity (§9) credits fixes, resolves and facts set, not only jobs
  closed (principle 9).
- The Jobs lens's empty state says it plainly: *Most work needs no job. Fix it,
  and the record keeps itself.*

### 3.7 Costs

- `issue` composes `OwnValue` (category + statement + state) **and**
  `Children` (problem and resolution notes and photos, field kinds only). The value shape needs a SPEC entry.
- *Linked from* on Field Details.
- Field-targeted links (§3.5).
- The past-issues lens needs value filters.

**Status: describe** for the shape; **open** in the details above.

---

## 4. The other kinds

### log-entry

**Purpose:** an act that changed no field: something said, seen, checked or
photographed. **Composition:** `Children(template: body + tag/flag tails)`.
**Placement:** a row in the Logbook; opens to its details, where photos and
readings are added as ordinary fields.

**The row:** a body line; *when*; *who* (from `updatedBy`); tags. No flags:
issues are raised from the issues surface.

***When* is a Field, drawn as a column.** SPEC adds no
Element columns (*capabilities add behaviour, not columns*), and today's
`log-entry` is already a node whose details are ordinary Fields. So *when it
happened* is an optional child Field, added only to backdate (*seal replaced
Tuesday, written up Thursday*). With none, the row shows when the entry was
written, from its create row in history. Either way the row draws it in the
same place, as a column. The storage is a Field; what people see is the column.
*(Agreed by the user, 2026-12-15.)*

**Status: describe.**

### logbook

Human entries only (§2). **Status: current.**

### job (unchanged kind, richer defaults)

**Purpose:** work on a thing, to be done or already done. A node: holds fields
and sub-nodes.

**A job can be a record of work already done.** *(The user, 2026-12-14.)*
Technicians often want to record a job they've just done: what, how long,
which parts, photos. That is the same kind, born *Done*. There may be no
difference at all between a job I did and a job someone asked me to do; where
there is one, it is fields (*Requested by*, *Due*, *Approved by*), which is to
say a template, and an organisation's practice. Example in §14.3.

**Born with** (a small *job pack*, every Field optional): **State** (Open, Done),
**Due**, **Lead** (→ person), **Participants** (→ people), **Deliverables**, and
**Addresses** (→ issue) when made from one.

**Done** is setting State to Done; who and when are in its history.

**Deliverable** is one row: the statement and its state (not done / done),
optionally an evidence link. The job's header can show *3 of 4 done*.
Deliverables are *what* must be true when the job is done; a checklist (§5.3)
is *how*, the steps. A Deliverable can stand for a round or a checklist (§5.4).

**Status:** `job` **current**; the job pack and Deliverable **describe**.

### Links between them

| On | Link | To | Read backwards on the target |
| --- | --- | --- | --- |
| job | **Addresses** | issue | the issue's jobs |
| job | **Lead**, **Participants** | person | a person's jobs |

---

## 5. Checks, rounds, checklists and scheduled work

*(Rewritten 2026-12-16, from a discussion over 15–16 Dec. Earlier drafts made
every set of checks a checklist field; now facts about things stay on the tree,
and a checklist holds only what has no home there.)* People say "checklist" for
very different things. The test is **what the answer is about**:

| Is it… | Example | It's a… | Lives |
| --- | --- | --- | --- |
| **A thing's state**, checked over time | *Guard fitted*; discharge pressure; *Seal dry* | **reading** (SPEC → *Readings*) | on the thing |
| **A fact with a story** | *Oil sampled*: date, results, the lab sheet | a **rich field** (principle 11) | on the thing |
| **Many readings taken together** | 30 extinguishers weekly; a forklift's pre-use check; the monthly pump check | a **round**: a lens over those readings, with runs (§5.2) | on the tree, or on a view's shelf |
| **An occasion**: steps that mean something only together, often in order | lock-out; shutting down a line; preparing for an audit visit | a **checklist**, with runs (§5.3) | in a job, only |

**If it's a fact, make it a field.** A checklist item that keeps naming the same
thing (*Exit 2 clear*, every week) is a fact the tree is missing: a reading on
the building, or a node for Exit 2 if it's worth one. The pack teaches this by
shipping the fields, and help text says it; nothing enforces it.

**Rounds and checklists share one run engine**: *New run*, *Finish run*, the run
row in history, progress (*9 of 12*). They differ in where the answers live: a
round's answers are the things' own readings; a checklist's answers are its
own.

### 5.1 Facts on the tree: readings and rich fields

- **Taking a reading is the check.** A reading records who looked and when,
  changed or not (SPEC → *Readings*), and goes stale after its interval. A
  yes/no observation (*Guard fitted*) is a reading too (principle 8).
- **Rich fields absorb the "steps" that are really facts.** *Oil Sampled* holds
  the date, the results and a link to the lab sheet, and can move through its
  own small states (*sampled → posted → results in*). It says more than
  *☑ Oil sampled* ever could, and it goes stale. Sophistication goes inside the
  field (principle 11).
- **Attestation at save** is LATER (*Attestation at save*): a field that asks
  *Read RA 4122?* when saved and writes the answer into that history row. A
  speed bump, never a lock (SPEC: no value is locked).

### 5.2 Rounds: a lens over readings, with runs

*(Decided 2026-12-15/16.)* A round is an ordinary lens (SPEC → *Lenses*) whose
rows are reading Fields: picked by hand, or gathered (*every Extinguisher
Checked under Site B*). The app has no *round* kind; the pack ships an example
round lens (§12.1).

- **A live lens row edits like the field.** A lens that shows a Field's current
  value (no date filter) shows the Field itself, so the same gestures edit it,
  with the same access. Double-tap and commit takes the reading. Only rows that
  aren't live (history rows, a date-filtered lens) are read-only. This belongs in
  SPEC → *Lenses → Anatomy* when it lands.
- **The run is a window, and the ticks are read, not stored.** *New run* writes
  one row to the lens's history: who, when. From then on, each row shows ✓ if
  its Field has an observation since the run started, with who took it. No
  checkbox exists anywhere: the Field's own history already says who looked and
  when, and the run only asks *since when?* A struck reading doesn't count
  (SPEC → *Striking an entry*). A reading's freshness colour isn't
  enough: it says someone looked lately, not that this run covered it.
- ***Finish run*** writes a row to the lens's history: who, when, and a snapshot
  (*18/20 · 1 out of limits · 2 not taken*), with an optional note on why (*no
  access to the roof*). A run ends only when a person ends it. **Skipping is
  finishing** with whatever was taken; there's no Skip button. ***New run* on an
  unfinished run finishes it first**: *Finishing with 7/12 · Undo*. No run
  vanishes without a record. *(Decided 2026-12-15.)*
- **The lens says *what*; the run says *who* and *when*.** *(Decided
  2026-12-16.)* A lens holds things, not people, so whose readings count is the
  **run's** scope, chosen at *New run*: anyone's (a team's run) or only mine.
  Scoped to me, others' readings still show, with who and when (a live lens
  never hides a value), but without the ✓.
- **Copy it to make it yours.** A lens can be copied (SPEC → *Lenses → Two
  homes*: moving across is copy and paste), and a copy is a new lens that should
  get a new name. So Jane copies John's round onto her view's shelf, adds two
  readings, removes two, renames it, and scopes her runs to herself. John's
  later changes don't reach her copy.
- **Who runs a round depends on its home.** A round in the tree is the
  organisation's: anyone may run it. A round on a view's shelf is its author's to
  run; anyone else copies it. A round several people run is one someone else
  would be wrong without, which is SPEC's test for the tree. *(Proposed
  2026-12-16.)*
- **A round stays the same lens as its members change.** *(Decided
  2026-12-16.)* A lens is an Element, known by its id (SPEC: names need not be
  unique), so adding a Field to a picked round, or a new extinguisher landing
  under a gathered one, changes its members and not its identity; membership
  changes are in its history like any edit. A different round is a fork, under
  its own name. So a run can't assume last month's members: ***Finish run*
  snapshots each member** (the Field, its value, who took it, when, or *not
  taken*), and an old run reads true however the round has changed since. That
  also gives the audit story its per-item answers (§12.2).
- ***All others OK*** confirms every untaken reading as unchanged, one
  observation each, as the person's act. Only for yes/no readings: a number is
  taken by looking at it.
- **A reading out of its limits offers *Raise issue*** on its own thing, which
  is where the issue belongs anyway.
- **A round on one thing.** The forklift's pre-use check is the forklift's own
  readings, perhaps in a section named *Pre-use*, with a round lens over them on
  the forklift. *(Open: whether a section could carry the run itself, with no
  lens.)*
- **Where it lives**: in the tree, for a round the organisation keeps (*Weekly
  extinguisher round* on the site); or on a view's shelf, for a round that's
  mine (*the three machines I check on Mondays*).
- **It leaves no Logbook entry.** Its runs are in the lens's history, and the
  readings in the things' own histories.

**Why not a checklist whose items are the things' readings?** Considered and
dropped: it's the same round as the lens, tracked a second way. A checklist
whose items are its own would record in the job (*Ext 12 ✓*) while Extinguisher
12 showed nothing. The round is faithful to the tree.

### 5.3 Checklists: the record of an occasion, in a job

A checklist is about **one occasion**: answers that mean something only
together, this time, often in order. Its unit is the run, not any item. What's
left once facts are on the tree is real, and much of it is safety-critical:

- **Sequences where the order is the safety**: lock-out and isolation, start-up
  and shutdown.
- **One-off task lists**: *prepare for the audit visit*: book the room, print the
  certificates, escort the inspector.
- **Work that is its own subject**: moving a machine, a site hand-over.
- **Pre-start attestations**: risk assessment read, permit issued, tools ready
  (§14.4). About the person and the work, not the machine.

**How it works:**

- **A composite field kind.** Its children are its items, each an ordinary
  field: pass / fail / N/A, a number, a short note, a photo. Answering an item
  records who and when. Answers save as they're typed, like every field.
- **Only in a job.** *(Decided 2026-12-16.)* A job admits a checklist; a node
  doesn't, so the Add Surface never offers one on a pump (the kind's children
  policy, as for any kind). That is also why there's no checkbox kind on things:
  a loose tick has no occasion (principle 8).
- **Runs**, the same engine as a round: *Finish run* snapshots the answers (*12/12
  · 11 ✓ 1 ✗*, or *stopped at 7/12*); *New run* finishes an unfinished run first,
  then clears the answers. Here the ticks *are* stored, as the items' values,
  because the items have no home elsewhere.
- ***All others OK*** answers the unanswered items in one gesture, as a person's
  act.
- **A failed item is a problem with the work**, said in a note or the Logbook.
  If it found a fault on a thing, raise the issue there.
- **Deliverables are *what*; a checklist is *how*.** A job's Deliverables are
  the outcomes that must be true when it's done, few, each with its own state
  and perhaps a schedule. A checklist is the steps. The shutdown task order
  (§14.4) is only steps; *Rewire bench lights* (§14.3) is only outcomes.
- **The template is a Library Definition**: written in the Library (§5.8) or
  coined in place. A steward can mark one *Standard*.
- **It leaves no Logbook entry.** Its runs are in its own history, and its
  answers in its items' histories.

### 5.4 When the job manages a round or a checklist: a Deliverable

A run records what was taken or answered; whether the *job* is done with it is
the job's business, said with a **Deliverable**, called whatever the
organisation likes (*Monthly check*, *D3*). **That's optional.** *(Decided
2026-12-14.)* A pre-start checklist (§14.4) stands on its own runs. Recurring
work, PPMs above all, is best managed by a job (§5.5).

- **The Deliverable links to the round or the checklist** (its evidence link;
  links may target lenses and fields, §3.5). **Ticking it is the submit**: a
  value, who and when in its history. Unticking it, with a *New run*, is the
  restart.
- **It is what everything reads.** Approval marks its *done* (§10); the job's
  *3 of 4 done* counts it; reports count it; the schedule lives in it (§5.5).
  The round and the checklist hold only readings, answers and runs.
- **Letting the boss know** is not automatic: a mention in the Logbook (*Monthly
  check done @Lee, one out of limits*), or the boss watches the Due slot (§7.2).
- **An offer to tick** (*Run finished: tick Monthly pump check?*) is sugar for
  later, and never needed. Without it, nothing is coupled.

### 5.5 Scheduled work (PPMs): a job with a recurring Deliverable

**A PPM must be a job,** because the job holds the fields that make it one, and
the organisation chooses them. **The typical PPM has three parts, each in its
natural home**: a recurring Deliverable (the schedule, on the job), a round (the
thing's readings, on the thing), and perhaps a checklist of steps (*isolate,
sample, label, de-isolate*, in the job). *(Revised 2026-12-16: the pump check's
items were a checklist; they're the pump's own readings now.)*

**The schedule lives in the Deliverable:** it can carry an interval, *⟳ every 1
month*, which makes its *done* behave like a reading.

- **Done goes stale.** Ticked on 3 Dec, it reads *☑ done 3 Dec · due 3 Jan*; after
  3 Jan it reads *☐ due since 3 Jan*. Nothing unticks it and no timer runs:
  staleness is computed when read, as SPEC → *Readings* already does. Ticking it
  again is the next period's observation.
- **The interval is owned by the job's Deliverable** (SPEC → *Config is
  Elements*: owned sub-fields are copied at mint and editable per instance), so
  one pump can be monthly and another quarterly under the same Definition.
- **Fixed gap or calendar**: from the last tick (*a month after it was done*),
  or from fixed dates (*every 1 January*, as statutory inspections need).
- **Several schedules on one job**: oil sample monthly, filter quarterly, each
  Deliverable with its own interval.
- **The job is kept, not copied.** One ordinary job, used again every period.
- **Each period is in history**: the Deliverable's ticks, the round's runs, the
  readings themselves.
- **The pump tells its own story.** Between PPMs, the pump shows *Bearing noise
  ✗ 3 Dec* and goes stale if nobody checks: the result is on the thing, not
  filed in the job.
- **Overdue is a signal** (§7.1): the stale Deliverable, in the Due slot.
- **The Jobs list** shows the job quietly when nothing is due (*next due 3 Jan*)
  and as open when something is.
- **Credit** goes to whoever took the readings and whoever ticked, not to the
  Lead.
- **A run window or timeout** is another field on the job, next to the
  Deliverable it's about and naming it (*Finish within: 2 days of due*).
  *(The user, 2026-12-14.)* People read it; nothing computes from it or
  enforces it. A half-taken round with an overdue Deliverable simply shows as
  overdue, which is honest.

### 5.6 Mistakes, early runs and pauses: it's all just values

A ticked Deliverable, a job marked Done and a status reading are the same thing
underneath: **a field value, set by a person, kept as a history row.** So the
edge cases need no features of their own.

- **Ticked in error.** Undo straight away. Found later, **strike** the entry,
  with a reason (SPEC → *Striking an entry*): whoever recorded it, or an Owner.
  It stays legible, struck through, drops out of every chart, count and alert,
  and the last unstruck value comes back. The same goes for a job marked Done
  too soon, or a reading taken on the wrong pump; a struck reading leaves the
  fact honestly stale until someone takes a good one. *(Reconciled 2026-12-17:
  earlier this said "set the value back".)*
- **Run any time.** A PPM can be run early; *next due* counts from the new tick
  (*fixed gap*) or stays on the calendar date.
- **Pause** is emptying the Deliverable's interval: no next due, no overdue, no
  alert. It reads *paused*, so it's plain this is scheduled work that's stopped.
  To resume, set the interval again, or restore it from history. No pause
  feature, no pause state.
- **Nothing pauses by itself.** *(Decided 2026-12-15.)* Availability *Not
  available* doesn't pause a Deliverable. A field changing another field is the
  side effect principle 11 rules out, now and for a long while.

### 5.7 Keeping it humane

People hate checklists when they're made to tick boxes that don't apply. So:
*N/A* is always an answer; a reading not taken just counts as not taken, with an
optional reason; a partial run simply finishes as it is; the fast path is to
take the exceptions, then *All others OK*; a run says honestly what it holds.
Rounds and checklists are offered by packs and never required.

### 5.8 Creating in the Library

*(Decided 2026-12-13; not yet in SPEC.)* **Everything in the Library can be
created there, except kinds.** A checklist, an enum with its options, an issue
category set, any field Definition: anyone who can edit can write one in the
Library with *+ New*, without first coining it on a node or in a job. A steward
curates (marks *Standard*, retires, converges look-alikes). The Library becomes
**a place to curate and create**, not only a pool of what's been coined
elsewhere. Kinds stay fixed in code. SPEC's Library is read-and-preview today
(previews are write-free), so SPEC → The Library needs this when it lands.

### 5.9 Costs

- **The run engine**, shared: *New run*, *Finish run*, the run row in history,
  progress, *All others OK*.
- **Rounds**: live, editable lens rows; a run window on a lens, with ticks read
  from the Fields' history; a yes/no reading kind.
- A `checklist` kind: items of its own, admitted only by `job`.
- A Deliverable kind: *not done* / *done*, an optional evidence link (to a
  field, a lens or a job), and an optional owned interval that makes *done* go
  stale.
- A *+ New* in the Library for every kind of Definition.

**First version of rounds** *(proposed 2026-12-16)*: the smallest round that's
still faithful to the tree.

1. A **picked lens** of reading Fields (`picked-lens` is only `describe` today:
   the largest single piece).
2. **Live rows**, editable in place with the ordinary field editor.
3. ***New run*** with one question (*Just me / Anyone*), the **✓ read from
   history**, and ***Finish run*** recording every member.

People meet a **Round**, with its own word and icon, never the parts: *New run*
asks one question, *Copy* says *Make it yours* and asks for a name, and the pack
ships ready-made rounds. **Waits:** gathered rounds, *All others OK*, a section
carrying a run (§13, question 21), runs on another person's shelf (question 23),
a Deliverable linking to a round. Checklists aren't needed for it: rounds cover
the asset side, and checklists come with jobs' steps.

**Status: open.**

---

## 6. Actions on field rows

Some field kinds carry a state, and changing it is what people come to do:
resolve an issue, tick a deliverable, set Availability.

**Proposed: the value is the action.** The tap rules already let a kind decide
what its value does:

| Gesture | Today | Issue | Deliverable |
| --- | --- | --- | --- |
| **One tap on the value** | a link follows its target; most kinds do nothing | nothing (resolving by accident is too easy) | ticks or unticks it, with *Done · Undo* |
| **Double-tap on the value** | edit | edit: statement, category, state | edit the statement |
| **Left chevron** | Field Details: History, Config, Tools | the same, plus attachments and *Linked from* | the same |
| **Tools band** | Delete | *Create job*, then Delete | Delete |

The rule a user learns: **touch the value to change it; open the chevron for
everything else.** A kind's own actions go in its Tools band, above Delete,
declared by its manifest.

**Status: open.**

---

## 7. Badges and alerts

**Header cards carry badges.** *(Decided: people expect them, and the header has
room.)* What goes there is the open question, and **the crux is the field kinds
that send them**, because people add, remove and edit those Fields freely.

### 7.1 Signals are marked in the Definition

A Field **signals** when its value is in a state its Definition marks:

| Kind | What marks a signalling value | Example |
| --- | --- | --- |
| `enum-kv` | an option marked with a tier (§7.2) in the config | Status: *Out of service* is a breakdown |
| `issue` | a category marked with a tier, while Open | Breakdown and Safety Hazard signal; Service Needed doesn't |
| `number-kv` | outside its limits (already in its config) | Discharge Pressure under 80 psi |
| reading | stale past its interval | not checked for 40 days |
| a recurring Deliverable | stale: past its interval, not paused | monthly pump check overdue |

This keeps people in charge without a second system. The signal reads the value,
and people set the value. Every alert comes from a fact a person entered: not an
alarm system, and nothing is acknowledged (PRD §8.3). A struck entry drops out
(SPEC → *Striking an entry*). Status Fields stay user-made, and nothing "bumps" them
automatically. Raising a Breakdown may *offer* to set Status, but nothing more.

**Not every issue rings.** Assets always have issues. Only categories the
organisation marks send a signal; the rest are a quiet count. *(Decided: issues
alone must not set off alerts.)*

### 7.2 Severity and slots

*(Decided 2026-12-15, the user's framing; tiers reconciled 2026-12-17 with PRD
§8.3.)* Two separate things:

- **Severity is a tier**, from the PRD: **fault** (most of them, faults and
  remedials, which wait their turn in the tree), **breakdown** (the thing can't
  be used) and **emergency** (very few). Only breakdowns and emergencies push to
  the front. A mark on an option or category names its tier. `number-kv` limits
  are faults unless its Definition gives the alarm band a higher tier; a stale
  reading and an overdue Deliverable are faults. Drawn amber for a fault, red
  for the other two; no badge means nothing marked. The tier comes from the
  mark, never set per issue: the category is the one pick list.
- **In hand.** An alert with work raised against it draws as *in hand*, apart
  from one nobody has touched (PRD §8.3): that's how a site's badge stops
  being permanently red without anyone acknowledging anything. *Work raised
  against it* is an open job whose *Addresses →* link points at the signalling
  Field, read backwards like *Linked from*. *(Proposed; whether a Logbook
  entry linking it counts too is open.)* The badge shows both: *3 · 2 in hand*.
- **A slot is where a badge sits** on the header card. The app fixes the slots and
  picks a Field's slot by its kind, so every node has the same slots and they can
  be targeted. (*Slot*, not *category*, which issues already use.)

| Slot | Fed by | Shows |
| --- | --- | --- |
| **Issues** | `issue` Fields, while Open | the worst tier and its count, here and below, with how many are in hand; unmarked issues as a grey count on their own thing only |
| **Condition** | Status and other marked `enum-kv`, `number-kv` outside its limits | the worst tier and count, here and below |
| **Due** | stale readings, overdue Deliverables | the count, here and below |

**Alerts bubble all the way up.** Every slot is a plain read: the worst tier and
a count from below, the same gather the Jobs and Logbook lenses use. Unmarked
issues don't bubble, or every site would read *Issues 340*.

**Pushing to the front** is open (§13, question 25): what a breakdown or
emergency does beyond its badge (top of the home screen? past a view's
quieting?), and how it meets subscriptions by reach (PRD §8.3).

**Awaiting approval isn't a slot.** It's addressed to a person, not about the
thing's condition, so it goes to the approver's *Awaiting my approval* lens and
activity (§9, §10).

### 7.3 Tap a badge, see the problems

Tapping a slot's badge opens a **problems-below lens** for that slot: only the
nodes below with a Field signalling into it, and only those Fields, flattened
into one indented list (the node, the Field, the issue it links to, if any). One
tap from a site to what is wrong under it. It's an ordinary lens: a gather over
descendants, filtered by signal. A lens made by hand (*Problems Below*, from the
header menu or a pack) can include every open issue, marked or not.

### 7.4 Quieting is a view rule

*(Decided 2026-12-15.)* What one person wants to hear differs (*only electrical
alerts*), so **quieting belongs to the view**, and changes nothing for anyone
else. With no rule, every marked Field signals: that is the baseline everyone
starts from.

- **`quiet` is a view-rule declaration** beside `hidden` and `highlight` (SPEC →
  *Views*). A quieted Field draws its value as usual, but sends nothing to the
  badges above.
- **Set from the Field**, in its Tools beside *Hide*, not in its config: config
  belongs to the Definition and is shared. The snackbar offers the wider scopes
  as for every view rule: *Quieted · Everywhere this fact appears · Under Site B
  · Undo*.
- **Finding the noisy Field**: tap the badge (§7.3) and the lens shows exactly the
  Fields feeding it; or search and filter.
- **"Only electrical" is two rules**: quiet everything under the site, then
  un-quiet *everywhere Volts appears*. The most specific scope already wins
  within a view.
- **What's quieted is counted** (§15, rule 3): Node Details shows *Quieted here
  (3)*, like *Hidden here (3)*, so a borrowed view can't hide a Safety Hazard
  without saying so. Perhaps as a faint *shadow badge*.
- **Push stays on the person, not the view.** Trying Tom's view mustn't change
  what buzzes your phone. Subscriptions and channels (push, email) stay in LATER
  → *Alerts that bubble up*.

**Status: describe.**

---

## 8. Depth

- **No job inside a job**, already decided. **But it leaks:** a plain node
  inside a job gets its own Jobs lens, so job → node → job can be made (ISSUES
  #87). Proposed: a node inside a job grows no lenses.
- **An issue holds only attachments** (field kinds), never nodes, jobs or
  issues.
- **A checklist is not a node** and holds no records; its items exist only
  inside it (§5).
- **Projects are not deep jobs.** A project is a `picked-lens` over the jobs it
  covers.
- **Circular links are fine.** Links are references, not ownership.

---

## 9. A person's activity

The Logbook scoped to a **person** instead of a place: their acts, links pointing
at them (`linksTo`, already built, which is how a *mention* works), and later
edits to something they wrote. It lives in My Maintenance App, belongs to that
person, and is where notifications would come from. A manager's report on a
person reads the same query (principle 9).

**Status: describe** (§2's query with another scope).

---

## 10. Approvals

*(Reconciled 2026-12-17 with PRD §7.8 and §8.3, SPEC → *People, positions and
access → Next* and *Striking an entry*, and LATER → *Change approval —
intent*, all settled on master. Those win; this section only adds what work
records need.)*

### 10.1 What's settled

- **Permissions are not approvals.** Access says who may edit; approval says
  what becomes the record. An organisation may route any edits, even all of
  them, to an approver, and people edit exactly as freely as before.
- **Approve after, never hold.** A pending edit is written and synced at once,
  visible to everyone, marked pending by its history. Approval commits it.
  Denial reverts it, as a strike with the reason *denied*, and only if it's
  still the live value. An offline edit syncs late and waits like any other.
- **No answer escalates; it never reverts.** Past the deadline, the edit passes
  up the reporting line. An approver on holiday must not erase a team's work.
- **The approver follows the seat**: the holder of the position yours `Reports
  To`, if that position holds the approval grant. The queue goes with the seat
  when its holder changes.
- **Routing rules are reaches** (SPEC → *Reach*), plus which property: value,
  name, structure, config. *Relief valve set pressure, under Site B* is one
  rule.
- **Only decisions wait** (PRD principle 13): a limit, a name, the structure, a
  Standard, a job closed, an issue resolved. **A reading is never denied**; it
  records what was seen. It can be **countersigned**, which adds and never
  reverts, or **struck** by whoever recorded it (or an Owner) as a mistake.
- **The live value stays last-write-wins.** *Pending*, *approved* and *denied*
  are history rows about the edit, not a second store. *Set pressure 160 by
  Dana, pending (was 150)* is true at once. A report can filter to approved
  values only.

### 10.2 What work records add

| Need | Answered by | Already settled? |
| --- | --- | --- |
| **Which edits wait** | a routing rule: a reach plus a property | yes (SPEC) |
| **Finer than a Definition** | one option (*Done* on job State, *Back in service* on Status) or one issue category (resolving a *Safety Hazard*): a reach plus a value | no: this draft's extension *(proposed)* |
| **Approving, countersigning, denying** | one shape: a row appended about another row, with a reason (SPEC → *Striking an entry → One shape for judgements*) | yes |
| **Telling the approver** | an *Awaiting my approval* lens and the approver's activity (§9); not a badge slot (§7.2) | a lens |
| **Approving many** | *Approve all* in that lens | a lens action |

An approver's own edits are approved as they're written. With no routing rule,
nothing waits (*offered, never forced*).

**The thing's authority is open** (§13, question 24). The settled route asks the
*editor's* manager. Some approvals belong to the *thing* instead: a hot-work
permit is the Area Authority's whoever asks (§14.8), a contractor's quote the
Facilities Manager's (§14.7). The pack's `Approver` link on a node, read down the
tree, would answer that, and LATER → *Positions, access and approval* item 8
already asks whether that link survives. Until it's decided, the examples that
lean on it are marked.

**The field route stays**: an *Approved by* link field the approver fills in,
who and when in its history (§14.2). It's only a field, so nothing enforces it;
it rests on trust.

**Sign-off of a whole piece of work** (a job, a round's run) must record exactly
what was signed and show when it has since changed (PRD §8.3, §7.8). How is open
(§13, question 17). Three ways are in sight:

1. **Marked Done**: an approve row about the State field's row. Cheap, but it
   signs only that value; later changes to the job's photos or answers don't
   show against it, so on its own it falls short of the PRD.
2. **The `approval` kind** (ELEMENT-MODEL): a record frozen at what was signed.
   Its value can't pin a `rev` (open question 11 there).
3. **Read it from history.** History can rebuild the job as it stood when the
   approve row was written, so *what was signed* and *changed since sign-off*
   are both reads, and the `approval` kind may never be needed. The catch:
   timestamps come from each device's clock, so an edit made offline before the
   approval but synced after it looks as if the approver saw it.

**The app comes first.** The pending mark on the row and the *Awaiting my
approval* lens are where approval happens. Email or push, when channels land
(LATER), carry a link into the app, not an approve button.

### 10.3 Costs

Mostly SPEC's already (LATER → *Change approval — intent*). This draft adds:

- Routing rules that name a value (an option, a category).
- The *Awaiting my approval* lens and *Approve all*.
- Whatever question 24 decides about the thing's authority.

**Status: open.**

---

## 11. Mentions

**A mention is a link to a person.** *(Proposed 2026-12-14.)* Today a link to a
person already shows on their record (*Linked from*, the `linksTo` scan), and
their activity (§9) reads it.

- **Every link to you lands in your activity**: Lead, Participants, Approver,
  and a mention. That *is* the in-app notification: a lens over links, not a
  service.
- **A mention is a field, not rich text.** A log entry, or a note on an issue,
  gets a *To:* link field to a person. Typing *@Sam* in the body can be a
  shortcut that adds it; the body stays plain text.
- **Push is the listener's choice.** A person may subscribe to their own
  activity (*push me when I'm mentioned*), on a channel, when channels land.
  The sender can't force a buzz.

| | Who decides who hears | How often |
| --- | --- | --- |
| **Mention** | the sender | once |
| **Subscription** | the listener | ongoing |
| **Signal** | the Definition's mark | while the value says so |

**Where:** log entries and an issue's notes, yes. Status fields, no: who
should hear about a fault subscribes to its signal, and a person who wants to
tell someone writes a log entry or an issue note with a *To:*. Jobs already have
Lead and Participants. A view isn't sent: people tell each other its name, and
anyone can use it (§12.2, decided 2026-12-15).

**Status: open.**

---

## 12. User stories

Paths through the drafted design, to find its holes. **A move** is one tap, one
pick, or one typed entry (a name and Enter count as one). Counts are rough
estimates against this draft, not the app today. *Blank* means a new
organisation with no pack: no Definitions, no categories, no lenses.

### 12.1 The paths asked for

**A job with three work deliverables (blank).** Add the pump (3) → open it (1)
→ new job in its Jobs card (3) → open the job (1) → first deliverable: *+*,
Deliverable kind, name, statement, Create (5) → two more, picking the coined
Definition (4 each). **About 21 moves; about 14 with a job pack.**
*Exposes:* three rows all labelled *Deliverable:*, the same label noise as the
first real job. If they're really steps rather than outcomes, they're **one
checklist** made in the job (§5.3): Deliverables are *what*, a checklist is
*how*.

**A round PPM (blank).** *(Redrawn 2026-12-16.)* Open the pump (1) → add six
readings to it, in a section *Monthly check*: name, reading kind (3 each, 18) →
*+ lens* on the pump: a round over that section's readings (3) → new job *Monthly
pump check* (3) → open it (1) → *+*, Deliverable kind, name, link to the round,
interval, Create (6). **About 32 moves.** *Exposes:* adding the readings is most
of it, and it's the part that pays: the pump now carries its own condition. A
default reading kind (pass / fail / N/A) saves a move each. The second pump costs
about 12 if a pack (or copy-as-template) brings the readings; until then, adding
them again is the price. Whether a section could carry the run, saving the lens,
is open (§5.2).

**A job with the company-standard risk checklist.** Open the crane (1) → new
job (3) → open it (1) → *+*, Checklist kind, show checklists, pick *Lifting
risk assessment (Standard)*, Create (5). **About 10 moves**, then the run.
Before that, the steward wrote it in the Library: *+ New*, Checklist, name,
items, Create, mark *Standard* (§5.8), with no job needed.

**Raise an issue and see an alert (blank).** Open the pump (1) → *+ Raise issue*
(1) → no past issues to offer → category list is empty: type *Breakdown*, mark
it *breakdown* (2) → statement (1) → Raise (1). **About 6 moves.** The site's
header then shows a red Issues badge (§7.2). *Exposes:* in a blank app the
category has to be coined at the first raise, and its tier set then or later by
a steward.
There's no Status field yet, so *offer to set Status* has nothing to offer:
perhaps *add one?*

**Subscribe to an alert.** Open the site (1) → ⋮ → *Alerts: subscribe* (2) →
scope: here and below (1) → channel (1). **About 5 moves.** *Exposes:* you
can't subscribe from the badge, because there is no badge while all is well; so
subscribing lives in the header menu. Channels are LATER.

**Quiet an alert I don't care about.** *(2026-12-15.)* Site B shows an amber Due
badge from a lighting check nobody in mechanical cares about. Tap the badge (1):
the lens shows the one stale reading → its Tools → *Quiet* (2) → snackbar:
*Everywhere this fact appears* (1). **About 4 moves.** Only this person's view
changes; Node Details on Site B now says *Quieted here (1)*.

**A manager sees every issue and alert on an asset, and where each comes
from.** Open the site (1) → tap a slot's badge (1): the problems-below list for
that slot, flattened, each row the node's path, the signalling field and its
issue → tap a row (1) to reveal it in place. **About 3 moves.** Issues that don't
signal aren't in a badge's list; a *Problems Below* lens, from the header menu or
a pack, shows every open issue (§7.3).

**Read a Logbook, then other slices of the same asset.** Open the pump (1) →
expand Logbook (1): human entries, newest first. Slices are report lenses:
*changes below here, last 7 days*, *issues raised and resolved*, *jobs done*,
*readings taken*. In a blank app, each one has to be built: *+ Add lens* on the
view's shelf, source, what it shows, a filter, a name (about 6 moves each).
*Exposes:* **packs should ship lens templates** for the common slices (*Activity
of this thing*), making each one about 2 moves. *(Decided 2026-12-15: yes, and
report templates generally.)*

**The same for a person.** My Maintenance App (1) → Account (1) → *Open my
record* (1) → their activity lens (1). Someone else: Organisation (1) → the
person (1) → activity (1). Their open jobs: ⋮ → *Linked from: Lead ← …* (2).
*Exposes:* "my jobs" is three taps deep; it may want a place of its own in My
Maintenance App.

### 12.2 Further paths, brainstormed

**Fix it without raising anything.** A technician replaces a seal and writes
*Replaced seal* in the pump's Logbook (3 moves). No issue, no job. The manager
sees the work in the Logbook and in the technician's activity. Principle 1 holds.

**The fault comes back.** *+ Raise issue* on the pump → *Happened here before:
Not pumping (resolved 3 weeks ago). Same again?* → Yes (3 moves). The issue
reopens, and its history now says *raised 3 times*.

**Two people raise the same fault.** Dana raises *not pumping* at 9:00. At 9:10
Sam starts to raise one and is shown *Open now: Not pumping (Dana, 10 min ago).
Same?* → Yes, and adds a photo. *Exposes:* **the raise search must offer open
issues, not only past ones.** Offline, both can still raise one, and then
**issues need a merge**, on the card (§3.3).

**A failed check becomes a job.** In the pump's *Monthly check* round, the
reading *Seal dry?* is taken as a fail (1) → *Raise issue* offered on the pump,
filled in (2) → on the issue, *Create job* (2) → *Finish run* (1) → tick the
PPM's Deliverable (1). **About 7 moves**, and the pump itself now shows the
failed reading and the open issue. Next
month the PPM comes round regardless.

**The asset is out of service, and its PPM keeps ringing.** A pump is away for
three months of overhaul; *Monthly pump check overdue* alerts every month.
*Answer:* someone empties the Deliverable's interval (paused, §5.6) and restores it
after the overhaul. Availability *Not available* doesn't silence it by itself
(§5.6, decided 2026-12-15).

**A need for something that doesn't exist yet.** On the pump station, raise
*Need Request: a fifth pump* (5) → *Create job* (2) → in the station, add *Pump 5* with
Status *Planned* (5). *Exposes:* the job addresses the issue, but nothing ties
the job to the node it created. *(Decided 2026-12-15.)* **Nothing links them
automatically** (§5.6). Anyone may add a link field to the job (*Produced → Pump
5*), and it's a kindness when they do.

**An issue on the wrong thing.** Raised on Pump 3, meant for Pump 4. Today the
only way is delete and raise again, losing its photos and history. *(Decided
2026-12-15.)* **Fields will get *Move to…*, LATER** (LATER → *Move a Field to
another node*). Copy-as-template comes first, because it does much more; a move
only fixes a misplacement.

**The steward revises the standard risk checklist.** Definitions are never
edited in place (they fork), so jobs in flight keep the version they started
with. *Change… → fix for everyone* (convergence) moves the open ones to the new
version. Works as specced; worth a test.

**Shift handover.** The incoming supervisor opens the site → *Since yesterday
6 pm* lens on their shelf (1): log entries and changes below. **2 moves**, if the
lens exists. *Exposes:* the strongest case for a pack-shipped report lens.

**An audit.** *Every completed lifting risk assessment on Crane 2 this year, who
did it, and any fails*: a report lens over the checklist's history, with
filters, printed to PDF. *Exposes:* reports over checklist answers need the
answers to be readable per item, not as one blob.

**A contractor completes a PPM.** The contractor is a person in the
organisation; acting as them, they take the round's readings and tick its
Deliverable. The readings and the tick are credited to them, not to the job's
Lead.

**A manager tries to add an "I read the Risk Assessment" box to a machine.**
The Add Surface offers no checkbox kind. The nearest is a two-option enum,
which the app can't prevent. *Exposes:* the rule limits the habit but can't
remove it; help text has to carry the rest (principle 8).

**Offline conflict on a PPM.** A technician takes the round's readings and ticks
its Deliverable offline at 10:00. The supervisor marks the job Done from the
office at 10:30 without them. The technician syncs at noon. Both are in history,
the Deliverable counts as done, and the readings land on the pump with their
10:00 times. Works as designed.
Worth a test.

**Delete an asset with open issues and a PPM.** Soft delete hides them all and
the alerts go; restore brings them back. *Exposes:* Delete may want a warning:
*2 open issues, 1 PPM*.

**Move an asset to another site.** Its issues, jobs, PPM and Logbook go with it,
being its descendants, and its alerts bubble under the new site. A good property
of things owning their records.

**Tell my manager what I did this week.** *(The user's idea, 2026-12-13.)* The
other stories have the manager looking; here the field user speaks up first.
My Maintenance App (1) → my activity lens (§9) (1) → filter: 9–13 Dec (2), under
Site B (2) → *Save as view*, name *Dana — week 50* (2). **About 8 moves.** Then
Dana tells the manager its name, over coffee. Views are already shared (SPEC →
*Views*: anyone can use any view by name), so there's **no *Send to…***
*(decided 2026-12-15)*. A log entry or note with a link to the view works too, if
she'd rather write it down. The report is the person's own framing, but its
content is history, so it can't be padded, and the manager can widen the filter
to see what was left out (principle 9).

**A standing weekly report.** The same view, but the date filter says *last 7
days* instead of fixed dates. Dana sends it once; the manager keeps it on their
shelf and opens it on Fridays. **0 moves a week** for either of them. *Exposes:*
a date filter needs both forms: fixed, for a report that should stay as sent,
and rolling, for one that stays live. A contractor can do the same for a client,
filtered to the client's site.

**Approvals are set up.** A routing rule: *Relief valve set pressure* (everywhere
this fact appears), *under Site B*, property *value* (about 4 moves). The Site
Engineer's position holds the approval grant, given by the position above, and
the fitters' positions report to it. Nothing else waits, anywhere. *Who may write
routing rules isn't settled.*

**A set pressure is changed.** Dana sets it to 160 (2). The row reads *160,
pending (was 150)*, and it appears in her line's *Awaiting my approval*: the
Site Engineer's. The engineer opens it (1) → the row → *Approve* (1). **2
moves to approve.** *Deny*, with a reason, strikes it and puts 150 back, if 160
is still the live value.

**A typo in a reading.** Dana records 1400 for 140 psi discharge pressure. A
reading is what was seen, so nobody approves or denies it (PRD principle 13).
The engineer notices and mentions Dana (*@Dana 1400?*). Dana opens Field
History → the row → *Strike…*, reason *typo, read 140* (3), then takes it again.
1400 stays legible, struck through with the reason, and drops out of charts and
alerts. An inspector sees both. If Dana has left, an Owner can strike it.

**A job waits for approval.** A routing rule sends *Done* on job State (under the
workshop) to approval; Kim marks the job Done (1). It reads *Done, pending*
until her supervisor approves; a job closed is a decision. The Jobs list counts
it as done, flagged. Whether this is also a *sign-off*, recording what was
signed, is question 17.

**Offline edits.** A fitter changes three routed fields in a basement with no
signal. At noon they sync and wait for approval like any others. Nothing
conflicts, because nothing was held.

**The approver leaves.** Approval follows the seat, so the queue stays with the
Site Engineer's position and waits for its next holder. Past the deadline,
each edit passes up the reporting line; nothing reverts. *Exposes:* a vacant
seat with edits waiting might itself want to show somewhere.

**Assigned through the Logbook, no job.** Dana raises *Relay K4 burnt* on the
relay, problem note *@Nigel* (5). Nigel taps the badge on the asset (1) and
lands on the issue; in the relay's Logbook he writes *Assigning this to @Tom,
please replace the relay*, linking the issue (3). Tom replaces it and resolves
the issue with a resolution note (3). **About 12 moves across three people, no
job**, and nothing wrote anything for anyone.

**A mention.** Dana writes in the pump's Logbook *Seal weeping again, @Sam can
you look Thursday?* (3). The @ adds a *To: Sam* field. Sam's activity shows it;
their phone buzzes only because they chose push for mentions. **3 moves.**

---

## 13. Open questions

Numbers are kept from the first list so the discussion can refer to them.

**Still open:**

17. How does a sign-off record what was signed and show when it has since
    changed (PRD §8.3)? Marked Done alone falls short; the `approval` kind, or
    reading it from history. Set out in §10.2.
21. Can a section of a card carry a round's run itself, with no lens (the
    forklift's *Pre-use* section)? (§5.2)
23. Who may run a round on someone's view shelf? Proposed: only its author;
    others copy it, and a shared round belongs in the tree (§5.2).
24. Does a node's `Approver` survive, so some approvals follow the *thing* (a
    permit, a quote) rather than the editor's reporting line? (§10.2, §14.7,
    §14.8; LATER → *Positions, access and approval* item 8)
25. What does *push to the front* mean for a breakdown or emergency beyond its
    badge, and may a view quiet one? (§7.2, §7.4)

**Settled 2026-12-15** (each written into its section):

1. Anyone with Contributor access or higher resolves (§3.1).
3. No account, no raising (§3.1).
4. *When* on a log entry is an optional Field, drawn as a column (§4).
8. *Need Request* (§3.1).
9. No *round* kind: a round is a lens over readings (§5.2).
11. Nothing pauses a Deliverable by itself (§5.6).
12. No automatic link from a job to what it produced; anyone may add one (§12.2).
13. *Move to…* for Fields, LATER; copy-as-template first (§12.2).
15. Packs ship lens and report templates (§12.1).
16. No *Send to…*: people tell each other a view's name (§12.2).
18. The *Addresses →* link isn't protected (§3.3).
19. No *as at* tree for now: LATER (§15).
2, 6, 7. Severity is a tier (PRD: fault, breakdown, emergency); three fixed slots; everything marked bubbles all
   the way up; quieting is a view rule, counted (§7).
5. No locked sections; the Starting View is the baseline (§3.2).
10. Skipping is finishing; *New run* finishes an unfinished run first (§5.2).
14. Issues merge on the card (§3.3).

**Settled 2026-12-16:**

20. Facts about things live on the things (principle 14). Checks on a thing's
    state are readings; many taken together are a round, a lens with runs whose
    ticks are read from history. A checklist is the record of an occasion, and
    lives only in a job (§5).
22. Whose readings count is the run's scope, chosen at *New run*; a round is the
    same lens as its members change, a copy is a new one, and each run snapshots
    its members (§5.2).

---

## 14. Appendix: example jobs, drawn as the app would show them

*(Drafted 2026-12-14 at the user's request.)* Every one of these is an ordinary
`job` node made of the parts above: fields, Deliverables (some recurring), a
checklist, links. Nothing here is a new kind. The differences are the
options each organisation picks: a starter pack could offer these as starting
points, and anyone can change them. *Work order*, *Task order*, *PPM* and
*Project* are values of `Type Of`, not kinds.

Each is shown as it might look part-way through its life, because the states
teach more than a blank form.

### 14.1 How to read the trees

Drawn in the plain style the user has pondered as a theme: text and a few
symbols.

```text
Pump 3 › Jobs ›          where the job lives: in a thing's Jobs lens
▾ Job: name              a node, open (▸ folded)
    Label: value         a field
    Lead: → Dana         a link (to a person, issue, job, organisation)
    ☐ / ☑ statement      a Deliverable, not done / done
    ☰ Name  3/5          a checklist and its progress; its items indented:
        ✓ ✗ – ·          passed / failed / not applicable / not answered
    ◎ Name  3/5          a round (a lens over readings) and its run; its
                         readings indented, each with when and who took it
    ⟳ every …            a recurring Deliverable's interval (§5.5)
    ⏳ / ✔               pending approval / approved (§10)
    (Dana's line)        whose approval it waits for: the editor's reporting line
    ← note               a remark on the drawing, not part of the app
```

### 14.2 Approval options, across all of them

| Option | How it's set up | Shown as |
| --- | --- | --- |
| **None** | no routing rule | plain values |
| **Reporting line** | a routing rule (a reach plus a property, perhaps a value) and an approver up the editor's line (§10.1) | `State: Done ⏳` until approved |
| **The thing's authority** | an `Approver` on the node, read down the tree *(open, question 24)* | `Quote: £1,850 ✔` |
| **Field route** | an *Approved by* link field that the approver fills in; who and when are in its history | `Approved by: → Lee ✔ 12 Dec` |
| **Acceptance** | the field route, by the requester: an *Accepted by* field | `Accepted by: → Kim` |

The field route is lighter but rests on trust: anyone who can edit could fill
it in. Routing is what enforces. An organisation can use either, both, or
neither. *(Reconciled 2026-12-17 with PRD §8.3.)*

### 14.3 Work orders, and work already done

**A work record: a job I already did.** Made after the fact, born *Done*. No
request, no approval; the fields say what the Logbook's one line can't.

```text
Pump 3 › Jobs ›
▾ Job: Rebuilt Pump 3 impeller housing
    Type Of: Work record
    State: Done
    Done by: → Dana
    When: 12 Dec, 09:30–13:00
    Addresses: → Issue: Not pumping   ← resolved at the same time
    Parts: impeller (P3-114), housing gasket
    Photo: worn impeller
    Photo: rebuilt housing
    Note: clearance was 2 mm worn; replaced rather than skimmed
```

**A breakdown work order, raised from an issue. No approval.**

```text
Pump 3 › Jobs ›
▾ Job: Pump 3 not pumping
    Type Of: Breakdown work order
    State: Open
    Addresses: → Issue: Not pumping (Breakdown, open)
    Lead: → Dana
    Due: today
    ☑ Find the cause
    ☐ Repair
    ☐ Test run
    Photo: impeller, blocked          ← added while working
```

Done on the job doesn't resolve the issue: *fixed, still not pumping* stays
sayable (principle 4).

**A planned work order, approved up Dana's line.**

```text
Pump 3 › Jobs ›
▾ Job: Replace mechanical seal
    Type Of: Work order
    State: Done  ⏳ pending · Site Engineer (Dana's line)
    Addresses: → Issue: Seal weeping
    Lead: → Dana
    Participants: → Sam
    Due: 20 Dec
    ☐ Seal no longer weeps            ← the outcome
    ☰ Seal change  3/3                ← the steps
        ✓ Isolate and drain
        ✓ Fit new seal
        ✓ Test run, no leak
    Photo: seal fitted
```

*Options:* no routing rule on job State, and nothing waits.

**A work order with a field sign-off and the requester's acceptance.**

```text
Workshop › Jobs ›
▾ Job: Rewire bench lights
    Type Of: Work order
    State: Done
    Requested by: → Kim (Production)
    Lead: → Sam
    ☑ Rewire onto the RCD circuit
    ☑ Test and tag
    Approved by: → Lee  ✔ 12 Dec
    Accepted by: →                    ← Kim fills this in when satisfied
```

### 14.4 Task orders

**A small task order: one task, and a pre-start checklist of the non-task
things** (risk assessment read, permit, tools, training: what a company puts
between a person and the work).

```text
Line 2 › Conveyor 4 › Jobs ›
▾ Job: Swap drive belt
    Type Of: Task order
    State: Open
    Lead: → Sam
    ☰ Before you start (Standard)  3/4
        ✓ Risk assessment RA-114 read
        ✓ Permit to work issued
        ✓ Right tools: belt tensioner
        · Trained on Conveyor 4 lock-out
    ☐ Swap drive belt
```

The pre-start ticks live in a checklist on a job, so each belongs to a person,
a date and a piece of work (principle 8). Nothing stops the belt being swapped
before the checklist is finished; history shows the order things were done in.

**A task order that is only a checklist** (a list of tasks, no separate
Deliverables).

```text
Line 2 › Jobs ›
▾ Job: Prepare Line 2 for shutdown
    Type Of: Task order
    State: Open
    Lead: → Kim
    Due: 23 Dec, 18:00
    ☰ Shutdown tasks  5/8
        ✓ Run hoppers empty
        ✓ Isolate conveyors 1–4
        ✓ Drain wash-down lines
        ✓ Lock out the press
        ✓ Tag the panel
        · Clean the sensors
        · Photo of each lock-out
        · Hand keys to security
```

### 14.5 PPMs (scheduled work)

*(Redrawn 2026-12-16.)* The pump's condition is in the pump's readings; the
job holds the schedule and, when there are steps, the checklist (§5.5).

**A round on the thing.** The commonest PPM: the job is little more than its
schedule, and its Deliverable links to a round over the pump's own readings.

```text
Pump 3
    …                                   ← nameplate and other facts
    ── Monthly check ──                 ← a section of the pump's readings
    Seal dry: ✓  3 Dec, Dana
    Bearing noise: ✗  3 Dec, Dana       → Issue: Bearing noise
    Discharge pressure: 92 psi  3 Dec, Dana
    …
    ◎ Monthly check round  12/12 · finished 3 Dec, Dana · 1 out of limits

Pump 3 › Jobs ›
▾ Job: Monthly pump check
    Type Of: PPM
    Lead: → Dana
    ☑ Monthly pump check → ◎   ⟳ every month · done 3 Dec, Dana · due 3 Jan
```

After 3 Jan the Deliverable reads *due*, and readings with their own interval go
stale on the pump: anyone looking at Pump 3 sees it needs checking, without
opening the job.

**Deliverables, a round and a checklist of steps.** One Deliverable stands for
the round (§5.4); the oil sample is a rich field on the gearbox (§5.1); the
checklist holds only the steps.

```text
Gearbox 2
    Oil sampled: 1 Feb · results: normal · lab sheet GB2-0201.pdf
    ── Quarterly inspection ──
    Backlash: ·            ← not taken in this run
    Breather clear: ·
    …
    ◎ Quarterly inspection round  0/6 · started 1 Mar, Sam

Gearbox 2 › Jobs ›
▾ Job: Quarterly gearbox service
    Type Of: PPM
    Lead: → Sam
    ☐ Take oil sample             ⟳ every month · due since 1 Mar
    ☐ Change oil filter           ⟳ every 3 months · due since 1 Mar
    ☐ Gearbox inspection → ◎      ⟳ every 3 months · due since 1 Mar
    ☰ Filter change  0/4
        · Isolate and lock off
        · Drain into the waste drum
        · Fit filter, refill
        · Remove lock, test run
```

**No checklist, Deliverables only.**

```text
Conveyor 4 › Jobs ›
▾ Job: Grease bearings
    Type Of: PPM
    ☑ Grease drive-end bearings   ⟳ every week · done Mon · due next Mon
    ☑ Grease tail-end bearings    ⟳ every week · done Mon · due next Mon
```

Next Monday the ticks go stale and read *due* by themselves; ticking again is
the next run. Nothing is unticked and nothing resets.

**A statutory inspection: calendar dates, an outside inspector, approval.**

```text
Site B › Air receiver AR-1 › Jobs ›
▾ Job: Written-scheme examination
    Type Of: Statutory inspection
    Contractor: → Acme Inspection Ltd
    Inspector: → J. Patel (Acme)
    ☑ Examination done   ⟳ every 14 months from 1 Jan 2026 · due 1 Mar 2027
    Certificate: AR-1-2026.pdf
    State: Done  ⏳ pending · Site Engineer (Lee's line)
```

**A paused PPM** (§5.6).

```text
Pump 4 › Jobs ›
▾ Job: Monthly pump check
    Type Of: PPM
    ☑ Monthly pump check → ◎   ⟳ paused (was every month; emptied 2 Dec by Lee:
                                 pump away for overhaul)
```

### 14.6 Projects

**With sub-tasks: a job whose Deliverables link to other jobs.** No job inside
a job: each sub-job lives on its own thing. When a sub-job is marked Done, the
project's Deliverable that links to it is ticked by whoever notices, or offered
as sugar later (§5.4).

```text
Pump station › Jobs ›
▾ Job: Pump station upgrade
    Type Of: Project
    State: Open    2 of 4 done
    Addresses: → Issue: Need Request: a fifth pump
    Lead: → Lee
    Due: 31 Mar
    ☑ → Job: Pour Pump 5 base                  ← ticked when offered
    ☑ → Job: Pull new supply cable
    ☐ → Job: Fit and commission Pump 5
    ☐ → Job: Update the P&ID drawings

Pump station › Pump 5 › Jobs ›
▸ Job: Fit and commission Pump 5
        Linked from: Deliverable ← Pump station upgrade   ← free, from the link
```

**Without sub-tasks:** an ordinary job with a long due date, several
Participants and many Deliverables. It's a project because its `Type Of` says
so.

**As a lens, with no project job:** a `picked-lens` on the site, or on a
manager's view shelf, gathering the jobs it covers (§8).

```text
Site B
    ▸ Winter readiness   (picked: 6 jobs, 4 done)
```

### 14.7 External work

**A contractor request: quote approved, work accepted by the requester.**

```text
Site B › Store roof › Jobs ›
▾ Job: Repair roof leak over the store
    Type Of: External work request
    State: Ordered      ← Requested · Quoted · Ordered · Done · Accepted
    Requested by: → Kim
    Contractor: → Top Roofing Ltd
    Quote: £1,850  ✔ 9 Dec
        Approver: → Facilities Manager (from Site B)   ← question 24
    PO number: 4410-221
    ☐ Repair the leak
    Photos: before
    Accepted by: →                    ← Kim, after checking it in the rain
```

The quote waits for the Facilities Manager because the site names them, whoever
enters it: the thing's authority, open (question 24). The work is accepted by a
field.

**A contractor's PPM.** The same as *A round on the thing* above, with
*Contractor: → Acme Fire Ltd*; the contractor's person takes the readings,
ticks the Deliverable and gets the credit (§5.5).

### 14.8 Permission before work starts

**A hot-work permit, by a field the approver sets.**

```text
Boiler house › Jobs ›
▾ Job: Weld bracket on the flue
    Type Of: Hot work
    Permit: Requested    ← Requested · Granted · Closed; Granted is marked
    Lead: → Sam
    ☰ Hot work pre-start  0/5
    ☐ Weld bracket
    ☰ Fire watch, 60 minutes after  0/3
```

When the Area Authority sets *Granted*, it's approved as written. If Sam sets it
instead, it reads *Granted ⏳*. That needs the thing's authority (question 24):
up Sam's own line it would go to his manager, not the Area Authority.
*Exposes:* approve-after records the shortcut but doesn't stop it. A hard stop
needs held edits (LATER) or access.

### 14.9 What these expose

- **A Deliverable can link to a job**, as it links to a round or a checklist: this gives
  projects their sub-tasks without nesting, and without derived values.
- **A template is strictly a set of fields to mint a node with.** *(The user,
  2026-12-14.)* Copy a previous job as a template: that's what copying is for.
  Mint-time fields, defaults and required fields, and gathering templates into
  the Library, come later.
- **Pre-start checklists can't block work.** That's deliberate (approve after,
  never hold), and history shows the order.

---

## 15. Live or not: views can be untidy, never false

*(Proposed 2026-12-14, from the user's question: can a view be false?)* Belongs
in SPEC → *Views* and *Lenses* when it lands.

**What SPEC already guarantees.** A view only arranges: order, groups, hidden,
highlighted. It never touches values, names or places ("a view can be untidy,
never wrong"). So the tree itself can't be falsified by a view. Past values
appear only in **lenses**, which can show history and filter by a date range,
a person or a value (SPEC → *Lenses → Anatomy*), and reports are lenses. That
is where a warped picture could come from, and also the approval display
(§10), which marks a pending value as pending.

**Proposed: three rules, all about drawing, none needing a service.**

1. **The tree is always live.** Cards and field rows show current values, in
   every view. No view rule shows a past value, and no view filters the tree by
   date. The past is seen through lenses and history, never by changing the
   cards. That keeps *you are always in a view* safe.
2. **What isn't live says so where it sits.** A past value never draws without
   its date: *140 psi · 3 Dec*. A lens filtered by date shows its range in its
   header: *Changes · 1–7 Dec*. A value is never drawn without its field's
   label (or a column header). A pending value is marked: *160 pending (was
   150)*.
3. **What's left out is counted.** Hidden rows already show as *Hidden here
   (3)* in Node Details; a filtered lens says *12 of 40* and its filters read
   as words. Omission is the likelier way to mislead than falsehood, so it is
   always disclosed.

**The view chip.** The current view's name is always on screen (where the
person badge is, or beside it), so nobody forgets they're looking through one.
Tapping it shows the view's rules as readable rows, as the Views list already
does. A shelf lens that isn't live carries its own range label, so the view as
a whole needs no *non-live* flag: rule 1 means the tree never is.

**Costs:** a date stamp on any non-current value; a range label on filtered
lenses; *N of M* on filtered lenses; the view chip.

**No *as at* tree for now.** *(Decided 2026-12-15: LATER → *The tree as at a
date*.)* The past is seen through lenses and history. A whole-tree picture of a
past date would be a separate, read-only mode labelled with its date, never a
view (rule 1).

**Status: open.**
