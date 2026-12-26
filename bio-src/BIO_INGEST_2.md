# BIO-INGEST-2: put all new Biology questions into the bank (start when the 2019 proof fixes are applied and both authors' batch-2 branches are pushed)
Base: new branch feat/desktop-pr-bio-ingest-2 from origin/feat/desktop-pr-bio-cases-1 (it holds grader-1 rows, figures, case splits). Merge feat/desktop-pr-bio-author-1 and author-2.
1. Regenerate from: rows, rows_board, rows_board2, rows_ncert, rows_board3, rows_board4, author rows; boxes_board3, boxes_board4 + boxes_board4b. The fixes are already in the raw files: never run apply_fixes.py again. No row already in the bank may change or vanish except where a fix file says so: list every difference.
2. Repeats: use work/b4/repeats.json + repeats_b.json to add years asked (`alsoIn`).
3. Bind question figures and registry entries for new rows; solution drawings: reuse existing drawings for new "Diagram:" rows, list those that need new ones (do not draw).
4. False alarm: PYQ-2026-57-4-3-24 "Draw a figure" is not a missing printed figure.
5. No student-facing step may say "official key" or "the scheme".
6. Report per chapter: rows, distinct questions (A/B pair = 1), CBQ share, pinnable, and how many full papers the pinnable supply can carry (39 CBQ marks, 2 figure rows, 2 drawing rows, case slots).
Tests: Biology bank, registry, orphan guards, both type checks, mojibake, Vite build entry size. --maxWorkers=1. Commit, push, no PR.
