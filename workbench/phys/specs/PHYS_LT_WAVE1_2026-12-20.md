# PHYS-LT wave 1 — LazyTopper-authored Class 12 Physics rows (coordinator brief)

Trunk: re-derive `git ls-remote https://github.com/chetan-anand-hub/lazytopper-production base/approved-thru-437` (#2206 PHYS-AUTHORED-INFRA-1 merged at 27ddc31). Get the tree via `gh api` tarball or codeload into /home/claude/lt-trunk-<lane>/ (read-only; NO git commits, NO PR).

READ FIRST, IN FULL: lazytopper/scripts/c12phys/AUTHORING_LANE_SPEC.md and lazytopper/src/data/questionBanks/class12/physics/AUTHORING_RULES.md, the syllabus files (class12Physics.ts, class12PhysicsBanned.ts), and CLAUDE.md §13 (step minimums, mistake rules). Those win over anything here.

Coordinator rulings:
- Total authored target 2,200 rows. Get per-chapter/section quotas with `node lazytopper/scripts/c12phys/authored.mjs quotas 2200`, then DOUBLE the section-D (4-mark case-study) quota per chapter (take the extra from section A).
- CBQ (isCompetencyBased true, honest by the strict rubric: novel situation / data / graph / experiment / case) >= 55% of your rows, and >= 70% of B/C/E rows.
- No standard derivations ("derive / obtain an expression" is refused by the generator).
- No provenance fields (no modelledOn).
- Never copy an official question: read the official rows for your chapters first, from the bank on trunk AND /home/claude/phys-src/off/*/rows.json AND /home/claude/phys-src/rows-ncert/ (if present). Changing one number or the units is still a copy.
- Every number in your question must give a physically sensible, exactly-checked answer; compute each finalAnswer with python, not in your head.
- MCQ keys balanced across A-D (the key-balance guard checks it).
- Figures: question figures as the row's own figureSvg (simple clean SVG); solution diagrams as solutionFigure specs per the rules.

Output: /home/claude/phys-src/lt/<LANE>/rows.json (array of rows), saving after every 20 rows. After each 40 rows run candidate mode: `C12P_AUTHORED_ROWS=/home/claude/phys-src/lt/<LANE>/rows.json` with the authoredOriginality + authoredKeyBalance guard tests in the trunk copy (pnpm install there if needed, `corepack pnpm`), AND `node lazytopper/scripts/c12phys/authored.mjs` validation; fix or drop every refused row. Log dropped/rewritten rows in /home/claude/phys-src/lt/<LANE>/LOG.md.

Batch size for this lane run: write until you have the lesser of (your chapters' full quota) and 150 rows, all passing. Then stop and report <= 6 lines: rows per chapter/section, CBQ %, guard results, anything doubtful. A resume lane will continue from your LOG.md.
