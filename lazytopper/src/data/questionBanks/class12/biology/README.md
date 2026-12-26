# Class 12 Biology (044) question bank (BIO-INFRA-1, 26 Dec 2026)

The Biology twin of `../physics/`. DARK: nothing served imports it or its figure bindings (`index.test.ts` checks). Papers, product page
and grading are later lanes. **`../physics/README.md` explains the row shape, the stored section letters (case = `E`, 5-mark = `D`), the
pins, the refuse-on-change rule and the figure boxes; all of it holds here.** This file lists only what differs.

- **Curriculum** `src/curriculum/class12Biology.ts` (official PDF, pages cited): 13 chapters, units VI-X = 16 / 20 / 12 / 12 / 10.
  `class12BiologyBanned.ts` says for each entry whether the PDF prints the exclusion (Environmental Issues, formative only) or the topic
  is only absent from the list. Evolution, heredity and sex determination are IN; the Class 10 guard is not used here.
- **Generator** `scripts/c12bio/rowsToTs.mjs`: the Physics generator's code run with a Biology profile (ids `C12B-`, 044, own figure and
  draw patterns). It adds four rules: Unicode notation only (Iᴬ, Xʰ, 10⁻⁹, never `^` or `_`), a `Labels:` step needs a `Diagram:` step,
  a `Diagram:` step needs `solutionFigure`, and authored rows are refused until their own rules lane exists. The Physics symbol fixer is
  not applied: species names, sequences and genotypes are stored as delivered.

```
node lazytopper/scripts/c12bio/rowsToTs.mjs <rows folder> --src-root <folder of the official QP PDFs>
```

  Under `--src-root`: `SQP_<session>.pdf`, `C12_Biology_APQ_<session>[_Set<n>].pdf`, `C12_Biology_CFPQ_Vol1_2023.pdf`,
  `C12_Biology_CFPQ_Vol2.pdf`, and board papers named with the year and the set (`2026_57-1-1.pdf`).

## First rows: SQPs 2023-24 to 2026-27 (155 rows)

- Stems are verbatim; a printed choice (option A or B) is two rows, the second with a `B` id. Only plain typing slips are put right
  (weak for "week", "Trophic" for "Tropic", pUC18 / pBR322 case in 2023-24 Q29). The numbering of 2025-26 Q21 OR is the
  paper's own (the marking scheme numbers it differently).
- Left out: the separate questions printed "For Visually impaired students" (substitutes for figure questions, not part of the 33).
- Steps follow the official scheme. Where it prints one total for a list of points, the split between steps is ours. A one-mark step
  written by us because the scheme prints only the letter is in `authoredStepIdx`.
- 2026-27 Q6 prints only A-D under four tubes and 2023-24 Q10 prints its options inside the image: the option text names the tube / row.
- `solutionFigureSpec` names the NCERT figure by chapter and title. NCERT figure numbers were not checked (the book was not a source).
- `keyNote` (the row stores the right answer, the note says what the official key prints): 2026-27 Q31 OR, 2025-26 Q25 (part B), 2024-25 Q23 and Q29,
  2023-24 Q20, Q31 and Q32 OR.
- Kept for practice, never pinned: `key-doubtful` 2026-27 Q4 (the printed curve also fits option D), 2025-26 Q25 (ichthyosaur as the
  "most primitive"), 2024-25 Q8 (options A and B printed identical), 2023-24 Q20 and Q31; `two-correct-options` 2023-24 Q10 (rows a and d).

## Booklet rows (BIO-INGEST-1, 26 Dec 2026)

CBSE competency booklets Vol 1 and Vol 2 and the three CBSE practice papers (2022-23, 2023-24 Set 1 and 2). Taken for the whole Class 12
product, not only for papers: recall and odd-shape questions are in, practice-only where no 2026-27 paper prints the shape.

- Proofread by someone who did not write them: every stem and option against the PDF, every MCQ solved blind, every figure crop seen.
- Five questions printed in both Vol 2 and the 2022-23 paper are one row each (`alsoIn`).
- Somatic hybridisation (Vol 1 Q168, Vol 2 Q121, Set 1 Q11) is taught in NCERT chapter 10 but not named in the syllabus line:
  `syllabus-depth`, practice only.
- Set aside, not in the bank: removed chapters and Environmental Issues, plus two questions that cannot be answered as printed (Vol 2 Q100, Vol 1 Q245).
- Every row whose official key we do not follow carries `keyNote`; keys that cannot be settled are `key-doubtful` and never on a paper.

## Board papers 2025 and 2026, set 1 of each series (BIO-INGEST-1)

Eleven papers, 428 rows, each checked as 33 questions / 70 marks. The 2025 PDFs are scans: every page was compared by eye with the rows. Two rules
the generator gained for them: stems alike but for an opposite word (limited / unlimited) are two questions, and a typeset sequence
under "shown below" is not a figure.

## Board papers 2023 and 2024, compartment papers 2024 to 2026, set 1 of each (BIO-INGEST-1)

Eleven papers, 420 questions printed, 418 kept: 2023 57/5/1 Q4 and 57/3/1 Q10 have no correct option as printed and are set aside.
Naming the parts of a standard NCERT figure is recall, not a competency question.

Marking notes (BIO-GRADER-1): a scheme's own "no mark if", "deduct ½" and "any N" notes are kept in the step they belong to, because the grader sees only
the row. Four rows whose scheme gives marks "to each student" or "if attempted" are faulty questions, `key-doubtful`, practice only, with the reason in
`keyNote`: 2024 57/3/1 Q24, 57/1/1 Q30, 57/5/1 Q31, and 2026 57/5/1 Q17.

## Case studies with an OR (BIO-CASES-1, 26 Dec 2026)

Papers launch without internal choices, so 45 official case studies that print an OR in one part are two rows each, `<id>A` and `<id>B`
(the Chemistry form): the same passage and figure, one alternative each, its own steps and answer. "Attempt either subpart C or D" is
dropped and D is printed as C; nothing else in the stem changes. 2026 57/5/1 Q30A is practice only: its part (c) needs the other
alternative. 2023-24 Q30A leaves out graphs A and B, which only the B alternative uses. Seven vetoed cases keep their OR. The split is in the raw
rows (`work/cases1_fixes_*.json`, applied by `work/apply_fixes.py`).

## NCERT and Exemplar (BIO-INGEST-1)

Chapter exercises of NCERT (13 chapters) and the NCERT Exemplar with its model paper; old Exemplar chapter numbers are mapped to the 2026-27 ones.
Neither prints marks, so the marks are ours. NCERT prints no answers: those steps are ours, checked against the book by a second person,
and end up in `authoredStepIdx`. Exemplar chapter 1 (old "Reproduction in Organisms", removed) was not read: the PDF is broken.

## Guards

`index.test.ts`, `pipeline.test.ts` (fixture `scripts/c12bio/fixtures/booklet_rows.json`), `solveTime/solveTime.guard.test.ts` and
`src/curriculum/registry.test.ts`.
