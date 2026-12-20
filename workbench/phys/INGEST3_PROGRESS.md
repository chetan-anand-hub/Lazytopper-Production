# PHYS-INGEST-3 progress (20 Dec 2026)

Branch lane/phys-ingest-3 (pushed). Bank 1488 -> 3507 (2019 new rows). All CLAUDE.md §6 gates green on the branch.

## Done
- All off/A-F rows ingested via /home/claude/pi3/prep.py (rulings in /home/claude/pi3/fixes.json, log prep_log.json) ->
  per-paper rows files /home/claude/pi3/in-off; generator run:
  node lazytopper/scripts/c12phys/rowsToTs.mjs /home/claude/pi3/in-base /home/claude/pi3/in-off --src-root /home/claude/pi3/srcroot --force
  (--force is needed: 9 existing rows gain alsoIn only; verified no other change to the 1488 committed rows).
- Sub-topic aliases (1121 new) by /home/claude/pi3/mapsub.py; reprints.json by mkreprints.py.
- Figure crops: 213 rows with boxes reviewed by eye from contact sheets (bilingual duplicates dropped, wrong/extra crops removed, text trimmed).

## Left (resume lane)
1. 75 rows have NO crop (reviewed: true, figures: []) and are practice-only (pinNote figure-missing). Most are on SCANNED QPs
   (no text layer: 2022 55/3/1, 55/5/1; 2023 55/2/1, 55/5/x; 2024 55/4/x, 55/5/1; 2025 55/1/x, 55/2/x) or bilingual pages where the stem
   match failed. For each: python3 -W ignore /home/claude/pi3/grid.py <QP pdf name> <page> /tmp/g.png [y0 y1]  (50 pt grid), read the bbox,
   put it in /home/claude/pi3/boxops.json as {"<id>": {"set": [[page, [x0,y0,x1,y1]]]}}, run python3 boxfix.py, then rerun the generator.
   Rough OCR proposals for the scanned ones: /home/claude/pi3/scanboxes.json (sheets in pi3/sheets/s_*.png) - mostly need manual boxes.
   Rows: C12P-PYQ-2018-55-1-07A, C12P-PYQ-2019-55-1-2-13, C12P-PYQ-2019-55-2-1-25B, C12P-PYQ-2019-55-3-2-13, C12P-PYQ-2019-55-3-3-09, C12P-PYQ-2019-55-4-1-25A, C12P-PYQ-2019-55-4-2-13, C12P-PYQ-2020-55-1-1-36B, C12P-PYQ-2020-55-2-1-35B, C12P-PYQ-2020-55-2-2-28B, C12P-PYQ-2020-55-2-3-28B, C12P-PYQ-2020-55-3-1-36A, C12P-PYQ-2022-55-3-1-08B, C12P-PYQ-2023-55-2-1-31B, C12P-PYQ-2023-55-2-1-34, C12P-PYQ-2023-55-5-1-10, C12P-PYQ-2023-55-5-1-11, C12P-PYQ-2023-55-5-1-23B, C12P-PYQ-2023-55-5-1-34, C12P-PYQ-2023-55-5-1-35, C12P-PYQ-2023-55-5-2-11, C12P-PYQ-2023-55-5-3-03, C12P-PYQ-2023-55-5-3-22, C12P-PYQ-2023-55-5-3-23A, C12P-PYQ-2023-55-5-3-23B, C12P-PYQ-2023-COMPTT-55-C-1-07, C12P-PYQ-2023-COMPTT-55-C-1-15, C12P-PYQ-2023-COMPTT-55-C-3-23, C12P-PYQ-2024-55-4-1-25, C12P-PYQ-2024-55-4-1-26, C12P-PYQ-2024-55-4-1-30, C12P-PYQ-2024-55-4-1-32B, C12P-PYQ-2024-55-4-2-02, C12P-PYQ-2024-55-4-2-20, C12P-PYQ-2024-55-4-2-25, C12P-PYQ-2024-55-4-2-27, C12P-PYQ-2024-55-4-3-25, C12P-PYQ-2024-55-4-3-26, C12P-PYQ-2024-55-5-1-08, C12P-PYQ-2024-55-5-1-13, C12P-PYQ-2024-55-5-1-30, C12P-PYQ-2024-COMPTT-55-S-1-24B, C12P-PYQ-2024-COMPTT-55-S-1-33B, C12P-PYQ-2025-55-1-1-01, C12P-PYQ-2025-55-1-1-07, C12P-PYQ-2025-55-1-1-11, C12P-PYQ-2025-55-1-1-19, C12P-PYQ-2025-55-1-1-29, C12P-PYQ-2025-55-1-1-30, C12P-PYQ-2025-55-1-1-31B, C12P-PYQ-2025-55-1-1-32A, C12P-PYQ-2025-55-1-2-01, C12P-PYQ-2025-55-1-3-01, C12P-PYQ-2025-55-1-3-23, C12P-PYQ-2025-55-2-1-05, C12P-PYQ-2025-55-2-1-06, C12P-PYQ-2025-55-2-1-17B, C12P-PYQ-2025-55-2-1-19, C12P-PYQ-2025-55-2-1-24, C12P-PYQ-2025-55-2-1-28, C12P-PYQ-2025-55-2-1-29, C12P-PYQ-2025-55-2-1-30, C12P-PYQ-2025-55-2-3-02, C12P-PYQ-2025-55-2-3-05, C12P-PYQ-2025-55-2-3-07, C12P-PYQ-2025-55-4-1-24, C12P-PYQ-2026-55-2-1-25B, C12P-PYQ-2026-55-2-1-27, C12P-PYQ-2026-55-3-2-08, C12P-PYQ-2026-55-4-1-33B, C12P-PYQ-2026-55-5-1-32B, C12P-SQP-2018-19-16B, C12P-SQP-2021-22T1-14, C12P-SQP-2021-22T1-33, C12P-SQP-2021-22T2-12
2. Optional: a few crops keep a line of stem/option text (acceptable, not wrong figures).
3. SQP 2023-24 / 2024-25 gemini rows were never ingested (not in scope); lane F dropped 3 SQP rows as duplicates of them.

## PHYS-INGEST-3b (20 Dec 2026, branch lane/phys-ingest-3b)
- All 75 figure-missing rows resolved: 69 boxed by eye (boxes in /home/claude/pi3/b3/boxes.txt, checked on contact sheets),
  6 have no printed figure (noFigure). Inputs: in-base3b (real copies of in-base, patched) + in-off (prep.py, fixes.json extraRows).
  Generator: node lazytopper/scripts/c12phys/rowsToTs.mjs /home/claude/pi3/in-base3b /home/claude/pi3/in-off --src-root /home/claude/pi3/srcroot --force
- New pinNote syllabus-depth (straight-solenoid B = mu0 n I / H = n I computations). EXEMP-13-mcq1-7 excluded (reactor).
- H ruling: re-included C12P-PYQ-2025-55-4-2-20, C12P-APQ-2021-22T2-05. Lane F: 3 SQP rows ingested (b3/extra_F.json). Lane D: 2022 set 2/3 cases are true duplicates -> reprints only.
