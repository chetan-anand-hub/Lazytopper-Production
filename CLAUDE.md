# CLAUDE.md — Claude Code Standing Instructions
# LazyTopper-Production | chetan-anand-hub/Lazytopper-Production
# Read this file at the start of every session before touching anything.

---

## 1. Project Identity

- Product: LazyTopper — CBSE Class 10 study cockpit
- Stack: React + TypeScript + Vite + Firebase (Auth + Firestore) — auth is Firebase Auth (Google + Email/Password + Phone). No Clerk.
- Active integration branch: `base/approved-thru-437`
- Working directory: `C:\Projects\Lazytopper-Production`
- App source lives at: `lazytopper/src/`
- Handoff docs live at: `handoff/`
- **NAMING — The student-facing name of the /check-improve page is **Answer Checker** (subtitle 'CBSE step marking'), owner ruling 30 Oct 2026. 'Check & Improve' / 'C&I' is the OLD name: it survives only in code identifiers, file names (DesktopCheckImprovePage etc.), the URL /check-improve, analytics event names, historical eval fixtures and old comments — never use it in new user-visible copy, ads or docs.**

---

## 2. Session Start Checklist

Before doing anything in a new session, always run:

```bash
git fetch origin
git branch --show-current
git log --oneline -5
git status
git rev-parse HEAD
```

Confirm HEAD matches the SHA recorded in `handoff/CURRENT_STATE.md`.
If there is a mismatch, stop and report — do not proceed.

---

## 2a. Worktree Isolation — Mandatory

Never work in the shared checkout when another agent may be active. Each task runs
in its OWN git worktree:
  git worktree add C:/Projects/LT-worktrees/<name> -b <branch> origin/base/approved-thru-437
Before EVERY commit, verify `git branch --show-current` matches your own branch —
if it does not, ABORT and report. Three prior collisions came from agents sharing
the one working directory `C:\Projects\Lazytopper-Production` (shared HEAD/index/tree);
one swept product code into a docs merge. Worktree isolation is non-negotiable.

---

## 3. Permissions

- Auto-approve all file reads
- Auto-approve git fetch, git log, git diff, git status, git rev-parse
- Auto-approve PowerShell read commands
- Auto-approve TypeScript compilation checks (npx tsc -p tsconfig.app.json --noEmit)
- Auto-approve build verification commands
- ASK before: git commit, git push, git merge, git rebase
- ASK before: any file write or edit
- NEVER auto-approve: git push --force, git reset --hard, branch deletion

---

## 4. Scope Discipline — Non-Negotiable

Every prompt defines an ALLOWED FILES list and a FORBIDDEN FILES list.
Follow them exactly. Never touch a file not in the allowed list.
If a required change needs a forbidden file, STOP and report — do not proceed.

Globally forbidden across all PRs unless explicitly scoped:
- `lazytopper/src/pages/Welcome.tsx`
- `lazytopper/src/App.tsx`
- `lazytopper/src/components/desktop/DesktopShell.tsx`
- `lazytopper/src/main.tsx`
- `lazytopper/vite.config.ts`
- `firebase.json`
- `firestore.rules`
- Any file under `lazytopper/src/data/`

## 4a. Grading-Behaviour Uniformity — Non-Negotiable

The grader is ONE behaviour reached through SIX surfaces:
  Answer Checker (single question; formerly Check & Improve) · Answer Checker (multi-question upload) ·
  Worksheet · Chapter Test · Full Mock · Quick Practice

Two prompt-assembly paths serve them: the single-question path (`handleCheckSolution`)
and the structured path (`gradeStructuredSet` / `normaliseStructuredResult`).
A rule added to one is NOT added to the other.

This repo has produced the SAME defect shape SIX times: a grading rule present on one
path and absent from the other. Every instance was found by a human using the deployed
product. None was found by a gate.

THEREFORE, for any lane that changes grading behaviour — marks, mistake types, departure
handling, the objective clamp, or any prompt rule:

- §0b MUST enumerate ALL SIX SURFACES and state, for each, whether the change reaches it.
  "The file is shared" is NOT an answer; name the call site.
- §5 live-verify MUST name AT LEAST TWO surfaces, and one of them must be on the path the
  defect was NOT reported on.
- A lane that verifies one surface returns PARTIAL, never PASS.
- A spec whose allowlist reaches only the file where the defect was FOUND, rather than
  every file where the BEHAVIOUR lives, is defective. Report it rather than building it.

Scoping a fix to where a defect was observed is how a defect stays live on five surfaces
while its PR is green.

---

## 5. Product Doctrine — Never Violate

- No fake data — no invented progress, accuracy, MI insights, weak areas, or premium status
- No guest mode — /browse is inspection only; no fake learner session
- No fake payment — Premium comes only from a server-verified Razorpay payment (`grantPass`) or an admin grant; never from client UI
- Trials — a new account's 7-day trial starts once at sign-up via `activateTrial` (owner ruling 2026-09-30, TRIAL-ON-SIGNUP-1) or by an explicit student tap; never on login, reload or mount
- Auth is Firebase-only (Google + Email/Password + Phone). Clerk was fully removed in the auth migration (PR-1..PR-3). Firestore is keyed on Firebase uid; admin routes authorize via ADMIN_FIREBASE_UIDS.
- Safe redirects always — reject any external URL in redirect params
- Visual grammar — deep navy, soft white, green accent, calm premium CBSE cockpit feel
- Honest empty states — if data is thin, show honest empty state, never invent content
- MockBuilder is retired — un-routed from the live product (code kept, tagged for PR-G deletion). Mistake Intelligence serves its purpose.
- Mistake Intelligence is the soul of the product and renders CONTEXTUALLY on every surface — every grading surface's scorecard, Me/Progress, the Practice hub, Worksheet, Home, the tutor and the desktop sidebar. The ONE exception: the Topic Hub page body stays MI-free.
  (Owner ruling 3 Aug 2026, re-confirmed 20 Oct 2026. The old "navy-sidebar chrome ONLY" wording came from the Topic Hub rebuild #270/#271 and was stale.)
- Before generating or extracting ANY content, re-read `scripts/src/syllabusGuard.ts` and copy the EXACT banned keywords into the work — never from memory. Topics and sub-topics deleted from the 2026-27 syllabus must never appear in question banks or topic lists.
  - ⚠ **The guard bans SUB-TOPICS, not chapters.** It matches the `subtopic:` field value — exact, full-string — and has no concept of a banned topicKey or filename. **`Heredity`, `Mendel's contribution`, `Laws of Inheritance` and `Sex Determination` are RETAINED and board-assessed for 2026-27**; it is the **Evolution** sub-topics that are excluded. **A filename that looks like a doctrine violation (`heredity.pack1.ts`) is not one.** `syllabusGuard.ts` is 2026-27 (`year: "2026-27"`, from the official CBSE PDFs).

---

## 6. Validation — Run After Every Edit

This repo is a **pnpm workspace** — `npm install` is blocked by a root `preinstall`
guard, and `scripts/` uses pnpm `catalog:` refs that only pnpm resolves. Use pnpm
(via `corepack pnpm` if pnpm is not on PATH). Install once with
`corepack pnpm install --frozen-lockfile`.

Always run these gates before reporting done:

```bash
# TypeScript typecheck (lazytopper app — bare `tsc --noEmit` has given false-greens)
cd lazytopper
npx tsc -p tsconfig.app.json --noEmit

# Production build (Vite; base "/" in vite.config.ts — no env vars needed. Corrected 2026-10-20:
# this line said base "/app/" was hardcoded; [FU-CLAUDEMD-VITE-BASE], CLOSED)
pnpm run build
node scripts/verify-production-build.mjs        # post-build bundle verifier

# Content + scope guards (lazytopper)
pnpm run check:mojibake
pnpm run scope:guard --mode product             # or --mode mixed; works post-#192

# Root guard matrix — the authoritative list is the "test:matrix:all" script in
# scripts/package.json: syllabus, deletion, reproduction, ops, practice-set,
# ai-tier-content-integrity, premise-ledger. That set GROWS (premise-ledger was missing
# from this comment for several waves) — read the list there, and read the totals off
# YOUR OWN run, never from this comment.
cd ../scripts
pnpm run test:matrix:all

# lazytopper ops matrix — a long && chain in lazytopper/package.json "test:matrix:all",
# far longer than the six names this comment used to list (bank-health, weightage-mix,
# canonical-gen, trig-retire, llm-path, bsre were only the FIRST SIX of it). Read the
# chain in package.json rather than trusting any list written here.
cd ../lazytopper
pnpm run test:matrix:all

# Diff hygiene
cd ..
git diff --check
git diff --name-only origin/base/approved-thru-437
```

NOTE — there are TWO `test:matrix:all` scripts: the root `scripts/` guard matrix and the
`lazytopper/` ops-checks matrix. Run BOTH; they are different.

**READ THE TOTALS OFF YOUR OWN RUN. Never quote a figure from this file as if it were the
current value.** The matrix GROWS, so any number written here is a derived value with
nothing re-checking it. This very paragraph has now gone stale TWICE in the same way: it
said "5-suite" for several waves after that stopped being true, was corrected to "SIX
suites / 190 checks as of 2026-07-28", and by 2026-09-07 that correction was itself wrong
in three separate respects.

A figure below is only ever a DATED READING, anchored to a SHA so a later reader can tell
STALENESS from DISAGREEMENT:

    root `scripts` test:matrix:all — measured 2026-09-07 at 86768e9d:
      7 test FILES invoked · `# suites 30` · `# tests 206` · `# fail 0` · `# skipped 0`

⚠ THE WORD "SUITES" IS THE TRAP THAT MADE THE OLD FIGURE WRONG, and it will catch you too.
"SIX suites" was counting test FILES. `node --test` prints its own `# suites` line, which
counts `describe()` BLOCKS — 30 of them. Those are two different questions with two
different answers, and a reading that is right about one is wrong about the other. So say
WHICH you measured and quote the counter line verbatim. By the same token, a project-memory
note recording "202 checks" does not contradict 206: it is an older reading (2026-08-13) of
the same growing number.

`.github/workflows/quality-gate.yml` takes the stricter line against this exact failure
mode — its root-matrix step deliberately records NO count at all, and the docs-lane
acceptance suite asserts it stays that way (`[FU-CI-WORKFLOW-STALE-MATRIX-COUNT]`). Treat
the reading above the way that comment intends: a count belongs in a RUN LOG, and the only
thing that really belongs here is the instruction to go read one.

NOTE — `tsc -p tsconfig.app.json --noEmit` above **EXCLUDES test files**. CI runs a
SECOND, independent step, `pnpm --filter lazytopper run typecheck:test`
(`tsconfig.test.json`). A type error in any `.test.ts(x)` is GREEN locally and RED in
CI, so BOTH configs belong in your local set. See `[FU-TYPECHECK-TEST-SEPARATE-GATE]`.

The production build (`vite build`) is pinned to linux-x64 by default (the CI linux runner /
GitHub Codespaces; non-linux platform binaries are stripped in `pnpm-workspace.yaml`), and it
is gated by CI on linux (see §6a). The other gates above run on any platform.

CORRECTED 2026-08-09 (owner ruling D4, Wave ME-A). This paragraph previously read "Windows
dev boxes cannot run it locally". THAT WAS WRONG. Three lanes ran `vite build` locally on
Windows during Wave ME-A (exit 0 in 15.91s). The stripping in `pnpm-workspace.yaml` removes
the binary; it does not make the build unrunnable.

HOW — reproduce it, do not rediscover it. Drop `@rollup/rollup-win32-x64-msvc@4.59.0` into:

    node_modules/.pnpm/rollup@4.59.0/node_modules/@rollup/

(match the rollup version in the path to the one actually installed). The build then runs
locally like any other gate.

WHY THIS MATTERS ENOUGH TO CORRECT. As written, this paragraph discouraged the single
strongest form of `MOUNT != LIVE` proof available: A TEST PROVES THE CODE WORKS; A CHUNK
PROVES IT SHIPS. Citing a component's emitted `assets/*.js` chunk alongside its test count
closes a gap no test can — a component can pass every test while being unreachable from the
bundle graph. Wave ME-A used exactly this to prove `expectedMarks` is tree-shaken and dormant
(`"legacy-fuzzy"` present in `assets/predictionCore-*.js`; `expectedMarks` / `marksBasis` /
`canonical-topic` / `canonical-strict` absent from every `assets/*.js`) — a fact no test in
the repo could have established. See `[FU-WINDOWS-BUILD-RUNS-WITH-ROLLUP-BINARY]` (CLOSED).

Report each result explicitly: PASS or FAIL with details.
If any step fails: STOP. Do not proceed to commit. Report to owner.

Static gates are necessary but NOT sufficient — tsc/matrix/build pass whether or not
the live path works. Any change touching a live round-trip (auth, grading, persistence,
routing/filtering, the tutor) requires ONE real live owner execution before "done".
Flag such changes in your report as needing live-verify.

---

## 6a. CI — Active Quality Gate

CI is **active**: `.github/workflows/quality-gate.yml` (repo ROOT — the only place GitHub
registers workflows) runs on every PR targeting `base/approved-thru-437` and on push to
that branch. On a linux runner it installs the workspace with pnpm and gates the full bar:
the root `scripts` `test:matrix:all` (count grows over time — verify, don't hardcode), then lazytopper `check:mojibake`, `build`,
and lazytopper `test:matrix:all`. A red CI run blocks merge.

`scope:guard` is intentionally NOT wired into CI — it inspects the LOCAL working-tree diff
(staged / unstaged / untracked files), so on a clean CI checkout there is nothing for it
to classify (false-PASS). It remains a **local** pre-commit gate (run it before committing,
as in §6). The human merge gate is retained — CI does NOT auto-merge product PRs.

---

## 7. Forbidden Patterns — Never Introduce

- No `console.log` left in production code
- No hardcoded `/app/` route prefixes in source
- No `Math.random()` for any user-facing data
- No `localStorage` writes for premium/trial state
- No inline `style={{}}` objects in new components (use CSS classes)
- No direct Firestore writes without auth check
- No API keys or tokens in source files
- Marks buckets ("1"/"23"/"5"/"4") FUSE 2-and-3-mark questions and cannot isolate a
  single mark value. For exact mark-range filtering (e.g. a concept's 3–5 band), filter
  by the actual numeric `q.marks`, never the coarse buckets.

---

## 8. Git Discipline

- Never commit directly to `base/approved-thru-437`
- Always create a feature branch from the verified base SHA
- Branch naming: `feat/desktop-pr-[id]-[short-description]` for product PRs
- Branch naming: `docs/post-pr-[number]-[short-description]` for docs PRs
- One PR per stage — never bundle two stages into one PR
- Docs-only PRs must contain zero product file changes
- Product PRs must contain zero handoff doc changes

---

## 9. Reporting Rules

- Save all reports longer than 30 lines to: `C:\Users\Chetan\OneDrive\Desktop\diff\`
- File naming: `report-[taskname]-[YYYY-MM-DD].md`
- Every report must include:
  - Current branch and HEAD SHA
  - Files changed (list)
  - Validation results (tsc, build, verifier, git diff --check)
  - Forbidden file check result
  - VERDICT: PASS / PASS-WITH-FOLLOW-UP / HOLD

---

## 10. Handoff Update Rule

**ONCE A DAY, after the day's merges** (owner ruling 2026-10-19), ONE docs-only handoff PR records
every PR merged that day. It replaces the earlier rule ("after every merged PR, a docs-only handoff
update must be created before starting the next product PR"). **Why:** one docs PR per merged PR
cost a full CI run each, and the per-PR rule blocked the next product PR on a docs round-trip; one
daily PR keeps the record complete with fewer CI runs. Product PRs may merge back to back during the
day; the daily docs PR names each of them (merge SHA, what moved) and re-derives the trunk tip at
writing. A day with no merges needs no docs PR.
Update these **SEVEN** files in `handoff/`:
- `CURRENT_STATE.md` — update SHA, stage, PR state
- `NEXT_ACTION.md` — update next task and doctrine
- `SESSION_LOG.md` — prepend new entry at the TOP (newest-first)
- `IMPLEMENTATION_ROADMAP.md` — mark completed stage
- `OPEN_QUESTIONS_AND_FOLLOWUPS.md` — add any new follow-ups
- `SURFACE_TRACKER.md` — flip cells for any surface this PR moved; if scope was discovered, log it in `DECISION_LOG` + the tracker's §2a and set that surface's Scope to Settling; if none moved, state so
- `DECISION_LOG.md` — record every decision this wave made, **with its reason**. ⚠ **THIS FILE WAS MISSING FROM THIS LIST UNTIL 2026-08-25, WHICH MADE THIS SECTION INTERNALLY INCONSISTENT: the `SURFACE_TRACKER.md` bullet above directs you to "log it in `DECISION_LOG`" while the list omitted the file itself.** Five separate lanes raised it. `[FU-CLAUDEMD-S10-OMITS-DECISION-LOG]` — CLOSED.

Never append SESSION_LOG entries at the bottom — always prepend at the top.

---

## 11. Output Paths

- Long reports: `C:\Users\Chetan\OneDrive\Desktop\diff\`
- Screenshots: `docs/screenshots/` (if capturing)
- Never write output files into `lazytopper/src/` or `handoff/`

---

## 12. GitHub MCP Usage

GitHub MCP is available for:
- Verifying live branch SHA after push
- Reading PR diff after push, before merge
- Confirming forbidden files were not touched on remote
- Reading handoff files from `base/approved-thru-437`

Use GitHub MCP for verification only — never for direct commits or merges.
All commits and pushes go through local git commands confirmed by owner.

---

## 13. CBSE Content Doctrine — Step Marking

When extracting or authoring questions, populate `solutionSteps` to match the
official CBSE 2026-27 step-marking scheme. The OLD doctrine "A=2, B=3, C=4,
D=5, E=4 steps" was wrong — Section A is a 1-mark item and earns 1 step.

CBSE 2026-27 paper pattern (verified, cbseacademic.nic.in): ~50% competency-based /
20% MCQ / 30% short-and-long answer. Question generation for mocks/worksheets should
represent the competency proportion, not just section/marks counts.

solutionSteps minimums — aligned with official CBSE 2026-27 step-marking scheme:
  Section A (1mk MCQ/AR):  1 step  — correct answer + brief justification
                                      (MCQ: why correct option; AR: why assertion/reason true/false)
  Section B (2mk VSA):     2 steps — formula/approach + substitution/working + answer with unit
  Section C (3mk SA):      3 steps — given+formula + substitution + intermediate working + final answer+unit
  Section D (5mk LA):      5 steps — define/setup + formulate + simplify + solve + conclude with units
  Section E (4mk case):    4 steps — Part(i) answer [1mk] + Part(ii) answer [1mk] +
                                      Part(iii) working [1mk] + Part(iii) final answer [1mk]

CBSE step-marking principles (source: official CBSE OSM guide, cbseacademic.nic.in 2026-27):
- Half-mark steps are real: stating the correct formula alone earns 0.5mk even if the
  rest is wrong.
- Error carried forward: if a step has a calculation error but subsequent steps follow
  correct method from that value, full marks are awarded for those subsequent steps.
- SI units mandatory: a final numerical answer without unit loses 0.5mk.
- Science keywords: exact CBSE technical term required (e.g. oesophagus not food pipe).
- Science chemistry: balanced equation earns 0.5mk; state symbols/catalyst earns 0.5mk
  — store these as two separate `solutionSteps` entries.
- Science diagrams: label as Step "Diagram: [description]"; accuracy and labels are
  separately marked — store as two `solutionSteps` entries if both are required.

Mistake-type ruler — the type describes the ERROR, not its consequence:
- COPIED wrongly from the student's own earlier line -> `silly`, whether or not it is
  later corrected.
- PERFORMED wrongly (arithmetic; a middle-term split whose parts do not sum) ->
  `calculation`.
- A method or principle NOT UNDERSTOOD -> `conceptual`.
- CBSE format only (state symbols, units, labels, structure) -> `presentation`. Anything
  that changes whether the chemistry or mathematics is RIGHT is not presentation.
- Tell-tale: if the student's later steps prove they know the method, it is NOT conceptual.

MI groups (owner ruling 13 Dec 2026, MI-FIX-1): `calculation` + `silly` = CARELESS; `presentation` = EXAM TECHNIQUE (its own group);
only `conceptual` is a WEAKNESS and feeds weak areas. Not-attempted is never a mistake. Class 12 MI comes later.

Objective invariant — an MCQ or 1-mark objective question scores 0 or FULL on the ANSWER
ALONE. No step marking, as in a real CBSE exam. Uploaded working is analysed ONLY to
classify the mistake type for Mistake Intelligence; it must NEVER change the mark, in
either direction — it may not destroy a right answer nor rescue a wrong one.
