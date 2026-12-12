# DRAFT — Work Records: Logbook, Issues, Jobs, Alerts

**A working draft, not the spec.** Started 2026-12-12 to hash out how the app
records work. Nothing here is decided until it moves into SPECIFICATION.md (the
framework and UX) and ELEMENT-MODEL.md (the kinds), and this file is then
deleted. Where it disagrees with those files, they win.

Kind entries follow ELEMENT-MODEL's shape and status words: `describe`
(composition settled, build deferred) and `open` (a design question remains).

---

## 1. Principles

1. **Doing comes first.** Nobody needs a work order to act. Fixing a fault,
   adding a node for a thing that doesn't exist yet, changing a status: each of
   these is a paper trail just by being done, because every edit records who,
   what and when. Issues and jobs are for when something has to be *said*
   (raised, planned, handed on), never a gate in front of the work.
2. **Records attach to things.** A log entry, an issue and a job each belong to
   the thing they are about. People appear in them as the ones who did, raised
   or took part, never as the record's subject.
3. **Three tenses, three records.**

   | Record | Tense | Says | Ends when |
   | --- | --- | --- | --- |
   | **Log entry** | past | *this happened* | never: it stays true |
   | **Issue** | present | *this is wrong* (or *this is needed*) | the thing is OK again |
   | **Job** | future | *this is to be done* | the work is done |

   An issue and a job end differently, which is why they stay separate. A job
   done while its issue stays open (*fixed, still not pumping*) is the most
   useful fact in maintenance, and a merged ticket would hide it.
4. **The Logbook is where things are said.** It is the one fast, everyday
   surface for recording what happened. Raising an issue, resolving one and
   finishing a job all go through it, so a thing's Logbook is its complete
   story, while its Issues and Jobs show what is still open.
5. **Reports may be about people, and should be complete.** Managers will report
   on people; the app does not stop them. It makes sure a report about a person
   can show *everything* they did (edits, log entries, issues resolved), not
   only the jobs they closed. *"23 edits, 45 log entries, 2 jobs closed."*
   *"I fixed every fault. You didn't raise jobs for them."* The full report
   makes that point for them.
6. **A job is not an edit request.** Making a job only to get someone to edit
   the app is the record wagging the work. A job is real-world work. The app's
   help text should teach this; it has no home yet.

---

## 2. Raising an issue — the decision

**Question:** is raising an issue a kind of log entry, a field, or something
else?

| Option | How | For | Against |
| --- | --- | --- | --- |
| **A. A text Field named for the category** | `Breakdown: pump not pumping` added on the thing | nothing to build | closing means deleting the Field; no place for the jobs, photos and follow-ups an issue gathers; nothing to roll up |
| **B. A "Raise Issue" compound Field** | a field kind with category + state, writing a log entry | fits on the Data Card | a Field is a fact about the thing, but an issue is a record with its own story: photos, notes, follow-ups, jobs |
| **C. An issue *is* a log entry, marked open** | a log entry with an *Issue* tick, a category and an open/resolved state | one record; nothing new to roll up | puts a changing state on a past-tense record; the Issues list becomes a filter on a field value, which no lens can do yet; follow-ups pile onto one entry |
| **D. Raised *from* the Logbook, kept as its own record** | the new-entry row has a *Raise issue* tick and a category; committing makes the log entry **and** an `issue` on the same thing, linked | the Logbook stays the one surface; the entry stays true forever; the issue gets its own life (follow-ups, jobs, closing) | one more kind and one more provisioned lens (both copies of `job`/`jobs`) |

**Recommended: D.** It keeps the user's preferred surface (the Logbook), and it
keeps the tenses honest. *Noticed the pump isn't pumping* is true forever,
while *the pump isn't pumping* stops being true. Both need recording, and they
are different records. C is the cheaper fallback if D proves heavy. A and B are
not recommended.

**An issue's story is the entries that point at it.** Every later entry about
the issue (*still not pumping*, *parts ordered*, *fixed, running*) links to it.
The issue's *Linked from* band then lists its whole timeline with no extra
machinery.

**Status: open** (the user leans to the Logbook; D versus C remains).

---

## 3. Surfaces — keeping the three apart

Each record gets its own verb, its own place on the screen and its own order,
so nobody confuses them.

| | Log entry | Issue | Job |
| --- | --- | --- | --- |
| **Verb** | *Log* | *Raise*, *Resolve* | *Plan*, *Done* |
| **Where it is made** | the Logbook's new-entry row (fastest surface in the app: one line, a few ticks, Enter) | a tick on a new log entry; or *Raise issue* from the thing's header | the Jobs card; or *Create job* on an issue |
| **Where it shows** | Logbook card: compact rows, newest first | the thing's **header**: a strip or badge ("1 open: Breakdown"), and the Issues list | Jobs card and list |
| **Order** | when it happened | category and age, open ones first | due date, open ones first |
| **Shape** | a row (body + tags + flags); opens to details | a record (re-roots) | a node (re-roots, holds fields and sub-nodes) |
| **Ends** | never | *Resolve* (via a log entry) | *Done* (offers a log entry) |

The issue sits on the **header** because it describes the state of the thing
itself, and the header is where you look to see what something is. Log entries
and jobs are things *about* it, so they stay in cards below.

---

## 4. The kinds

### log-entry (reworked)

**Purpose:** one thing that happened, said in a line.

**Composition:** `Children(template: body + tag/flag tails)` (unchanged from
ELEMENT-MODEL; this draft fills the template in). **Placement:** inline-yet-navigable
(a row in the Logbook; opens to its details like a job does today).

**The row:** a body line; *when* (defaults to now, editable, because people log
after the fact; distinct from the record's own timestamp); *who* (from
`updatedBy`, never typed); tags; and flags that act on commit:

- **Raise issue** + category: also makes an `issue` (§2, option D).
- **About issue…** (picks an open issue on this thing): links the entry to it.
- **Resolves** (shown once an issue is picked): sets that issue to Resolved.
- **On job…** (picks an open job on this thing): links the entry to it.

Anything else (photos, readings, parts) is added afterwards in the entry's
details, as ordinary fields.

**Status: describe** (the flags), **open** (whether *when* is a Field or a
column).

### logbook (unchanged lens)

Gathers every log entry at or below a node. Adds only the richer new-entry row
above. Later: filters by tag and person (SPEC → *Lenses → Anatomy*).

**Status: current** (the lens); **describe** (the new-entry row).

### issue

**Purpose:** a condition of a thing that someone has said is wrong or needed:
a fault, a hazard, a service due, or a need for something that doesn't exist yet
(*the station needs a fifth pump*).

**Composition:** `Children(open)`, the same as `job`. It earns its kind as `job`
does: a lens provisions against it, and alerts read it. **Placement:** re-root,
lens-surfaced (gathered by `issues`, never a loose tree child).

**Born with** (pack Definitions, all ordinary Fields):

- **Category**, an `enum-kv` owned by the organisation: Breakdown, In Service
  Fault, Remedial, Service Needed, Safety Hazard, Request (something new or a
  project). The names are the organisation's words.
- **State**, an `enum-kv`: Open, Resolved. Set by a resolving log entry, or by
  hand.
- **Description**, as on any node.

**Actions:** *Create job* makes a job on the same thing, its name taken from the
issue, with an **Addresses →** link to the issue filled in. *Resolve* is a log
entry with *Resolves* ticked. Reopening is setting State back to Open, which
history records like any edit.

**Not issues:** a hand-set Status or Availability Field (that's a fact, and
stays one), and a fix made without raising anything (that's an edit, or a log
entry, and is enough).

**Status: describe** (if §2 settles on D).

### issues (lens)

The third provisioned lens, a copy of `jobs` aimed at `issue`. One difference:
**an empty Issues lens is hidden.** The rule that empty lenses stay visible
exists because a lens's create button lives inside it, but issues are raised
from the Logbook or the header, so the empty card has no job to do.

**Status: describe.**

### job (unchanged kind, richer defaults)

**Purpose:** work to be done to a thing. Stays a node: holds any fields and
sub-nodes (a node gathering the job's photos, say).

**Born with** (a small *job pack*, every Field optional and deletable):
**State** (Open, Done), **Due**, **Lead** (→ person), **Participants**
(→ people), **Deliverables**.

**Done** is setting State to Done, which offers a log entry (*Done: Replace
bearing*) on the job's thing, linked **On job →**. Offered, not forced:
closing a job isn't always worth a story.

**A Deliverable Field** is one row: the statement and its state (not done /
done), optionally an evidence link. It replaces the pair of rows (a text field
and a separate picker) used in the first real job (*Create Sub Asset*,
2026-12-12). The job's header can then show *3 of 4 done* as a count over its
own deliverables, so nobody has to tick a deliverable that only says *the
others are done*.

**Status:** `job` **current**; the job pack and Deliverable **describe**.

### Links between them

All are ordinary `internal-link` Fields from the pack. The *Linked from* band
gives each target its reverse list for free.

| On | Link | To | Read backwards on the target |
| --- | --- | --- | --- |
| log entry | **About** / **Raises** / **Resolves** | issue | the issue's timeline |
| log entry | **On job** | job | the job's diary |
| job | **Addresses** | issue | the issue's jobs |
| job | **Lead**, **Participants** | person | a person's jobs |

---

## 5. Depth

- **No job inside a job**, already decided (ELEMENT-MODEL → *job*). **But it
  leaks:** a plain node inside a job is provisioned its own Jobs lens
  (`provisionLenses.ts` skips only lenses, lens-surfaced kinds and chrome), so
  job → node → job can be made. Proposed: a node inside a job or an issue grows
  no lenses. (ISSUES #83.)
- **No issue inside an issue**, and no issue or job inside a log entry. An entry
  that raises an issue makes it on the *thing*, beside the entry.
- **Projects are not deep jobs.** A project is a `picked-lens` gathering the
  jobs and issues it covers; they stay on their things.
- **Circular links are fine.** Links are references, not ownership, so a loop
  draws nothing deeper.

---

## 6. Alerts and availability

**The simple version (proposed first):**

- **Availability** is an ordinary `enum-kv` Field (Available, Degraded, Not
  available), set by hand. Raising a Breakdown **offers** to set the thing to
  Not available. Nothing sets it automatically; a person's call is the honest
  record.
- **Open issues show on header cards up the tree** as a count with the worst
  category (a badge like the Jobs count). It is the Issues lens's own gather,
  drawn on the header, so it adds no machinery.

**An option, possibly overcomplicated:** the badge stops climbing at the first
ancestor that has its own Availability Field, so the person who owns that status
judges whether the station is Degraded or Down, and the site sees their
decision rather than every pump. Kept here as an idea, not a proposal.

This is the near end of LATER → *Alerts that bubble up* (thresholds, stale
readings, subscriptions and channels), which stays in LATER.

**Status: open.**

---

## 7. A person's activity

The Logbook gathers by **place**; a person's activity gathers by **person**: their
edits (history's `updatedBy`), links pointing at them (`linksTo`, already built,
which is how a *mention* works), and later edits that change something they
wrote. It lives in My Maintenance App, belongs to that person, and is where
notifications would come from. The same gather with a different scope is what a
manager's report on a person reads (§1.5).

**Status: describe** (shape only; it rides the history gather in SPEC →
*Lenses → Anatomy*, not built).

---

## 8. Open questions

1. §2: D (issue raised from the Logbook, its own record) or C (an issue is a
   marked log entry)?
2. Who may resolve an issue: anyone, the raiser, or the raiser confirming a fix?
3. A fault that returns: reopen the old issue, or raise a new one linked to it?
4. Is severity separate from category, or does category carry it?
5. Can someone without an account raise an issue (a QR code on the pump)?
6. Is *when it happened* on a log entry a Field or a column?
