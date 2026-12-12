# Class 12 Applied Mathematics (241) — official questions (C12-AMATH-OFFICIAL-1)

Rows from CBSE board papers 2022–2026 (incl. compartment, Set 4 / Set C / Set S / Set 7 as tagged in
`pyq_tags.json`) and Sample Question Papers 2021-22 (Term 1 and 2) to 2026-27 (incl. the 2024-25 VI/C
paper). One row per question; an OR choice is two rows; a case study with an internal OR in part (iii)
is two rows `<qno>A` / `<qno>B`.

- Schema: no type change. Rows use `subject: "Maths"`, `classLevel: "12"`, id prefix `C12A-`, and
  topic keys `c12-amath-*` defined locally in `chapters.ts` (follow-up FU-C12-AMATH-CURRICULUM: add a
  241 entry to the curriculum registry, which already allows subject `"applied-maths"`).
- Not served: nothing outside tests imports this folder (`index.test.ts` checks it).
- Mark schemes: steps follow the official marking scheme. The 2022 and 2023 compartment papers have no
  published scheme; their steps were written to the CBSE pattern and are listed in
  `schemeProvenance.ts` (`C12A_SELF_WRITTEN_SCHEME`). Where the official key is wrong, the row keeps
  the question, gives the correct answer and is listed in `C12A_KEY_CORRECTIONS`.
- Out-of-syllabus (2026-27) and owner-ruled-out questions are not rows: see `EXCLUDED_ROWS.md`.
- Files are generated from transcriptions; edit a row by hand only with the guards green
  (`index.test.ts`, `notation.guard.test.ts`, `intervalOptions.guard.test.ts`, `solveTime/`).

## LazyTopper-authored rows (C12-AMATH-AUTHORED-1, 11 Dec 2026)

- Files: `perpetuity-and-sinking-fund.authored.ts`, `emi.authored.ts`, `linear-programming.authored.ts`,
  `determinants.authored.ts`, `time-series.authored.ts`, `inferential-statistics.authored.ts` (671 rows after round 2, 12 Dec 2026; ids `C12A-LT-<PSF|EMI|LPP|DET|TS|INF>-NNN`). They are in
  `class12AppliedMathsBank` and pass every guard above; solve times are in `solveTime/<stem>.authored.minutes.ts`.
- Each row is our own question, modelled on the official row in `shapedFrom` (type and difficulty only; no text, numbers or data
  reused). `variantFamily` groups practice variants of one template (owner ruling 11 Dec 2026); a paper should take at most one
  row per family. ../maths/AUTHORING_RULES.md applies.
- Guards for authored rows: `authoredOriginality.guard.test.ts` (text, against 241 + 041 + the NCERT/Exemplar fixture),
  `authoredDataOriginality.guard.test.ts` (LPP constraint sets, matrices/systems, financial tuples, time-series data, t-test
  tuples), `authoredKeyBalance.guard.test.ts` (40% rule, no run of 3, no key cycle; A-R rows use all four keys with 15–35% false Reasons).
- Every authored t-test is two-tailed with n ≤ 26 and prints its table value; the stem states the divisor convention for s, never the formula.
- Generator, verifier and review files: `outputs/c12-amath/authored1/` (scripts/, verify_output.txt, lane_rows.json, ROUND2_LOG.md).

## LazyTopper-authored rows, batch 2 (C12-AMATH-AUTHORED-2, 12 Dec 2026)

- Files: `numerical-problems.authored.ts`, `modulo-arithmetic.authored.ts`, `matrices.authored.ts`, `poisson-distribution.authored.ts`,
  `probability-distributions.authored.ts`, `differential-equations.authored.ts` (580 rows; ids `C12A-LT-<NP|MOD|MAT|POI|PD|DE>-NNN`), same
  conventions and guards as batch 1. A-R: 30 per chapter counting the chapter's official A-R; keys use all four letters with (C) at 15–35%.
- Every e⁻ᵐ, log or root a question needs is printed in the stem (4 decimal places, or 4 significant figures below 0.1).
- 241 limits: no trigonometry; differential equations are formation and variable separable only (no inverse-trig integrals).
- Generator, verifier (`verify.py`, 580 rows, 0 failures) and lane JSON: `outputs/c12-amath/authored2/`.

## LazyTopper-authored rows, batch 3 lane A (C12-AMATH-AUTHORED-3, 12 Dec 2026)

- Files: `applications-of-derivatives.authored.ts` (139), `integration.authored.ts` (77), `applications-of-integration.authored.ts` (94),
  `differentiation.authored.ts` (58); ids `C12A-LT-<AOD|INT|AOI|DIF>-NNN`; same conventions and guards as batches 1–2; counts meet the
  per-section "short" numbers of the 12 Dec shortfall (addendum). A-R: 30 per chapter counting official A-R (15 for differentiation).
- 241 limits kept: no trigonometry, no inverse-trig integrals, no properties of definite integrals, no geometric optimisation, no
  logarithmic differentiation, no third-order derivatives, no area between a curve and a line (surplus questions instead).
- Every answer, option and printed intermediate was checked with sympy by the lane generator (assertion per row).

## LazyTopper-authored rows, batch 3 lane B (C12-AMATH-AUTHORED-3, 12 Dec 2026)

- Files: `numerical-inequalities.authored.ts`, `binomial-distribution.authored.ts`, `normal-distribution.authored.ts`, `cagr.authored.ts`,
  `linear-depreciation.authored.ts`, `alligation-and-mixture.authored.ts`, `bond-valuation.authored.ts` (460 rows; ids
  `C12A-LT-<NI|BIN|NRM|CAGR|DEP|ALG|BND>-NNN`), same conventions and guards as batches 1–2. Per-section counts meet the addendum's
  shortfall targets (C12_AMATH_SHORTFALL_2026-12-12). A-R: 29 for numerical inequalities, 11–15 for the small chapters.
- Every root, power, log and normal-table value a question needs is printed in the stem; answers are computed from the printed
  values (normal-table values checked against scipy to 4 dp). Bond and CAGR working shows intermediates that add up to the printed answer.
- Solve-time maps: `solveTime/<chapter>.authored.minutes.ts`, every value at the rule.
