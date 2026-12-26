# BIO-INGEST-2: put all new Biology questions into the bank (start when the 2019 proof fixes are applied and both authors' batch-2 branches are pushed)
Base: new branch feat/desktop-pr-bio-ingest-2 from origin/feat/desktop-pr-bio-cases-1 (it holds grader-1 rows, figures, case splits). Merge feat/desktop-pr-bio-author-1 and author-2.
1. Regenerate from: rows, rows_board, rows_board2, rows_ncert, rows_board3, rows_board4, author rows; boxes_board3, boxes_board4 + boxes_board4b. The fixes are already in the raw files: never run apply_fixes.py again. No row already in the bank may change or vanish except where a fix file says so: list every difference.
2. Repeats: use work/b4/repeats.json + repeats_b.json to add years asked (`alsoIn`).
3. Bind question figures and registry entries for new rows; solution drawings: reuse existing drawings for new "Diagram:" rows, list those that need new ones (do not draw).
4. False alarm: PYQ-2026-57-4-3-24 "Draw a figure" is not a missing printed figure.
5. No student-facing step may say "official key" or "the scheme".
6. Report per chapter: rows, distinct questions (A/B pair = 1), CBQ share, pinnable, and how many full papers the pinnable supply can carry (39 CBQ marks, 2 figure rows, 2 drawing rows, case slots).
Tests: Biology bank, registry, orphan guards, both type checks, mojibake, Vite build entry size. --maxWorkers=1. Commit, push, no PR.

## Update 26 Dec evening (overrides the start condition above)
- 2019 fixes are applied (70 of 70, once). Start NOW with the CBSE rows. Take author rows from the tips of origin/feat/desktop-pr-bio-author-1 and author-2 as a LAST, repeatable step (one command that regenerates index.ts, figure manifest, class12BiologyFigureVisuals.ts and the CBQ report; never hand-merge those). Both authors are still writing, so it will be run again later.
- Reprints: work/proof_board4_reprints_unmerged.json. The 34 same-question same-marks pairs: compare each pair yourself (options, figure, answer), then add `duplicateOf`. For pairs resting on pictures, open both crops first. The 9 with different marks stay separate rows but must never share a paper (use the family mechanism if it allows, else list them). The 6 near ones: judge and list.
- 57-5-1 Q4 (2019, "following karyotype"): the printed question really has no figure. Check the page, then clear `requiresDiagram` for that ONE row with a named per-row exception and a reason. Do not loosen FIGURE_REF and do not reword CBSE's text.
- Do not edit the raw rows folders, any other worktree, or the author branches. Own worktree /home/claude/wt/bio-ingest-2, private scratch folder. No live AI calls. No PR, no merge.
- Report under 30 lines, with the per-chapter table saved to work/ingest2_report.md.
