// C12-AUTHORED-2C (11 Dec 2026): the owner-approved sample row(s) for linear-programming, corrected per sample15/EXAMINER_REVIEW.md.
// Kept in this separate `.authored2sample.ts` file so lanes A and B can write `linear-programming.authored2.ts` at the same time.
// Ids are renumbered 901/902 (not the sample's 031/032) so they cannot clash with the lane that writes this chapter.
// Every number and answer was checked with sympy (authored2/C/sample). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_AUTHORED2_SAMPLE: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-LPP-901",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "The feasible region of an LPP given by the constraints 2x + y ≥ 6, x + 2y ≥ 6, x ≥ 0, y ≥ 0 is unbounded, with corner points (0, 6), (2, 2) and (6, 0), as shown in the figure. [Figure: first quadrant, axes from 0 to 9; the lines 2x + y = 6 (through (0, 6) and (3, 0)) and x + 2y = 6 (through (0, 3) and (6, 0)) are drawn and labelled; the region on or above both lines is shaded and is open towards the top and the right; the corner points (0, 6), (2, 2) and (6, 0) are marked.] For the objective function Z = 3x + 2y, which of the following is true?",
    "options": [
      "Z has a minimum value 10 and a maximum value 18",
      "Z has a minimum value 10 but no maximum value",
      "Z has a maximum value 18 but no minimum value",
      "Z has neither a minimum value nor a maximum value"
    ],
    "answer": "Z has a minimum value 10 but no maximum value",
    "solutionSteps": [
      "[1 mark] At the corners Z(0, 6) = 12, Z(2, 2) = 10, Z(6, 0) = 18. The open half-plane 3x + 2y < 10 has no point in common with the feasible region, so the minimum value 10 (at (2, 2)) exists. The half-plane 3x + 2y > 18 does contain points of the region (for example (8, 0)), so Z has no maximum value. Correct option: (B)."
    ],
    "finalAnswer": "(B) Z has a minimum value 10 but no maximum value",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-14",
    "modelledOn": "C12M-PYQ-2026-65-4-1-14"
  },
];
