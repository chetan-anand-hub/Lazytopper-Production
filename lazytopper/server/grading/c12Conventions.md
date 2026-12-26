# Class 12 grading conventions — evidence (C12-GRADER-RULES-1, 12 Dec 2026)

The prompt text is `CLASS12_MATHS_RULES` in `server/grading/rules.cjs`. `prompt.cjs` renders it only for a Class 12 paper,
meaning one whose questions carry `examClass: 12`. `routes/checkSolution.cjs` sets that flag server-side from the Test Series
manifest family; the client cannot set it. A Class 10 request never contains this block.

The marking schemes were read with pymupdf (text layer plus rendered pages; the maths is set as images):

| Key | Official CBSE marking scheme (staged copy) |
|---|---|
| **M25** | `XII_MS 041_65-1-1 Mathematics 2024-25_.pdf`: Senior Secondary Examination 2025, Mathematics (041), Q.P. 65/1/1 |
| **M23** | `MS 041_65-1-1 Mathematics 2022-23.pdf`: Senior School Certificate Examination 2023, Mathematics (041), Q.P. 65/1/1 |
| **A26** | `MS 241_465 Applied Math 2025-26.pdf`: Senior Secondary School Examination 2026 (XII), Applied Mathematics (241), Q.P. 465 |

"p." is the PDF page number, which matches the page number printed on the scheme.

| # | Convention (prompt) | Source: what the scheme shows |
|---|---|---|
| C1 | Class XII competency clause; any valid method or counter-example earns full marks | M25 p.1 General Instruction 3: "In class-XII, while evaluating the competency-based questions, please try to understand the given answer and even if reply is not from a marking scheme but correct competency is enumerated by the candidate, due marks should be awarded." M23 p.12 Q32: "(or any other counter example)". |
| C2 | +C kept on the final answer of an indefinite integral or a DE general solution. If +C is missing, only the final-answer value point loses ½ (presentation), once. Equal forms are accepted. | M25 p.12 Q28(a): the final line "= x tan(x/2) + C" carries ½. M23 p.9 Q27: the final line "= 2[log(√x + 1) − log(√x + 2)] + C or 2 log((√x+1)/(√x+2)) + C" carries ½. M23 p.9 Q28(b): "y + √(x² + y²) = Cx²" carries ½. A26 p.12 Q28(b) keeps "+ c" but gives it no separate mark, so the deduction is limited to the final ½ and charged at most once. |
| C3 | Changing the limits after a substitution in a definite integral is its own ½ | M25 p.12 Q28(b): "Put tan x = t" ½; "∴ I = ½∫₀¹ (1+t²)/√t dt" (new limits) ½; integration 1; value 6/5 ½. |
| C4 | DE: integrating factor, solution form, finding C from the condition, and the particular solution are separate value points | M23 p.9 Q28(a): IF = e^{tan x} ½; "Solution is y e^{tan x} = ∫ … dx + C" ½; substitution ½; integral ½; "y(0) = 0 gives C = 1" ½; particular solution ½, given as "… + 1 or y = tan x − 1 + e^{−tan x}". |
| C5 | Matrix method: AX = B, \|A\| ≠ 0, adj A / cofactors, A⁻¹, X are separate points; ECF from the student's own adj A | M25 p.18 Q35: equations 1½; "AX = B" ½; "\|A\| = −4 ≠ 0 ⇒ A⁻¹ exists" ½; adj A 1; A⁻¹ ½; X = A⁻¹B and the values 1. M23 p.13 Q33(b): "\|A\| = 35 ≠ 0" ½; cofactors 1½; A⁻¹ 1; X 1. M23 p.12 Q33(a): \|A\| ≠ 0 1, adj A 2, A⁻¹ ½. (ECF comes from the General Instruction "No marks to be deducted for the cumulative effect of an error": M25 p.2 ¶10, M23 p.2 ¶11, A26 p.1 ¶10.) |
| C6 | A line, plane or vector is marked by being the same object, not by matching the key's form; vector and Cartesian forms asked = one point each; skew-lines conclusion ½ | M25 p.17 Q34(b): "(x+4)/6 = (y−1)/3 = (z+3)/2 **or** (x−2)/6 = (y−4)/3 = (z+1)/2". M25 p.13 Q29(a): "Note that the dr's of given lines are not proportional so, they are not parallel lines"; the conclusion "Hence lines will not intersect. So the lines are skew." carries ½. M23 p.13 Q34(a): vector equation 1, Cartesian equation 1. M23 p.7 Q22: "Required vectors are 3î + 3ĵ + 3k̂ and – 3î – 3ĵ – 3k̂". |
| C7 | LPP: constraints (shared), shaded graph, full corner table, optimum with its point; unbounded region needs the open half-plane check (½); no graph = graph point lost | M25 p.11 Q27: "For correct graph and shading" 1½; "For correct table" 1; "Since feasible region is unbounded. Plot x + 2y > 6 … thus Z has no maximum value" ½. M23 p.10 Q29: "Correct Graph" 2; corner-point table with "Maximum" 1. A26 p.22 Q38(ii): "(½ marks for writing two correct constraints)". A26 p.23–24 Q38(iii): graph 1, corner table and maximum 1. The A26 p.24 note ("Alternatively, marks to be given for solving without graph") applies to that one part only, so it is not generalised. |
| C8 | Total probability / Bayes: events plus the theorem with values substituted is its own point; final answer in any equal form | M25 p.22 Q38: (i) "P(A) = P(E₁)·P(A\|E₁) + …" with the values 1; "= 18/1000 or 9/500" 1. (ii) Bayes' formula with the values 1; "= 7/18" 1. |
| C9 | Case-study sub-parts are marked separately; a reasonable alternative set-up gets full credit, and later sub-parts follow it | M25 p.19 Q36: (i) 1, (ii) 1, (iii) 2 in ½ steps. Note: "Full credit to be given if the student takes equation as 2x + 2y = 300 or 2x + 4y = 300 or 4x + 4y = 300 or 4x + 3y = 300. The solutions of sub-parts will differ and marks may be given accordingly." |
| C10 | Applied financial formulae: identifying the values and substituting into the formula is its own point; use the value the question gives; "(approx.)" money answers | A26 p.10 Q25 (EMI): "EMI = Pi/(1 − (1+i)⁻ⁿ)", P, i = 15/1200, n = 48 substituted 1½; "= ₹ 5555.56 (approx.)" ½, using the given "(1·0125)⁻⁴⁸ = 0·55". A26 p.13 Q30 (bond): F, n, i, R, C identified 1; "V = R[(1 − (1+i)⁻ⁿ)/i] + C(1+i)⁻ⁿ" substituted 1; "= ₹ 10,335.50 (approx.)" 1, using the given (1·08)⁻¹⁰. |
| C11 | t-test: H₀/H₁ ½, t 1½, comparison and decision ½, conclusion in context ½; both t formulae accepted | A26 p.12 Q29: H₀, H₁ ½; t = (x̄ − μ)/(s/√(n−1)) = 2.187 1½; "Since \|t\| = 2.187 > 2.06 … Null hypothesis is rejected" ½; "Hence the advertisement campaign is effective" ½. "Note:* t = (x̄ − μ)/(s/√n) = 2.23 should also be accepted." |
| C12 | Tables share one value point: all right = full, at least half (and at least 3) right = half; least squares: a, b / trend line / values are separate points | A26 p.9 Q24: 3-yearly moving averages, "Correct Table" 2, "(Remark: 1 mark for any 3 correct entries)". A26 p.21 Q37: a = 90, b = 2 ½; trend line Yₜ = 90 + 2X ½; "Correct Table" 1; trend value for 2025 1 + expected sales 1. |
| C13 | A standard formula (mid-point, distance, section) applied correctly earns its point without being named or stated; no PRESENTATION deduction unless the question asks for the formula | M25 p.17 Q34(a): "Since M is the mid-point of AA′, so M((1+α)/2, (6+β)/2, (3+γ)/2) = M(1, 3, 5)" carries ½, and the scheme gives no mark for stating the mid-point formula. M25 p.17 Q34(b): "Since PQ = 7 ⇒ √((λ−7)² + (4λ−7)² + (−9λ+7)²) = 7" carries 1, with the distance formula applied, not stated. M25 p.13 Q29(b): "W = (kF + 1·B)/(k + 1)" carries 1 (the section formula applied). No staged scheme has an explicit instruction on this; the source is these step allocations, which pay the application and never the statement. |

## Read but deliberately left out

- **Both alternatives of an OR question attempted: keep the higher score** (A26 p.2 ¶17; M23 p.2 ¶10). A grader result is the
  sum of its steps (`MARKS` rule), so keeping the higher of two alternatives would need a server rule. That is not part of
  this lane.
- **Q1–Q20 objective items: the first attempt counts** (M23 p.1 ¶9). This conflicts with the existing objective rule (the
  last declared option counts), and that rule's text may not change in this lane (Class 10 rule text is frozen). Left for an
  owner ruling.
- **"Full marks to all who attempted"** (A26 p.7 Q19, p.17 Q35). These are corrections for flawed questions on that one
  paper, not conventions.
- **Inverse checks (AA⁻¹ = I)**: no staged scheme awards or requires them.

## Already covered by the rulebook (not repeated in the block)

ECF ("penalized only once": M25 p.2 ¶10), full marks when deserved (M25 p.2 ¶11), totally incorrect = 0 (M25 p.2 ¶14),
the scheme being "suggested value points … Guidelines only" (M25 p.1 ¶4), equal forms ("18/1000 or 9/500"), and per-part
marking. These are the same instructions the Class 10 rulebook already quotes under its own paragraph numbers.

## Maths formatting and the latency cap (coordinator, live eval 12 Dec 2026)

**No prompt instruction.** A prompt paragraph asking the model to wrap its maths in `\( \)` (commit 8cf51b61) pushed a real
5-question paper past its time budget. It was removed. The prompt block was also trimmed to 3,382 chars, under a cap of
6,800 chars: commit fb7f5edf's block (6,486 chars) graded that paper within budget, and the cap allows about 5% more. The
cap is `C12_RULES_MAX_CHARS`, pinned by `c12Rules.test.cjs`.

**Delimiting on the server.** `c12Format.cjs`, called from `postprocess.cjs` for Class 12 results only, delimits maths
deterministically:

- Any `\( \)` the model wrote of its own accord is removed before the checks run and put back for text the server did
  not change.
- Raw LaTeX left undelimited is wrapped.

**Contradiction check.** This applies to a step marked "correct" (✓):

- **Comment says the step is wrong:** if its own comment says the step is wrong ("incorrect", "error", "mistake", "slip") and
  does not explain a carried-forward value, the comment is believed. The step earns 0 and is marked ×.
- **Genuine ECF tick:** a comment such as "correct working from your earlier value" keeps its marks; the step is flagged only.
- **Wrongness only implied:** a comment such as "should be …", together with a correction, loses ½.
- **Correction only:** a correction beside an otherwise correct step is dropped.

**Chunking by marks.** A Class 12 paper is cut into grading calls of at most 15 marks each (`c12Chunks.cjs`, used by
`core.cjs` for Class 12 groups only); Class 10 chunking is unchanged. On the live sheet, one call for 19 marks took 95.2 s of
its 120 s cap, about 5 s per mark, so a 15-mark call should take about 75 s.

A Class 12 Full Mock sends its 18 subjective questions (60 marks) to the grader. They are graded in 5 parallel calls of
13, 15, 15, 13 and 4 marks.

## One arithmetic slip costs half a mark (C12-SLIP-HALF-1, 26 Dec 2026)

**Every Class 12 subject, server rule.** The same sheet was graded twice (Physics CT-18 Q14(b)): "v₀ = 15 − 6.25 = 9.75", then the lens
equation worked correctly from 9.75. One reply split the scheme's 1-mark point (4.5/5), the other kept it whole (4/5).

- The arithmetic check already charges ½ for a slip the model missed. This holds the model to the same ½ for a slip it found.
- It applies only when all of these hold: the step lost exactly 1 mark; exactly one plain numeric line of it is false; the wrong value is used
  afterwards; every later line reads "symbol = sum = result" and is right to its last place; and the marker's comment is only
  the corrected sum (a fixed form, e.g. "15 - 6.25 is 8.75 cm, not 9.75 cm").
- It gives back ½, once. A later line that is false, unreadable or not derived keeps the marker's mark.
- It never applies to a wrong set-up, to a step standing on a wrong set-up or departure earlier in its part (owner ruling, 12 Dec 2026), to a
  zeroed or flagged step, or to a 1-mark question.
- Source: "No marks to be deducted for the cumulative effect of an error. It should be penalized only once." (P24a p.2, M25 p.2).
- Switch off: `GRADER_C12_SLIP_HALF_DISABLED=1`.

Not covered (the marker's own mark stands): slips in symbolic working, sums written with units inside, fractions or powers of ten, and comments worded beyond the slip. Class 10 is unchanged.
