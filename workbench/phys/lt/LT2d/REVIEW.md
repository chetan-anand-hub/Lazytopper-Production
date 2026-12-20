# REVIEW: lane LT2d (MCM 148-170, MAM 097-107, EMI 097-119, ACC 112-137), 83 rows, examiner + blind solve, 20 Dec 2026

- Backups: `rows.json.pre_review`, `figs.pre_review/`. Fix script (re-runnable on the backups): `/home/claude/lt2d-review/fix.py`. Change log: `/home/claude/lt2d-review/changelog.json`.
- The builder modules `/home/claude/phys-work/lt2d/*.py` and the `*.part.json` files were NOT edited. A rebuild from them undoes every change below.
- Trunk: re-derived `origin/base/approved-thru-437` = `d4f493486d144e39f71f4e77ffe16ff8fe3b6571` (#2209 PHYS-INGEST-3, with #2208 under it). Fresh copy: `/home/claude/lt-trunk-LT2d-rev`.
- Hand-read corpus: the ch 4-7 bank rows (NCERT, Exemplar, PYQ incl. the new #2209 board rows, SQP, CFPQ/APQ), the NCERT/Exemplar reference fixture (189 ch 4-7 items), the LT2c reviewer's corpus (`/home/claude/lt2c-rev2/corpus.txt`, incl. `phys-src/off`), and all 450 LT2 + LT2b + LT2c rows. Top TF-IDF neighbours of every row: `/home/claude/lt2d-review/sim.txt`.

## 1. Blind solve (all 83)
Questions-only file: `/home/claude/lt2d-review/questions_only.json`. Every row was solved from it and the numbers were checked in python before the stored answers were read.
- **The final key or answer matched on 83 of 83 rows.**
- Defects found while solving (in the stem, not the key):
  - MCM-160: the stem says "exactly half" but gives no approximation. The exact answer is G = SR/(R − S) = 101.7 Ω, and the stored answer is 100 Ω. **Fixed:** the stem now states the standard assumption (the cell current is unchanged).
  - MCM-168: "all taken in the same sense" does not fix the sign. Taken clockwise, the answer would be (B). **Fixed:** "each taken anticlockwise as seen from the front of the page".
  - EMI-114: "total charge" could be read as the gross charge. **Fixed:** "net charge".
  - EMI-117: the stem said "three positions" but the table has four. **Fixed.**
  - ACC-129(b): two intervals tie, but the stem asked for one. **Fixed:** "interval or intervals".
  - MAM-102(e): the stem asked why a ferromagnet cannot be used *above* its Curie temperature. That is the wrong way round: above T_C it is paramagnetic. **Fixed:** the ask is now about a ferromagnet used *below* T_C (domains, history-dependent M, no χ = C/T).

## 2. Figures (all 20 checked against text and spec)
- All 20 match their stems in values, axes and shapes.
- emi-d4 (EMI-100): the time axis ran 0-6 **s**, with the pulses 2.5 s apart. That is free fall of about 30 m through a "short coil", which is unphysical. **Fixed:** the axis is now t in ms (0-120), with the pulses at 24 and 74 ms. The spec was updated to match.
- mam-d3 (MAM-099): the "F" label sat on curve P. **Moved.** The stem said F is "nearly constant until about 500 K", but the drawn curve already falls from about 400 K. **Stem aligned** to the spec.
- acc-d1: the closing edge at t = 30 ms went from −3 A up to 0. **Now goes to +6 A** (the start of the next period).
- Unicode minus: the ASCII "-" in the tick labels of acc-d1, acc-d4, acc-d6, acc-d9, emi-d4, mam-d1 and mcm-d3 is now "−".

## 3. MCM-161 (judged first)
The guard's data-1 hit was on NCERT Example 4.4: a current element Δl = 1 cm carrying 10 A, field on the y-axis 0.5 m away. That is a Biot-Savart set-up with a different ask, and the only link was the two numbers 10 A and 1 cm. **So the original row was not a copy, and the "new numbers" rewrite was not needed.** The rewrite is harmless. No official row asks for the force between two close coaxial loops; I searched the bank, the fixture, the off-corpus, and LT2/2b/2c (LT2b MCM-098 has coaxial coils, but it asks for the axial field). Kept. CBQ set to **false**: the stem hands over the straight-wire approximation, so what is left is a standard μ₀I²L/(2πd) numerical.

## 4. Copies, duplicates and rule breaks found by hand (the guard flagged none of them)
| Row | Problem | Action |
|---|---|---|
| ACC-136 | Same story and data as **LT2c ACC-108** (capacitor rated 250 V on the 230 V, 50 Hz mains; peak 325 V) | **Dropped** |
| MAM-100 | **LT2 MAM-025** (a student records μr of three rods in a weak field) plus **LT2b MAM-043**'s twist (a ferromagnet re-tested above T_C gives μr ≈ 1.0001). It asks no working those rows do not | **Dropped** |
| MCM-162 | (b) is the NCERT §4.3 derivation of F = BIl from the force on the drift electrons, with numbers put in (rules 6/7). Writer flagged it | **Dropped** |
| EMI-099 | Rescaled duplicate of **LT2 EMI-007** (4.0 A s⁻¹ with 0.10 V → 25 mH; here 4.0 A s⁻¹ with 0.10 mV → 0.025 mH) | Data now 5.0 A s⁻¹, emf 1.20/0.60/0.15 mV; key C, 0.030 mH; new distractors |
| EMI-115 | Same data as **EMI-114** (5.0 Ω, 4.0 mWb, 2.0 s, 1.0 s). It also said "in a flux-linkage graph" with no figure | 4.0 Ω, 6.0 mWb in 3.0 s, then to zero in 1.5 s: 2.0 mV, 1.5 mC, 4.0 mV |
| MAM-105 | Same data as **MAM-104** (gain 12 mg, loss 3 mg, Curie halving to 6 mg) | Gain 8.0 mg, loss 0.50 mg at 300 K, X warmed to 400 K: χ_X/χ_Y = −16, 6.0 mg |
| MCM-155 | (b) was **Exemplar 4 la-23**'s ask (what mass restores the balance) on the same current-balance apparatus | (b) now asks for the balance's current sensitivity: 0.010 g → ΔI = 8.2 mA |

Borderline rows kept (same template as our own rows, but with new data and a new ask): ACC-122 (LT2b ACC-039, LT2c ACC-111: phase from a scope shift), ACC-131 (LT2c ACC-101), ACC-133 (LT2c ACC-097), EMI-112 (LT2b MCM-087 voice coil), EMI-113 (LT2b EMI-053), MAM-101 (LT2 MAM-012 concept), MCM-157 (LT2 MCM-031), MCM-167 (LT2c MCM-102), MCM-168 (LT2c MCM-121).

## 5. Step marking, task count, rulings
- ½-mark formula step added: ACC-126, ACC-132, ACC-137, EMI-101, EMI-106, EMI-113, MAM-102, MCM-159, MCM-164.
- Steps that marked content the question did not ask were removed and re-split: MAM-101 and MAM-106.
- 3-mark rows with no more than 2 tasks: ACC-122(b) asked for both R and P (3 tasks in all). **R dropped**; (b) now asks for P only.
- Other wording fixes: ACC-116 ("resistance or reactance"), ACC-127 (12 V rms), MCM-165 ("signal current of 10 A to a sensor" → "a current of 10 A to a motor").
- Rulings checked on every row: no straight-solenoid field, no quality factor or bandwidth ask, no bar-magnet torque or oscillation numerics, no subtopic in class12PhysicsBanned.ts (no cyclotron, toroid, Earth's field, hysteresis, eddy currents or LC oscillations), no ASCII minus in the text.
- After the fixes: marks sum on every row, step minimums hold, every MCQ step ends "Correct option: (X)" matching `answer`. Keys per chapter: MCM 10 (A3 B2 C3 D2), ACC 13 (A5 B3 C3 D2; cap 5), EMI 11 (3/3/3/2), MAM 5 (1/1/1/2).

## 6. CBQ (strict rubric), before 83/83 → after 70/80
Relabelled **false** (10):
- ACC-132 fan regulator: a standard X_C numerical plus wattless recall.
- EMI-099: one table row plugged into ε = M dI/dt; the d column is decoration.
- EMI-103: a standard M dI/dt numerical.
- EMI-109: textbook q = NΔΦ/R comparison.
- EMI-115: a standard Faraday numerical.
- EMI-116: recall of Lenz damping.
- MCM-152: recall of force reversal.
- MCM-153 wrong shunt: the standard I = I_g(1 + G/S) calculation.
- MCM-160: the standard half-deflection practical.
- MCM-161: a standard numerical once the approximation is given.

Writer's doubtful list, judged one by one:
- MCM wrong-shunt: false.
- MCM drift-force: dropped.
- ACC fan regulator: false.
- Hall thruster (MCM-163) and MRI (MAM-107): kept **true**. They are case passages with an interpretive sub-part (radius versus channel width; the sign of M and its effect on the field).

## 7. Guards (candidate mode, trunk d4f4934)
- LT2d alone (`/home/claude/lt2d-review/cand1`): authoredOriginality + authoredKeyBalance **24/24 pass**.
- LT2 + LT2b + LT2c + LT2d together (`/home/claude/lt2d-review/cand`): key balance passes, but originality **FAILS on 4 hits, none of them in LT2d**. All four are against PYQ rows newly ingested by #2209, and all four are false positives (data coincidences with different set-ups):
  - LT2 MCM-025 ~ PYQ-2020-55-4-2-06: a 5 A, 10 cm three-quarter loop versus the field of a straight wire.
  - LT2b MCM-081 ~ PYQ-2020-55-3-1-36A (data-1, 12 cm): four wires on a square versus two wires midway.
  - LT2c MCM-145 ~ PYQ-2020-55-4-1-07 and ~ PYQ-2020-55-4-3-05: a 10 A, 10 cm square of four wires versus the field of one straight wire.

  Owners of those lanes should change a value or add allowlist entries with reasons. I did not edit them.
