# PHYS-LT review: LT1d (ECF-144..151, EPC-151..168, CUR-158..184 = 53 rows), 20 Dec 2026

Reviewer: independent (did not write the batch). Backup: `rows.json.pre_review`. Fix script (re-runnable from the backup):
`/home/claude/lt1d-review/tools/apply.py`; checks `tools/check.py` (marks, keys, Unicode minus, raw floats, ½-mark first step, CBQ).
Trunk copy: `/home/claude/lt-trunk-LT1d-rev` (fresh tarball at tip d4f49348, #2209, which includes #2208; bank 3507 rows; read-only).
The writer ran the guard on dcb00444 (before #2209, so without the official board rows). `cand/` and `all_rows.json` in this folder are
the writer's copies and are now stale.

## Method
- Blind solve: `/home/claude/lt1d-review/questions.txt` (stem and options only). I solved all 53 rows (numbers in Python) before
  opening the keys. Every D/E solution (CUR-181..184) re-worked line by line; every new row solved twice.
- Hand read of every row against the fresh bank for ch 1–3 (all NCERT, Exemplar, board, SQP and booklet rows), the NCERT/Exemplar
  reference fixture (solved examples), and the LT1, LT1b and LT1c rows (`corpus.json`, word/number shortlist `sim.py`, keyword
  searches `g.py`, then reading of each close pair).
- Guards: candidate mode, authoredOriginality + authoredKeyBalance, with LT1 + LT1b + LT1c + LT1d together (`guard.sh`).

## Blind-solve disagreements (2)
- ECF-151: wrong answer. ω² = kQq/(mR³) = 9 × 10⁻⁵/10⁻⁶ = 90, so ω = 9.5 rad s⁻¹ and T = 0.66 s; the row had √(9 × 10⁴) = 300 rad s⁻¹
  and 2.1 × 10⁻² s. The row was also a copy (below), so it was replaced.
- CUR-164: wrong key. With "a 3.0 V cell of negligible internal resistance" the bulb keeps the full 3.0 V and glows as before (B), not
  goes out (D). Now the cell has 1.0 Ω internal resistance and the bulb is 6.0 Ω: the bulb drops to 0.15 W from 1.1 W; key (D).
- All other keys and final answers matched my blind solve.

## The three pairs you asked about
- EPC-157 vs LT1b EPC-069: same physics and the same ask (Q = 4πε₀RV for an isolated sphere). The earthing only re-states Q. With LT1b
  EPC-058 (the inverse) and PYQ 2024-55-3-1-31A(ii) (R = 0.2 m sphere, Q ↔ V), it adds nothing. Replaced: the sphere radius at which a
  parallel plate capacitor of a given gap has equal capacitance (A = 4πRd). A first version (R = 0.20 m, d = 1.0 mm) hit PYQ
  2020-55-2-1-35B [data-1] on length atoms only; values are now 0.25 m and 2.0 mm.
- CUR-171 vs PYQ 2026 COMPTT 55-7-3-21: not a copy of that row (the COMPTT row asks collisions per second from n and ρ; CUR-171 does
  not use ρ). But it was a copy of NCERT Example 3.1, step 1 (n = density × N_A/M for copper, 63.5 g mol⁻¹, density 9.0 → 8.96, "one
  electron per atom"): one step of an official solution with one constant changed. Replaced: n for aluminium from ρ = m/(ne²τ), then
  atoms per m³, giving ≈ 3 electrons per atom (valency 3). Subtopic now "Drift velocity, mobility …".
- EPC-164 vs LT1 EPC-037: not a copy of EPC-037 (that row is a partial slab with an air gap, and its numbers differ). But part (a), C of
  two dielectric layers in series, is Exemplar 2-mcq1-6 with numbers (rule 6), and (b) is the pd split of PYQ 2026-55-5-1-22.
  Rewritten: field in each layer (K_A E_A = K_B E_B) and the largest working voltage set by the two dielectric strengths (layer A fails
  first, 40 kV).

## Rows replaced or rewritten (10)
| Row | Problem | Now |
|---|---|---|
| ECF-151 | Exemplar 1-la-31 (charge on the axis of a ring, SHM and period) with numbers and signs swapped; answer also wrong | null point and net field of a line charge plus a point charge (the spurious root rejected) |
| EPC-152 | NCERT 2-eg-8 (slab of thickness 3d/4, full area) with K = 5 put in (rule 6) | K from voltmeter readings, 200 V to 120 V with a half-gap slab on an isolated capacitor |
| EPC-157 | see above | sphere vs parallel plate capacitance |
| EPC-164 | see above | layered dielectric: fields and breakdown limit |
| EPC-168 (b) | (b) "work to turn through 180°" was the ask of PYQ 2026-55-4-1-17 (W = 2pE) | (b) work to move the aligned dipole from 0.30 m to 0.60 m (U = −pE at each place) |
| CUR-163 | NTC thermistor on a fixed supply: the negative-α case of CFPQ1-059(a) (power at constant voltage) | hot-wire wind sensor at constant current: V and P both fall |
| CUR-168 | Exemplar 3-vsa-17 / PYQ 2026-55-2-3-20(a) (why manganin); and Exemplar gives high resistivity as a reason too, so key B was contestable | A-R: thermistor in series with a lamp limits the switch-on surge; R (tungsten's R rises) true but not the explanation; key B |
| CUR-171 | see above | electrons per atom in aluminium from transport data |
| CUR-175 | the inverse of LT1 CUR-043 on the same circuit values (loads 1 Ω and 4 Ω, r = 2 Ω; emf only doubled) | equal power 12 W in 3.0 Ω and 12 Ω: r = 6.0 Ω, ε = 18 V |
| CUR-178 | CFPQ1-055 (bulb rated 3 V, 6 W on 12 V: series resistor) with numbers, plus LT1b CUR-098(iii) (fraction of power) | stepped current record: charge and heat, and why I_avg²Rt underestimates the heat |

## Other fixes
- ECF-148: same data as LT1c ECF-103 (R = 0.20 m, 3.0 μC; the semicircle field is one step of that row). New data: 0.15 m, 1.5 μC,
  3.8 × 10⁵ N C⁻¹; key A kept.
- CUR-174: guard hits on the fresh bank (4 Ω/6 Ω vs PYQ 2020-55-1-1-04; then 12 Ω/8 Ω vs CFPQ2-047): atoms only, the set-ups differ.
  Values now 15 Ω to make 10 Ω (15 Ω ∥ a 30 Ω series pair).
- ECF-149: the step used F = p dE/dx, which is not taught; now F = q[E(x₊) − E(x₋)] worked from the linear field.
- EPC-162: "rolling" two foils with one paper strip would short them, and real rolled capacitors use both faces; the stem now says to
  treat the strips as a flat parallel plate capacitor.
- EPC-166: the reason the charge stays fixed is now stated correctly (outer plates isolated, joined inner plates neutral).
- EPC-167: e was missing from the data; a proton cannot pass through a solid metal block, so the line now runs along a channel through
  the block ("thin" dropped, the block is 3 cm long).
- CUR-160: "80% of the adaptor's output" could be read as current (2.5 h, option C); now "80% of the electrical energy".
- CUR-177: the last ½-mark step only restated the results; steps are now formula | (a) | formula | (b).
- CUR-181: "motor draws 1.2 kW … through leads" made (iv) ambiguous; now the pack delivers 1.2 kW and (iv) is a percentage of that.
- CUR-182: which wire goes to P was not said (the other way round gives x = 6 km, outside the cable); now wire A to P, wire B to Q.
- CUR-184: the last ½-mark step held the power, the factor and the "why not 4" explanation; steps rebalanced (½ + 1 + ½ + 1 + 1 + 1).
- Key spread inside the batch: CUR MCQ keys were D on 5 of 10; CUR-163 and CUR-166 options reordered, now A 3, B 2, C 2, D 3.
- Kept after a close read: ECF-144, 145, 146, 147, 150; EPC-151, 153, 154, 155, 156, 158, 159, 160, 161, 162, 163, 165, 166, 167;
  CUR-158, 159, 160 (variant of LT1b CUR-089), 161, 162, 165, 166, 167, 169, 170, 172, 173, 176, 177, 179 (vs PYQ 2025-55-4-1-02: other
  J law, numeric, average asked), 180, 181, 182, 183, 184. Rows dropped: 0.

## Format checks (all 53 rows, by script)
- ½-mark formula step first on every 2/3/5-mark numerical row; case row CUR-181 one part per step group, as in LT1c.
- 3-mark rows: all at most two tasks.
- Unicode minus throughout; no hyphen-minus, raw floats or long decimals. Step marks sum to the marks on every row; MCQ answer =
  finalAnswer = "Correct option" step.

## CBQ (strict): 37 → 34 of 53 (64.2%)
- Relabelled false (standard numericals or recall): ECF-145, EPC-153, EPC-162, EPC-165, CUR-166, CUR-167.
- Replaced rows labelled on their new content: ECF-151, EPC-152, EPC-164, EPC-168, CUR-163, CUR-168, CUR-171, CUR-178 true; EPC-157
  false. ECF 5/8, EPC 11/18, CUR 18/27.
- The writer's 70% (37/53) was right as a count but six labels were generous.
- LT1 lane over all four batches (post-review files): 324 / 503 = 64.4% (LT1 97/150, LT1b 100/150, LT1c 93/150, LT1d 34/53;
  ECF 93/151, EPC 105/168, CUR 126/184).

## Guard (candidate mode, LT1 + LT1b + LT1c + LT1d, trunk d4f49348)
- Before (`/home/claude/lt1d-review/g0.log`): 23/24, 5 hits: LT1d CUR-174, plus 4 in the earlier batches.
- After (`g1.log`): 23/24. LT1d has no hits. The 4 remaining hits are in LT1/LT1b/LT1c rows and are new because #2209 added the board
  rows. All 4 share only data atoms with the board rows; none is a copy:
  - LT1 EPC-036 ~ PYQ 2020-55-2-2-28B [data-1] (2 μF and 4 μF): a series pair rated 200 V vs a shorted network. Proposed: 3 μF and 6 μF
    (same answer, 300 V).
  - LT1b CUR-067 ~ SQP 2019-20-03 [data-1] (6 V, 2 Ω): V_A − V_C across a cell and resistor vs an ammeter reading. Proposed: 2.5 Ω
    (V_A − V_C = −2.25 V; options to update).
  - LT1c EPC-103 ~ PYQ 2026-55-1-3-05 [data] (−∇V at (2, 1) m; the same method on another function, angle not magnitude) and
    ~ PYQ 2026-55-2-2-01 [data] (charges at 1 m and 2 m). Proposed: point (2.0 m, 0.50 m) (|E| = 12.4 V m⁻¹; options to update).
  - With those three value changes in a scratch copy (`candtest/`) the run is 24/24. They were not applied: those files belong to the
    LT1/LT1b/LT1c reviews.

Verdict: PASS-WITH-FIXES (LT1d). The joint guard is red only on the 4 earlier-batch rows above.
