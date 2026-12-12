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

### Proposed: `issue`, a field kind with a header region

Each issue is one inline Element on the thing it is about, minted on that node
like any Field. What makes it more than a text field:

- **Its value is structured:** category, a short statement (*not pumping*), and
  state (Open, Resolved). Category options come from an organisation-owned
  Definition: Breakdown, In Service Fault, Remedial, Service Needed, Safety
  Hazard, Request.
- **It shows on the header, not the Data Card.** While open, the issue is drawn
  as a strip on the thing's header card (*● Breakdown: not pumping*), because
  it describes the state of the thing itself and the header is where you look
  for that. It stays out of the Data Card so it isn't mistaken for a lasting
  property like *Rated Flow*. This is the "manifest-driven shell regions" seam
  already named in ISSUES #20: the kind says which region it draws in.
- **Resolving takes it off the header.** A resolved issue stays an Element and
  is never deleted. It is found through the Logbook (its events) and through
  its own Field Details.
- **Its Field Details are its story.** The History band shows raised, resolved,
  reopened, each with who and when. *Linked from* (today a Node Details band;
  it would need to appear on Field Details too) lists the jobs that address it
  and the log entries about it.
- **Reopening keeps the count.** A fault that returns is the same issue set back
  to Open, so its history shows *raised 3 times*. A different fault is a new
  issue. (Answers the old open question 3, if accepted.)

### Where it is made

| From | Gesture | Writes |
| --- | --- | --- |
| **The header** | *+ Raise issue* (category, statement) | the issue |
| **The Logbook** new-entry row | tick *Raise issue* + category | the note and the issue, linked |
| **A log entry** about an open issue | tick *Resolves* | the note, and sets the issue Resolved |
| **The issue's strip** | tap → *Resolve* / *Create job* | the change (or the job) |

*Create job* makes a job on the same thing, named from the issue, with an
**Addresses →** link to the issue filled in.

### Alternatives considered

| Option | Against |
| --- | --- |
| **Issue as a node-like record** (the first draft's option D) | an issue is not a thing; it would put a non-material node in the tree beside the pumps |
| **A text Field named for the category** | no state, so closing means deleting; nowhere to show it apart from lasting facts |
| **One "Issues" list Field per thing** (a list of open issues as its value) | lean, but a job cannot link to one item in a list, and a returning fault has no identity |
| **An issue is just a log entry marked open** | puts a changing state on a past-tense event |

### Costs

- `issue` composes `OwnValue` with a structured value (category + statement +
  state). The value shape needs a SPEC entry, the way `internal-link`'s target
  has one.
- The header region is new chrome (ISSUES #20's region half).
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

See §3. **Placement:** inline, drawn in the header region while open.
**Status: open.**

No `issues` lens: open issues are on each thing's header, and all issues past
and present are a Logbook filter.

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
- **Open issues show up the tree** as a count with the worst category on each
  ancestor's header, beside that ancestor's own issue strip.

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

1. §3: is `issue` a field kind with a header region, as proposed?
2. Who may resolve an issue: anyone, the raiser, or the raiser confirming a fix?
3. Is severity separate from category, or does category carry it?
4. Can someone without an account raise an issue (a QR code on the pump)?
5. Is *when it happened* on a log entry a Field or a column?
6. Which events does the Logbook show by default? Every field edit, or only
   notes, issues and jobs, with edits one filter away?
