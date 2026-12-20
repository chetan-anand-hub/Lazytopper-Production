# Authoring rules for LazyTopper-authored Class 12 Physics rows

Read this before you write or replace any `C12P-LT-…` row (`<chapter>.authored.ts`). The generator
(`scripts/c12phys/rowsToTs.mjs` with `scripts/c12phys/authored.mjs`) refuses an incomplete row, and three guards check the rest:
`authoredOriginality.guard.test.ts` (text and physics data), `authoredKeyBalance.guard.test.ts` (MCQ keys) and `index.test.ts`
(the bank rules every row obeys). They catch only what a mechanical rule can see. The rest of these rules are yours to keep.
How an authoring lane runs and delivers: `scripts/c12phys/AUTHORING_LANE_SPEC.md`.

## The owner rule

An authored question is modelled on an official question: NCERT, Exemplar, a board paper (PYQ), a Sample Question Paper (SQP) or
CBSE practice material. It never copies that question's text, numbers, story or figures. **Changing one constant still counts as a
copy.**

## When a row is a copy

Compare the row with every official question. That includes NCERT and Exemplar **solved examples**, which are not bank rows. Compare
it with the other authored rows too. It is a copy if any rule below holds.

1. **Same physics.** The same set-up and the same ask, in any wording.
2. **One change.** That set-up with ONE value, sign, material or condition changed. Physics shapes of this rule:
   - **the same circuit topology with one resistor (cell, capacitor) changed**: three resistors in parallel across 12 V with 6 Ω
     made 4 Ω;
   - **the same lens or mirror set-up with one distance changed**: a convex lens of focal length 20 cm, object at 30 cm → 25 cm. With
     a sign convention written in (f = −20 cm, u = −45 cm) it is still the same set-up;
   - **the same field set-up with one charge, distance or current changed**: two charges, one moved; a solenoid with the turns
     changed.
3. **Same data.** The same data in any words, for any task:
   - **the same numerical with its units rescaled**: 20 cm and 30 cm written as 0.20 m and 0.30 m; 2 μF as 2 × 10⁻⁶ F; 3 eV in
     joules;
   - **the same data set with a new ask**, including one step of the official solution (equivalent capacitance alone, from an
     official row that asks for capacitance, charge and energy);
   - **a rescaled data set**: every resistance doubled, every distance halved. The working is the same up to a factor.
4. **Same story.** The official narrative or experiment with its numbers changed: the same apparatus described step by step, the same
   case-study passage, the same "a student performs …" account.
5. **Same graph or figure, relabelled.** The same graph with its axes swapped or relabelled ("V versus I" as "I versus V";
   x-axis ↔ y-axis), the same circuit redrawn, the same ray diagram mirrored. An official figure is never traced, cropped or redrawn
   for an authored row.
6. **A lettered general result with numbers put in.** An official "show that the field at distance r is …" asked as "find the field
   at 5 cm" with the same set-up is rule 1, not a new question.
7. **Standard derivations are NCERT text.** An authored row never asks one: "derive", "obtain / deduce / establish an expression,
   relation or formula" (the mirror equation, the lens-maker's formula, the field of a dipole, the emf of a rod, the cyclotron
   frequency, Einstein's equation, the Bohr radius …). Those questions enter the bank only as NCERT-sourced rows
   (`C12P-NCERT-…`, `source: "ncert"`). The generator refuses an authored stem with a derivation ask.

Two or more **independent** changes are not a copy: a different set-up, a different unknown, or new data in a new configuration. A
shared stem ("A convex lens of focal length …") with genuinely new data and a different ask is fine.

## Similar practice: variants of our own rows (owner ruling, 11 Dec 2026, as Maths)

A group of authored rows on one template is intended practice, provided each is a genuine **variant**: the same method, numbers
chosen so the working differs (a different current split, image on the other side, a different sign of the answer), and the
difficulty steps up within the family (clean numbers first, then decimals or powers of ten, then a trap such as a virtual image).
Not allowed between our own rows: an **exact duplicate** (the same data) or a **rescaled duplicate**.

**Family tag.** A row may carry `variantFamily` (for example `"ROP-concave-mirror-real-image"`); rows on one template share it.
Practice may serve a family back to back; papers will take at most one row per family (planned, as Maths). A shared family never
excuses a duplicate. No true/false Assertion-Reason pair on the same data as filler.

## What the guards check, and what they do not

`authoredOriginality.guard.test.ts` compares every `C12P-LT` row with every official bank row (board, SQP, CBSE booklet, NCERT,
Exemplar) and with `__fixtures__/ncertExemplarReference.ts`, the NCERT / Exemplar items that are not bank rows (built by
`node lazytopper/scripts/c12phys/authored.mjs reference <rows>`; empty until those rows are extracted, so until then it guards
against the bank only).

| Rule | How the guard sees it |
|---|---|
| 1 | `exact` (normalised text equal), `near` (text ratio ≥ 96) |
| 2 | `oneconst` (text equal with numbers masked, one number differs); `data-1` (same chapter, same kinds of quantity, ONE quantity changed; with two quantities, the same named set-up too: a capacitor, a concave mirror, parallel …) |
| 3 | `data` (the same quantities, in SI, in any words and units); `data-scaled` (one kind of quantity rescaled by one factor); `data-sub` (the row's data, three or more quantities, is part of an official row's) |
| 4 | `mask` (official text, several numbers changed); `story` (official text with numbers masked, ratio ≥ 95) |
| 5 | `axes` (the same text after "X versus Y" ↔ "Y versus X", "graph between X and Y" ↔ "Y and X", x-axis ↔ y-axis) |
| 7 | the generator: a derivation ask on an authored row stops the run; `authoredRowErrors` re-checks the bank |

**Data atoms.** Every number with a unit becomes an SI quantity (|value| to four significant figures: 20 cm = 0.2 m, 2 μF,
10⁻⁶ C, 2 eV = 3.204 × 10⁻¹⁹ J), plus refractive indices and coil turns, read from the stem and the figure description. Angles
alone never count (45°, 60°, 90° are everywhere). Between two authored rows only `exact`, `data` and `data-scaled` fire.

**Calibrated** on the 912 official rows (20 Dec 2026): judged against every row of another paper, the text rules fire on no pair
and the data rules on four pairs, each a real one-constant or same-data pair that CBSE itself printed twice.

**The guards cannot see:**

- data that sits only in a figure (a circuit with its values only in the drawing): read the official figure yourself;
- a set-up described in words without numbers ("a charged ring", "an equilateral prism") asked the same way;
- a sub-task of an official solution that has no numbers;
- a mirrored or redrawn figure;
- a story re-told in new words.

**A clean guard run means "not found", not "original".** Before you submit a row, search the NCERT book (examples and exercises),
the Exemplar, the PYQ, SQP and CBSE booklet rows, and the other authored rows for its set-up and data.

## Labelling: competency-based (Content Standard R2)

`isCompetencyBased` is the rubric's call, never set to reach a target. **True** only when the question applies concepts to an
unfamiliar situation, reads data, a graph, a table, a figure or a passage, predicts or reasons in a new context, or is case-based.
**False** for recall, definitions, standard NCERT derivations and standard NCERT-style numericals. Every authored row gives a
one-line `competencyReason`. The lane target is **≥ 55% CBQ** of authored rows (by count): write competency questions, never relabel.

## Step marking (CLAUDE.md §13, Physics)

- Steps carry `"[N mark]"` prefixes summing to the marks (½ and 1½ allowed). The generator refuses fewer steps than §13's minimum:
  1 (1-mark MCQ / A-R), 2 (2-mark), 3 (3-mark), 4 (4-mark case, one per sub-part), 5 (5-mark).
- **Numericals:** the formula is its own ½-mark step; substitution; the answer **with its SI unit** (an answer without its unit
  loses ½ mark in the scheme). `finalAnswer` carries the result with its unit.
- **Diagrams:** a stem that asks to draw has a `"[N mark] Diagram: …"` step and, when it says "labelled", a separate
  `"[N mark] Labels: …"` step listing every label the scheme expects. The row gives `solutionFigure`: an exact spec of the model
  diagram (elements, positions, values, labels). **Ray diagrams** list every required ray and its arrow direction in that spec
  ("from B parallel to the axis, reflected through F; arrows on every ray in the direction of travel").
- **MCQ:** one step, the correct option with a one-line justification, ending "Correct option: (X)". Exactly one option is correct.
  Spread keys (no letter on more than round(0.4 n) of a file's n ≥ 8 MCQs; spread smaller files by hand too); when you move options,
  move the letter in `finalAnswer` and the step with them.
- **Assertion-Reason:** check the Reason as a free-standing statement at every edge case its solution names.
- No step only restates the line before it; no marking-policy text in a step.

## Figures

- A question figure on an authored row is an **exact SVG** drawn from its spec (`figure` = the spec in words, `figureSvg` = the
  `.svg` under `figs/` next to the rows file): circuit elements with their values, lenses and mirrors to scale with F and C marked,
  graphs with labelled axes and units. **Never an image model, never a crop or trace of an official figure.** The generator
  sanitises the SVG (no scripts, links or embedded images; ≤ 60 KB) and serves it at `/figures/c12-phys/<rowId>.svg`.
- A stem that refers to a figure without one is refused (an authored row is never `figure-missing`).

## Every row needs a correct worked solution

Solve the question yourself, step by step, before you write it; check units, signs (sign convention for mirrors and lenses), powers
of ten and significant figures; check the key of every MCQ against the working. A 5-mark row carries a Section E load; a 3-mark row
no more than two tasks; a 1-mark MCQ can be done in about a minute.
