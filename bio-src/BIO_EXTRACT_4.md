# BIO-EXTRACT-4: board papers 2024 and 2023 (set 1) and compartment papers 2024, 2025, 2026 (set 1) -> Biology rows (JSON only, no repo change)
Same method, checks and report as `/home/claude/briefs/BIO_EXTRACT_2.md`; contract `/home/claude/bio-src/EXTRACTION_CONTRACT.md`. Worktree to run the generator from: `/home/claude/wt/bio-ingest-1`
(never leave a changed file; pass `--boxes` a scratch copy, the generator writes to its boxes file).
Papers under `/mnt/user-data/uploads/cbse-11-12/5-cbse-board-papers-class-12/Biology/`: 2024 (57-1-1, 57-2-1, 57-3-1, 57-4-1, 57-5-1; the folder has `57_5_1` and `57-5-1`: find out which one the scheme
belongs to, and say what the other is), 2023 (57-1-1, 57-3-1, 57-5-1), `2024-COMPTT`, `2025-COMPTT` (57-S-1), `2026-COMPTT` (57-7-1). English only. 2023 may have a different pattern: check what it prints.
- Output: `/home/claude/bio-src/rows_board2/bio_pyq_<year>[_comptt]_<set>_rows.json` (NEW folder; touch no other rows folder). Boxes `work/boxes_board2.json`, crops `work/board2_figs/`, question PDFs in `pdf/` by the contract's names.
- **Do not trust the text layer.** In the last batch it silently dropped first and last lines, the first "(a)" or "(i)", an "OR", and a whole DNA strand, and glued the next question on. So render EVERY page
  and compare every stem, option, table and OR part with the image before you save the paper. This is the main quality check.
- Figure descriptions must not give away the answer (last time band names did).
- Mark splits follow the scheme; where it prints one total for several points, say so in `notes`.
- An A-R whose R is true but hardly explains A, keyed A: keep the key, flag `key-doubtful`.
