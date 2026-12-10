// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Three Dimensional Geometry
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Direction ratios of lines l₁ and l₂ respectively are <1, −2, 3> and <−2, p, −6>. The value of p for which l₁ ∥ l₂, is :",
    options: ["−4", "4", "−10", "10"],
    answer: "4",
    solutionSteps: ["[1 mark] Parallel lines have proportional direction ratios: 1/(−2) = −2/p = 3/(−6). So −2/p = −1/2 and p = 4. Correct option: (b)."],
    finalAnswer: "(b) 4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-3-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Direction ratios of lines l₁ and l₂ are <1, 0, 0> and <0, −1, 0>. The direction ratios of the line perpendicular to both l₁ and l₂ are :",
    options: ["<1, 1, 0>", "<0, 0, −1>", "<1, 1, 1>", "<1, 0, −1>"],
    answer: "<0, 0, −1>",
    solutionSteps: ["[1 mark] A line perpendicular to both has direction ratios along (1, 0, 0) × (0, −1, 0) = (0·0 − 0·(−1), 0·0 − 1·0, 1·(−1) − 0·0) = (0, 0, −1). Correct option: (b)."],
    finalAnswer: "(b) <0, 0, −1>",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
];
