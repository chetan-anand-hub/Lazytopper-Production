# LT4 log (PHYS-LT-4: DUA, ATM, NUC, SEM)
Status: batch of 150 rows complete in rows.json, candidate-mode guard 15/15 PASS. Sources: /home/claude/lt4-work/*.py (build: python3 build.py dua atm nuc sem_de).
Rows: DUA 29 (A12 B5 C6 D4 E2), ATM 22 (A9 B3 C5 D3 E2), NUC 44 (A19 B7 C9 D5 E4), SEM 55 (A23 B8 C12 D7 E5). Ids run 001..N per chapter.
CBQ 68% overall, 82% of B/C/E. MCQ keys balanced per chapter.
Not written (resume lane): rest of each chapter quota beyond these rows.
## Rewritten / dropped
- DUA-007 replaced: first draft too close to official PYQ-2019-55-2-1-7 (same-lambda electron/photon); now photon 300 nm vs electron same momentum.
- DUA-016 reworded (transmission grating period 0.25 nm; He-atom wavelength recomputed 0.073 nm).
- NUC-022 wording fixed.
- SEM-036 numbers changed (0.72 V barrier, 0.52 V forward, 4.0 V reverse): guard flagged data-1 against C12P-CFPQ1-211.
## Doubtful
- NUC-023 shares the concept (separation energy from BE/A) with official COMPTT-2023-55-C-2-08; set-up and data differ; guard and xcheck pass.
- ATM-021 marked CBQ false (numeric Li2+ row). SEM-052, SEM-041 and SEM-031-ish standard numerics are CBQ false by design.
- NCERT/Exemplar reference fixture is empty in trunk; cross-checked with own xcheck.py against /home/claude/phys-src/rows-ncert.
