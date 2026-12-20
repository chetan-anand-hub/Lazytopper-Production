# PHYS-LT review: LT1b (ECF-046..095, EPC-051..100, CUR-056..105 = 150 rows), 20 Dec 2026

Reviewer: independent (did not write the batch). Backup: `rows.json.pre_review`. Fix scripts (re-runnable from the backup):
`/home/claude/lt1b-review/tools/apply.py` (+ `rw_ecf.py`, `rw_epc.py`, `rw_cur.py`, `manual_steps.py`, `split.py`).
Trunk copy: `/home/claude/lt-trunk-LT1b-rev` (fresh tarball at tip 8909714c, read-only, not committed).

## Method
- Blind solve: `questions.txt` (stem + options only). Solved all 150 rows, numerics in Python, then compared with keys/answers.
- Hand read of every row against all NCERT + Exemplar rows (`phys-src/rows-ncert`), all official rows of chapters 1–3
  (`phys-src/off/*/rows.json`: 235 ECF / 244 EPC / 328 CUR items incl. LT1) and the 150 LT1 rows (own duplicates).
- Re-worked every D (case) and E (5-mark) solution line by line.
- Fixture rebuilt with an explicit `--out`: 659 entries.

## Blind-solve disagreements (5 real errors, all fixed)
- ECF-074: key said the second body is NEGATIVE (attractive). The tension falls, so the body below pushes the bead UP: repulsion,
  +2.0 nC. Answer and step corrected.
- ECF-058: stem said ball A carries "the same charge as B", but a falling balance reading needs attraction (the key says
  opposite signs). Stem now says "a charge of the same magnitude".
- EPC-063: "each starting from the plate that attracts it" — such a particle never moves. Now "repels it".
- CUR-096: the third setting "balanced at R = 4.7 Ω" on a box with 1 Ω steps is impossible. Now it cannot balance (deflection
  reverses between 4 Ω and 5 Ω); (i) asks for the range 40–50 Ω.
- CUR-075: 20/1.6 × 10⁻¹⁹ is 1.25 × 10²⁰, not 1.2 × 10²⁰ (row since replaced).
- Also: ECF-088 called a rod with 3, 5, 7 nC sections "uniformly charged" (now non-uniform); CUR-100 (d) "heating element" had
  no defensible answer among X/Y/Z (now "resistance thermometer"). All 28 MCQ and 8 AR keys matched my blind solve.

## Rows rewritten (copies the guard missed, own duplicates, writer's doubtful rows)
| Row | Problem | Now |
|---|---|---|
| ECF-059 | NCERT Eg 1.7: proton from rest in the same 2.0 × 10⁴ N/C field, ask inverted | proton decelerated by an opposing field: stopping distance and time |
| ECF-061 (asked) | LT1 ECF-033 with p 5→6 × 10⁻⁹ and the ask inverted; also the same method as ECF-086 | dipole + opposing uniform field: null point on the axis; why none on the equator |
| ECF-063 | NCERT Ex 1.14 / COMPTT-2023 template (0°, 60°, 90°), same method as ECF-083 | field from a measured flux; angle for a given flux |
| ECF-065 | PYQ 2019-55-3-1-1B story (negative rod, earth, remove) | wrong-order induction procedure: predict and correct |
| ECF-066 | rescaled duplicate of LT1 ECF-004 (same r = 2, 4, 6 cm; forces × 2.5) | F ∝ Q tested by repeated charge sharing |
| ECF-068 | SQP 2021-22 T1-50 (charged pendulum in horizontal field) with numbers | adds: thread burnt — path and acceleration g/cosθ |
| ECF-070 (asked) | NCERT Eg 1.9 / LT1 ECF-033 template (axial + equatorial field) × q | Newton's third law force on the dipole; torque from a charge on the equator |
| ECF-075 | Exemplar 1.25 (polygon, one charge removed / replaced by −q) with a hexagon | hexagon with three adjacent + and three − charges |
| ECF-082 | (i) = PYQ 2019-55-3-1-1A | rod sign flipped; (iv) charge sharing with a third sphere |
| ECF-091 | PYQ 2025-55-4-1-31A(i) set-up (±q at (±a, 0), field at (0, y)) with numbers | exact vs short-dipole field on the AXIS (formula underestimates by 7.8%) |
| ECF-092 | PYQ 2023-55-3-1-31A / SQP 2019-20-35 (linear Ex, cube) with numbers | point charge in a cube plus a uniform field (flux per face, net flux, null point) |
| ECF-093 | Exemplar 1.30 (charge between two fixed charges, perpendicular displacement → SHM) | like charges, displacement along the line in a groove; sideways instability |
| EPC-054 | same data (p = 4.0 × 10⁻¹⁰, 0.20 m, 90 V) as EPC-089 | p = 6.0 × 10⁻¹⁰ C m, 0.30 m |
| EPC-055 | shared 500 V/m along +x with COMPTT-2023-C-1-25A | 600 V/m (options recomputed) |
| EPC-059 | PYQ 2025-55-5-2-2 bridge (3, 6, 6, 12 μF) with the bridge capacitor 1→10 μF | dielectric fills one capacitor of a series pair: pd change |
| EPC-061 | same sensor set-up and ask as EPC-084 | side-by-side dielectrics (parallel, distractor = series) |
| EPC-064 | same template as EPC-080 (ring centre + work) | potentials of two concentric shells |
| EPC-066 | LT1 EPC-009 (U at 120°, zero at 90°) with p, E changed | work 60° → 180°, KE through 0° |
| EPC-078 | same breakdown → Vmax → U template as EPC-073 | film capacitor design with a safety factor |
| EPC-081 | same set-up as EPC-093 (energy between two voltages, time at given power) | energy density × gap volume = ½CV² |
| EPC-086 | PYQ 2020-55-1-2-26 (identical drops coalesce) with N = 2 | unequal drops (1 mm at 90 V, 2 mm at 45 V) |
| EPC-091 | (iii) = PYQ 2024-55-4-1-01 (+q, −2q, +q PE) with numbers | (iii)/(iv) are works between points |
| EPC-094 (asked) | LT1 EPC-037 data with the area doubled (data-scaled) + LT1 EPC-048 field ask | slab pushed partly in with the battery connected; energy accounting |
| EPC-098 | PYQ 2024-55-4-1-32A(ii) (two capacitors from series/parallel data at 100 V) | capacitances inferred from a charge-sharing test and its energy loss |
| CUR-062 | PYQ 2025-55-1-1-2 (same wire-ratio set-up, one factor changed) | block 1 × 2 × 4 cm: max/min resistance |
| CUR-065 | PYQ 2024-55-5-1-01 (two loads, same 2 Ω) | terminal voltage on discharge vs charge |
| CUR-071 | PYQ 2026-55-5-1-17A (rated appliance at lower voltage) | heater used on 115 V; halves in parallel restore 1 kW |
| CUR-073 | SQP 2018-19-06B + NCERT Ex 3.1 | maximum internal resistance for a starter motor |
| CUR-074 | own duplicate of LT1 CUR-023 (interchange battery/galvanometer) | two unknowns from two bridge balances |
| CUR-075 | same template as CUR-056 (Q–t table) | lightning pulse: average and peak current |
| CUR-076 | PYQ 2025-55-1-3-2 / 2020-55-3-2-28 (two wires in parallel, drift ratio) | Cu + Al in series: drift speed, field, mobility |
| CUR-086 | PYQ 2020-55-4-1-29(b) story (aiding/opposing cells → emfs) | one cell removed |
| CUR-099 (asked) | own duplicate of LT1 CUR-053 and COMPTT-2023-C-1-32B (parallel cells + load) | two-source bridge-type network (V_B = 6 V, V_C = 4 V), power balance |

Kept after a close read (noted): ECF-062, ECF-064, ECF-071 (angle now 53°), ECF-077 (template of LT1 ECF-037), ECF-087,
EPC-067 (asked: thick uncharged shell, potentials of metal and cavity — a different configuration from PYQ 2024-55-4-2-23),
EPC-079, EPC-096, CUR-059, CUR-061 (variant of LT1 CUR-027), CUR-068, CUR-070, CUR-088 ((iv) changed), CUR-100/101 (extend LT1
CUR-029/020), CUR-072 (now ends in a power-rated length).

## Other changes
- 3-mark rows cut to at most two tasks: ECF-067, 069, 071, 072, 073; EPC-070, 072, 073, 076; CUR-070 (2-mark, four asks),
  077, 078, 080.
- Formula as its own ½-mark step: applied to every numerical B/C/D/E row (rewritten rows by hand; 53 others split
  formula | substitution + answer, each split read and 10 hand-corrected; 11 more written by hand). Qualitative rows unchanged.
- Unicode minus "−" in all answers, steps and options; raw floats removed (ECF-078, ECF-094, EPC-087, CUR-087, CUR-100, CUR-105);
  EPC-052 step now ends "Correct option: (D)".
- Rows dropped: 0.

## CBQ (strict): 118 → 100 (66.7%)
ECF 34/50, EPC 30/50, CUR 36/50 (all ≥ 55%). Set false (standard numerical / recall): ECF-051, 054, 055, 064, 076; EPC-053, 054,
055, 063, 067, 071, 074; CUR-058, 061, 066, 067, 069, 078, 079, 080; plus rewritten rows labelled on their new content.
CUR-099 stays false. All case rows true.

## Checks
- Step marks sum to each row's marks on all 150 rows. MCQ keys A 9, B 7, C 5, D 7.
- Candidate mode, LT1 + LT1b together (`/home/claude/lt1b-review/guard.sh`, temp `*.authored.ts` for keyBalance, deleted after):
  before 19/19 (`g0.log`), after 19/19 (`g1.log`).

Verdict: PASS-WITH-FIXES.
