// C12-AUTHORED-2C (11 Dec 2026): the owner-approved sample row(s) for application-of-integrals, corrected per sample15/EXAMINER_REVIEW.md.
// Kept in this separate `.authored2sample.ts` file so lanes A and B can write `application-of-integrals.authored2.ts` at the same time.
// Ids are renumbered 901/902 (not the sample's 031/032) so they cannot clash with the lane that writes this chapter.
// Every number and answer was checked with sympy (authored2/C/sample). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_AUTHORED2_SAMPLE: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-AI-901",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-application-of-integrals",
    "subtopic": "Area of a triangle formed by three lines (or given vertices), found by integration",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Using integration, find the area of the triangular region whose sides lie along the lines 2x − y + 2 = 0, 3x + 2y = 18 and x + 3y = 6.",
    "answer": "14 sq. units",
    "solutionSteps": [
      "[1.5 marks] Solving the lines in pairs gives the vertices (½ each): A(0, 2) from 2x − y + 2 = 0 and x + 3y = 6; B(2, 6) from 2x − y + 2 = 0 and 3x + 2y = 18; C(6, 0) from 3x + 2y = 18 and x + 3y = 6.",
      "[1 mark] Diagram: triangle ABC with AB on y = 2x + 2, BC on y = (18 − 3x)/2 and AC on y = (6 − x)/3; the region inside the triangle is shaded. AB and BC lie above AC.",
      "[1 mark] Area = \\(\\int_{0}^{2} (2x + 2)\\,dx + \\int_{2}^{6} \\frac{18 - 3x}{2}\\,dx - \\int_{0}^{6} \\frac{6 - x}{3}\\,dx\\).",
      "[1 mark] \\(\\Big[ x^{2} + 2x \\Big]_{0}^{2}\\) = 8; \\(\\frac{1}{2} \\Big[ 18x - \\frac{3x^{2}}{2} \\Big]_{2}^{6}\\) = (1/2)(54 − 30) = 12; \\(\\frac{1}{3} \\Big[ 6x - \\frac{x^{2}}{2} \\Big]_{0}^{6}\\) = 6 (½ if one of the three is wrong).",
      "[0.5 mark] Area = 8 + 12 − 6 = 14 sq. units."
    ],
    "finalAnswer": "14 sq. units",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2019-65-4-1-27b",
    "modelledOn": "C12M-PYQ-2019-65-4-1-27b"
  },
];
