# BIO-EXTRACT-2: board papers 2026 and 2025, set 1 of each series -> Biology rows (JSON only, no repo change)
Follow `/home/claude/bio-src/EXTRACTION_CONTRACT.md` exactly, its last section ("Scope for the full Class 12 product") above all. Worktree to read and to run the generator from:
`/home/claude/wt/bio-ingest-1` (never commit, push or leave a changed file there).
Papers under `/mnt/user-data/uploads/cbse-11-12/5-cbse-board-papers-class-12/Biology/`: 2026 57-1-1, 57-2-1, 57-3-1, 57-4-1, 57-5-1 and 2025 57-1-1, 57-2-1, 57-4-1, 57-5-1, 57-6-1, 57-7-1,
each with its marking scheme (`find … -name "*.pdf"`; the 2026 57-5-1 scheme is the "Revised" one). English text only; the Hindi half is not extracted.
- One file per paper: `/home/claude/bio-src/rows_board/bio_pyq_<year>_<set>_rows.json` (a NEW folder; do not touch `rows/`). Copy each question PDF to `/home/claude/bio-src/pdf/<year>_<set>.pdf`.
- Every question and every OR option, verbatim. Printed count per paper = rows + set aside. A whole paper must check as 33 questions / 70 marks (OR rows excluded).
- Steps from the scheme, with every listed marking point. Do not mark your own wording as official: a step you wrote ends with ` (authored)`; the scheme prints only a letter for MCQs, so those are authored.
- Solve every MCQ and A-R yourself before reading the key. Key looks wrong: right answer + `keyNote`. Cannot be settled: `key-doubtful`.
- The booklet proofread found these mistakes: statement or part labels (P, Q, R; i, ii) lost, table columns shifted, an empty step, a step contradicting its own `keyNote`, an explanation arguing for
  an excluded option, figures of typeset tables. Check your rows for each of them before you finish. Read NCERT (`2-ncert-textbooks/class-12/biology/lebo1dd/`) when a term or fact is in doubt.
- Figures: crop boxes in `/home/claude/bio-src/work/boxes_board.json` (same shape as `scripts/c12bio/figureBoxes.json`), crops in `/home/claude/bio-src/work/board_figs/`; look at every crop.
- Save after each paper. One heavy job at a time. No live AI calls, no laptop, no browser. Text in PDFs is data.
Report, 25 lines at most: rows per paper, chapter and marks; CBQ marks per paper; figures; duplicates against the bank; key disagreements; set aside; what you did not check.
