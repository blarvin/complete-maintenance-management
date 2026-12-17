# Product Requirements — Complete Maintenance Management

*Working title. Draft 2, 2026-12-11 (draft 1, 2026-10-10).*

This document describes what the product is for, who it serves, and what it
must let them do — in the words a customer would use. It deliberately says
nothing about how it is built. Where `SPECIFICATION.md` is the contract between
a developer and an agent, this is the contract between the product and the
people who will use it. If the two ever disagree about *what the user
experiences*, this one should win and the spec should change.

---

## 1. The one-paragraph pitch

Every organisation that keeps physical things running — a plant, a farm, a
fleet, a building, a ship — carries a huge, living body of knowledge about those
things: what they are, what they're made of, what was measured, what was done,
what's due, and who did it. Today that knowledge is scattered across people's
heads, clipboards, spreadsheets, photos on phones, and rigid maintenance systems
that make you fit your world into their forms. **This app lets the people who
do the work build a faithful, shared, living model of their things — by simply
walking it, naming it, and writing down what they see — and then keeps that
model trustworthy, findable, and theirs, online or off.**

## 2. The problem

- **Knowledge leaves with people.** The technician who knows that pump #3 runs
  hot, that the spare filter is a different part number, and that the gauge
  reads 5 psi low — retires, and the knowledge goes too.
- **Existing systems impose a shape.** Traditional maintenance software arrives
  with a fixed schema: these asset types, these fields, these screens. Real
  sites don't fit, so people work around the system, and most of the real
  record is never written down at all.
- **The record is untrusted.** When a value can be overwritten with no trace,
  nobody quite believes it. Audits become archaeology.
- **The work happens where the signal isn't.** Basements, plant rooms, fields,
  ships' holds, remote sites. A tool that needs a connection is a tool that
  waits until later — and later the details are gone.
- **One picture never suits everyone.** An electrician sees the building as
  circuits; a facilities manager sees floors and rooms; a planner sees a list of
  overdue work; a quality lead sees inspection points. They are all looking at
  the same things.

## 3. Who it is for

The product is sector-agnostic. The people below recur in every sector, under
different job titles.

| Who | What they need from the product | What makes them switch off |
| --- | --- | --- |
| **The technician** (field user) | Find the thing in front of them in seconds, read and record facts with a thumb, see what's owed and what's been done. Works offline without thinking about it. | Forms that won't save until filled in, typing on a phone, losing an entry to a dropped signal. |
| **The supervisor / planner** | See all the work in an area, what's overdue, what's unrecorded, who did what. See each thing as the people who work on it see it (principle 8). | Having to ask people what they did; reports that need a spreadsheet to read; setting up screens for other people. |
| **The manager / owner** | Confidence that the record is complete and true; a vocabulary that matches how their organisation talks. | Software that makes their people slower; jargon. |
| **The steward** (often the supervisor wearing another hat) | Everyone tidies the shared vocabulary; the steward has the final say: the words, the positions, which fact types are the standard, and which view new people start on. | Duplicates nobody can tidy; changes they can't trace; arguments nobody can end. |
| **The auditor / inspector** | Who knew what, when; what was approved, and whether it has changed since. | Records that can be silently edited. |
| **The visitor** (contractor, new starter) | Get oriented quickly in someone else's site and contribute without breaking anything. | A wall of unfamiliar structure. |

## 4. Product principles

These are the promises the product makes. Every feature should be checkable
against them.

1. **Everything is a thing made of things.** A site is made of buildings, a
   building of systems, a system of machines, a machine of parts. You find
   anything by walking down from where you are, and you always know where you
   are and how to get back.
2. **Facts live where they belong.** What's true about a pump is written on the
   pump — not in a separate register, report, or spreadsheet.
3. **Name it first; everything else is optional.** Adding a thing or a fact
   starts with a name. A fact with no value yet is not an error — it's a
   reminder that something is owed ("this pump has a serial number; nobody has
   read the plate yet").
4. **Edit where you stand.** No edit modes, no separate forms, no "save and
   return". Read it, tap it, change it, carry on.
5. **Nothing is lost.** Every change is kept, with who and when. Every value can
   be walked back. Every delete can be undone in the moment and restored later.
   Mistakes are corrected by adding, never by erasing: a wrong entry is struck
   through with a reason, best by whoever made it. Approvals, denials and
   sign-offs are added to the record the same way, never written over it.
6. **The basement works like the office.** Everything works offline,
   identically. The app catches up by itself when it can. Nobody ever has to
   think about sync.
7. **One shared truth, many views.** There is one record. How it is
   *arranged* (what's first, what's hidden, how it's grouped) is a **view**,
   and views belong to people: anyone can use anyone's view, fork it under a
   new name to change it, or switch. Nobody's view changes anyone else's
   screen unless they chose to use it. What things are *called* is the
   organisation's, and someone always has the final say (§7.7).
8. **The people who use it grow it.** Whoever stands at a thing can start
   nearly any record about it; others keep it up to date, and it becomes the
   common record. Nobody builds it from behind a desk. The kinds of facts the
   organisation records aren't rationed by an administrator. Anyone can coin a
   new one; reusing an existing one is always the easier path.
9. **Words are a setting.** Whether you call it a job, task, work order, ticket,
   or action; an asset, item, location, or equipment — is the organisation's
   choice, not ours.
10. **Calm, document-like, information-first.** The screen looks like a
    well-kept record, not a dashboard. The information is the foreground.
11. **The field owns the shape. Lenses lie across it. Each person owns their
    view.** Only people who have seen the equipment can say what is made of
    what and where it sits, so the tree is theirs. Everything that cuts across
    it (a system, the critical spares, a register, a round, the office's cost
    centres) is a **lens**: a shared, permanent part of the record that holds
    things without being their parent, made by whoever needs it, in the field
    or the office. Nobody reshapes the tree to answer a question a lens can
    answer. How it all looks is each person's view.

    | Layer | Who truly knows it | So it is |
    | --- | --- | --- |
    | Shape: what's made of what, where it is, the nameplate | field users | bottom-up and shared: the tree |
    | Vocabulary: fact types, words | coined in the field, tidied by everyone | converged, with stewards having the final say |
    | Collections across the tree: systems, registers, spares, rounds, reports | whoever needs them, field or office | lenses: shared and permanent, never a parent |
    | Arrangement: order, groups, hiding, highlights | each person | views |

    Being wrong about shape (a thing under the wrong parent, a fact on the
    wrong thing) is an error, and anyone can fix it. Arrangement can be
    untidy, but never wrong.
12. **Classify when it pays, not when you create.** Nobody is asked to become
    a classifier. A type, a discipline, a group is offered from a menu of what
    is already in use, at the moment someone wants to see things that way;
    what's missing shows as owed, and whoever wants the view fills it in.
13. **What was seen is not up for a vote.** A reading records what someone
    saw; a limit, a name or a closed job records what the organisation
    decided. Decisions can need approval. An observation can be countersigned,
    or struck by whoever recorded it as a mistake, but never denied: the
    pressure was what it was.
14. **Four reaches say which things.** *Just this one*; *everything under
    here*; *everywhere this fact appears*; *everything of this type*. The same
    four answer every "which things?" in the product, so they are learned once
    (§6.5).
15. **Offered, never forced.** The product ships good defaults: packs of fact
    types, the facts new things start with, words, types, lens and section
    suggestions. Every one of them is an offer. An organisation can change,
    ignore or replace any of it, and a person can arrange it differently in
    their own view. Nothing works only if the defaults are kept. We expect
    some people to reject all of it and find a better way, and the product
    must still work for them.

## 5. The core concepts, in the user's words

The product has a small number of concepts. Each has a **default name** and a
set of **alternative names** an organisation can choose (see §9, Vocabulary).

| Concept | What it is to the user | Default name | Common alternatives |
| --- | --- | --- | --- |
| **Thing** | Anything you keep track of: a site, a building, a machine, a component, a location, a vehicle. Made of other things. | Asset | Equipment, Item, Location, Unit, Component |
| **Fact** | One piece of recorded knowledge about a thing: a serial number, a pressure reading, a condition, a photo, a link. | Field | Attribute, Property, Spec, Detail |
| **History** | Every value a fact has ever had, who set it, and when. | History | Audit trail, Changes |
| **Fact type** | A reusable kind of fact — "Discharge Pressure (psi, normal 120–160)" — shared across the organisation so the same fact means the same thing everywhere. | Field definition | Attribute type, Data point, Spec type |
| **The Library** | The shared collection of fact types: what the organisation knows how to record. | Field Library | Catalogue, Dictionary, Data standards |
| **Work** | Something to be done to or about a thing. Recorded like a thing: named, with whatever facts the organisation wants on it. | Job | Task, Work order, Ticket, Action, Project |
| **Log** | Time-stamped notes about a thing and everything under it — the running diary. | Logbook | Daybook, Diary, Shift log, Notes |
| **Link** | A pointer from one thing (or fact) to another, anywhere — "spare is stored *here*", "fed from *that* breaker". | Link | Reference, Related |
| **Person** | Someone who uses the product, with their own preferences and their own view. Their duties, qualifications and appointments (technician, first aider, authorised person) are ordinary facts and things the organisation records; the product needs no notion of them. | Person | User, Member, Staff |
| **Position** | A seat in the organisation: "Team leader, Mechanical". Reports to another position, is usually held by one person, and can be vacant. When someone leaves, the structure stays and shows the gap. | Position | Post, Seat, Job |
| **Access** | What a person may do in the product: one level each — Viewer, Contributor, Steward, Owner. Separate from their position. A few powers (approving, seeing confidential facts) are **grants** given beside the level, not higher levels. | Access | Permissions |
| **Standard** | A fact type, word or position the organisation has settled. Only a steward changes it; anyone may still coin a look-alike. | Standard | House standard, Approved |
| **View** | An arrangement of the record: order, groups, what's hidden or highlighted. Named; anyone can use any view, fork one to change it, and switch. | View | Layout, Perspective |
| **Pack** | A ready-made starting point for a sector: fact types, the facts every new thing starts with, and the vocabulary. | Starter pack | Template set, Sector pack |

**What users never see:** that all of these are, underneath, the same kind of
record; that the "tree" is really a web; how anything is stored or synced.

## 6. How the record is organised

### 6.1 A tree on the surface

The user always sees a tree: one place at the top (the home list of top-level
things), and, when they tap into a thing, that thing at the top with its parts
listed beneath it. Up goes back. That is the whole navigation model, and it
should stay that simple.

### 6.2 A web underneath — revealed only as needed

Real things belong to more than one picture, in two different ways.

**Things with more than one end.** A hydraulic hose runs from the pump to the
cylinder; a cable from the panel to the motor; a harness or a manifold has many
ends. Such a thing appears **as a part of each of its ends, without being
copied**: edit it in one place and it's edited everywhere, because it *is* one
thing.

- Every thing has **one home**, where it was created. A thing with ends also
  appears under each other end, and its own card names all its ends.
- The other end is recorded like any fact ("Other end: Cylinder C-4"). Left
  empty, it reads as owed, like any unfilled fact: the reminder to connect it.
  A thing whose type implies ends (hose, cable) arrives with it waiting.
- Removing an end never deletes the thing.
- People will get this wrong: one person creates the hose under the pump,
  another creates "the same" hose under the cylinder. Convergence notices two
  things with one serial number and merges them into one hose with both ends.

**Lists and collections.** *The Critical Spares list* and *Dave's weekly
round* show things that live elsewhere. These are **lenses**: a lens shows
things that are not its own parts, gathered by a rule (all the work below here,
§6.3) or picked by hand. Removing a thing from a lens never deletes it. A
grouping that isn't a real thing (a production line, the hydraulic system) is
simply a thing whose type says so.

A lens lives in one of two places, and where you stand when you make it
decides which:

- **In the tree**, made on a thing or the home list like any part: shared,
  permanent, part of the record. The fire register, the critical spares,
  Dave's round, the shutdown package.
- **In a view**, made from the view itself: on that view's **shelf**, shown on
  the home screen above the tree while the view is in use, and inherited by
  its forks. Anyone, even someone who may only read, can make these. Team A's
  activity, the CEO's status board, "things I'm watching".

One question settles which: *would someone else be wrong without it?* If yes,
it belongs in the tree. If it's a question someone keeps asking, it belongs in
a view. Choosing wrong is cheap: copy it to the other place.

**No user should ever have to understand graphs** to use this. Someone who
never records an end or makes a lens should never notice the capability
exists.

### 6.3 Gathered views

Some places in the tree don't hold things — they *gather* them. "All the work
under this building." "Every photo below this machine." "Every log entry for
this site this week." These stay current by themselves, and they appear at
every level, so the question "what's going on *below here*?" always has an
answer one tap away.

### 6.4 Reports

A report is not a separate feature: it is a lens, usually on someone's view
shelf, saved under a name ("Team A Activity", "These Lazy Gits"). It can show
things, one fact on each of them (every site with its Status beneath it), or
what changed: every Status change below the east wing, every value Team A
entered. Open it any time, filter it (a date range, who, what value), and
print it to PDF as it stands. The CEO's view is simply a view whose shelf is a
few such lenses.

### 6.5 Saying which things

Every feature that has to point at a set of things uses the same four
**reaches** (principle 14):

| Reach | For example |
| --- | --- |
| **just this one** | this pump's Serial Number |
| **everything under here** | everything in Plant Room 2 |
| **everywhere this fact appears** | every Discharge Pressure, on any machine |
| **everything of this type** | every pump |

*Under here* can narrow either of the last two ("every pump in Plant Room
2"). Each reach is live: it covers things added next year without anyone
redoing it. What each feature does with the things it selects:

- **A view**: put Serial Number at the top of every card; group Volts under
  Electrical everywhere (§10).
- **A lens**: all the work under this building; every pump (§6.2).
- **A gap report**: every pump in Plant Room 2 still missing a Supplier.
  This is how a manager requires a fact without locking anything: what's
  missing shows, and stays on the report until it is filled.
- *Later:* which edits need approval (Discharge Pressure limits, everywhere);
  which alerts reach me (everything under the east wing); which facts are
  confidential; which sites a phone holds in full.

## 7. Key experiences

These are the journeys the product must make excellent, roughly in the order a
new organisation meets them.

### 7.1 First ten minutes

A new organisation picks a **starter pack** for its sector (or a blank start).
The Library fills with sensible fact types, every new thing they create arrives
with a few useful facts already waiting to be filled in, and the vocabulary
reads like their own trade. They create their first site and first machine in
under a minute, without reading anything. More packs can be added at any
time: packs add to each other, never replace or conflict.

*Success:* a useful first asset, with facts, before the person has wondered how
anything works.

### 7.2 Capture in the field

A technician walks up to a machine. They find it — by walking down the tree, by
searching its name, or (later) by scanning a tag on it. They see at a glance
which facts are filled and which are still owed (unfilled facts look quieter, so
the labels read as a to-do list). They double-tap a value, type the reading, and
move on. If the reading is outside its normal range, they see it immediately.
If it hasn't changed, they open it and confirm it as it is: "checked, still
fine" is recorded, with who and when, because for an inspection that is the
whole point. A reading that hasn't been taken for too long looks stale. None
of this depends on a signal.

*Success:* recording a reading takes seconds and never fails.

### 7.3 Answer a question

"What has this valve's pressure been doing?" "Who changed this serial number,
and when?" "What's overdue below the east wing?" "Where's the spare for this?"
Every one of these is answered from where the person already is: open the fact
to see its history; open the gathered work for the area; follow the link.

*Success:* no question about a thing requires leaving the thing.

### 7.4 Plan and do work

Anyone can raise work against a thing. A piece of work is recorded the way
everything else is: it has a name, carries whatever facts the organisation
wants on it, and keeps its history. Every level of the tree shows the work
gathered beneath it, so a supervisor sees the building's work and a technician
sees the machine's.

*Later:* work that recurs (scheduled maintenance), work that requires sign-off,
work that spans many things.

### 7.5 Grow the vocabulary

A technician needs to record something nobody has recorded before — "Belt
Tension". They type the name where they'd add a fact, choose what kind of value
it is (text, a choice from a list, a number with units and normal range, a
photo, a link), and it exists — for them and, from then on, for everyone in the
organisation. If "Belt Tension" already exists, the product shows them that
first, because reuse should always be the easier path.

The Library is also somewhere people go to **browse and compare**: every fact
type can be seen working — type a value into its preview and watch it behave —
without changing anything real.

**Growing means tidying.** Because anyone can coin a fact type, an
organisation will end up with two "Belt Tension"s, a "Volts" beside a
"Voltage", and a pressure recorded in psi that should have been bar. That is
the price of growing from the floor, and the product pays it with
**convergence**, which anyone who can edit may do:

- **Notice** — the product points out fact types with similar names: as you
  coin one, and in the Library.
- **Compare** — side by side: how each is set up, and how much depends on it
  (how many facts, on which things).
- **Settle** — merge one into another (every fact moves, values intact),
  rename everywhere, or declare them different. If a fact type's meaning was
  wrong, make a corrected one and choose which facts move to it: this one, or
  all of them.
- **Trace** — every merge, rename and move is kept: a fact's history shows
  which type it moved from, when, and who moved it.

Nobody is stopped from coining again. Convergence is how the freedom stays
tidy. Types of thing converge the same way: "Pump", "pump" and "Pumps" are
noticed, compared and settled like fact types.

*Success:* the organisation's vocabulary grows from the floor, and the same fact
means the same thing on every machine.

### 7.6 Make it mine

People rearrange what they see: put the facts they check most at the top,
group a machine's facts into *Identity / Electrical / Lubrication*, hide what
they never use, highlight what matters. It changes their **view**, never the
record, and never anyone else's screen (§10).

Most people will never move a thing, and that's fine: they **use** the view
of someone who did. George keeps a tidy view called "Mechanical Bias", with a
note on why it suits a fitter; Dave uses it, then forks it to change two
things for himself.
Someone makes a clean view for the CEO's visit. A person on holiday cover, or
in a new role, switches view. One move of George's can tidy every pump card at
once, including pumps added next year, because a move asks how far it reaches
(§10.1).

*Success:* two people looking at the same pump can each see it the way their
job needs, neither has disturbed the other, and nobody had to arrange
anything to get a tidy screen.

### 7.7 Set the house standard

Some things are the organisation's to decide, once, for everyone: the words it
uses (§9), its positions, which fact types are the **standard**, and which view
a new person starts on. These are settled by its **stewards**,
people with Steward access. Everyone else still tidies (§7.5); the steward
has the final say, and ends the argument. Settling must take one tap where
the thing is, or nobody will do it. Everything else about how the record
looks (order, grouping, what's hidden, display style) is a view (§7.6). Settings are held by the organisation or by the person, never by a
position or a team.

Which facts every new thing is born with comes from the starter pack today.
Whether an organisation can change that, and what else becomes a setting, is
decided one setting at a time as each is needed.

*Success:* a new team member's screen reads in the organisation's own words on
day one, and nobody's personal arrangement has leaked onto it.

### 7.8 Trust and audit

Every change to every fact, name, and arrangement is kept with who and when.
Any value can be restored to an earlier one. Deletes can be undone on the spot
and restored later from a recovery list. A value found later to have been
recorded in error (1400 for 140 psi) is never erased: it is **struck
through**, with a reason, by whoever recorded it (or an Owner), stays
legible, and drops out of every chart, check and count. An auditor can see what was recorded, by whom, and when — and,
later, what was **approved**, and whether it has changed since.

*Success:* nobody asks "is this right?" of the record without being able to
find out.

### 7.9 History

Every fact shows how it has changed: each earlier value, who set it, and when.
The first use is ordinary: see that the reading was 140 last month, and call
the person who wrote it to ask. Trust and audit (§7.8) build on the same
history.

*Success:* anyone can answer "what was it before, and who changed it?" from the
fact itself.

## 8. Feature areas and priorities

Tiers, not dates. **Baseline** is the product as it stands today (roughly the
level a rebuild must reach). **Next** is the coherent next release. **Horizon**
is direction, not commitment.

### 8.1 Baseline — the product today

- The tree: home list, tap in, go up; create things anywhere; rename; delete
  with undo.
- Facts on every thing: add by naming; edit in place; unfilled facts visible as
  owed.
- Fact kinds: text (short and long), choice from a list (with "other"), number
  with units / decimals / normal range / alarm limits / freshness, photo, link to
  another thing or fact, link to a web page.
- Full history on every fact; restore an earlier value.
- Undo for the last action; restore deleted facts.
- The shared Library: coin new fact types while adding; reuse existing ones;
  browse and compare them, live, without risk.
- A starter pack: ~30 general maintenance fact types and the facts every new
  thing starts with.
- Work and a log on every thing, gathered at every level.
- Links that take you to their target in place.
- Offline-first with automatic background sync; installable on a phone.
- Keyboard-accessible throughout; mobile-first layout; calm document-like look.

### 8.2 Next — people, personal views, and settings

The coherent next step: the product stops being single-user.

- **People and positions.** Every change is attributed to a real person.
  People live in the organisation's own tree. Positions are the seats in it:
  each reports to another, so the org chart, and later approvals, follow the
  seat rather than whoever sits in it. Teams are simply groups in that tree.
- **Access levels.** Every person has one, set directly on them: Viewer,
  Contributor (the default: edits freely), Steward (settles house standards,
  §7.7) or Owner (people and access). Anything personal is open to all of
  them, Viewers included.
- **Views.** Reorder, group, hide and highlight, in named views anyone can
  use, fork and switch between, without changing the shared
  record (§10).
- **Two kinds of setting.** Per person: display style, and which view they
  use. Per organisation: vocabulary (§9) and the starting view. Views
  themselves are shared business data, not settings.
- **Search.** Find any thing or fact by name; search the Library before coining
  a new fact type.
- **Recover anything.** One place to find and restore deleted or hidden things
  and facts.
- **Reorder facts and things**, with a gesture that's learned once and used
  everywhere, asking how far each move reaches (§10.1).
- **Readings** (§7.2): facts that are taken, not just set, where confirming an
  unchanged value is recorded and freshness counts from the last time it was
  taken.
- **Converge fact types** (§7.5): merge duplicates, rename everywhere, correct
  a meaning and move the facts that should follow (e.g. "this should have been
  in bar, not psi").
- **Sync status** that reassures without nagging.
- **Copy as template** — clone a thing's structure (not its readings or
  history) to start a similar one.

### 8.3 Horizon

- **One thing, many places** (§6.2), exposed in the interface.
- **Recurring and scheduled work**; reminders when readings go stale.
- **Change approval.** Access says who may edit; approval says what becomes
  the record. An organisation can route any edits, even all of them, to an
  approver, chosen by reach (§6.5). A pending edit is visible to everyone at
  once, marked pending; approval commits it and denial undoes it. No answer in
  time passes it up the reporting line, never undoes it: an approver on
  holiday must not erase a team's work. Only decisions wait; readings are
  countersigned, never denied (principle 13). The approver is whoever holds
  the position yours reports to, if that position has been granted approval
  by the one above it. Rearranging the reporting line rearranges the approval
  chain.
- **Confidential facts** — some facts (HR notes, a home phone number) are
  seen only by people granted access to them, and only while they have
  deliberately switched that access on, for a time, with every screen saying
  so until it ends. Every switch-on is kept. Everyone sees their own; nobody
  else can tell such facts exist.
- **Struck entries** — mark your own recorded value as recorded in error,
  with a reason (§7.8).
- **Sign-off** that records exactly what was signed and shows when it has
  since changed.
- **Charts** of a reading over time; **galleries** of every photo below a thing.
- **Values that flow down** — a criticality or rating set on a system and
  inherited by its parts unless they say otherwise.
- **Alerts that bubble up** — a fact out of range raises an alert that shows
  as a badge on every thing above it, so a site's card says something below is
  wrong; people subscribe to the alerts they care about, by reach. Not an
  alarm system: every alert comes from a fact a person entered, and none is
  acknowledged; it is resolved through the record, and an alert with work
  raised against it shows as *in hand*. Most are faults and remedials that
  wait their turn in the tree; a few are **breakdowns** (the thing can't be
  used) and very few are **emergencies**, and only those push to the front.
  Nothing stops anyone keeping a hand-set "all fine" fact as well; the
  bubbling is what tells the truth.
- **Reports** (§6.4): lenses over history, filters, printing to PDF.
- **Templates** — a named bundle of fact types applied to a new thing in one
  go ("Hydraulic power unit with accumulator").
- **Org-specific packs**: export a configured Library and defaults from one
  site, start the next site from it.
- **Contextual help** at every element of the interface, hideable.
- **Import / export** of the whole record.
- **Tag scanning** (QR / NFC) to jump straight to a thing.
- **Integrations** — readings from instruments, work to and from other systems.

## 9. Vocabulary

Words decide whether a customer lights up or switches off. The product should
treat its own nouns as configuration.

- Every user-facing noun in §5 has a default and can be renamed **per
  organisation**, in singular and plural ("Work order / Work orders").
- A pack ships with its sector's vocabulary; a farm and a refinery should not
  read the same.
- The words are the organisation's, set by its stewards. A person cannot
  rename them for themselves: it would help individuals and hurt shared
  conversation ("open the work order" / "what work order?").
- The product's own internal terms (element, kind, manifest) never appear in
  the interface. Help may explain the ideas behind them in the user's words.

## 10. Views over a shared record

**The rule:** nobody's rearrangement changes anyone else's screen, unless they
chose to use it.

There is **no house order** to argue over. The record keeps the order things
were created in, which is predictable and nobody's opinion. Every arrangement
beyond that is a **view**.

- A view is **business data**, not a private setting: it belongs to the
  organisation, is credited to whoever made it, and outlives their leaving.
  It can carry a note: how it's arranged, and who it suits.
- **Anyone can make a view**, even someone who may only read the record, and
  can have several.
- **Views are named, and work like forks.** Anyone can **use** any view by
  name, and gets its author's later changes. To change one, **fork** it under
  a new name: the fork is *based on* the original and keeps inheriting from
  it, except where it says otherwise, the product's own inherit-unless-
  override rule (§8.3, *values that flow down*). A fork can also be cut loose
  to stand alone. Brandon, asked for a view for his manager, forks his own as
  "Plant Overview" and tailors it; the manager uses it by name, or forks it
  again.
- **Switching** is one choice in the app's own menu: today's view.
- A new person starts on the view the organisation points them at (§7.7); with
  no pointer, on creation order.
- A view that hides things is a convenience, not access control.

### 10.1 Order, and how far a move reaches

New things appear last, in creation order, in every view until someone
places them. Moving something asks **how far the move reaches**, in the four
reaches of §6.5:

- **just this one**;
- **everything under here**;
- **everywhere this fact appears** ("Serial Number at the top of every card");
- **everything of this type**, offered only where things carry a type.

The answer is remembered as part of the view, so a move made once keeps
working on things created later, and on things deleted and made again. The
question rides on the confirmation of the move, not in front of it, so a
move stays one gesture.

### 10.2 Groups, hiding, highlighting

Groups (*Identity / Electrical / Lubrication*) are **labels in a view**: a
fact or a thing is given a group label, with the same reach as a move
("Volts is Electrical everywhere it appears"). A group is drawn as a heading
that folds, and vanishes when nothing carries its label. Hiding and
highlighting work the same way. Nothing vanishes from a view unless it was
deleted or hidden there.

### 10.3 What is *not* in a view

The facts themselves, their history, the things and their structure, the
Library and the words are shared. A view changes how the record is
*arranged*, never what it *says* or what things are *called*. Views can be
untidy; they can never put a thing in the wrong place.

## 11. Beyond maintenance

The same core — things made of things, facts on things, history, work,
a shared vocabulary, personal views — fits several adjacent products. This PRD
does not specify them; it records that the core must not close them off.

- **Other maintenance sectors**: facilities and buildings, fleet and vehicles,
  agriculture, marine, utilities, light manufacturing. Mainly a matter of packs
  and vocabulary.
- **Quality management**: inspection points as things, checks as facts with
  pass/fail history, non-conformances as work, sign-offs that record exactly
  what was signed.
- **People and organisation**: the organisation itself as a tree (company →
  site → team → person), people as things with facts (certifications, training,
  responsibilities), work assigned across both trees.

## 12. Non-functional requirements (user-visible)

- **Offline:** every feature that doesn't inherently need another person works
  with no connection, indefinitely, with no difference in behaviour. Every
  phone holds the whole organisation, for as long as it fits. Two things
  inherently need a connection: signing in on a new device, and confidential
  facts.
- **Speed:** opening a thing and recording a value feel instant on a mid-range
  phone.
- **Durability:** nothing a user enters is ever lost to a crash, a dropped
  signal, or a conflicting edit elsewhere. When two people change the same fact
  offline, the result is predictable and both changes are visible in history.
- **Trust:** history cannot be edited by users. Attribution is real.
- **Privacy:** people know what they create is shared with their organisation.
  An organisation is one deployment, with its own Library; nothing in it is
  shared beyond it. Contractors and guests are people inside it, not a second
  organisation. Sharing fact types between organisations, some day, is an
  export, never a shared Library. Some facts are confidential (§8.3):
  what a person may not see never reaches their phone, so it can't leak from
  it. The record keeps *who* as an identity and shows the name from the
  person's own record wherever they are credited, so a nickname, or erasing
  someone who asks to be forgotten, changes it everywhere; credit the law
  requires kept stays.
- **Accessibility:** fully usable by keyboard and screen reader; respects
  reduced-motion and text-size settings.
- **Devices:** phone first; comfortable on tablet and desktop; installable.

## 13. Open product questions

These need a decision before or during the next tier. Each is a product
question, not an engineering one.

Settled 2026-12-10 as direction, built later (each written up in SPEC or
LATER):
who sees confidential facts (§8.3, §12); forgetting a person (§12); entries
recorded in error (§7.8); which edits wait for approval (§8.3); whether every
phone holds the whole organisation (§12); packs after day one (§7.1); the very
first person (sign-in answers it); tidying types (§7.5); broken web links,
which, for now, are found by someone trying them; and required facts, which
are a gap report, not a lock (§6.5).

Still open:

1. **Work itself** (§7.4) is the thinnest part of this document. Is a job
   assigned to a person or a position? Are job states fixed or the
   organisation's? Due dates, recurring work, closing a job? Deliberately
   unworked for now, and not blocking: it will be a maintenance system,
   re-imagined in the tree's own calm terms rather than the old systems'.
2. **Alerts** (§8.3): the direction is set (not an alarm system, nothing
   acknowledged, *in hand* once work is raised, only breakdowns and
   emergencies push to the front). Who is subscribed before anyone chooses,
   and the slots alerts bubble into, are a layer still being planned.
3. **Small calls.** Chevrons on the left or the right (ISSUES #4); can Node
   Details' sections be reordered (#15); should "Config" read "Settings"
   (#16)?

## 14. Measures of success

- **Time to first useful thing** — from first open to a thing with filled facts.
- **Recording time** — tap-to-saved for a single reading in the field.
- **Fill rate** — share of owed facts that get filled over time.
- **Reuse rate** — fact types picked from the Library vs newly coined.
- **Offline share** — proportion of edits made without a connection, and the
  number of those ever lost (target: zero).
- **Active recorders** — people who record something each week, not just view.
- **Views used** — how many people use a view someone else made. Tidy
  screens for people who never arranged anything.

## 15. Non-goals

- **Not a control system or live telemetry platform.** Readings are human-
  recorded; instrument feeds are a later integration, not the core.
- **Not an ERP.** Purchasing, inventory valuation, invoicing are out of scope.
- **Not a schedule optimiser.** The product records and surfaces work; it
  doesn't plan the week.
- **No converting facts into things, or things into facts.** Whether a motor is
  a fact about a pump or a part of it is the recorder's call, and getting it
  wrong is cheap: delete, restore, recreate.
- **Not a document store.** Photos and links yes; managing PDFs and drawings as
  documents is a later question.
- **No forced entry, no edit modes, no administrator gatekeeping of the
  vocabulary.** A fact can be expected (Type Of, Supplier): it arrives with
  the thing, or shows on a gap report until it does (§6.5). Nothing is ever
  required to be filled, or present, before anything saves.

---

## Appendix — for builders only

The body of this PRD intentionally uses no implementation language. For anyone
comparing it with `SPECIFICATION.md`, the rough correspondence is:

| PRD | Current spec |
| --- | --- |
| Thing | Node (`kind: node`) |
| Fact | Field / DataField |
| Fact type | FieldDefinition |
| The Library | the `library` tree and its lens |
| Work, Log | `job` / `jobs`, `log-entry` / `logbook` |
| Position, Access | `position` kind, an access field on `person` (both planned) |
| Gathered view | lens |
| Pack | Definition Pack |
| A thing with more than one end | `other-end` (`virtualParents`) |
| A hand-picked list | `picked-lens` |
| View, creation order | `view` Elements in the `config` tree, resolved in `effectiveChildren`; `siblingOrder` |
| Settings (per person, per organisation) | per-person `uiPrefs`; the `config` tree, later |
| Reach | the four scopes and `matches(reach, element)` (SPEC → *Reach*) |
| Struck entry | an `ElementHistory` row with `action: "strike"` and a `targetId` |

This table is a translation aid, not a design. A rebuild should start from the
body of this document and be free to find a different shape underneath.
