# Complete Maintenance Management — Agent Guide

Asset-maintenance tracker built on a hierarchical tree UI. solid-js 1.9 SPA
(client-only, no router — the FSM is the navigation model), TypeScript strict,
Dexie/IndexedDB primary with Firestore as a sync mirror, Vitest + Cypress,
CSS modules over a 3-layer token system. Phase 1 MVP.

## Philosophy

**Spec-driven.** `docs/SPECIFICATION.md` is the source of truth for product
requirements, the data model, architecture, and UX. Consult it before
implementing. It is not a summary of the code — it is what the code owes.
`docs/PRD.md` is the product view (who, why, what next) — SPEC wins if the two
disagree about *how*.

**This is prototyping.** Do the simplest thing that works. Build only what the
spec requires; prefer a hardcoded choice over a generalisation where the spec
defers the richer feature. If something genuinely bigger surfaces, explain it
and offer to defer it to `docs/LATER.md` rather than building it.

**Nothing is in production.** No customers, no testers, and no data worth a
migration. Wiping data (local, emulator, or the deployed Firestore) is always
an acceptable answer to a schema change.

## Where things go

1. **docs/SPECIFICATION.md** — product requirements, data model, the
   registry/manifest framework, UX patterns. One `Element`, one immutable
   `kind`, behaviour in a per-kind manifest.
2. **docs/ELEMENT-MODEL.md** — the kind catalogue: one self-contained spec per
   kind (composition, value shape, config sub-fields, placement, UX, status).
   SPEC owns the framework; this owns the kinds.
3. **docs/IMPLEMENTATION.md** — non-obvious choices already made, only where a
   future reader asks "why is it like this?" and the answer isn't in the code.
4. **docs/ISSUES.md** — the active work queue; everything that needs doing now.
5. **docs/LATER.md** — whole ideas not yet begun, and Phase 2+ work.
6. **docs/SUPERSEDED.md** — spec text **removed** from SPEC or LATER, kept
   verbatim because its reasoning was real. **Nothing here is current**: never
   cite it as what the app does or should do, and never resolve a question from
   it. Read-only history; append newest at the bottom.

**ISSUES vs LATER**: unfinished business, deferred *parts* of work already
begun, and observed refactor needs go in **ISSUES**. **LATER** is for whole
ideas not started and far-future phases. A leftover caused by current-branch
work belongs in ISSUES.

Issues live in `docs/ISSUES.md` — never GitHub. See `docs/agents/issue-tracker.md`.

## Never

- **Never push to `master`, and never merge into it.** `master` changes only
  when the user merges a PR. What reaches it is always the user's call.
- **Never `gh issue`** — this repo's tracker is `docs/ISSUES.md`.
- **Never write plan files outside `.claude/plans/`** — not home, not global.
- **Never hardcode absolute paths** in committed config; this repo is developed
  on two Windows machines and in Claude Code cloud sessions.
- **No ADR or `CONTEXT.md` ceremony.** Reasoning lives in IMPLEMENTATION.md prose.

## Where you are running

Two setups use this repo. Check which one you're in (the platform line in your
environment info) and follow that section.

### Cloud session (Linux, bash) — the usual case now

The user drives these from the Claude Android app, so they can't run commands,
open a terminal, or push.

- **Git:** each session gets its own `claude/...` branch. **Commit freely** on
  it, and **push it** (`git push -u origin <branch>`) before the session goes
  idle — the container is discarded, and unpushed work is lost. Open a PR into
  `master` only when the user asks; they merge from the GitHub app.
- **Start of session:** `node_modules` may be missing — run `npm ci` first.
- **Show, don't tell.** The user can't see the app on a desktop. After a UI
  change, drive it with Playwright (pre-installed; see *Verifying in a browser*)
  and send screenshots.
- **Installed-PWA check.** Most work is verified in a browser tab on the PR's
  deploy preview. When a change touches the service worker, `manifest.json` or
  icons, safe-area/standalone layout, launch/reload behaviour, or storage
  persistence, say so in the PR description and remind the user to check it on
  the installed app: installing the preview covers most of it; the update flow
  itself only shows after merging to `master`.
- bash is the shell: `&&` is fine.

### Windows desktop (PowerShell 5.1)

The Bash tool runs **`powershell.exe` (Windows PowerShell 5.1)** regardless of
which shell Claude Code was launched from (the user launches from Git Bash).

- **Never `git push`** from desktop — the user pushes by hand. Commit only on
  `[auto]`-tagged issues (see *Working with me*); untagged work ends with a
  suggested commit message and a stop.
- `&&` and `||` are **parser errors**. Dependent: `A; if ($?) { B }`.
  Independent: `A; B`. Prefer parallel tool calls over chaining.
- **Never bulk-rewrite a file** via `Get-Content`/`Set-Content`; it mangles
  UTF-8 and adds a BOM. Use the Edit/Write tools.
- **Never put double quotes inside a git commit message** — PS 5.1
  argument-splitting breaks it.
- Commands the *user* runs via `!` go to Git Bash — bash syntax is fine there.
- Hooks: derive the project dir from `__dirname`, not `CLAUDE_PROJECT_DIR`,
  which arrives empty here.

## Commands

```bash
npm run dev          # Vite dev server, :5173 (registers no service worker)
npm run build        # Typecheck + prod build to dist/ (compiles SW, injects precache manifest)
npm run preview:pwa  # Serve dist/ on :4173 — the only way to exercise the PWA
npm run test         # Vitest (exits cleanly since the globalSetup removal)
npm run typecheck
npm run lint
npm run emulator     # Firebase emulator, :8080
npm run cypress      # Needs emulator + dev server up; every spec's cy.freshVisit()
                     # wipes the emulator and deletes the app's IndexedDB first
```

Emulator mode in the browser: `?emulator=true`, or
`localStorage.setItem('USE_FIRESTORE_EMULATOR','true')`.

**`docs/DEVELOPING.md`** covers the choices these scripts don't show: the three
run modes and which one the dev gate is open in, which reset to reach for
(`__wipeLocal()` vs `wipe:emulator` vs the production wipes), and what each test
layer owns. Read it before resetting anything.

## Verifying in a browser

In cloud sessions Chromium and Playwright are pre-installed —
`require('playwright')` works from any directory; don't `npm install` or
`playwright install` another copy. Start `npm run dev` in the background, then
drive :5173 from a script in the scratchpad at the phone viewport the Cypress
suite uses (375×667). Assert on DOM state; screenshots a person will see at
`deviceScaleFactor: 2`. The dev server syncs against production Firestore,
which is fine (see *Nothing is in production*); add `?emulator=true` only when
the emulator is actually running.

The whole stack runs in the cloud container (confirmed 2026-11-30): `npm run
emulator` and `npm run dev` in the background, then `npx cypress run` headless
(all specs passed). Emulator mode also opens the dev gate, so a Playwright
script can call `window.__mintDemoTree()` for something to look at.

## Code style

- **TypeScript**: strict; discriminated unions + type guards; no prop spreading.
- **Solid**: never destructure props (it breaks tracking); hooks take
  `Accessor<T>` in and return accessors out; `<Show keyed>` only when a subtree
  must genuinely remount; `<Dynamic>` for registry-picked components.
  `eslint-plugin-solid` runs at **error** across `src/`, including
  `solid/reactivity`.
- **CSS**: module CSS with design tokens; minimal inline styles.
- **Tests**: domain logic in service/adapter layers, not components.

**Library APIs:** for solid-js, Dexie, Firebase, Vite or Vitest, check the
installed version's types in `node_modules` (or its docs) rather than trusting
recall — a wrong reactive primitive costs more than the lookup.

## Working with me

**File what you find.** At the end of an implementation session, append to
`docs/ISSUES.md` anything you **observed** — a failing test, a hand-test result,
code you actually read. Never file a suspicion; raise those in chat instead.
One line, outcome-shaped, with provenance ("surfaced in the Phase IV hand-test",
"same in the Qwik original"). Append to the **bottom** of the section; ordering
is the user's call, not yours.

**Autonomous issues.** An item tagged `[auto]` in `docs/ISSUES.md` may be taken
end-to-end without checking in: implement, verify with typecheck/lint/test, then
**one commit per issue** and delete the item from ISSUES.md in that same commit
(house rule: completion lives in git history). Everything else still comes back
for a decision first — "we could do X" is discussion, not a go-ahead.

**Settings hygiene.** `.claude/settings.json` is committed and must work on both
Windows machines *and* in the cloud. `.claude/settings.local.json` is gitignored
scratch that Claude Code appends to on every approval. When local has visibly
accumulated, sweep it: drop entries already covered by a committed pattern and
one-off junk, then **ask before** promoting anything into `settings.json` —
widening the committed allowlist changes the security posture everywhere.

**Memory is repo content.** Agent memory lives at `.claude/memory/` and is
committed; read `.claude/memory/MEMORY.md` (the index) at session start. Write
memories via the repo path (`<repo>/.claude/memory/…`), and mention a new or
edited file there when summarising. On Windows the auto-memory store
(`~/.claude/projects/<slug>/memory`) is a junction into this directory — new
clone: run `scripts/link-memory.ps1` once. In the cloud there is no junction;
the repo path is the only copy.
