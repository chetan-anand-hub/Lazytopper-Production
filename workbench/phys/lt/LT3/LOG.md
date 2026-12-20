# PHYS-LT-3 log (EMW, ROP, WOP) - 20 Dec 2026

Trunk 27ddc31 (tarball in /home/claude/lt-trunk-LT3). Rows: /home/claude/phys-src/lt/LT3/rows.json (150 rows, ids C12P-LT-EMW-001..025, ROP-001..083, WOP-001..042; next free: EMW-026, ROP-084, WOP-043).
Figures: figs/ (EMW-snapshot-wave, ROP-lens-mirror-bench, ROP-prism-i40, WOP-double-slit-setup). Generator scripts: gen/*.py (build.py regenerates rows.json).

Per chapter/section (A,B,C,D-case,E): EMW 11,4,5,3,2 | ROP 35,13,18,10,7 | WOP 18,6,9,5,4. D quota doubled as ruled.
CBQ 90/150 = 60%; B/C/E 50/68 = 73.5%. All 17 IN sub-topics covered. MCQ/AR keys A17 B15 C16 D16.
Candidate mode (authoredOriginality + authoredKeyBalance): pass, with a local NCERT/Exemplar reference fixture built from /home/claude/phys-src/rows-ncert (125 entries) in the trunk copy (not committed anywhere).

## Rewritten after guard flags (all numbers changed, set-up kept or changed)
- ROP-014 (concave surface) ~ PYQ-2025-55-6-1-18B data-1: n 1.5->1.6, R 12->15, u 36->40.
- ROP-024 (unknown lens in contact) ~ APQ S2-32B data-scaled: f1 15->24, u 30->60, v 60->90.
- ROP-032 (simple microscope) ~ NCERT ex-26 / PYQ 33B / 33A data-1: f 5->3.2 cm, near point 25->20 cm.
- ROP-033 (telescope) ~ PYQ 33B data-1: fo 2.0->2.4 m, fe 5->4 cm.
- ROP-040 (glass rod end) ~ NCERT ex-31 / PYQ 18B data-1: n 1.5->1.6, R 4->6, u 30->40.
- ROP-048 (mirror vs lens light gathering) ~ PYQ 33B data-1: 5.0 m/1.0 m -> 3.0 m/0.50 m.
- ROP-056 (fish bowl) ~ ROP-055 data (own row): R 15->12, fish offset 5.0->4.5.
- ROP-057 (convex lens diagram) ~ NCERT ex-8 data-1: f 12->16, u 20->28.
- ROP-065 (microscope separation) ~ NCERT ex-12 data-1 (same fo/fe): fo 0.80->0.60, fe 2.5->3.0, separation 12->13.
- ROP-070 (glass sphere) ~ NCERT eg-3 / CFPQ2-162 / APQ S2-32B (1:2:3 and 1:4:2 length patterns): R,u,diameter now 8, 28, 16.
- ROP-074 (prism case, thin prism) ~ EXEMP 9-mcq1-1: thin prism angle 5.0 -> 4.0 deg.
- WOP-011 (fringe width) ~ PYQ 33B data-1: D 1.5 -> 1.8 m.
Replaced (to lift CBQ share, not guard flags): ROP-037 (time-of-flight n), ROP-042 (identify lens from m=0.5), ROP-043 (design for m=-4 with +5 D), ROP-044 (lens added to camera lens), EMW-013 (quarter-wave aerials 900 MHz vs FM), WOP-021 (interferometer readings).
No row dropped. No allowlist requests.

## Doubtful / for the blind-solve pass
- Numbers computed in Python from the formulas in each solution; no independent second solve yet.
- ROP-077, 079: sign-convention heavy (convex mirror, lens-mirror-lens); ROP-079 final image 12.5 cm left of lens, m=+0.5.
- ROP-049/057/077 are the three ray-diagram rows (solutionFigure lists every ray and its arrows); WOP-042 sketch row has a graph spec.
- Single-slit rows kept qualitative (scaling and ratios only; no 2*lambda*D/a).
- The rowsToTs.mjs bank write (step 2) was not run; candidate-mode generator checks passed.
