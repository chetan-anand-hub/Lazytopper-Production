# Authoring rules for LazyTopper-authored Class 12 Maths rows

Read this before you write or replace any `*.authored*.ts` row. The guard is `authoredOriginality.guard.test.ts`. It catches only what a string rule can see, so the rest of these rules are yours to keep.

## The owner rule

An authored question is modelled on an official NCERT, Exemplar, PYQ or SQP question. It never copies that question's text, numbers, story or figures. Changing one constant still counts as a copy.

## When a row is a copy

Compare the row with every official question, including NCERT and Exemplar **solved examples**, which are not bank rows. Also compare it with every other authored row. It is a copy if any rule below holds.

1. **Same maths.** It has the same mathematical object and the same task, in any wording.
2. **One change.** It is that object with ONE constant, sign, limit, interval, domain or exponent changed. A mirror counts as one change: sin↔cos, tan↔cot, sec↔cosec, or x↔y (with the axes).
3. **Same data.** It has the same story with most of the same data, or the same data set with a different ask (a probability triple, an LPP constraint set, a matrix, a set of points). This includes asking for one step of the official solution. For example, "write in simplest form" is the first line of the NCERT derivative solution. "Absolute maximum" is half of the Exemplar's "difference between the greatest and least values".
4. **Disguised copy.** It is one of these, which change how the question looks but not its mathematics:
   - **A lettered general result with numbers put in.** For example:
     - ∫₀^π x dx/(a²cos²x + b²sin²x) with a = 1, b = √2, which gives ∫₀^π x/(1 + sin²x) dx;
     - e^{ax}(c₁ cos bx + c₂ sin bx) with a = 3, b = 2.
   - **An identity rewrite.**
     - tan²x = sec²x − 1, so ∫ x tan²x dx is ∫ x sec²x dx − ∫ x dx.
     - cot²x = cosec²x − 1, and sin²x = 1 − cos²x.
     - cos⁻¹u = π/2 − sin⁻¹u, and likewise cot⁻¹ ↔ tan⁻¹ and sec⁻¹ ↔ cosec⁻¹.
     - 1 + sin²x = cos²x + 2 sin²x. This one turns NCERT's lettered example into a "new" integrand.
   - **A shift or rescaling of the variable.** For example, Y = y + 1 turns (y + 1) dx + (x − 3(y + 1)²) dy = 0 into Y dx + (x − 3Y²) dY = 0.
   - **The same function plus a constant.** For example, cos⁻¹(4x³ − 3x) = π/2 + sin⁻¹(3x − 4x³) on (−1/2, 1/2), which has the same derivative as the PYQ.
   - **The sign mirror or a one-line corollary of a stated result.** For example, "P, Q symmetric and PQ = −QP ⇒ PQ is skew-symmetric" mirrors "AB is symmetric iff AB = BA". It is also a corollary of "AB − BA is skew-symmetric".

Two or more **independent** changes to the mathematics are not a copy. Nor is a different function, region or task, even when the CBSE stem is shared. "Independent" means the changes do not cancel out through rules 2–4.

## What the guard checks, and what it does not

The guard runs these rules mechanically, both against the bank and against `__fixtures__/ncertExemplarReference.ts`. That fixture holds the maths core of every NCERT solved example and exercise, and every Exemplar solved example.

| Rule | How the guard sees it |
|---|---|
| 1 | exact text; near-identical text (raw ≥ 96 and core ≥ 85); equal maths core; core ratio ≥ 92 |
| 2 | `oneconst=` (one number differs); `swap=` (sin↔cos, tan↔cot, sec↔cosec, x↔y); `domain=` (equal once the domain clause and a leading "y =" are removed) |
| 3 | only when the data sits in the question text, so the maths cores match |
| 4 | `identity=`: one rewrite from `IDENTITIES` in the guard (tan² ↔ sec², cot² ↔ cosec², sin² ↔ 1 − cos², and the complementary inverse functions); `lettered=`: a row with two or more parameters (a, b, c, m, n, p, q, λ) whose mask equals this row's with numbers in their place |

The guard **cannot** see:

- variable shifts;
- "plus a constant";
- a lettered result in a different algebraic form (IN-023, CD-019);
- a coefficient change inside a rearranged equation (DE-026);
- sign mirrors of theorems;
- a sub-task of an official solution;
- stories (probability, word problems).

The fixture is extracted from the PDF text layer and loses information:

- **Vectors:** arrows and hats are lost.
- **Matrices:** brackets are lost.
- **Probability:** stories keep almost no maths, so cover is thin.

Check the coverage table in the fixture before you trust a clean result. **A clean guard run means "not found", not "original".** Before you submit a row, search the NCERT book (examples and exercises), the Exemplar (examples and exercises), the PYQ and SQP rows and the other authored rows for its maths core.

## When you replace a copy

- **Change the task, not just the numbers.** These templates are crowded. Do not add another of them:
  - a + b + c = 0 with three magnitudes;
  - |a|, |b|, a·b → |a ± b|;
  - "values of a for which f is strictly increasing on R";
  - A² + pA + qI = O ⇒ A⁻¹;
  - (x + 1)dy/dx − ky = (x + 1)ⁿ;
  - homogeneous y/x + f(y/x).
- **Re-judge the difficulty.** "Hard" is only for a question beyond the usual board pattern. Never inherit the label of the row you replace.
- **Re-run the guard,** then search by hand as above. The guard has missed copies before.

## MCQ and Assertion-Reason hygiene

- Exactly one option is correct. Options are labelled (A)–(D), in uppercase, in the steps and in `finalAnswer`.
- **Interval keys:** no distractor may be a sub-interval of the key for an increasing/decreasing question, because f is monotonic there too. `authoredIntervalOptions.guard.test.ts` checks this.
- **Assertion-Reason:** check the Reason, as a free-standing statement, at every edge case its own solution names. Examples:
  - "obtuse" excludes θ = π, so write π/2 < θ ≤ π;
  - "P(A)P(B) is non-zero" needs P(A), P(B) > 0;
  - tan⁻¹x + tan⁻¹(1/x) = π/2 holds only for x > 0.

## Scheme and notation

- **Diagrams and graphs earn marks.** In area questions the diagram is a marked step ("Diagram: …"). In a graphical LPP question, the graph and the shaded feasible region are a marked step, and the stem says "graphically".
- **No step only restates the line before it.**
- **The load fits the marks.**
  - A 5-mark question carries a Section D load.
  - A 3-mark question carries no more than two tasks.
  - A 1-mark MCQ can be done in about a minute.
- **Use NCERT notation.** Write "I.F." (not IF) and ⁿCᵣ (not C(n, r)). For sets, use \(\mathbf{R}\) and \(\mathbf{Z}\).
- **No marking-policy text in `solutionSteps`.** Write only the mark tag and the mathematics.
