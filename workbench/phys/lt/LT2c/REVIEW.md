# REVIEW - lane LT2c (MCM 100-147, MAM 065-096, EMI 065-096, ACC 074-111), 150 rows - examiner + blind solve, 20 Dec 2026

- Backup: `rows.json.pre_review`. Fix script, re-runnable on the backup: `/home/claude/lt2c-rev2/fix.py`.
- Builder modules `/home/claude/phys-work/lt2c/{mcm,mam,emi,acc}.py` were NOT edited. A rebuild from them will undo every change below.
- Trunk: re-derived `origin/base/approved-thru-437` = `dcb00444126286028102191a548d7002e1892e17` (#2208: key-balance candidate mode; the guard builds the NCERT/Exemplar reference from the bank). Fresh copy: `/home/claude/lt-trunk-LT2c-rev`.
- Hand-read corpus: `/home/claude/lt2c-rev2/corpus.txt` (1258 texts, ch 4-7). Sources: the bank (NCERT examples and exercises, Exemplar, PYQ, SQP, CFPQ, APQ), `phys-src/off/*`, the reference fixture, and LT2 + LT2b.

## 1. Blind solve
I solved all 150 rows from `/home/claude/lt2c-rev2/questions.json` (answers stripped). Numbers were checked in python (`solve_mcm.py` and inline).
- **150 of 150 matched** the stored key or final answer.
- Defects found while solving (answers were right but the stem was wrong):
  - EMI-074: the stem had a coil of negligible resistance across a battery, which short-circuits it. It also mentioned a switch that the stem never introduced. **Fixed.**
  - EMI-086: the stem said "single close-spaced layer" over the same length. With fewer turns that is impossible. **Fixed:** the turns are now spread evenly.

## 2. Copies found by hand (the guard flagged none of them): rewritten with the same id, section and marks
| Row | Copied | Now |
|---|---|---|
| ACC-095 (judged first) | SQP-2020-21-04B (rms and frequency from i = 10 sin 314t). Part (c) was LT2 EMI-020(c) (value at an instant). Part (a) was LT2 ACC-013. The only new ask was rev/min (f × 60). | Generator, 30 rev/s, maximum flux linkage 0.70 Wb: ε₀ = 132 V; emf when NΦ = 0.42 Wb is 106 V (flux and emf are a quarter-cycle apart). CBQ false. |
| MCM-118 | PYQ-2024-55-5-1-04 (voltmeter range changed: new series R). Same set-up and ask. | Voltmeter (100 Ω + 4.9 kΩ, 2 mA) reads 30 of 50 divisions → 6.0 V. Key B kept. CBQ false. |
| MAM-079 | PYQ-2019-55-2-1-3A (χ at 300 K; at what T is χ = …). (b) was the same ask with new numbers. | (a) C = 0.18 K; (b) a measured χ(150 K) = 1.15 × 10⁻³ is 4.2 % below the Curie value. CBQ false. |
| MAM-088 | The old NCERT example on the maximum moment of a cube-shaped iron domain (same set-up and ask, side changed). | Measured domain moment 4.0 × 10⁻¹³ A m² → 2.0 × 10¹⁰ atoms, 2.35 × 10⁻¹⁹ m³, side 0.62 μm. CBQ false. |
| EMI-065 | LT2 EMI-001 (text ratio 0.90, same answer 1 mWb, same option pattern) and PYQ-2025-55-7-1-03 (flux with the plane at α to B). | Angle found from a measured flux (25 cm², 0.8 T, 1.0 mWb → plane at 30°). Key A kept. CBQ false. |
| EMI-080 | NCERT Ex 6.6 (a falling horizontal wire: emf). | (b) now asks for a new unknown: the drop height for 0.60 V (3.27 m). CBQ false. |
| ACC-092 | PYQ-2026-55-1-2-12 (R + L on 20 V with V_R = 12 V → V_L). The data were rescaled ×3 (60 V, 36 V), rule 3. | 50 Ω + L on 100 V, 50 Hz, measured I = 1.5 A: V_R = 75 V, V_L = 66.1 V, L = 0.140 H. CBQ false (it was true). |
| ACC-101 | NCERT Ex 7.7 (power at resonance on 200 V): (a) changed only R (20 → 40 Ω). | R and I from an 800 W wattmeter reading at resonance (50 Ω, 4 A); at half the current: pf 0.50, 200 W. CBQ false (it was true). |
| ACC-106 | LT2b ACC-073: the same tube lamp + choke on 230 V, 50 Hz, with the same 0.40 A and the same 250 Ω lamp. Only the choke was made pure. Also CFPQ2-115 / PYQ-2024-55-1-1-32A (lamp + series L). | Case: a capacitor bank tested alone (7.2 A, the energy meter does not move): C = 99.6 μF, why there is zero average power, peak p = 1656 W, energy returned 100 times a second. CBQ true. |

Numbers in python; blind re-solve of all 9 rewritten rows from their new stems: all match.

Borderline rows I kept (each has two or more independent changes; the coordinator may prefer to replace them):
- **ACC-079** (V_R, V_L, V_C readings → source V) vs PYQ-2025-55-6-1-08 (8 V, 6 V → 10 V). Ours adds a capacitor and different readings, but the template is ubiquitous.
- **EMI-096** vs NCERT's rotating-coil exercise (peak and average emf, 10 Ω). Ours has new data, an emf at an instant, the average over a quarter turn, and the charge.
- Own-row variants, allowed under the similar-practice rule:
  - EMI-088 vs LT2 EMI-012 (search coil flipped through 180°: field from charge);
  - EMI-070 vs LT2 EMI-002 (oblique rod);
  - ACC-104 vs LT2b ACC-054 (now tagged `ACC-expressions-power-3m`);
  - MCM-119 vs LT2b MCM-061 (now tagged `MCM-shunt-fraction`);
  - MCM-141 vs LT2b MCM-097 (helix).
- MCM-139(b) vs PYQ-2024-55-5-2-04 (shunt for doubling the range): different unknown, new data.

## 3. Rulings (d)
- **Straight-solenoid field:** no row computes B = μ₀nI or H = nI. MCM-106/107/132/143 and MAM-072 use proportionality or qualitative statements only. MAM-095 gives H directly. EMI-073/075/086 use solenoid L and M, which is allowed.
- **Quality factor / sharpness:** none.
- **Bar-magnet torque and oscillation:** qualitative only. MAM-084 computes only period = time/number and reasons "stronger field → faster". MAM-069 uses m = NIA (a moment, not a field), as LT2 MAM-023 does.
- **class12PhysicsBanned.ts:** no match. I scanned for hysteresis, eddy, LC oscillation, Earth's field or dip, cyclotron, toroid and commutator/dc generator.

## 4. Step marks (e)
- Every numerical B/C/E row gives the formula its own [½ mark] step. Mark sums, step minimums, the "Correct option" line, the finalAnswer letter and duplicate options all pass (script check).
- 3-mark rows with three tasks cut to two:
  - ACC-102: (a) peak and rms; (b) frequency.
  - ACC-104: (a) average power and nature; (b) power at the peak of v.
- Unicode minus: no ASCII hyphen is used as a minus sign anywhere.
- Wording fixes:
  - EMI-069: the "… check:" fragment was removed from the step.
  - MAM-066: "turns twice as fast" changed to "turns through twice the angle".
  - MCM-116: the step was reworded.
  - ACC-099: "√(15² + −40²)" changed to "√(15² + 40²)".
- Figure `mcm-c9-tau-theta.svg` (MCM-137) matches its spec and stem.

## 5. CBQ (strict rubric). The seven writer relabels (c):
| Row | Ruling | Why |
|---|---|---|
| MCM-118 | false (and the row was rewritten) | standard voltmeter conversion; the "10 V" datum was unused |
| MCM-119 | false | standard shunt current-division |
| MCM-129 | false | grip rule in the textbook Oersted set-up (MCM-100 asks the same) |
| MCM-133 | false | standard eV = ½mv², r = mv/qB numerical |
| MCM-139 | false | standard shunt numerical |
| MAM-087 | false | recall of the NCERT magnet / electric-dipole comparison |
| EMI-090 | false | I²Rt plus the textbook Lenz energy argument |

**None of the seven survives the strict rubric. A label is never changed to meet a target.**

Other rows I found true → false (standard numericals, recall, or a single "measured" value dressing a standard formula):
- MCM-101, 116, 120, 130, 131, 145, 147
- MAM-071, 096
- EMI-076, 079, 081, 082, 083, 096
- ACC-079, 080, 090, 094, 097, 099, 100, 104
- Rewritten rows that were true and are now false: ACC-092, ACC-101

**Before: 90/150 (60 %). After: 57/150 (38.0 %), which is below the 55 % lane target.** By chapter: MCM 20/48, MAM 15/32, EMI 12/32, ACC 10/38. B/C/E rows: 31/72.

The lane needs about 26 more genuine competency rows, written new: data, graph, unfamiliar device or case. Relabelling is not the fix.

Borderline rows kept as true: MCM-120 was flipped, but MCM-123, 134, 135 and 140 are kept true; also MAM-081 and 090; EMI-068, 087 and 088 (consistent with LT2 EMI-012); ACC-081 and 100. If the coordinator rules MCM-123/134/135/140 false too, the share falls to 35 %.

## 6. Guards (candidate mode, trunk dcb0044, fresh copy, `pnpm install --frozen-lockfile`)
Folder `/home/claude/lt2c-rev2/cand` = LT2 + LT2b + LT2c rows.json (450 rows) + all figs. I ran:
`C12P_AUTHORED_ROWS=/home/claude/lt2c-rev2/cand pnpm exec vitest run …/authoredOriginality.guard.test.ts …/authoredKeyBalance.guard.test.ts --maxWorkers=1`
- **2 files, 24/24 passed**, CANDIDATE MODE included in both, 0 flagged.
- Negative control: a duplicated ACC-111 under a new id was flagged [exact, data].
- MCQ keys in LT2c (1-mark, A-R included): MCM A2 B6 C5 D7; MAM A3 B3 C2 D6; EMI A4 B2 C2 D6; ACC A4 B3 C5 D4. The per-chapter balance across the three lanes is within the limit.
