# PHYS-LT review: LT1c (ECF-096..143, EPC-101..150, CUR-106..157 = 150 rows), 20 Dec 2026

Reviewer: independent (did not write the batch). Backup: `rows.json.pre_review`. Fix scripts (re-runnable from the backup):
`/home/claude/lt1c-review/tools/apply.py` (+ `rw_ecf.py`, `rw_epc.py`, `rw_cur.py`; `check.py` = marks/keys/format/CBQ checks).
Trunk copy: `/home/claude/lt-trunk-LT1c-rev` (fresh tarball at tip dcb00444, which includes #2208; read-only, not committed).
Note: `cand/` and `all_rows.json` in this folder are the writer's pre-review copies and are now stale.

## Method
- Blind solve: `/home/claude/lt1c-review/questions.txt` (stem + options only). Solved all 150 rows, numerics in Python, then
  compared with the stored keys and final answers.
- Hand read of every row against all NCERT + Exemplar rows (`phys-src/rows-ncert`), all official rows of chapters 1–3
  (`phys-src/off/*/rows.json`), the 150 LT1 rows and the 150 LT1b rows (same set-up with new numbers counted as a copy). Word-overlap
  shortlist (`sim.py`) plus reading of every close pair; every new row was searched again the same way.
- Every D/E solution re-worked line by line (ECF-140..143, EPC-147..150, CUR-155..157; the new EPC-146 and CUR-154 written and checked).
- Guards: candidate mode on trunk #2208 (authoredOriginality + authoredKeyBalance, keyBalance now native candidate mode, reference
  derived from the bank) with LT1 + LT1b + LT1c together: `/home/claude/lt1c-review/guard.sh`.

## EPC-117 and EPC-120 (checked first)
- EPC-117 (slab of K = 3 in a uniform 6.0 kV/m field, p.d. across it): the physics and key were right, but it is the set-up of LT1
  EPC-012 (non-polar slab in a uniform field perpendicular to its faces) with numbers, and the ask of PYQ 2020-55-2-3-11 (p.d. falls
  to V₀/K). Rewritten: effect of warming on the dielectric constant of a polar liquid (CBQ true).
- EPC-120 (A-R: "capacitance increases when the charge is doubled"): key D was right, but it was a pure recall item. Rewritten as a
  data claim: stored energies at 9.0 V and 18 V, "so C doubled" — A false (C = 2U/V² = 10 μF both times), R (U = ½CV²) true; key D.

## Blind-solve disagreements (1 defect; all keys right)
- ECF-119: options (A) and (D) were both "144 N C⁻¹" (two correct options). (D) is now 36 N C⁻¹.
- All other MCQ/A-R keys and all numerical answers matched my blind solve. Smaller fixes: ECF-142 (c) raw float "8.889e-07" →
  0.889 × 10⁻⁶; CUR-148 "about 12%" → 12.5% (1.353/1.203); CUR-156 (d) rounding (0.391 × 8.0 = 3.13); EPC-141 the energy-drop
  explanation ("oil takes up part of it" → work done drawing the polarised oil in, ending as heat); ECF-109 step wording.
- ECF-127 (fringing field): the step claimed an outward component of the force everywhere beyond the edge, which is false near the
  negative plate. Row replaced anyway (see below).

## Rows rewritten (60) — copies the guard missed, own duplicates, recall rows
| Row | Problem | Now |
|---|---|---|
| ECF-096 | NCERT 1-ex-11 (rod rubbed with wool, −q, mass transfer), one constant changed | time to move 1.6 nC at 2 × 10⁹ electrons/s |
| ECF-101 | same physics as LT1b ECF-058 and ECF-132 (charge levitated by a charge below) | equal force in water (K = 80) and air: distance |
| ECF-102 | Exemplar 1-sa-25(a)(iii) / PYQ 2019-55-3-1-6A (polygon, one charge −q), hexagon | +, −, + nC on the x-axis, field at the origin |
| ECF-107 | LT1b ECF-059 set-up (particle stopped by an opposing field), electron for proton | charge (and sign) from an observed fall at 6 m/s² |
| ECF-113 | LT1 ECF-011 set-up (dipole moment of a ±q pair) with coordinates | dipole moment of a neutral three-charge system (CBQ) |
| ECF-116 | PYQ 2018-55-1-24A (q at a/2 above a square) with a number | flux of E = (3î + 4ĵ) × 10² through a square in the x–z plane |
| ECF-117 | PYQ 2020-55-2-2-11 (sphere with −q₁, +q₂ inside, +q₃ outside) with numbers | charge at the centre of the mouth of an open can: q/2ε₀ (CBQ) |
| ECF-118 | LT1b ECF-063(b) (coil normal along E, angle for a given flux) | window: angle to the plane vs to the normal (cos30° not cos60°) |
| ECF-121 | PYQ 2019-55-4-1-6B (±σ sheets) with one density changed | three sheets +σ, +σ, −σ: ratio of gap fields = 1/3 |
| ECF-123 | PYQ 2019-55-4-1-1A (−Q, +3Q touch; force) as +6/−2 nC | 5 × 10¹⁰ extra electrons + 12 nC sphere: charges, electrons moved |
| ECF-125 | PYQ 2025-55-2-2-1 (two equal charges at two vertices, field at the third) with numbers | +4 μC and +1 μC, field at an off-axis point |
| ECF-127 | LT1b ECF-076 (fringing lines between plates) + wrong step | field from line spacing on a map; initial acceleration of a proton |
| ECF-128 | NCERT 1-ex-8 (±q, field at the mid-point) with numbers | two crossed short dipoles: field at (0.30 m, 0), resultant p |
| ECF-133 | LT1 ECF-030 (ring with a gap, field at centre), new numbers | uniform rod: exact axial field vs point-charge estimate (25% low) |
| ECF-135 | LT1b ECF-091 rescaled (exact vs short-dipole axial field, r/a = 5, same 7.8%) | electrostatic mineral separator (subtopic now field and force) |
| ECF-136 | LT1b EPC-066 / ECF-071 set-up (dipole released, KE at alignment) | dipole in two superposed fields: equilibrium and torque along +x |
| ECF-138 | Exemplar 1-la-27 (ρ = kr sphere) with numbers | thick charged non-conducting shell: E at 0.15 m and 0.30 m |
| EPC-101 | same proton (2.0 × 10⁵ m/s) and same stopping as LT1b ECF-059 | 4.0 MeV alpha: stopping p.d. 2.0 MV |
| EPC-102 | PYQ 2023-55-2-1-17 / COMPTT 2025 A-R (conservative force) | A-R: proton from 200 V to 50 V gains 150 eV on any path |
| EPC-104 | LT1b EPC-064 (concentric shells, V at centre) with rings | +4/−1 nC: where V = 0 (two points) and where E = 0 |
| EPC-105 | same data as LT1b EPC-054 (p = 6.0 × 10⁻¹⁰, 0.30 m) | probe reading on the axis → reading at 135° |
| EPC-107 | same charges as LT1b EPC-091 (+2, −4, +2 on a line) | which collinear arrangement of +q, +q, −q has least energy |
| EPC-108 | LT1b EPC-066 (60° → 180° work); a first fix hit LT1b EPC-076 data | which turn needs zero work (60° → 300°) |
| EPC-109 | LT1 EPC-007 (PE of a ± pair) as work to separate | Na⁺Cl⁻ ion pair: 6.0 eV to separate |
| EPC-112 | LT1b EPC-065 (spherical equipotentials around a sphere) | inclined parallel equipotentials: perpendicular spacing |
| EPC-114 | Exemplar 2-vsa-14 (joined spheres, σ on the smaller) with numbers | metal box shielding an instrument from a charged rod |
| EPC-117 | see above | polar dielectric warmed |
| EPC-118 | LT1 EPC-027/033 (bound charge at constant free charge) | battery connected: free 15 → 60 nC, bound 45 nC |
| EPC-119 | recall (dimensions of C) | Q–V graph → energy at 6 V |
| EPC-120 | see above | data claim A-R |
| EPC-127 | LT1b EPC-061 (side-by-side dielectric halves) | thin sheet midway joined to a plate: C = 2C₀ |
| EPC-135 | PYQ 2020-55-4-3-24(b) (max/min of three capacitors) | two unknowns from parallel 8.0 μF and series 1.5 μF |
| EPC-136 | LT1b EPC-081 (energy density × volume); same E and u as EPC-125 | half-gap slab: u ratio 4 : 1, slab holds 1/5 |
| EPC-137 | PYQ 2025-55-5-2-24 (isolated capacitor, plates pulled apart) | capacitive keyboard key: travel to register 0.25 pF |
| EPC-139 | LT1 EPC-049 sub-case (charge released from a fixed charge) | light-gate speed → unknown charge, predict final speed |
| EPC-142 | NCERT 2-ex-11 / PYQ 2026-55-1-2-26 (3 + 7 μF in parallel = one uncharged capacitor) | two-stage charging halves the heat |
| EPC-144 | PYQ 2019-55-5-1-7 (series then parallel energy), identical → unequal | energy of a charged sphere: half lies within R to 2R |
| EPC-146 | LT1 EPC-040 (pressure sensor, gap narrows on a fixed supply) | differential MEMS accelerometer (case) |
| CUR-106 | PYQ 2023-55-2-3-11 (I = 6t, charge in 3 s) | 4000 mAh battery rating → 14 400 C |
| CUR-108 | PYQ 2026-55-2-1-27 (current is a scalar though drawn with an arrow) | A-R: same current through a non-uniform wire |
| CUR-109, CUR-136 | NCERT 3-ex-9 (time to drift along a wire) / 3-eg-2, and a duplicate pair in this batch | CRT beam: electrons per metre; X-ray tube: electrons/s and power |
| CUR-111 | PYQ 2025-55-1-1-22B / COMPTT 2026 31A (stretched wire, drift speed) | relaxation time from two drift-speed readings |
| CUR-114 | PYQ 2019-55-5-3-9 sub-case (cut into three, in parallel) | cube of side 2 cm: R/2 |
| CUR-116 | PYQ 2026-55-1-3-6 (field in a copper wire, E = ρJ) | copper vs nichrome in parallel: power ratio 65 |
| CUR-117, CUR-141 | NCERT 3-ex-5 (α from two readings), extrapolated | metal vs semiconductor on warming (recall); hot motor winding: extra heat |
| CUR-122 | LT1 CUR-040(b) (three cells, one reversed) with r changed | unequal cells in series, aiding |
| CUR-131 | LT1 CUR-023 (interchange cell and galvanometer) | which change keeps the bridge balanced |
| CUR-132 | PYQ 2024-55-5-3-01 (heater coil cut, power) | element resistance rises 10% when hot: power −9% |
| CUR-138 | PYQ 2025-55-1-3-2 (wires l:2l, radii, drift ratio) | series wires: p.d. ratio 8, field ratio 4 |
| CUR-139 | LT1b CUR-102 (voltmeter loading a divider) | ammeter loading; first fix flagged data-scaled vs LT1 CUR-043, renumbered |
| CUR-142 | PYQ 2019-55-1-1-14B (metre bridge, standard changed, new balance) | bridge at 20 °C and 100 °C → α of a coil |
| CUR-143 | routine (four heater settings) | coil resistances deduced from the 500/1000/1500 W ratings |
| CUR-144 | LT1 CUR-011 (identify the metal from R, l, d) | cable cross-section for a 2.0 V drop at 20 A |
| CUR-146 | LT1b CUR-076 (Cu + Al in series: drift and field) | square loop across a diagonal; link B–D changes nothing |
| CUR-149 | LT1b CUR-063 (two materials in series, combined α) | Cu and manganin in parallel: current shifts on heating |
| CUR-151 | NCERT 3-ex-8 (battery charged through a resistor); a first fix copied LT1 CUR-043 | solar-cell pack: least number of cells, then I and V |
| CUR-153 | LT1b CUR-071 (heater on low mains, time) | DC motor: efficiency, jammed current and heating |
| CUR-154 | LT1b CUR-099 / LT1 CUR-053 / COMPTT-2023-C-1-32B (two sources in parallel on a load) | three-wire supply, broken neutral (case) |

Also changed: ECF-137 now asks only the face-by-face split (the total-flux ask was Exemplar 1-vsa-19(a)), and the q/8ε₀ step is split
into formula + substitution.
Kept after a close read: ECF-099, 104, 108 (vs LT1 ECF-008 / LT1b ECF-069), 111, 115, 129, 132, 142 (classic q, 4q; not in the
sources), 143; EPC-111, 113, 128, 129 (vector field vs LT1 EPC-024's single-axis field), 130, 133 (vs LT1 EPC-042: K from the readings),
143 (inverse ask), 147; CUR-125, 140, 145, 147, 156 (vs LT1 CUR-033: resistance → mobility chain), 157.
Syllabus notes: ECF-098 uses an alpha emission only as a charge-conservation context (radioactivity is not assessed in 2026-27; the
stem gives all it needs). CUR-130, 142, 157 are metre-bridge (practical) rows under "Wheatstone bridge", as in LT1/LT1b.

## Other changes
- ½-mark formula step: the first numerical part of every D/E row is now formula | substitution (ECF-140, 141, 142, 143; EPC-147,
  148 (b), 149, 150; CUR-155, 156, 157); every new B/C/D/E numerical row starts with its formula step. Qualitative first steps kept
  (ECF-131, ECF-137, EPC-148 (a) area).
- 3-mark rows: all at most two tasks (ECF-137 cut from three; the new rows written to two).
- Unicode minus throughout; no hyphen-minus or raw floats left (checked by script).
- Rows dropped: 0. MCQ keys kept per chapter at A 6 / B 6 / C 6 / D 6 (CUR B 7).

## CBQ (strict): 88 → 93 (62%)
ECF 29 → 28/48 (58.3%), EPC 25 → 32/50 (64%), CUR 34 → 33/52 (63.5%).
Relabelled false (standard): ECF-114; EPC-103, 124, 129, 138, 140, 145; CUR-124. Rewritten rows labelled on their new content.
EPC reaches ≥ 55% through 19 rewrites that are genuinely competency-based (data, graphs, prediction, design), not relabelling.

## Checks
- Step marks sum to each row's marks on all 150 rows; MCQ answer = finalAnswer = "Correct option" step everywhere.
- Candidate mode, LT1 + LT1b + LT1c together on trunk dcb00444: before 24/24 (`/home/claude/lt1c-review/g0.log`), after 24/24
  (`g1.log`). Two first-draft fixes were caught by my own checks/guard and redone (EPC-108 vs LT1b EPC-076; CUR-139 data-scaled vs
  LT1 CUR-043).

Verdict: PASS-WITH-FIXES.
