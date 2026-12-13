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
   *(Decided.)* The Logbook is human entries only: notes, observations, photos,
   submitted checklists. Every write is in history, and a report lens over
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

---

## 2. The Logbook

**A Logbook holds what people write about a thing and everything below it,
newest first.** *(Decided 2026-12-13.)* Notes, observations (*checked, all
fine*, *smells of burning*), photos, and submitted checklists (§5). Nothing is
added to it automatically.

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
- **Attachments.** An issue can hold photos and notes. They are its children,
  field kinds only (no nodes, jobs or issues), shown in its Field Details, not on
  the Data Card row. *(Decided: needed.)*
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
| **The issue's row** | Tools → *Create job* | a job on the same thing, linked **Addresses →** the issue |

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

### 3.6 Costs

- `issue` composes `OwnValue` (category + statement + state) **and**
  `Children` (attachments, field kinds only). The value shape needs a SPEC entry.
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

**Purpose:** work to be done to a thing. A node: holds fields and sub-nodes.

**Born with** (a small *job pack*, every Field optional): **State** (Open, Done),
**Due**, **Lead** (→ person), **Participants** (→ people), **Deliverables**, and
**Addresses** (→ issue) when made from one.

**Done** is setting State to Done; its history row is the Logbook event.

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

- **The template lives in the Library.** *Monthly pump check* is a Definition,
  non-material and reusable, like a fact type. Its items are its config:
  pass / fail / not applicable, a number with limits, a short note, a photo.
  Items exist only inside a checklist (as config-only kinds already do), so
  there is no loose checkbox to scatter.
- **A job carries the run.** A `checklist` Field on a job references the
  template, and its value is the answers. It draws all its items on one card,
  the job's.
- **Controls:** *Save* (keep partial answers), *Submit* (answers freeze; offers
  to set the job Done), *Restart* (clear the answers; history keeps the old
  ones).
- **A failed item offers *Raise issue*** on the job's thing, filled in from the
  item. This is where an inspection turns into an issue.
- **A submitted run is also a Logbook entry** on the thing: *Monthly pump check
  — Dana, 3 Dec: 11 pass, 1 fail, 3 not checked*. *(Open: a copy, or a row the
  Logbook draws from the job.)*
- **A one-off job can carry one too.** *Replace motor* can have a commissioning
  checklist as a deliverable.

### 5.2 Scheduled work (PPMs)

- **A schedule is a Field on the thing:** *Monthly pump check: every month,
  checklist Monthly pump check*. When it falls due, it makes the job, with the
  checklist attached. Each occurrence is its own job, so history and reports
  count runs, lateness and results.
- **Overdue is a signal** (§7.1): a schedule whose job isn't done by its due date
  signals, so a supervisor can subscribe to staleness. Nobody needs it in a
  world of people who want to do the job; people who manage will want it.
- **A run timeout** is the job's due date: a started run not submitted in time is
  an overdue job.

### 5.3 Keeping it humane

People hate checklists when they're made to tick boxes that don't apply. So:
*N/A* is always an answer; a partial run can be saved; the fast path is to
answer the exceptions, then *All others OK*; a submitted run says honestly what
it holds. Checklists are offered by packs and never required.

### 5.4 Costs

- A `checklist` kind (OwnValue: the answers), its Definition shape (the items as
  config), and the item kinds, config-only.
- A `schedule` kind that mints jobs. The first thing in the app that creates
  records on its own clock, so it needs care offline: two phones must not both
  mint the same occurrence (a deterministic id per occurrence, like the
  provisioned lenses).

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
| `schedule` | its job not done by the due date | monthly pump check overdue |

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

## 10. Open questions

1. Who may resolve an issue: anyone, the raiser, or the raiser confirming a fix?
2. Is severity separate from category, or do the *fault* / *warning* marks on
   categories (§7.1) carry it?
3. Can someone without an account raise an issue (a QR code on the pump)?
4. Is *when it happened* on a log entry a Field or a column?
5. Lockable sections: who locks, and what does a view that tries to remove one
   see? (§3.2)
6. Does the Issues badge roll up from below, or only the Alerts badge? (§7.2)
7. How far do alerts bubble? (§7.2)
8. What word replaces *Need* as the category for something missing? (§3.1)
9. Is a round a lens over readings, or a job whose checklist spans many things?
   (§5)
10. Does a submitted checklist copy into the Logbook, or does the Logbook draw it
    from the job? (§5.1)
11. Does a schedule mint the next job when one falls due, or when the last one is
    done? (§5.2)
