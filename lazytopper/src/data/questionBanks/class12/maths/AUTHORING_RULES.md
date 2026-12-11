# Authoring rules for LazyTopper-authored Class 12 Maths rows

Read this before you write or replace any `*.authored*.ts` row. Three guards check these rules: `authoredOriginality.guard.test.ts` (text), `authoredDataOriginality.guard.test.ts` (data) and `authoredKeyBalance.guard.test.ts` (MCQ keys). They catch only what a mechanical rule can see, so the rest of these rules are yours to keep.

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

5. **Same data, new words.** It reuses the DATA of an official question, in any story and for any task: the same vectors or points, the same line (in any Cartesian or vector form, from any point on it, with its ratios scaled), the same matrix (scaled, sign-flipped, transposed or permuted), the same LPP constraint set or the same pair of constraint lines (an inequality flipped or scaled counts as the same line), the same curve and region, the same definite integral and limits, the same matrix identity (A² − 4A − 5I = O), or the same two-event probability space (P(A) = 0.6, P(B) = 0.5, P(A ∪ B) = 0.8 is the data of P(B) = 3/5, P(A|B) = 1/2, P(A ∪ B) = 4/5). A scaled, shifted or mirrored data set is still the same data.
6. **Bayes assembled from parts.** A total-probability or Bayes row whose prior set comes from one row and whose likelihoods come from another is a copy when either source is official. Check the prior set and the likelihood set SEPARATELY against the bank, and never reuse an official prior set (50/30/20, 25/35/40 …) even with new likelihoods.

Two or more **independent** changes to the mathematics are not a copy. Nor is a different function, region or task, even when the CBSE stem is shared. "Independent" means the changes do not cancel out through rules 2–4.

## Similar practice: variants of our own rows (owner ruling, 11 Dec 2026)

Students master a method by solving several questions of one type. Inside OUR bank, a group of rows on one template is intended, provided each is a genuine **variant**:

- same method and template, but numbers chosen so the working genuinely differs (the factorisation, limits, intersection points or case split change, and the answer is not a scaled copy of a sibling's);
- within a family, the difficulty steps up (integer answers first, then surds or fractions, then a trap).

Still not allowed between our own rows: an **exact duplicate** (the same data) or a **rescaled duplicate** (the same data scaled, so the working is identical up to a factor). `authoredDataOriginality.guard.test.ts` flags exactly these, and nothing else, between two authored rows. Against official rows it stays strict (rules 1–6).

**Family tag.** A row may carry an optional `variantFamily` string (for example `"IN-xf(sinx)-0-pi"`); rows on one template share it. Practice and drill sets may serve a family back to back. A planned follow-up will make mocks, chapter tests and worksheets pick **at most one row per family per paper**; that is not built yet. A shared family never excuses a duplicate. (The field is not yet in `CanonicalQuestion`; the guard reads it when present and checks it is a non-empty string on an authored row.)

**No true/false pair on the same object as filler.** Do not write two rows (typically two Assertion-Reason items) on the same determinant, system, matrix or probability data, one where the claim is true and one where it is false. That is one item split in two, not practice; give each row its own data.

## What the guard checks, and what it does not

The guard runs these rules mechanically, both against the bank and against `__fixtures__/ncertExemplarReference.ts`. That fixture holds the maths core of every NCERT solved example and exercise, and every Exemplar solved example.

| Rule | How the guard sees it |
|---|---|
| 1 | exact text; near-identical text (raw ≥ 96 and core ≥ 85); equal maths core; core ratio ≥ 92 |
| 2 | `oneconst=` (one number differs); `swap=` (sin↔cos, tan↔cot, sec↔cosec, x↔y); `domain=` (equal once the domain clause and a leading "y =" are removed) |
| 3 | text guard: only when the maths cores match; data guard: same data in any words (below) |
| 5, 6 | data guard only (below) |
| 4 | `identity=`: one rewrite from `IDENTITIES` in the guard (tan² ↔ sec², cot² ↔ cosec², sin² ↔ 1 − cos², and the complementary inverse functions); `lettered=`: a row with two or more parameters (a, b, c, m, n, p, q, λ) whose mask equals this row's with numbers in their place |

**The data guard** (`authoredDataOriginality.guard.test.ts`) extracts the data atoms of every questionText — 3-vectors and directions, whole lines, points and point shapes, 2-D corner and vertex sets, straight lines and LPP constraint sets, curves and regions, matrices and 3-equation systems, matrix identities, definite integrals and limits, Bayes priors and likelihoods, two-event probability spaces and bare probability lists — up to scale, sign and shift. Against an official row or the NCERT/Exemplar fixture it flags ONE highly specific atom in common (a whole line, a whole constraint set, a prior set of three or more parts, a solved two-event space, a matrix, a region, a point shape) or TWO substantive atoms (two directions, two constraint lines, two points). Between two authored rows it flags only the same data set. It cannot see data that is not in the text (magnitudes such as |a| = 5, |b| = 3, |a + b| = 7; dice and coins described in words; |P| and |Q| given as numbers), so those stay manual checks.

The text guard **cannot** see:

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

- **Key balance.** Never write the correct option first by habit. In any authored file with 8 or more four-option MCQs (Assertion-Reason items not counted), no letter may key more than round(0.4 · n) of them: 3 of 8, 4 of 10, 5 of 12, 12 of 30. `authoredKeyBalance.guard.test.ts` checks this. Spread the keys of smaller files by hand too. When you move options, move the letter in `finalAnswer` and in the "Correct option: (X)" step with them; the guard checks that both name the option whose text is `answer`.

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
