# BIO-INFRA-1: Class 12 Biology (044) question-bank infrastructure + first official rows

**Goal.** Do for Biology exactly what #2200 (PHYS-INFRA-1, merge cb737fa4) did for Physics, by reusing its code. Dark: no served file imports
the bank, no paper, no product page, no price, no grading change. Read CLAUDE.md sections 4, 5, 6, 7, 13 and the #2200 body first
(`gh api repos/chetan-anand-hub/Lazytopper-Production/pulls/2200 --jq .body`). Read only what you need.

**Setup.** Worktree `/home/claude/wt/bio-infra-1`, branch `feat/desktop-pr-bio-infra-1` from fresh `origin/base/approved-thru-437`;
`corepack pnpm install --frozen-lockfile --prefer-offline`. Check `git branch --show-current` before every commit. Never edit
`/home/claude/lazytopper-production` (another task is on it) or any other worktree. Do not install worktrees on the owner's laptop.

**Verified facts (from the official PDFs, read 26 Dec; re-check against the files).** Sources under `/mnt/user-data/uploads/cbse-11-12/`:
- Syllabus `1-cbse-syllabus-2026-27/Biology_SecP2_2026-27.pdf` p.9-11. Units and marks: VI Reproduction 16 (ch 1-3) · VII Genetics and
  Evolution 20 (ch 4-6) · VIII Biology and Human Welfare 12 (ch 7-8) · IX Biotechnology 12 (ch 9-10) · X Ecology 10 (ch 11-13). 13 chapters.
  "Environmental Issues" is formative only: OUT of every paper. Evolution, sex determination and heredity are IN for Class 12:
  the Class 10 syllabus guard does not apply here and must not be edited.
- Pattern (SQP 2026-27 and board 57/1/1 of 2026): 33 questions, 70 marks, 3 h. A 12 MCQ + 4 A-R (1), B 5x2, C 7x3, D 2 CASE x4, E 3 LONG x5.
  Same shape as Physics and Chemistry: rows are stored with the repo's slot letters, printed letters are mapped back.

**Build**
1. `src/curriculum/class12Biology.ts` + `class12BiologyBanned.ts`: 13 chapters, IN sub-topics from the syllabus text with page cites; the banned list
   is the older-syllabus topics the 2026-27 text does not name (say for each what supports it). Topic keys `c12-bio-<slug>`; row ids `C12B-…`
   (check `C12B-` is free; if not, choose the nearest free prefix and say so).
2. `scripts/c12bio/`: a generator that REUSES the Physics one (share code by import or a small common module; do not fork 1,000 lines if a parameter
   will do, and do not change any Physics or Chemistry output byte). Same contract: refuse-on-change, section by contents, marks add up,
   IN sub-topic, duplicate merge, R3 diagram step, R5 figure bound, provenance (`sourcePaper`, `keyNote`), minutes.
3. `src/data/questionBanks/class12/biology/**`: bank, index, chapters, README, guards and tests, as Physics. Owner authorisation for this folder and
   for figure bindings under `src/data/figures/` + `public/figures/c12-bio/`: "we start building biology test series" (26 Dec 2026). No other
   file under `src/data/`. No globally forbidden file (CLAUDE.md section 4).
4. **First rows:** transcribe SQP 2026-27, 2025-26, 2024-25 and 2023-24 with their marking schemes: question text verbatim, steps from the official
   scheme with `[N mark]` prefixes. Every question figure is cropped from the official PDF and checked by eye on a contact sheet. A question that
   says "draw" gets a `Diagram:` step and, where the scheme pays labels separately, a `Labels:` step, plus `solutionFigureSpec` naming the
   NCERT figure. Honest CBQ labels by Content Standard R2 (application, data, graph, passage, case = yes; recall, NCERT definition = no).
5. `CBQ_REPORT.md`: CBQ marks per paper, and the capacity estimate for 50 papers at a floor of 39 of 70 CBQ marks and 2 diagram questions each.
6. `/home/claude/bio-src/EXTRACTION_CONTRACT.md`: one page another worker can follow to deliver rows for a board paper or booklet in one JSON file
   (fields, id pattern, Biology-specific rules: diagram and label steps, exact NCERT terms, genetic crosses and pedigrees written so they can be
   checked), with 3 example rows from your SQP work.

**Biology traps.** Species names keep their case and are never "corrected"; ratios and crosses stay exact; a key that is wrong or disputed is not
silently changed: store the right answer with `keyNote` saying the official key differs. Never invent a question, a mark or a source.

**Checks (local):** `tsc -p tsconfig.app.json`, `typecheck:test`, vitest for the biology + physics + chemistry banks, registry, noOrphans; root
`scripts` test:matrix:all; mojibake; scope guard (mixed); `git diff --check`. The full suite runs once, in CI. New clock-reading tests go in the
date-sensitive list. At most one heavy job at a time (8 GB machine).

**Deliver:** one push, one DRAFT PR (REST only: `gh api repos/chetan-anand-hub/Lazytopper-Production/pulls -X POST -F draft=true …`), body like #2200.
Do not merge. Stop and report instead of guessing if a fact above is false. Report in at most 35 lines: rows per chapter and section, CBQ share,
figures bound, rows left out and why, what you did not check, what the extraction lanes need.
