# PHYS-LT-3 review (EMW, ROP, WOP): examiner read + blind solve, 20 Dec 2026

Backup of the rows before review: rows.json.pre_review. All 150 rows read and blind-solved from a questions-only file
(/home/claude/review-LT3/questions.txt); numbers checked in Python. No row dropped; ids, sections and marks unchanged.

## Blind-solve disagreements (5 rows, all fixed)
- EMW-017: E₀ stored as 54 V/m (cB₀ = 60), f stored as 3.8 × 10¹⁴ Hz (ω/2π = 3.2 × 10¹⁴), and ω/k = 2.5 × 10⁸ ≠ c for a wave "in vacuum". Rewritten (see copies).
- EMW-018: Q (4 × 10¹⁴ Hz = 750 nm) was called "violet-blue end", but it is the red/IR boundary. R (1 nm) sits where NCERT's UV and X-ray ranges overlap. Changed to Q = 5 × 10¹⁴ Hz (600 nm) and R = 3 × 10¹⁸ Hz (0.10 nm).
- EMW-025: Δv was 12.90 m/s (1.48 × 10⁻⁴ × 86400 = 12.8 m/s). Row rewritten anyway (syllabus).
- ROP-069 (iv): the step used 2.0 × 10⁸ m/s, but c/1.52 = 1.97 × 10⁸. The answer of 10.1 μs was right; the step is fixed.
- WOP-004: options held both 50° and 130° (the acute and obtuse angles between the wavefronts), so two could be argued. D changed to 90°.
Rounding/format fixes: ROP-052 and ROP-068 (2.25 × 10⁸ m/s); EMW-021 and EMW-022 (Python "2e-03 / 3.6e+07" text; 3616 V → 3.6 × 10³ V); WOP-021 ("1I₀"); WOP-022 (asked for a whole number of fringes but the answer was 16.7; now 6 red → 10 violet); WOP-014 (λ was 800 nm, which is infrared; data now gives 600 nm, key unchanged).

## Syllabus (rationalised NCERT 2026-27 text checked: leph108/leph201)
- EMW-025 (radiation pressure): radiation pressure and EM momentum are not in the 2026-27 NCERT text. Rewritten as a solar-panel intensity / E₀ / B₀ / energy-density row. Intensity is kept because CBSE's own CBQ booklet uses it.
- EMW-015 (ionospheric sky wave, line of sight, tower height): this belongs to Communication Systems, which is a banned unit. Rewritten as a check of a microwave-vs-IR photon-energy claim, with the water-resonance heating that NCERT §8.4.2 gives.
- ROP-064 (angular dispersion, mean deviation): the dispersion section has been removed from NCERT Ch 9. Rewritten as a thin prism inferred from a laser-spot shift.
- ROP-027: removed the phrase "ray of mean colour".

## Copies: the 12 guard-flagged rewrites in LOG.md (the brief said 16; LOG lists 12 flagged plus 6 replaced for CBQ)
Each was compared with the official row it was flagged against, and with NCERT/Exemplar, by hand.
- Still a copy in substance → rewritten with a new unknown:
  - ROP-033 (telescope m and length = NCERT 9.13 / PYQ 2024-55-2-1-33B) → effect of changing the eyepiece.
  - ROP-040 (point source in front of a convex glass surface = NCERT Example 9.5 / PYQ 2025-55-6-1-18B) → R from a measured image, then the first focal point.
  - ROP-065 (lenses-apart microscope, final image at 25 cm, object distance + M = NCERT 9.11) → specimen size → angular size → M.
  - WOP-011 (β = λD/d, plain plug-in; it also shared 0.30 mm / 600 nm with WOP-039) → λ from two screen positions.
- Genuinely different now (kept): ROP-014 (concave surface, virtual image), ROP-024, ROP-032, ROP-048, ROP-056, ROP-057, ROP-070, ROP-074. Their flags were numeric coincidences against a different set-up.

## Copies the guard missed (hand read of every row against NCERT/Exemplar/PYQ) → rewritten
- EMW-017 = NCERT Example 8.2 (same B₀ = 2 × 10⁻⁷ T, same ask) → wave in glass: direction, v = ω/k, n, λ.
- EMW-024 = NCERT Ex 8.8 (E₀ and f → B₀, ω, k, λ, expressions) → radar echo, λ, k, B₀, I, u.
- ROP-009 = NCERT Ex 9.5 (bulb at the bottom of a tank, circle of light) → depth inferred, then the lamp lowered.
- ROP-019 = Exemplar 9 mcq1-6 data (R 20 cm, n 1.5, f 40 cm) with one change → unknown plastic index from two lenses.
- ROP-034 = NCERT Ex 9.14(b) (image size of the Moon) → choose the objective for a given sensor.
- ROP-077 = NCERT Ex 9.2 (convex mirror: image, magnification, "what happens as it moves farther") → worked back from the image size; f; the object position for m = ½. Ray-diagram spec unchanged (same geometry).
- ROP-082 = NCERT Ex 9.26 (design a microscope for a given M) → objective deduced from a measured scale image.
- WOP-002 = NCERT Ex 10.2(c) (wavefront from a distant star) → AR on Huygens' forward-envelope assumption (key C kept).
- WOP-024 = PYQ 2024-55-1-1-33B(ii) (two independent lamps, coherent?) → radio masts, separate vs common transmitter.
- WOP-030 = NCERT Ex 10.6 (the SAME 650 nm/520 nm pair; also PYQ 2024 33B(iii) data) → the point where 600 nm is bright and 480 nm is dark.
- WOP-041 (c) "show that sin i/sin r = n" = the NCERT Huygens refraction derivation with numbers (rule 6) → rarer-medium wavelet construction leading to TIR and the critical angle.
- Kept (generic standard numericals with all data new; noted only): ROP-002, ROP-023, ROP-041, ROP-046, ROP-049, ROP-081, WOP-006.
- Also changed: ROP-076 was a rescaled duplicate of ROP-083 (both have f_o/f_e = 50); its eyepiece is now 3.0 cm (M = 40).

## Other fixes
- ROP-011: the index of water moved from option D into the stem.
- ROP-063: cut from 5 asks to 2 (3-mark rule).
- ROP-079 (c): the sign convention for the return pass is now stated explicitly.
- WOP-025 (c): reworded.

## Key rows asked for
- ROP-079 is correct: I₁ at +30 cm (m = −2); mirror image 50 cm from the lens; return pass u = −50 → v = 12.5 cm on the object side; m = (−2)(+1)(−0.25) = +0.5; 1.5 cm, real, erect.
- ROP-077: v = +9 cm, m = +0.25, 1.0 cm; the old (e) answer "12 cm" was a limit that is approached but never reached (the row is now rewritten).
- Ray specs ROP-049, 057, 077 are physically correct: the right rays, arrows in the direction of travel, backward extensions dashed, image positions and sizes match the numbers.
- The figures were checked geometrically. ROP-prism-i40: i = 40°, r₁ = 25.4°, e = 58.5° measured off the SVG. The EMW snapshot, lens-mirror bench and double slit all match their text.

## CBQ (strict rubric)
- Before: 90/150. After: 73/150 (48.7%), with B–E 58/86.
- 23 standard numericals or recall items were relabelled false: EMW-001/004/008/012; ROP-001/021/027/033/036/039/043/045/052/056/059; WOP-004/012/014/017/019/023/040/042.
- ROP-009 and ROP-019 became true after their rewrites; ROP-033 stays false.
- **The lane is now BELOW the 55% target.** It needs new competency rows, not relabelling.

## Lane-wide follow-ups (not fixed row by row)
- §13 / AUTHORING_RULES "formula is its own ½-mark step" is not applied in most numerical rows (1-mark combined steps). The rewritten rows do apply it.
- "A 3-mark row has no more than two tasks": many C rows list three sequential parts (e.g. EMW-016/018/019/020, ROP-050–056, 058, 059, 065, 066). Only ROP-063 was cut.

## Guards
- The trunk copy's reference fixture was rebuilt with an explicit `--out`: 659 entries (the old one had 125). Built from /home/claude/phys-src/rows-ncert.
- Candidate mode (authoredOriginality + authoredKeyBalance), with the rows split per chapter in /tmp/lt3cand: 19/19 passed.
- An intermediate ROP-019 data-1 flag was cleared by changing its data to 42/35 cm.
- MCQ/AR keys: A17 B15 C16 D16.
