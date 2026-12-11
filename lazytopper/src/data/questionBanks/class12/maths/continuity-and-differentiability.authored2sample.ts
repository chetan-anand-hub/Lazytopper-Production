// C12-AUTHORED-2C (11 Dec 2026): the owner-approved sample row(s) for continuity-and-differentiability, corrected per sample15/EXAMINER_REVIEW.md.
// Kept in this separate `.authored2sample.ts` file so lanes A and B can write `continuity-and-differentiability.authored2.ts` at the same time.
// Ids are renumbered 901/902 (not the sample's 031/032) so they cannot clash with the lane that writes this chapter.
// Every number and answer was checked with sympy (authored2/C/sample). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_AUTHORED2_SAMPLE: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-CD-901",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "A designer models one section of a roller-coaster track by the function \\(f(x) = \\begin{cases} x^{3} - 3x + 4, & 0 \\le x < 2 \\\\ 9x - 12, & 2 \\le x < 4 \\\\ x^{2} + 8, & 4 \\le x \\le 6 \\end{cases}\\) The ride is smooth at a joint if f is differentiable there. Based on the above information, answer the following questions: (i) Show that f is continuous at x = 2. (ii) Find f′(x) for 0 < x < 2 and for 4 < x < 6. (iii)(a) Find the left-hand and right-hand derivatives of f at x = 4. Is the ride smooth at x = 4? Justify your answer.",
    "answer": "(i) LHL = RHL = f(2) = 6, so continuous at x = 2 (ii) f′(x) = 3x² − 3 on (0, 2); f′(x) = 2x on (4, 6) (iii)(a) LHD = 9, RHD = 8; not smooth at x = 4",
    "solutionSteps": [
      "[0.5 mark] (i) LHL = \\(\\lim\\limits_{x \\to 2^{-}} (x^{3} - 3x + 4)\\) = 8 − 6 + 4 = 6 and RHL = \\(\\lim\\limits_{x \\to 2^{+}} (9x - 12)\\) = 6.",
      "[0.5 mark] f(2) = 9(2) − 12 = 6 = LHL = RHL, so f is continuous at x = 2.",
      "[0.5 mark] (ii) For 0 < x < 2, f′(x) = 3x² − 3.",
      "[0.5 mark] For 4 < x < 6, f′(x) = 2x.",
      "[1 mark] (iii)(a) f(4) = 16 + 8 = 24. LHD at 4 = \\(\\lim\\limits_{h \\to 0} \\frac{f(4 - h) - f(4)}{-h} = \\lim\\limits_{h \\to 0} \\frac{9(4 - h) - 12 - 24}{-h} = \\lim\\limits_{h \\to 0} \\frac{-9h}{-h}\\) = 9.",
      "[0.5 mark] RHD at 4 = \\(\\lim\\limits_{h \\to 0} \\frac{(4 + h)^{2} + 8 - 24}{h} = \\lim\\limits_{h \\to 0} (8 + h)\\) = 8.",
      "[0.5 mark] LHD ≠ RHD, so f is not differentiable at x = 4: the ride is not smooth at x = 4. (Alternative accepted: the derivatives of the two pieces, 9 and 2x = 8, compared at x = 4, provided continuity at x = 4 is shown or stated.)"
    ],
    "finalAnswer": "(i) continuous at x = 2 (f(2) = 6) (ii) f′(x) = 3x² − 3 on (0, 2); f′(x) = 2x on (4, 6) (iii)(a) LHD = 9, RHD = 8; not smooth at x = 4",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-38a",
    "modelledOn": "C12M-PYQ-2026-65-2-1-38a"
  },
  {
    "id": "C12M-LT-CD-902",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "A designer models one section of a roller-coaster track by the function \\(f(x) = \\begin{cases} x^{3} - 3x + 4, & 0 \\le x < 2 \\\\ 9x - 12, & 2 \\le x < 4 \\\\ x^{2} + 8, & 4 \\le x \\le 6 \\end{cases}\\) The ride is smooth at a joint if f is differentiable there. Based on the above information, answer the following questions: (i) Show that f is continuous at x = 2. (ii) Find f′(x) for 0 < x < 2 and for 4 < x < 6. (iii)(b) Is the ride smooth at x = 2? Justify your answer.",
    "answer": "(i) LHL = RHL = f(2) = 6, so continuous at x = 2 (ii) f′(x) = 3x² − 3 on (0, 2); f′(x) = 2x on (4, 6) (iii)(b) LHD = RHD = 9 at x = 2; smooth at x = 2",
    "solutionSteps": [
      "[0.5 mark] (i) LHL = \\(\\lim\\limits_{x \\to 2^{-}} (x^{3} - 3x + 4)\\) = 8 − 6 + 4 = 6 and RHL = \\(\\lim\\limits_{x \\to 2^{+}} (9x - 12)\\) = 6.",
      "[0.5 mark] f(2) = 9(2) − 12 = 6 = LHL = RHL, so f is continuous at x = 2.",
      "[0.5 mark] (ii) For 0 < x < 2, f′(x) = 3x² − 3.",
      "[0.5 mark] For 4 < x < 6, f′(x) = 2x.",
      "[1 mark] (iii)(b) f(2 − h) = (2 − h)³ − 3(2 − h) + 4 = 6 − 9h + 6h² − h³, so LHD at 2 = \\(\\lim\\limits_{h \\to 0} \\frac{6 - 9h + 6h^{2} - h^{3} - 6}{-h} = \\lim\\limits_{h \\to 0} (9 - 6h + h^{2})\\) = 9.",
      "[0.5 mark] RHD at 2 = \\(\\lim\\limits_{h \\to 0} \\frac{9(2 + h) - 12 - 6}{h}\\) = 9.",
      "[0.5 mark] LHD = RHD = 9, so f is differentiable at x = 2: the ride is smooth at x = 2. (Alternative accepted: the derivatives of the two pieces, 3x² − 3 = 9 and 9, compared at x = 2, using the continuity shown in (i).)"
    ],
    "finalAnswer": "(i) continuous at x = 2 (f(2) = 6) (ii) f′(x) = 3x² − 3 on (0, 2); f′(x) = 2x on (4, 6) (iii)(b) LHD = RHD = 9; smooth at x = 2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-38b",
    "modelledOn": "C12M-PYQ-2026-65-2-1-38b"
  },
];
