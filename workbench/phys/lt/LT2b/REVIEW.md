# REVIEW - lane LT2b (MCM 053-099, MAM 032-064, EMI 032-064, ACC 037-073), 150 rows - examiner + blind solve, 20 Dec 2026

- Backup: `rows.json.pre_review`; original figures: `/home/claude/lt2b-review/figs.pre_review/`.
- Fix script, re-runnable on the backup: `/home/claude/lt2b-review/fix.py`. No builder modules exist for LT2b, so rows.json is the source.
- Trunk: re-derived origin/base/approved-thru-437 = `8909714cb88415285368d88c48431ae6acd6e9fd` (#2207). Fresh copy of that tip: `/home/claude/lt-trunk-LT2b-rev`.
- Fixture: `node lazytopper/scripts/c12phys/authored.mjs reference /home/claude/phys-src/rows-ncert --out <abs path>/__fixtures__/ncertExemplarReference.ts`
  gave **659 entries**. It is byte-identical to the LT2 review's fixture.

## 1. Blind solve (questions-only file `/home/claude/lt2b-review/questions.json`; numbers in python)
- 149/150 matched on my first solve. On ACC-057 I first got 22 000 V. The stored 2200 V is correct (my slip); no change.
- Defects found while solving, all fixed:
  - Two options in one MCQ were identical: MCM-062 (C = D, 18.8 μT), ACC-040 (A = C, 5 V) and ACC-042 (C = D, 0.5 A).
  - EMI-048 had inconsistent data: measured 27.5 μH against 178 μH computed, and the answer called this "close, within 85 %". Now 3.4 mV → 170 μH, about 4 % low (end effects).
  - MAM-063(d) was wrong physics: it said a box round one end of a long magnet is "impossible". Now it asks why the net flux is still zero.
  - Ambiguous A-R "correct explanation" calls. In MAM-034 and ACC-043 the Reason was made a true statement that clearly does not explain A. Keys stay B.
  - Display errors: MCM-078 had a stray minus. In MCM-094(b,d) and MCM-098(a-c) the rounded working showed "1.76 − 1.76" and "1.8 − 1.8". MAM-054/055 used a hyphen as a minus sign.

## 2. Copies found by hand: rewritten to a different situation (the guard flagged none of them)
| Row | Copied | Now |
|---|---|---|
| MCM-053 | APQ-2022-23-06 (equal-KE radius ratio, one particle swapped) | p/d/α through the same p.d.: which two radii are equal (key B) |
| MCM-056 | NCERT Ex 4.8 / Eg 4.8 (field inside a solenoid) | design: least turns per cm for 2.5 mT at ≤ 0.5 A |
| MCM-058 | NCERT Ex 4.7 (force between two parallel wires) | current from a measured repulsion, opposite currents (15 A) |
| MCM-059 | PYQ-2023-55-4-1-17 (A-R: circle vs square loop of the same wire) | A-R: wire re-formed into two turns halves m (key A) |
| MCM-060 | CFPQ1-062 (A-R: KE in a B field) | A-R: equal momenta give equal radii; R false (key C) |
| MCM-063 | APQ-2022-23-26 (another particle through a velocity selector) | E parallel to B: helix of increasing pitch (key C) |
| MCM-067 | PYQ-2025-55-6-1-06 (p and α at the same speed: radii) | same radius: speed ratio 2:1, KE ratio 1:1 |
| MCM-069 | NCERT Eg 4.1 (BIl = mg, find B) | balance reading falls 0.15 g: force direction, I = 0.49 A |
| MCM-085(iii) | Exemplar mcq1-4 (electron along a solenoid's axis) | electron crossing the axis: 1.21 × 10⁻¹⁵ N |
| MCM-086 | PYQ-2026-55-1-1-29 case (radial field; how to raise sensitivity) | case: calibration data → sensitivity, k, voltage sensitivity |
| MCM-095 | PYQ-2025-55-6-1-23 (**loop near a wire**: net force) | bus-bar fault forces: 1600 N m⁻¹, 800 N, ×2500, d ≥ 8 cm |
| MAM-051 | Exemplar vsa-14 (temperature dependence of dia/para/ferro χ) | gadolinium (Tc 293 K) on cold and hot days |
| EMI-040 | CFPQ1-080 (does the induced charge depend on the rate?) | numeric: 0.04 A and 0.01 C (key D) |
| EMI-043(a) | NCERT Ex 6.5 / Eg 6.6 (rod rotating about one end) | pivot off-centre: 1.01 V, 0.25 V, ends differ by 0.75 V |
| EMI-045(b) | Exemplar sa-21 (reciprocity of flux) | reciprocity of emfs (1.25 V) and flux per turn |
| EMI-047 | NCERT Ex 6.4 (loop leaving a field: emf and duration) | loop wider than a 4 cm strip: three stages |
| EMI-052 | NCERT Eg 6.9 (energy as B²Al/2μ₀ with numbers in, rule 6) | design: turns needed to store 0.05 J |
| EMI-055 | NCERT Eg 6.10 (bicycle coil: peak emf) | hand-crank generator: from rms reading to B and speed |
| EMI-058(i) | NCERT Eg 6.6 (emf of a rotating rod or disc) | rotation rate from a measured emf |
| EMI-061 | LT2 EMI-029 (rod pulled by a hanging mass: same five asks, new numbers) | rod coasting to rest: heat 0.45 J, q = 1.5 C, x = 2.25 m |
| EMI-046 | shared the 8 cm side with NCERT Ex 6.4 | 6 cm |
| ACC-040 | LT2 ACC-020 / NCERT Ex 7.8 (V_L at resonance) | L from meter readings at resonance |
| ACC-041 | LT2 ACC-029 (power factor from V, I, P) | energy in 5 h at 60° lag |
| ACC-045 | PYQ-2025-55-7-1-05 (nature of the circuit below/above resonance) | A-R: power factor 1 at resonance (key A) |
| ACC-048(b) | V_L at resonance again | power at resonance, 10 W vs 5 W |
| ACC-049 | NCERT Ex 7.1 + Exemplar vsa-17 | when p exceeds the average (10 ms per cycle), 100 Hz |
| ACC-052(a) | LT2 ACC-013 (rms and f from an expression) | instants v = 155.5 V; time with \|v\| > 155.5 V |
| ACC-053 | PYQ-2025-55-6-1-31A(ii) / NCERT Eg 7.6 (sum of voltages > source) | missing V_L: two roots (80/20 V), pick by lag; pf 0.8 |
| ACC-055 | LT2 ACC-022 (I-f table: same f₀ 500 Hz and R 50 Ω) | vary C at 50 Hz: L = 1.01 H, R = 40 Ω |
| ACC-059 | NCERT Eg 7.8/7.9 + LT2 ACC-021 (same R 40 Ω) | L and C from phase observations at 60 and 100 Hz |
| ACC-060 | LT2 ACC-019 (inductor current at two frequencies) | capacitor table: C = 4.0 μF, 398 Hz |
| ACC-061 | NCERT Eg 7.1 (R, peak V, rms I of a rated appliance) | clamp-meter case: fuse, kWh, zeros per second |
| ACC-067 | NCERT Eg 7.9 / Ex 7.8 / PYQ-2023-55-4-1-28B (resonance: I, P, V_C) | case: radio tuning, 127 pF, 49-434 pF band |
| ACC-068 | LT2 ACC-018 (generator peak/rms/f) | gearing for 50 Hz, area for 230 V |
| ACC-069 | NCERT Eg 7.8/7.9 + LT2 ACC-021 (full LCR numerical) | induction-heater coil: series correction to pf 1 |
| ACC-072 | LT2 ACC-016 / ACC-036 (R, X_L, X_C phasor template) | coil with resistance r = 10 Ω: V_coil 141 V at 81.9° |
| ACC-073 | **lamp-dimming choke** = CFPQ2-115 (bulb + series L) and LT2 ACC-007 | three-voltmeter choke: r = 30 Ω, L = 1.60 H, pf 0.487 |

Borderline rows I kept (two or more independent changes): MCM-061 (inverse of PYQ-2024-55-1-1-06), MCM-070 (vs NCERT Ex 4.10; test data, not construction data), MCM-077 (vs CFPQ2-063; 90°, unequal currents), MCM-090 (vs LT2 MCM-024; smooth rails, new unknowns), MAM-061 (solenoid-core template, worked back from B), ACC-047 (inverse of CFPQ2-113), EMI-034 (adds the force direction to NCERT Eg 6.4), EMI-050 (vs Exemplar la-29/30, a different ask).
The writer's other borderline rows are not copies:
- **tangent-wire loop** (MCM-096): no official match.
- **electrons in a solenoid** (MCM-097): Exemplar mcq1-4 is only the electron moving along the axis.
- **inclined rails** (MCM-099): no official match. Exemplar la-28 is EMI, not a force-balance question.

## 3. Rulings (c)
- Quality factor and sharpness of resonance: none in the batch. ACC-067's comment on V_L = V_C was removed when the row was rewritten, and no row uses half-power points.
- Bar-magnet torque and oscillation: no quantitative row. MCM-064 (A-R) is qualitative.

## 4. Step marks (d) and 3-mark scope
- Every numerical working step in the B, C and E rows now gives the formula its own [½ mark], then [½ mark] for substitution and the answer with its unit. 32 steps were split by script and checked by hand; the other rows were written by hand. MCQ and CASE rows keep one step per part, as the lane spec requires.
- 3-mark rows trimmed to ≤ 2 tasks: MCM-073/075/076/078/079/083, MAM-047/048/049/050/052/053, EMI-049/050/051/053 and ACC-054/056/057/058. Rewritten rows already have two tasks.

## 5. CBQ (strict rubric)
- Before: 104/150 (69 %). After: **88/150 (58.7 %)**. By chapter: MCM 25/47, MAM 21/33, EMI 20/33, ACC 22/37. B/C/E rows: 44/76.
- true → false:
  - MCM-071, 081, 082, 096
  - MAM-045, 049, 061, 064
  - EMI-034, 044
  - ACC-038, 047, 054
  - Rows rewritten as standard: EMI-040/043/045/052, ACC-048/069/072
- Rewritten rows labelled true: MCM-063/069/086/095, MAM-051, EMI-047/061, ACC-040/049/053/055/059/060/073, and all CASE rows. Every row has a competencyReason.

## 6. Other
- Figure `mcmb-e6.svg`: the caption ran off the canvas. Now it reads "smooth rails at 30°; B vertical (upward)". The other 5 SVGs match their specs.
- Open note: MCM "Straight solenoid" is marked "qualitative only" in class12Physics.ts. Rows MCM-085(i) and MCM-097(a), and the new MCM-056, use B = μ₀nI numerically, as the bank's own NCERT Eg 4.8 / Ex 4.8 (marked IN) do. Coordinator to rule.

## 7. Guards (candidate mode, trunk 8909714 + 659-entry fixture, LT2 + LT2b together, keyBalance via temporary .authored.ts files)
Script: `/home/claude/lt2b-review/guard.sh`; log `g1.log`. **2 files, 19/19 passed**, 0 flagged. Temporary files were removed afterwards.
MCQ keys over LT2 + LT2b per chapter: MCM A10 B8 C10 D6 (limit 14), MAM A6 B6 C7 D4 (9), EMI A5 B4 C8 D6 (9), ACC A8 B6 C6 D5 (10).
Self-check: mark sums, step minimums, the "Correct option" line and the finalAnswer letter pass on all 150; no MCQ has a duplicate option.

## SOLENOID-FIX (20 Dec 2026)
Ruling: "Straight solenoid" is qualitative only. Backup: `rows.json.pre_solenoid`. Script: `/home/claude/solfix/fix.py`. Same ids, section and marks kept. This closes the "open note" in section 6.
- MCM-056 (1, MCQ, key C kept): qualitative; which change leaves the field at the centre unchanged: doubling the radius (field independent of radius). CBQ false.
- MCM-085 (4, CASE, CBQ true): now an electron in a uniform 3.8 mT field (subtopic "Force on a moving charge…"): F = 1.22 × 10⁻¹⁵ N, force towards the west, r = 2.99 mm, radius × 2 and period unchanged if the speed is doubled.
- MCM-097 (5, LA, CBQ true): now a proton at 30° in a uniform 0.80 T field (subtopic "Force on a moving charge…"): v∥ 2.60 × 10⁶, v⊥ 1.5 × 10⁶ m s⁻¹, r 1.96 cm, T 8.20 × 10⁻⁸ s, pitch 21.3 cm, 2r = 3.91 cm > 3.0 cm so it leaves the field region, KE 7.52 × 10⁻¹⁵ J, no work done.
- MAM-044 (2, VSA): μr = 450; part (b) now the magnetisation of the iron, 7.15 × 10⁵ A m⁻¹ (H = B₀/μ₀), not the current of the empty solenoid.
- MAM-061 (5, LA): H = 637 A m⁻¹, M = 7.95 × 10⁵ A m⁻¹, B₀ = 0.80 mT, 99.9 % of B from magnetisation, comment on electromagnet cores; no turns per metre or current.
- EMI-052 (3, SA): (a) unchanged (about 2050 turns); (b) is now the average emf for a fall to zero in 0.20 s, 0.167 V, instead of B inside.
Numbers in python; blind re-solve from the stems alone: all 6 match. MCQ key mix unchanged (MCM-056 still C).
Left as is: EMI-048 (L, M of coaxial solenoids), MAM-037 (H the same with and without a rod, no nI computed).
Guards (trunk dcb0044, candidate mode, LT2 + LT2b together): authoredOriginality + authoredKeyBalance, 2 files, 24/24 passed, 0 flagged.
