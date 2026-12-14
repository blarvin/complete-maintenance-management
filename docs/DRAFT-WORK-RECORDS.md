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
   material thing, and gives other shapes (fields, log entries) to less concrete
   ideas. **The one deliberate exception is the job**, kept as a node because it
   gathers work products: photos, deliverables, sub-nodes. *(Decided.)*
3. **Records attach to things.** People appear in them as the ones who did,
   raised or took part, never as the record's subject.
4. **Three tenses.** An issue and a job end differently, which is why they stay
   separate. A job done while its issue stays open (*fixed, still not pumping*)
   is the most useful fact in maintenance, and a merged ticket would hide it.

   | Record | Tense | Says | Shape | Ends when |
   | --- | --- | --- | --- | --- |
   | **Event** (log entry or edit) | past | *this happened* | a row in the Logbook | never: it stays true |
   | **Issue** | present | *this is wrong* (or *needed*) | a field on the thing | the thing is OK again |
   | **Job** | future | *this is to be done* | a node | the work is done |

5. **The Logbook holds what people write; history holds everything.**
   *(Decided.)* The Logbook is human entries only: notes, observations, photos.
   Checklists belong to their job. Every write is in history, and a report lens over
   history shows the event stream to whoever wants it.
6. **Evidence goes where people will look for it.** A photo or a note can be
   attached to the issue itself, or to a log entry. *(Decided: an issue must be
   able to hold a photo.)*
7. **Offered, never forced.** *(Decided; PRD principle 13.)* Sections, categories,
   the job pack, checklists and the alert marks below are what the starter pack
   suggests. An organisation can change or drop any of them.
8. **No loose checkboxes.** A tick on its own invites the worst habits: an *I
   read the Risk Assessment* box on a machine. Ticks live in checklists, and a
   checklist is run as a job (§5), so every tick belongs to a piece of work, a
   person and a date. *(Proposed; the user's concern.)* Physical observations
   that are yes/no are readings, which record who looked and when.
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
   of thumb, 2026-12-13/14.)* A schedule is an *Every* field; a pause is that
   field emptied; an issue, a deliverable, a checklist and a status are fields;
   correcting a mistake is setting a value back; a problems list, a report and a
   notification feed are lenses. When a new need turns up, try a field (and its
   Definition in the Library) or a lens before a new feature, screen or state.
   Don't add side computation either: no background jobs, no timers, no
   notification service. Due dates, alerts, approvals and mentions are read from
   values and history when someone looks. Not every answer is a field or a lens,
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

---

## 2. The Logbook

**A Logbook holds what people write about a thing and everything below it,
newest first.** *(Decided 2026-12-13.)* Notes, observations (*checked, all
fine*, *smells of burning*) and photos. Nothing is added to it automatically:
a submitted checklist stays part of its job (§5), not the Logbook. *(Decided
2026-12-13.)*

- **The event stream is a report lens, not the Logbook.** "Every change below
  here, last week" is a lens over history (SPEC → *Lenses → Reports*), on
  someone's view or in the tree. It needs the gather over history, which SPEC
  already names (*Lenses → Anatomy*: a new `SourceSpec` relation, not built).
- **Issues are raised from the issues surface** (§3.3), not from the Logbook.
- **Filters** later: by person, date, tag. Few are needed while the Logbook is
  only human entries.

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
  and **Need** (something missing rather than broken: *the station needs a fifth
  pump*, a project to organise). *Need* is a placeholder word.
- **Notes and photos, problem and resolution.** *(Decided; revised 2026-12-14.)*
  A good issue field has sub-fields: problem notes, problem photos, resolution
  notes, resolution photos. They are its children, field kinds only (no nodes,
  jobs or issues), shown in its Field Details, not on the Data Card row. A note
  can carry a mention (§11). Yes, this overlaps a job; that's fine. If a job
  fixed it, someone may write *Resolved via → Job: Replace relay* in the
  resolution note, or just resolve it. Nothing forces the entry, and no job
  resolves an issue by itself (perhaps some day).
- **Resolving is editing the value, never deleting.** Double-tap the row, pick
  *Resolved*; the snackbar says *Resolved · Undo*. The row leaves the open list
  and appears under *Past issues*. Delete stays for mistakes (an issue on the
  wrong thing), restorable like any Field.
- **Field Details are its story.** History shows raised, resolved and reopened,
  with who and when. *Linked from* lists the jobs that address it. (Today
  *Linked from* is only on Node Details; it would come to Field Details.)

### 3.2 Where issues sit on the card

A node shows **the thing** (header), **facts** (Data Card), and its
**condition**. Fields that tell state (Status, Availability, open issues,
readings) can share a section on the Data Card.

- **The starter pack puts the section last**, after the static facts (nameplate
  first), with readings and then issues at its end. *(The user's preference;
  packs and views can rearrange it.)*
- **A section is a view rule** (SPEC → *Views*, step 5): a `group` label on the
  Definitions, carried by the starting view. That makes it removable by any view.
  **Lockable sections**, and packs that ship a view with the section in it, are
  the answers in sight. *(Open.)*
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
| **The issues group** on the card | *+ Raise issue* (category, statement) | the issue |
| **The issue's row** | Tools → *Create job* (folded) | mints a job on the same thing, with an **Addresses →** link to the issue |

**Create job is the one convenience,** and a simple one with no side effects: it
mints a job and adds one link field. The fields come from a previous job copied
as a template, or from ticking the ones wanted. Whether that link is protected
from casual removal is open (SPEC locks no values; its history would at least
show who removed it).

**Raising shows the past first.** Before a new issue is made, the app lists this
thing's past issues: *This has happened here before: Not pumping (resolved 3
weeks ago). Same again?* **Yes** reopens it; **No** raises a new one. Searching
what's known before adding something is already how the app works
(search-to-pick, convergence).

The person who sees the fault says whether it is the same one, when they see it.
That is the opposite of SAP, where (as I understand its Plant Maintenance module)
each occurrence is a new coded notification, and recurrence is found afterwards
by analysts counting codes. History then tells three cases apart:

1. **The fix didn't work:** reopened soon after resolving.
2. **It failed again the same way:** reopened after good service. The gap is the
   time between failures for this fault on this thing.
3. **Same symptom, different cause:** the raiser says No.

A reopened issue lists every job that addressed it, so the next person sees what
was tried. Category is the only pick list; cause codes are an optional Field.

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

**The row:** a body line; *when* (defaults to now, editable); *who* (from
`updatedBy`); tags. No flags: issues are raised from the issues surface.

**Status: describe**; **open** (whether *when* is a Field or a column).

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
optionally an evidence link. The job's header can show *3 of 4 done*. A
checklist (§5) is the other common deliverable, often the only one.

**Status:** `job` **current**; the job pack and Deliverable **describe**.

### Links between them

| On | Link | To | Read backwards on the target |
| --- | --- | --- | --- |
| job | **Addresses** | issue | the issue's jobs |
| job | **Lead**, **Participants** | person | a person's jobs |

---

## 5. Checklists and scheduled work

**A checklist is run as a job.** *(Proposed 2026-12-13, from the user's lead:
filling a checklist is a job.)* People say "checklist" for three things, and
they take three shapes:

| What people mean | Example | Shape |
| --- | --- | --- |
| **A check on one thing that stays true** | *Guard fitted* on a lathe | a yes/no **reading**: who looked, when, stale after its interval |
| **A round across many things** | 30 extinguishers, weekly | a **lens over readings** on those things (the PRD's rounds) *(open: or a job with a checklist, below)* |
| **A set of checks done together** | the monthly pump check, 12 items | a **checklist**, run as a **job** |

### 5.1 The checklist

**A checklist is a composite field kind**, no different in principle from the
others: a value (the answers), config (the items), and a few controls.

- **The only home of a true checkbox.** Its items are config-only kinds (as
  `compound` already is): pass / fail / not applicable, a tick, a number with
  limits, a short note, a photo. No item can be added to a node on its own.
- **Admitted only by a job.** The `checklist` kind appears in the job's children
  allowlist and nowhere else, which is how the *no loose checkboxes* rule is
  enforced: by the allowlist every kind already declares, not by a special case.
  This limits where a checklist is *run*, not where it is *written* (§5.5).
- **The template is a Library Definition**, like any field kind's. It can be
  written in the Library (§5.5) or inside a job, where it coins its Definition in
  the same motion, the way the Add Surface coins a fact type today. A steward can
  mark one *Standard*.
- **A Deliverable row may stand for it.** *(Revised 2026-12-13.)* Some people
  like every piece of work on the list: *D1 Take oil sample ☐, D2 Change oil
  filter ☐, D3 Complete checklist XyZ ☐*. A Deliverable's evidence link can point
  at the checklist on the same job (field link targets are decided, §3.5).
  *(Revised 2026-12-14.)* A Deliverable is a value like any other (*not done* /
  *done*), so nothing ticks it behind anyone's back: when the checklist is
  submitted, *Submit* **offers** to tick the Deliverables that link to it (one
  tap, a human write), and a restart is setting them back. Others will skip the
  row and let the checklist count on its own. Both work (*offered, never forced*). The job's *3 of 4 done* counts each
  piece of work once: a checklist with a Deliverable pointing at it counts as
  that Deliverable.
- **Answers save as they're typed,** like every field. There is no *Save*.
- ***Submit* is a value, not a save.** *(Revised 2026-12-14.)* The checklist's
  value carries a run state, *open* or *done*; *Submit* sets it to *done*, an
  ordinary write with who and when in history. It matters only where something
  reads it: an *Every* field (next due counts from it), a Deliverable that links
  to it (Submit offers the tick), the job (*Mark the job Done?* when it was the
  last open piece of work), or an approval mark on *done* (§10). A one-off list
  with none of those can ignore Submit: its answers are the record.
- ***Restart*** clears the answers and sets the run state back to *open*; history
  keeps the last run. Also just a value.
- **Letting the boss know** is not automatic. It's a mention in the Logbook
  (*Monthly check done @Lee, one fail*), or the boss subscribes to the overdue
  signal (§7.1).
- **A failed item offers *Raise issue*** on the job's thing, filled in from the
  item.
- **It leaves no Logbook entry.** A checklist is part of its job; the run is
  found on the job and in the checklist's history. *(Decided 2026-12-13.)*

### 5.2 Scheduled work (PPMs): a job with an *Every* field

**A PPM is a job with an *Every* field.** *(Decided direction, 2026-12-13.)*

- ***Every* is a field kind holding an interval**: *every 30 days*, *every
  month*, or a calendar date (*every 1 January*, as statutory inspections often
  need). A schedule is just this field on a job, and it goes stale the way a
  reading does.
- **The job is kept, not copied.** It is one ordinary job, opened once and used
  again every period: not a template, not a copy per run, not a Standard. (Earlier
  drafts called this a *standing job*; that only meant *the job stays*.) A
  library *Standard* PPM is a different thing: the checklist Definition the job
  uses.
- **Nothing resets, and nothing runs on a timer.** The answers were saved as
  they were typed; Submitting sets the run state to *done*, an ordinary history
  row. The *Every*
  field never changes. *Next due* is computed when read: the last submission plus
  the interval (*fixed gap*), or the next calendar date. Nothing is written when a
  period ends, so nothing syncs and nothing conflicts.
- **The card shows the last run** until someone starts the next: *Last run 3 Dec,
  Dana — due again 3 Jan*. A person starts a new run with *Restart*, which is a
  human write like any other.
- **Each run is in history.** Twelve monthly runs are twelve submissions in the
  checklist's history, read by a report lens (not built) or one by one in Field
  Details meanwhile.
- **Overdue is a signal** (§7.1), so a supervisor can subscribe to it. A run
  started and not submitted when the next is due reads as *missed*.
- **The Jobs list** shows the job quietly when it isn't due (*next due 3 Jan*)
  and as open when it is.
- **Credit goes to the submitter**, not the job's Lead, which stays the same from
  period to period.

### 5.3 Mistakes, early runs and pauses: it's all just values

A submitted checklist, a job marked Done and a status reading are the same thing
underneath: **a field value, set by a person, kept as a history row.** Nothing is
"submitted" in a sense that can't be taken back, so the edge cases need no
features of their own.

- **Submitted in error.** Undo straight away; later, set the value back (or
  restore the right row from Field Details history). The mistake and its
  correction both stay in history, which is the honest record. The same goes for
  a job marked Done too soon, or a reading taken on the wrong pump.
- **Run any time.** A PPM can be run early; *next due* simply counts from the
  new run (*fixed gap*) or stays on the calendar date. A job can be reopened by
  setting State back to Open.
- **Pause** is setting the *Every* value to empty: no next due, no overdue, no
  alert. The field reads *paused* rather than vanishing, so it is plain the job
  is scheduled work that is stopped. To resume, set the interval again, or
  restore it from the field's history. No pause feature, no pause state.

### 5.4 Keeping it humane

People hate checklists when they're made to tick boxes that don't apply. So:
*N/A* is always an answer; a partial run simply stays as it is; the fast path is to
answer the exceptions, then *All others OK*; a submitted run says honestly what
it holds. Checklists are offered by packs and never required.

### 5.5 Creating in the Library

*(Decided 2026-12-13; not yet in SPEC.)* **Everything in the Library can be
created there, except kinds.** A checklist, an enum with its options, an issue
category set, any field Definition: anyone who can edit can write one in the
Library with *+ New*, without first coining it on a node or in a job. A steward
curates (marks *Standard*, retires, converges look-alikes). The Library becomes
**a place to curate and create**, not only a pool of what's been coined
elsewhere. Kinds stay fixed in code. SPEC's Library is read-and-preview today
(previews are write-free), so SPEC → The Library needs this when it lands.

### 5.6 Costs

- A `checklist` kind (OwnValue: the answers; config: the items) and the item
  kinds, config-only. The items' authoring can reuse the *+ Add option* rows the
  enum config already has.
- An *Every* field kind (interval, fixed gap or calendar; empty means paused)
  and *next due* computed from the last submission wherever jobs are read.
- *Submit* offering to tick the Deliverables that link to the checklist.
- A *+ New* in the Library for every kind of Definition.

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

### 7.1 Proposed: signals are marked in the Definition

A Field **signals** when its value is in a state its Definition marks:

| Kind | What marks a signalling value | Example |
| --- | --- | --- |
| `enum-kv` | an option marked *fault* or *warning* in the config | Status: *Out of service* is a fault |
| `issue` | a category marked *fault* or *warning*, while Open | Breakdown and Safety Hazard signal; Service Needed doesn't |
| `number-kv` | outside its alarm limits (already in its config) | Discharge Pressure under 80 psi |
| reading | stale past its interval | not checked for 40 days |
| *Every* (on a job) | past next due, not paused | monthly pump check overdue |

This keeps people in charge without a second system. The signal reads the value,
and people set the value. Status Fields stay user-made, and nothing "bumps" them
automatically. Raising a Breakdown may *offer* to set Status, but nothing more.

**Not every issue rings.** Assets always have issues. Only categories the
organisation marks send a signal; the rest are a quiet count. *(Decided: issues
alone must not set off alerts.)*

### 7.2 Two slots on the header

| Slot | Shows | Bubbles up? |
| --- | --- | --- |
| **Issues** | a quiet count of this thing's own open issues | no *(open)* |
| **Alerts** | the worst signal here or anywhere below, with a count | yes |

How far alerts bubble is open. The simple start is all the way up. Ideas kept
for later: stop at the first ancestor that has its own Status Field, or let a
node stop the bubble.

### 7.3 Tap a badge, see the problems

Tapping the Alerts badge opens a **problems-below lens**. It lists every node
below with a signalling Field, flattened into one indented list: the node, the
Field that signals, and the issue it links to, if any. One tap from a site to
what is wrong under it. The same lens is available from the header menu (*Show
everything below with a fault*), and it's an ordinary lens: a gather over
descendants, filtered by signal.

Subscriptions and channels (push, email) stay in LATER → *Alerts that bubble up*.

**Status: open.**

---

## 8. Depth

- **No job inside a job**, already decided. **But it leaks:** a plain node
  inside a job gets its own Jobs lens, so job → node → job can be made (ISSUES
  #83). Proposed: a node inside a job grows no lenses.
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

**What's written so far is little.** PRD §8.3 (Horizon) names *change approval*
up the reporting line and *sign-off* that records what was signed; PRD open
question 4 asks which edits wait. SPEC has the pack's `Approver` link as
groundwork ("nothing resolves or enforces it") and says *approval follows the
seat*, with holding an edit back "its own design". LATER → *Positions, access and
approval* item 8 says the same: held edits need a design beside sync.
ELEMENT-MODEL describes an `approval` kind for sign-off, a reference frozen at
what was signed.

### 10.1 Proposed: approve after, never hold

*(Proposed 2026-12-14; the user's aim: an organisation controls what becomes the
lasting record, at a fine grain, easily.)* **Every edit lands at once, as today.
An edit that needs approval shows as *awaiting approval* until someone approves
it.** Nothing is held back.

- **Holding edits is the expensive road.** It needs pending writes beside sync,
  and offline edits make it worse. Approving after needs neither: an offline
  edit syncs late and waits like any other.
- **The record stays honest.** *Set pressure changed to 160 by Dana, awaiting
  approval (was 150)* is true at once. Hiding it would be less true.
- **The lasting record is a reading of history, not a second store.** Where the
  organisation says so, readers see a field's last approved value, with the
  waiting one beside it, marked. Reports and exports can ask for *approved
  values only*.

### 10.2 Built from what's there

| Need | Answered by | Already exists? |
| --- | --- | --- |
| **Which fields need approval** | a mark on the Definition, set by a steward: *Changes need approval*. Finer: one option (*Done* on job State, *Back in service* on Status), or one issue category (resolving a *Safety Hazard*), as the signal marks in §7.1 do | the mark pattern (Standard, fault) |
| **Where, and who approves** | the `Approver` link on any node, read down the tree, nearest first. It points at a person, or at a position once they land, so it follows the seat | the link is in the pack; inheritance is `SourceSpec` `ancestors/transitive` |
| **Approving** | a history row on the field: approved, by whom, when, naming the row it approves (ELEMENT-MODEL open question 11's first route) | history rows |
| **Rejecting** | set the value back (§5.3), with a reason; the rejected row shows struck through with its reason. This answers PRD open question 3 for marked fields | setting a value back |
| **Telling the approver** | *awaiting approval* is a signal (§7.1): it badges and bubbles, and *Awaiting my approval* is the problems-below lens (§7.3) filtered to it | signals, the lens |
| **Approving many** | *Approve all* in that lens | a lens action |

**Granularity comes from combining the two marks.** A field waits for approval
when its Definition (or option, or category) is marked **and** an Approver is
found above it. *Relief valve set pressures need approval* is one mark in the
Library; *only on Site B* is one Approver link on Site B. With no Approver
above, nothing waits (*offered, never forced*). An approver's own edits are
approved as they're written.

**Sign-off of a whole piece of work** (a job, a checklist run) may be the same
mechanism: mark job State's *Done* option, and *Done* waits for the supervisor.
Whether that replaces the `approval` kind is an open question.

**The app comes first.** The mark on the row and the *Awaiting my approval* lens
are where approval happens. Email or push, when channels land (LATER), carry a
link into the app, not an approve button.

**All of these are options.** *(Decided 2026-12-14: the app enables them all.)*
An organisation can route approval by the *thing's* Approver (above), by the
*editor's* reporting line (SPEC today), or by a field the approver fills in
(*Approved by*, §14.2), and use any of them together or none.

**Which value counts while an edit waits** (the new one, marked, or the last
approved one) is set with the *needs approval* mark, on the Definition. *(Revised
2026-12-14: earlier this said "a view setting".)* It decides what the record
says, so it's the organisation's: a Steward sets it, and access protects it like
any Standard. A view, which anyone may change for themselves, can filter or
highlight waiting values but can't change which one counts. One field differing
from its Definition waits for LATER → *Standard below the Definition*.
**Not proposed:** holding edits (stays in LATER).

### 10.3 Costs

- The *needs approval* mark on Definitions, options and categories.
- An approve history row (a new `action`, or `observe` with a role), naming the
  row it approves.
- The Approver read by inheritance.
- *Awaiting approval* as a signal; *which value counts* in the mark's config.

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
Lead and Participants. Sending a view (open question 16) is likely a mention
too: a note with a *To:* and a link to the view.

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
first real job. A job's deliverables could instead be **one list, written in the
job**: a checklist made in the job (§5.1). Both stay possible; Deliverable rows
can also stand for a checklist, offered a tick when it's submitted (§5.1).

**A checklist PPM (blank).** Open the pump (1) → new job *Monthly pump check*
(3) → open it (1) → *+*, Checklist kind, name (3) → six items: text, answer kind
(2 each, 12) → Create (1) → *+*, Every kind, name, interval, fixed or calendar,
Create (6). **About 27 moves.** *Exposes:* authoring the items is most of it;
a default answer kind (pass / fail / N/A) saves one move an item. The second
pump costs about 12, picking the same checklist.

**A job with the company-standard risk checklist.** Open the crane (1) → new
job (3) → open it (1) → *+*, Checklist kind, show checklists, pick *Lifting
risk assessment (Standard)*, Create (5). **About 10 moves**, then the run.
Before that, the steward wrote it in the Library: *+ New*, Checklist, name,
items, Create, mark *Standard* (§5.5), with no job needed.

**Raise an issue and see an alert (blank).** Open the pump (1) → *+ Raise issue*
(1) → no past issues to offer → category list is empty: type *Breakdown*, mark
it *fault* (2) → statement (1) → Raise (1). **About 6 moves.** The site's header
then shows an Alerts badge. *Exposes:* in a blank app the category has to be
coined at the first raise, and its *fault* mark set then or later by a steward.
There's no Status field yet, so *offer to set Status* has nothing to offer:
perhaps *add one?*

**Subscribe to an alert.** Open the site (1) → ⋮ → *Alerts: subscribe* (2) →
scope: here and below (1) → channel (1). **About 5 moves.** *Exposes:* you
can't subscribe from the badge, because there is no badge while all is well; so
subscribing lives in the header menu. Channels are LATER.

**A manager sees every issue and alert on an asset, and where each comes
from.** Open the site (1) → tap the Alerts badge (1): the problems-below list,
flattened, each row the node's path, the signalling field and its issue → tap a
row (1) to reveal it in place. **About 3 moves.** *Exposes:* issues that don't
signal aren't in that list; the list wants a toggle, *also open issues that
don't alert* (open question 6).

**Read a Logbook, then other slices of the same asset.** Open the pump (1) →
expand Logbook (1): human entries, newest first. Slices are report lenses:
*changes below here, last 7 days*, *issues raised and resolved*, *jobs done*,
*readings taken*. In a blank app, each one has to be built: *+ Add lens* on the
view's shelf, source, what it shows, a filter, a name (about 6 moves each).
*Exposes:* **packs should ship lens templates** for the common slices (*Activity
of this thing*), making each one about 2 moves.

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
**issues need a merge** (convergence for issues).

**A failed check becomes a job.** In *Monthly pump check*, *Seal dry?* fails (1)
→ *Raise issue* offered, filled in (2) → on the issue, *Create job* (2) →
Submit the check as it stands (1). **About 6 moves**, three linked records. Next
month the PPM comes round regardless.

**The asset is out of service, and its PPM keeps ringing.** A pump is away for
three months of overhaul; *Monthly pump check overdue* alerts every month.
*Answer:* someone empties the *Every* field (paused, §5.3) and restores it
after the overhaul. Whether Availability *Not available* should also silence it
by itself is left open.

**A need for something that doesn't exist yet.** On the pump station, raise
*Need: a fifth pump* (5) → *Create job* (2) → in the station, add *Pump 5* with
Status *Planned* (5). *Exposes:* the job addresses the issue, but nothing ties
the job to the node it created. **A job may want a link to the things it
produced** (open question).

**An issue on the wrong thing.** Raised on Pump 3, meant for Pump 4. Today the
only way is delete and raise again, losing its photos and history. *Exposes:*
**fields may need *Move to…*** (open question).

**The steward revises the standard risk checklist.** Definitions are never
edited in place (they fork), so jobs in flight keep the version they started
with. *Change… → fix for everyone* (convergence) moves the open ones to the new
version. Works as specced; worth a test.

**Shift handover.** The incoming supervisor opens the site → *Since yesterday
6 pm* lens on their shelf (1): log entries and changes below. **2 moves**, if the
lens exists. *Exposes:* the strongest case for a pack-shipped report lens.

**An audit.** *Every submitted lifting risk assessment on Crane 2 this year, who
submitted it, and any fails*: a report lens over the checklist's history, with
filters, printed to PDF. *Exposes:* reports over checklist answers need the
answers to be readable per item, not as one blob.

**A contractor completes a PPM.** The contractor is a person in the
organisation; acting as them, they submit the checklist. The run is credited to
them, not to the job's Lead.

**A manager tries to add an "I read the Risk Assessment" box to a machine.**
The Add Surface offers no checkbox kind. The nearest is a two-option enum,
which the app can't prevent. *Exposes:* the rule limits the habit but can't
remove it; help text has to carry the rest (principle 8).

**Offline conflict on a PPM.** A technician submits the checklist offline at
10:00. The supervisor marks the job Done from the office at 10:30 without it.
The technician syncs at noon. Both are in history, the checklist counts as
submitted, and *Done without the checklist* is visible to anyone who looks.
Works as designed; worth a test.

**Delete an asset with open issues and a PPM.** Soft delete hides them all and
the alerts go; restore brings them back. *Exposes:* Delete may want a warning:
*2 open issues, 1 PPM*.

**Move an asset to another site.** Its issues, jobs, PPM and Logbook go with it,
being its descendants, and its alerts bubble under the new site. A good property
of things owning their records.

**Tell my manager what I did this week.** *(The user's idea, 2026-12-13.)* The
other stories have the manager looking; here the field user speaks up first.
My Maintenance App (1) → my activity lens (§9) (1) → filter: 9–13 Dec (2), under
Site B (2) → *Save as view*, name *Dana — week 50* (2) → send it to the manager
(2). **About 10 moves.** Views are already shared (SPEC → *Views*: anyone can use
any view by name), so sending is only pointing at it: a link to the manager,
which shows in their activity the way a mention does. *Exposes:* views have no
*Send to…* yet (open question). The report is the person's own framing, but its
content is history, so it can't be padded, and the manager can widen the filter
to see what was left out (principle 9).

**A standing weekly report.** The same view, but the date filter says *last 7
days* instead of fixed dates. Dana sends it once; the manager keeps it on their
shelf and opens it on Fridays. **0 moves a week** for either of them. *Exposes:*
a date filter needs both forms: fixed, for a report that should stay as sent,
and rolling, for one that stays live. A contractor can do the same for a client,
filtered to the client's site.

**A steward sets up approvals.** Library → *Relief valve set pressure* → Tools →
*Changes need approval* (3). Site B → *+*, Approver, pick *Site Engineer* (4).
**About 7 moves.** Nothing else waits, anywhere.

**A set pressure is changed.** Dana sets it to 160 (2). The row reads *160,
awaiting approval (was 150)*; Site B's header shows an Alerts badge. The
engineer taps it (1) → the row in *Awaiting my approval* → *Approve* (1).
**2 moves to approve.**

**A typo is rejected.** Dana records 1400 for 140 psi. The engineer taps
*Reject*, types *should be 140* (2). The value goes back; 1400 stays in history,
struck through, with the reason. An inspector sees both.

**A job waits for sign-off.** *Done* on job State is marked; Kim marks the job
Done (1). It reads *Done, awaiting sign-off* until the supervisor approves.
The Jobs list counts it as done, flagged.

**Offline edits.** A fitter changes three marked fields in a basement with no
signal. At noon they sync and wait for approval like any others. Nothing
conflicts, because nothing was held.

**The approver leaves.** The Approver link points at a person who has left, so
nobody's lens shows the waiting edits. *Exposes:* the Approver should point at
a position, and a vacant seat with edits waiting should itself signal.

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

1. Who may resolve an issue: anyone, the raiser, or the raiser confirming a fix?
2. Is severity separate from category, or do the *fault* / *warning* marks on
   categories (§7.1) carry it?
3. Can someone without an account raise an issue (a QR code on the pump)?
4. Is *when it happened* on a log entry a Field or a column?
5. Lockable sections: who locks, and what does a view that tries to remove one
   see? (§3.2)
6. Does the Issues badge roll up from below, or only the Alerts badge? Does the
   problems-below list show non-alerting issues? (§7.2, §12.1)
7. How far do alerts bubble? (§7.2)
8. What word replaces *Need* as the category for something missing? (§3.1)
9. Is a round a lens over readings, or a job whose checklist spans many things?
   (§5)
10. Should Deliverable rows and a checklist made in the job become one kind, or
    stay two that link (§5.1)?
11. Should Availability *Not available* pause an *Every* field by itself, on top
    of pausing by hand (§5.3)?
12. Does a job link to the things it produced (a planned Pump 5)? (§12.2)
13. Do fields need *Move to…* (an issue raised on the wrong thing)? (§12.2)
14. Do issues need a merge, for two raised offline about the same fault? (§12.2)
15. Do packs ship report-lens templates for the common slices? (§12.1)
16. How is a view sent to someone: a *Send to…* gesture on the view, or a
    mention (§11)? (§12.2)
17. Does a marked *Done* option replace the `approval` kind for sign-offs, or
    do both stay? (§10.2)
18. Is the *Addresses →* link that *Create job* mints protected from casual
    removal, and how, given SPEC locks no values? (§3.3)
19. Is there ever an *as at* picture of the whole tree (the plant on 1 Jan), or
    is the past only ever seen through lenses and history? (§15)

---

## 14. Appendix: example jobs, drawn as the app would show them

*(Drafted 2026-12-14 at the user's request.)* Every one of these is an ordinary
`job` node made of the parts above: fields, Deliverables, a checklist, an
*Every* field, links. Nothing here is a new kind. The differences are the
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
    ⟳ Every: …           the schedule (§5.2)
    ⏳ / ✔               awaiting approval / approved (§10)
    (from Site B)        a value read from above: an inherited Approver
    ← note               a remark on the drawing, not part of the app
```

### 14.2 Approval options, across all of them

| Option | How it's set up | Shown as |
| --- | --- | --- |
| **None** | nothing marked | plain values |
| **Approver route** | an option or Definition marked *needs approval*, and an Approver found above (§10.2), or on the job itself | `State: Done ⏳` until approved |
| **Field route** | an *Approved by* link field that the approver fills in; who and when are in its history | `Approved by: → Lee ✔ 12 Dec` |
| **Acceptance** | the same two routes, by the requester: an *Accepted by* field, or the job's own Approver set to the requester with *Accepted* marked | `Accepted by: → Kim` |

The field route is lighter but rests on trust: anyone who can edit could fill
it in. The Approver route is what enforces. Both are offered; an organisation
can use either, both, or neither.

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

**A planned work order, signed off by the usual Approver.**

```text
Pump 3 › Jobs ›
▾ Job: Replace mechanical seal
    Type Of: Work order
    State: Done  ⏳ awaiting approval
        Approver: → Site Engineer (from Site B)
    Addresses: → Issue: Seal weeping
    Lead: → Dana
    Participants: → Sam
    Due: 20 Dec
    ☑ Isolate and drain
    ☑ Fit new seal
    ☑ Test run, no leak
    Photo: seal fitted
```

*Options:* an Approver on the job itself instead of inherited; or *Done* not
marked, and nothing waits.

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
before the checklist is submitted; history shows the order things were done in.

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

**Checklist only.** The commonest PPM: the job is little more than its
checklist and its schedule.

```text
Pump 3 › Jobs ›
▾ Job: Monthly pump check
    Type Of: PPM
    ⟳ Every: 1 month after the last run · next due 3 Jan
    Lead: → Dana
    ☰ Monthly pump check (Standard)  submitted 3 Dec, Dana · 11 ✓ 1 ✗
        ✓ Seal dry
        ✗ Bearing noise   → Issue: Bearing noise
        ✓ Discharge pressure 92 psi
        …
```

**Deliverables and a checklist,** one Deliverable standing for it (§5.1).

```text
Gearbox 2 › Jobs ›
▾ Job: Quarterly gearbox service
    Type Of: PPM
    ⟳ Every: 3 months after the last run · next due 1 Mar
    Lead: → Sam
    ☐ Take oil sample
    ☐ Change oil filter
    ☐ Complete the inspection → ☰ Gearbox inspection   ← Submit offers the tick
    ☰ Gearbox inspection  0/6
        · …
```

**No checklist, Deliverables only.**

```text
Conveyor 4 › Jobs ›
▾ Job: Grease bearings
    Type Of: PPM
    ⟳ Every: 1 week after the last run · next due Mon
    ☑ Grease drive-end bearings       ← ticked last week
    ☑ Grease tail-end bearings
```

Last week's ticks still read ticked until someone starts this week's run by
setting them back: a Deliverable is a value, so that is one tap each, and
history keeps last week's. No *Start next run* machinery. A checklist suits PPM
tasks better when there are many.

**A statutory inspection: calendar dates, an outside inspector, approval.**

```text
Site B › Air receiver AR-1 › Jobs ›
▾ Job: Written-scheme examination
    Type Of: Statutory inspection
    ⟳ Every: 14 months from 1 Jan 2026 · next due 1 Mar 2027
    Contractor: → Acme Inspection Ltd
    Inspector: → J. Patel (Acme)
    ☑ Examination done
    Certificate: AR-1-2026.pdf
    State: Done  ⏳ awaiting approval
        Approver: → Site Engineer (from Site B)
```

**A paused PPM** (§5.3).

```text
Pump 4 › Jobs ›
▾ Job: Monthly pump check
    Type Of: PPM
    ⟳ Every: paused  (was 1 month; emptied 2 Dec by Lee: pump away for overhaul)
```

### 14.6 Projects

**With sub-tasks: a job whose Deliverables link to other jobs.** No job inside
a job: each sub-job lives on its own thing. When a sub-job is marked Done, the
app offers to tick the project Deliverable that links to it, the same offer a
checklist's Submit makes (§5.1).

```text
Pump station › Jobs ›
▾ Job: Pump station upgrade
    Type Of: Project
    State: Open    2 of 4 done
    Addresses: → Issue: Need: a fifth pump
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
        Approver: → Facilities Manager (from Site B)
    PO number: 4410-221
    ☐ Repair the leak
    Photos: before
    Accepted by: →                    ← Kim, after checking it in the rain
```

The quote waits for approval because the *Quote* Definition is marked; the work
is accepted by a field.

**A contractor's PPM.** The same as *Checklist only* above, with *Contractor: →
Acme Fire Ltd*; the contractor's person submits the checklist and gets the
credit (§5.2).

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
instead, it reads *Granted ⏳*. *Exposes:* approve-after records the shortcut
but doesn't stop it. A hard stop needs held edits (LATER) or access.

### 14.9 What these expose

- **A Deliverable can link to a job.** Marking that job Done offers the tick,
  as a checklist's Submit does; this gives projects their sub-tasks without
  nesting, and without derived values.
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
(§10), which may show the last approved value instead of the newest.

**Proposed: three rules, all about drawing, none needing a service.**

1. **The tree is always live.** Cards and field rows show current values, in
   every view. No view rule shows a past value, and no view filters the tree by
   date. The past is seen through lenses and history, never by changing the
   cards. That keeps *you are always in a view* safe.
2. **What isn't live says so where it sits.** A past value never draws without
   its date: *140 psi · 3 Dec*. A lens filtered by date shows its range in its
   header: *Changes · 1–7 Dec*. A value is never drawn without its field's
   label (or a column header). The approval display marks its value: *150
   (approved) · 160 waiting*.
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

**Status: open.**
