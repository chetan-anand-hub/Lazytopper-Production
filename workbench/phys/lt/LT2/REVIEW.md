# REVIEW - lane LT2 (MCM, MAM, EMI, ACC), 150 rows - independent examiner + blind solve, 20 Dec 2026

- Backup: `rows.json.pre_review`.
- Fix script, re-runnable on the backup: `/home/claude/lt2-review/fix.py`.
- The builder modules in `/home/claude/phys-work/lt2/` were NOT edited. Each row's module is `<ch>_<a..e>.py`, by marks: a = 1-mark MCQ/A-R, b = 2, c = 3, d = 4 (case), e = 5. That module needs the same change, or a rebuild will undo the fix.
- Trunk: origin/base/approved-thru-437 = 8909714 (PHYS-NCERT-EXEMP-1; the NCERT and Exemplar rows are now in the bank). The lane itself ran on 27ddc31.
- Trunk copy: `/home/claude/lt-trunk-LT2-rev`.
- Reference fixture: rebuilt with `node lazytopper/scripts/c12phys/authored.mjs reference /home/claude/phys-src/rows-ncert --out <fixture>`, with `--out` given explicitly. It has 659 entries and is byte-identical to the lane's fixture.

## 1. Blind solve
I solved all 150 rows from a questions-only file (`/home/claude/lt2-review/questions.json`), with the numbers checked in python.
- **147 of 150 matched** the stored key or final answer.
- **MCM-047 (iii): no change.** My first solve said "out of the page". On re-check, the stored "into the page (−z)" is correct: F = −e v × B with v = +x and B = −z points down.
- **MCM-041 (c): fixed.** The stem did not say where the needle sits. The answer depends on it: 45° if the needle is due N or S of the wire; 0° or 180° if due E or W.
- **ACC-033 (e): fixed.** It gave 756 W where 755 W is correct (rounding of I).

## 2. Changes (reason → builder module)
| Row | Change | Reason | Builder |
|---|---|---|---|
| MCM-041 | Stem: "5 cm due north of the wire". (b) the wire's field points west; (c) and the final answer: 45° from north towards the west. | Ambiguous stem. | mcm_c.py |
| MCM-036 | Step (b): substitution 1.7 × 10⁻²⁷ → 1.67 × 10⁻²⁷ kg. | Working did not match the data; the result was already right. | mcm_c.py |
| MCM-049 | Step (e): "T ∝ 1/√m ∝ 1/√I" reworded. | I was used for both current and moment of inertia. | mcm_e.py |
| MCM-027 | REPLACED: Ig from voltmeter data, then the shunt for a 0–0.5 A ammeter (2.0 mA, 0.803 Ω). | Copy, rule 1: same set-up and ask (extend a voltmeter's range with a series R) as the official "voltmeter of resistance 1000 Ω can measure up to 25 V … 250 V". | mcm_b.py |
| MAM-001 | REPLACED: MCQ on the torque on a bar magnet vs a solenoid of equal moment. Key stays B; CBQ false. | Copy, rule 1, of the official "steel wire of length L, moment M, bent into a semicircle; new moment". No numbers, so the guard is blind to it. | mam_a.py |
| MAM-021 | REWRITTEN with a new unknown: a measured B = 0.30 T gives μr ≈ 796, χ ≈ 795, M = 2.38 × 10⁵ A m⁻¹. | Copy, rule 1. It used the solenoid-core template (μr, n, I given; find H, B, M) that NCERT Example 5.5 (μr 400, 2 A, 1000 m⁻¹) and a PYQ row (μr 200, 1 A, 2000 m⁻¹) already use. | mam_c.py |
| MAM-023 | REWRITTEN to work back from a measured torque (1.5 × 10⁻³ N m at 30° in 0.06 T): m = 0.05 A m², I = 1.25 A. | Copy, rule 1, of NCERT Ex 5.3/5.4 (solenoid as a magnet: moment, then torque in 0.25 T). Two constants (3 A, 0.25 T) were identical. | mam_c.py |
| MAM-025 | Stem: removed the unused electromagnet-poles sentence. | No sub-part used that set-up. | mam_d.py |
| MAM-026 | Step (ii) reworded ("north face towards the north of the field line direction"). | Unclear. | mam_d.py |
| MAM-027 | Stem flux on the left half: +2.0 → −2.0 × 10⁻⁵ Wb ("where the lines enter"). (i) becomes +2.0 × 10⁻⁵ Wb. | Physically inconsistent: with N facing S across the gap, lines enter the left half. | mam_d.py |
| EMI-018 | Stem reworded: two rings used in turn, magnet dropped from the same height. | The old text ("one above the other at the same height") contradicted itself. | emi_b.py |
| ACC-007 | REPLACED: 100 Ω heater with a 0.40 H choke on 220 V, 50 Hz; heater power 188 W. Key stays D; CBQ false. | Copy, rules 2/3. It was a rescaled duplicate of the official "bulb 50 W, 100 V on 200 V, 50 Hz: series inductance" (same V ratio, I = 0.5 A, 50 Hz). | acc_a.py |
| ACC-012 | REPLACED: measured V_L = V_C = 80 V, V_R = 50 V and I = 2 A at resonance; P = 100 W. Key stays C; CBQ true (reads measurements). | Copy, rule 2, of NCERT Ex 7.7: same R = 20 Ω and the same ask (power at resonance), with only V changed. | acc_a.py |
| ACC-019 | REWRITTEN: L from a measured current (0.637 H), then the current at 200 Hz (0.125 A) and zero power. | Copy, rule 1, of NCERT Ex 7.3 + 7.5 (pure inductor on 50 Hz: rms current, then net power and why). | acc_b.py |
| ACC-011 | Step: "positive for half of each quarter-cycle" → "positive in one quarter-cycle and negative in the next". | The old statement was wrong. | acc_a.py |
| ACC-033 | (d) removed the duplicated "= 220 V = 220 V". (e) and the final answer: 756 → 755 W. | Typo; rounding. | acc_e.py |

Dropped: none. Five rows were replaced and three rewritten in place, all under the same ids.

## 3. Hand read against NCERT (examples + exercises) and Exemplar, chapters 4–7 (all 189 rows) and the bank's PYQ/SQP/booklet rows
- The copies found are listed in §2: MCM-027, MAM-001, MAM-021, MAM-023, ACC-007, ACC-012, ACC-019. The guard flagged none of them.
- Borderline rows I kept. Each shares a template but has two or more independent changes:
  - MCM-043 vs Exemplar 4 SA-22 (a floating wire above a fixed wire). Ours has different currents, the height is given, and it asks for the current and stability.
  - EMI-023 vs NCERT Example 6.3 (a coil turned in a field). Ours turns 90° in 0.5 T, not 180° in the earth's field, and adds charge.
  - ACC-009 vs NCERT Example 6.10 (a generator's peak emf). Area, speed and field all differ.
  - MCM-013 vs NCERT Example 4.11(b) (stable orientation of a loop). It is a 1-mark recall MCQ of a textbook fact.
  - MCM-038 (c): μ/L = e/2m with numbers in (rule 6, borderline).
  - MAM-030 (a)–(c) use the solenoid-core template, but its main asks (Curie cooling, diamagnetic core) are new.
  - The coordinator may prefer to replace any of these.

## 4. CBQ relabels (strict rubric)
Before: 102/150 (68%). After: **65/150 (43.3%)**. By chapter: MCM 26/52, MAM 12/31, EMI 14/31, ACC 13/36.

true → false:
- MCM: 001, 002, 005, 007, 008, 009, 010, 011, 017, 018 (mcm_a); 025, 030 (mcm_b); 034, 038 (mcm_c); 052 (mcm_e)
- MAM: 004, 010 (mam_a); 014, 015, 017 (mam_b); 020, 024 (mam_c); 030 (mam_e). The replaced MAM-001 and rewritten MAM-023 are also false.
- EMI: 002, 003, 006, 013 (emi_a); 017 (emi_b); 020 (emi_c)
- ACC: 011 (acc_a); 020 (acc_b); 022 (acc_c); 033, 036 (acc_e). The replaced ACC-007 and rewritten ACC-019 are false.

false → true:
- ACC-030 (acc_d): it is case-based.
- ACC-012 (replaced): it now reads measured data.

Every flipped row has a new competencyReason.

**The lane is now below the ≥ 55% CBQ target.** It needs more genuine competency rows. Relabelling is not the fix.

## 5. Checked, no change
- Mark sums, step minimums, the MCQ "Correct option" line and the finalAnswer letter all pass.
- MCQ keys, most on one letter: MCM 5/20, MAM 3/11, EMI 3/11, ACC 4/13. Limits are 8/4/4/5.
- 5 SVGs: their coordinates match the specs and stems. In ACC-006 the curves are consistent with R₂ = 2R₁.
- Every MCQ has exactly one correct option. A-R Reasons were checked as free-standing statements.
- No banned sub-topic appears.

## 6. Open notes for the coordinator
- MAM-008, -019, -026 and -029 do quantitative bar-magnet torque and oscillation. The curriculum limit says "torque on a bar magnet: qualitative only". I kept them because the bank's NCERT Ex 5.x rows are quantitative. This needs a ruling.
- ACC-022, -029 and -036 use the quality factor Q, defined in each stem. Please confirm that sharpness of resonance is retained for 2026-27.
- Steps give whole marks that combine formula, substitution and answer, like the trunk fixtures. The rules describe a separate ½-mark formula step.

## 7. Guards (candidate mode, trunk 8909714 + the rebuilt 659-entry fixture)
Run: `C12P_AUTHORED_ROWS=/home/claude/lt2-review/guard-post pnpm exec vitest run …/authoredOriginality.guard.test.ts …/authoredKeyBalance.guard.test.ts --maxWorkers=1`
- Result: 2 files, 19/19 tests passed, 0 flagged, both before and after the fixes.
- Negative control: a duplicated row was flagged [exact, data], so the guard works.

## LT2-FIX (20 Dec 2026)
Backup: `rows.json.pre_fix`. Script: `/home/claude/lt2fix.py`. Builder modules (acc_*.py, mam_*.py) were NOT edited; they need the same change or a rebuild undoes it.
Rulings: (1) quality factor is not in the 2026-27 syllabus; (2) bar-magnet torque and oscillation are qualitative only. Seven rows replaced, same ids, same section and marks, all CBQ true.
- MAM-008 (1, MCQ, key B): identify a paramagnet from susceptibility 2.0e-5 at 300 K and 1.0e-5 at 600 K (Curie law).
- MAM-019 (3, SA): three unlabelled rods in a non-uniform field: identify, behaviour of field lines near the diamagnet, effect of heating the paramagnet.
- MAM-026 (4, CASE): solenoid with anticlockwise current seen from end P; poles, field direction inside, compass on axis vs equator (qualitative).
- MAM-029 (5, LA): measured susceptibility table (100, 200, 300 K); Curie constant C = 0.090 K, nature, predictions at 150 and 450 K, mu_r = 1.0003, diamagnetic contrast.
- ACC-022 (3, SA): I-f table at 6 V, C = 2.0 uF; f0 = 500 Hz, L = 0.0507 H, R = 50 ohm, P = 0.72 W.
- ACC-029 (4, CASE, now power factor): motor 230 V, 15 A, 2070 W; 3450 VA, pf 0.60, wattless 12 A, 9.0 A after correction, I^2r falls to 36%.
- ACC-036 (5, LA): measured V_R = 120, V_L = 200, V_C = 120 V at 2.0 A, 50 Hz; R 60, XL 100, XC 60; V = 144 V; 33.7 deg lag; pf 0.832, 240 W; resonant C = 31.8 uF, 347 W.
Numbers computed in python. Blind re-solve of all 7 from the stems alone: all match. MCQ keys MAM A2 B3 C3 D3, ACC A4 B3 C3 D3 (within limits). CBQ now 68/150 (45.3%).
Guards (candidate mode, 659-entry fixture verified): authoredOriginality + authoredKeyBalance, 2 files, 19/19 passed, 0 flagged.

## SOLENOID-FIX (20 Dec 2026)
Ruling: "Straight solenoid" and "bar magnet as equivalent solenoid" are qualitative only. Backup: `rows.json.pre_solenoid`. Script: `/home/claude/solfix/fix.py` (re-runnable on the backup). Builder modules were NOT edited.
Scan: every row whose stem or steps compute a solenoid field or H = nI numerically. Same ids, section, marks and CBQ flag kept; the solenoid is gone, the magnetising field H is now given.
- MAM-017 (2, VSA): paramagnet, H = 3600 A m⁻¹, M = 0.54 A m⁻¹ at 300 K: χ = 1.5 × 10⁻⁴, M at 450 K = 0.36 A m⁻¹.
- MAM-021 (3, SA): soft iron in H = 320 A m⁻¹ with B = 0.40 T: μr ≈ 995, χ ≈ 994, M = 3.18 × 10⁵ A m⁻¹.
- MAM-030 (5, LA): paramagnetic rod, χ = 2 × 10⁻⁴, H = 960 A m⁻¹: M, B and B₀, cooling to 100 K, diamagnetic rod, 0.02 % excess.
Numbers computed in python; blind re-solve from the stems alone (independent constants): all match.
Left as is, for the coordinator: EMI-021 and EMI-030 use L, M = μ₀N…A/l for a solenoid (inductance, not field; the EMI syllabus has no limit); MCM-030(a) compares fields by n·I ratio (5:3, proportionality only); MAM-023 uses m = NIA of a solenoid (moment, not field).
Guards (trunk dcb0044, fresh copy `/home/claude/lt-trunk-SOLFIX`, candidate mode, LT2 + LT2b together): authoredOriginality + authoredKeyBalance, 2 files, 24/24 passed, 0 flagged.
