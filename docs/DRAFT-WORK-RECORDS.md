# DRAFT — Work Records: Logbook, Issues, Jobs, Alerts

**A working draft, not the spec.** Started 2026-12-12 to hash out how the app
records work. Nothing here is decided until it moves into SPECIFICATION.md (the
framework and UX) and ELEMENT-MODEL.md (the kinds), and this file is then
deleted. Where it disagrees with those files, they win.

Kind entries follow ELEMENT-MODEL's shape and status words: `describe`
(composition settled, build deferred) and `open` (a design question remains).
**Decided** marks what the user has settled in discussion.

---

## 1. Principles

1. **Doing comes first.** Nobody needs a work order to act. Fixing a fault,
   adding a node for a thing that doesn't exist yet, changing a status: each of
   these is a paper trail just by being done. Issues and jobs are for when
   something has to be *said* (raised, planned, handed on), never a gate in
   front of the work.
2. **Nodes are concrete things.** The app encourages a node for each real,
   material thing, and gives other shapes (fields, log entries) to less
   concrete ideas. *(Decided.)* **The one deliberate exception is the job**,
   kept as a node because it gathers work products: photos, deliverables,
   sub-nodes. *(Decided.)*
3. **Records attach to things.** People appear in them as the ones who did,
   raised or took part, never as the record's subject.
4. **Three tenses.**

   | Record | Tense | Says | Shape | Ends when |
   | --- | --- | --- | --- | --- |
   | **Event** (log entry or edit) | past | *this happened* | a row in the Logbook | never: it stays true |
   | **Issue** | present | *this is wrong* (or *needed*) | a fact on the thing | the thing is OK again |
   | **Job** | future | *this is to be done* | a node | the work is done |

   An issue and a job end differently, which is why they stay separate. A job
   done while its issue stays open (*fixed, still not pumping*) is the most
   useful fact in maintenance, and a merged ticket would hide it.
5. **Every action is an event.** *(Decided.)* Raising an issue, resolving it,
   finishing a job and changing a field all appear in the Logbook, whichever
   surface they were done on.
6. **Facts stay lean; acts carry the evidence.** The photo of the leak, the
   note, the meter reading belong to the event that recorded them (a log
   entry), not to the issue. The issue says *what is wrong*; its events say how
   anyone knows.
7. **Reports may be about people, and should be complete.** Managers will report
   on people; the app does not stop them. It makes sure a report about a person
   can show *everything* they did (edits, log entries, issues resolved), not
   only the jobs they closed. *"23 edits, 45 log entries, 2 jobs closed."*
   *"I fixed every fault. You didn't raise jobs for them."* The full report
   makes that point for them.
8. **A job is not an edit request.** Making a job only to get someone to edit
   the app is the record wagging the work. A job is real-world work. The app's
   help text should teach this; it has no home yet.

---

## 2. The Logbook is a query

*(Decided: direction.)* A Logbook is the sequential list of **every event** at
or below a node, user-made and otherwise, filterable. It is a query, not a
container. Two sources feed it:

- **History.** Every edit already writes an `ElementHistory` row (who, what,
  when, before and after). Raising an issue, resolving one, a job's state
  changing, a field changing: all of it is already recorded there.
- **Log entries.** What someone says that is not an edit: *checked, all fine*,
  *noticed a smell of burning*, a photo, a note. A `log-entry` is the record of
  an act that changed no field.

So **an action never writes two records to get into the Logbook.** Raising an
issue from the issue surface writes the issue; its history row is the event.
Raising one from the Logbook's new-entry row writes the note *and* the issue,
linked, because the note had something to say (and may carry a photo).

What the Logbook still needs:

- A gather over history (SPEC → *Lenses → Anatomy*: "a gather over history is a
  new `SourceSpec` relation", not built).
- **Event rows that read as sentences**, not raw history: *Dana raised
  Breakdown: not pumping*, not *value changed from null to {…}*. Each kind
  says how its changes read (a small manifest hook).
- **Filters**: by kind of event (notes, issues, jobs, field changes), by
  person, by date. The default probably hides plain field edits and shows the
  rest.

**Status: describe** (the history gather and filters are Lenses work already in
SPEC).

---

## 3. What is the Issue surface?

**An issue is a fact about a thing, so it is field-like, not a node.**
*(Decided: not node-like. The shape below is proposed.)*

### Proposed: `issue`, a field kind in a Condition section

Each issue is one inline Element on the thing it is about, minted on that node
like any Field. What makes it more than a text field:

- **Its value is structured:** category, a short statement (*not pumping*), and
  state (Open, Resolved). Category options come from an organisation-owned
  Definition: Breakdown, In Service Fault, Remedial, Service Needed, Safety
  Hazard, Request.
- **It sits in the Data Card's Condition section** (§3a), with the other
  Fields that tell the thing's state, apart from its lasting facts like *Rated
  Flow*. *(Decided: not on the header.)*
- **Resolving is editing its value, never deleting.** State is part of the
  value, so resolving is the ordinary edit: double-tap the row, pick
  *Resolved*. The snackbar says *Resolved · Undo*. The row leaves the
  section because the section shows open issues only, and appears in *Past
  issues*. Delete stays what it is everywhere: for a mistake (an issue raised
  on the wrong thing), restorable like any Field. See §4a.
- **Its Field Details are its story.** The History band shows raised, resolved,
  reopened, each with who and when. *Linked from* (today a Node Details band;
  it would need to appear on Field Details too) lists the jobs that address it
  and the log entries about it.
- **A fault that comes back** reopens the same issue when the person raising it
  says it's the same fault (§3b).

### Where it is made

| From | Gesture | Writes |
| --- | --- | --- |
| **The Condition section** | *+ Raise issue* (category, statement) | the issue |
| **The Logbook** new-entry row | tick *Raise issue* + category | the note and the issue, linked |
| **A log entry** about an open issue | tick *Resolves* | the note, and sets the issue Resolved |
| **The issue's row** | its Tools → *Resolve* / *Create job* | the change (or the job) |

*Create job* makes a job on the same thing, named from the issue, with an
**Addresses →** link to the issue filled in.

### 3a. The Condition section

A node shows three layers: **the thing** (its header), **facts** about it
(Data Card), and its **condition**: the state it is in now. Many Fields
tell state (Status, Availability, open issues, readings), so they can share
a section heading on the Data Card, **Condition**, at the top.

**Offered, never forced.** *(Decided.)* Condition is what the starting pack
suggests, not a rule of the app. An organisation, or one person in their own
view, can rename it, empty it, or never use it. The same goes for everything a
pack brings (Fields, node templates, words, `Type Of` labels, lens templates):
the app ships good defaults and expects some people to find a better way.

This needs no new mechanism. A section is already a view rule: children with
the same `group` label fold under one heading (SPEC → *Views*, step 5). The
starting view, a house standard, carries `definition`-scoped rules putting the
Issue, Status and Availability Definitions in group *Condition*, position
`top`. Anyone can fork the view and move things, and a Field the pack didn't
think of joins the section by the same gesture. It waits on views being
built (ISSUES #19).

The section shows open issues only. Folded, its heading can carry a count
(*Condition · 1 open*). The header still gets the small bubbling badge of §6,
which is an alert, not the issue itself.

**Past issues, behind one chevron.** Last in the section, a folded row: *Past
issues (12)*. Opened, it lists this thing's resolved issues, newest first, each
with when it was raised and resolved and how often it has come back. Tapping one
opens its Field Details: its history and the jobs that addressed it. This is a
lens (every `issue` on this node, state Resolved), the same list *Raise issue*
searches first (§3b). It needs a lens that filters by a Field's value (SPEC →
*Lenses → Anatomy*, Filters: not built).

**Readings go where the organisation puts them.** *(Decided.)* A reading is a
fact about the thing *and* a sign of its state; the pack may suggest Condition,
and nothing makes it so.

### 3b. A fault that comes back

**What SAP does,** as I understand its Plant Maintenance module: each
occurrence is a new *notification*, coded from catalogues (object part, damage,
cause, activity). Recurrence is not something anyone says; it is found
afterwards, by analysts counting codes in reports (time between repairs, damage
analysis). In practice the notification usually closes when its work order is
technically complete, so *work done* stands in for *fault gone*.

**The opposite:** the person who sees the fault says whether it is the same
one, at the moment they see it, in plain words, and the app keeps the answer.

- **Raising offers the past.** *Search what's known before adding something
  new* is already how the app works (search-to-pick, convergence). On *Raise
  issue*, the app first lists this thing's past issues (the *Past issues* lens
  of §3a), newest first: *This has happened here before: Not pumping
  (resolved 3 weeks ago). Same again?* **Yes** reopens it; **No** raises a new
  one. Like search-to-pick, no form.
- **Three cases, told apart by history, not by codes.**
  1. *The fix didn't work*: reopened soon after resolving. The resolution was
     wrong, which is worth knowing about the fix.
  2. *It failed again the same way*: reopened after a run of good service. The
     interval is the time between failures for this fault on this thing, read
     straight from history.
  3. *Same symptom, different cause*: the raiser says No, or splits it later.
- **The next person sees what was tried.** A reopened issue lists every job
  that addressed it, each with what was done and how long it held. That is
  the question at the pump: *what did they do last time?*
- **Codes are optional.** Category is the only pick list. An organisation that
  wants cause codes adds an enum Field; nobody has to code a fault before they
  can report it.

### Alternatives considered

| Option | Against |
| --- | --- |
| **Drawn on the header card** (the second draft) | the header is the thing itself; its condition is a layer of its own (§3a) |
| **A fold in Node Details** | Details sits behind ⋮; an open breakdown should be seen without asking |
| **Issue as a node-like record** (the first draft's option D) | an issue is not a thing; it would put a non-material node in the tree beside the pumps |
| **A text Field named for the category** | no state, so closing means deleting; nowhere to show it apart from lasting facts |
| **One "Issues" list Field per thing** (a list of open issues as its value) | lean, but a job cannot link to one item in a list, and a returning fault has no identity |
| **An issue is just a log entry marked open** | puts a changing state on a past-tense event |

### Costs

- `issue` composes `OwnValue` with a structured value (category + statement +
  state). The value shape needs a SPEC entry, the way `internal-link`'s target
  has one.
- An `internal-link` targeting a Field is unsettled (LATER → *Is a Field a legal
  `internal-link` target?*). *Addresses →* makes it a yes for `issue` at
  least.
- *Linked from* on Field Details.

**Status: open** (the shape above is a proposal).

---

## 4. The kinds

### log-entry

**Purpose:** an act that changed no field: something said, seen, checked or
photographed.

**Composition:** `Children(template: body + tag/flag tails)` (as ELEMENT-MODEL
has it; this draft fills the template in). **Placement:** a row in the Logbook;
opens to its details, where photos and readings are added as ordinary fields.

**The row:** a body line; *when* (defaults to now, editable, because people log
after the fact); *who* (from `updatedBy`, never typed); tags; and flags that
act on commit: **Raise issue** + category, **About issue…** (picks an open
issue on this thing and links to it), **Resolves** (once an issue is picked),
**On job…** (links to an open job on this thing).

**Status: describe** (the flags); **open** (whether *when* is a Field or a
column).

### logbook

The lens, widened from gathering `log-entry` Elements to the query of §2.

**Status: current** (the entry gather); **describe** (events from history, the
new-entry row, filters).

### issue

See §3. **Placement:** inline, in the Condition section while open.
**Status: open.**

No `issues` lens: open issues are in each thing's Condition section, and all
issues past and present are a Logbook filter.

### job (unchanged kind, richer defaults)

**Purpose:** work to be done to a thing. A node: holds any fields and sub-nodes
(a node gathering the job's photos, say).

**Born with** (a small *job pack*, every Field optional and deletable):
**State** (Open, Done), **Due**, **Lead** (→ person), **Participants**
(→ people), **Deliverables**, and **Addresses** (→ issue) when made from one.

**Done** is setting State to Done. Its history row is the Logbook event, so no
log entry is needed; one can be added if there's something to say.

**A Deliverable Field** is one row: the statement and its state (not done /
done), optionally an evidence link. It replaces the pair of rows used in the
first real job (*Create Sub Asset*, 2026-12-12). The job's header can then show
*3 of 4 done* as a count over its own deliverables.

**Status:** `job` **current**; the job pack and Deliverable **describe**.

### Links between them

Ordinary `internal-link` Fields from the pack.

| On | Link | To | Read backwards on the target |
| --- | --- | --- | --- |
| log entry | **About** / **Resolves** | issue | the issue's story |
| log entry | **On job** | job | the job's diary |
| job | **Addresses** | issue | the issue's jobs |
| job | **Lead**, **Participants** | person | a person's jobs |

---

## 4a. Actions on field rows

Some field kinds carry a state, and changing that state is the thing people
come to do: resolve an issue, tick a deliverable, set Availability. The
question is where that action lives without new kinds of buttons in the rows.

**Proposed: the value is the action.** The tap rules already let a kind decide
what its value does:

| Gesture | Today | Issue | Deliverable |
| --- | --- | --- | --- |
| **One tap on the value** | a link follows its target; most kinds do nothing | nothing (resolving by accident is too easy) | ticks or unticks it, with *Done · Undo* |
| **Double-tap on the value** | edit | edit: statement, category, state (*Resolved*) | edit the statement |
| **Left chevron** | Field Details: History, Config, Tools | the same, and *Linked from* (its jobs and entries) | the same |
| **Tools band** | Delete | *Create job*, then Delete | Delete |

So the rule a user learns stays short: **touch the value to change it; open
the chevron for everything else.** A kind's own extra actions (*Create job*)
go in its Tools band, above Delete, declared by the kind's manifest, so the
chevron stays the one place to look.

A *Remove issue* button near the top of Field Details would work too, but it
adds a new place for actions, and it says *remove* when the act is *resolve*.

**Status: open.**

## 5. Depth

- **No job inside a job**, already decided (ELEMENT-MODEL → *job*). **But it
  leaks:** a plain node inside a job is provisioned its own Jobs lens, so
  job → node → job can be made (ISSUES #83). Proposed: a node inside a job
  grows no lenses.
- **Issues and log entries hold no records.** An issue is a field; a log entry
  holds only its own fields. An entry that raises an issue raises it on the
  *thing*.
- **Projects are not deep jobs.** A project is a `picked-lens` gathering the
  jobs it covers; they stay on their things.
- **Circular links are fine.** Links are references, not ownership.

---

## 6. Alerts and availability

**The simple version (proposed first):**

- **Availability** is an ordinary `enum-kv` Field (Available, Degraded, Not
  available), set by hand. Raising a Breakdown **offers** to set the thing to
  Not available. Nothing sets it automatically; a person's call is the honest
  record.
- **Open issues show up the tree** as a small count with the worst category on
  each ancestor's header: an alert badge, not the issues themselves.

**An option, possibly overcomplicated:** the count stops climbing at the first
ancestor that has its own Availability Field, so the person who owns that status
judges whether the station is Degraded or Down. Kept as an idea, not a
proposal.

This is the near end of LATER → *Alerts that bubble up*, which stays in LATER.

**Status: open.**

---

## 7. A person's activity

The Logbook filtered by **person** instead of place: their edits and entries,
links pointing at them (`linksTo`, already built, which is how a *mention*
works), and later edits that change something they wrote. It lives in My
Maintenance App, belongs to that person, and is where notifications would come
from. A manager's report on a person reads the same query (§1.7).

**Status: describe** (shape only; it is §2's query with another scope).

---

## 8. Open questions

1. §3: is `issue` a field kind in a Condition section, as proposed?
2. Who may resolve an issue: anyone, the raiser, or the raiser confirming a fix?
3. Is severity separate from category, or does category carry it?
4. Can someone without an account raise an issue (a QR code on the pump)?
5. Is *when it happened* on a log entry a Field or a column?
6. Which events does the Logbook show by default? Every field edit, or only
   notes, issues and jobs, with edits one filter away?
