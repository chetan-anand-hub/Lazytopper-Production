// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: application-of-integrals
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-2-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area of a region bounded by a curve and a line (e.g. parabola and line)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by the circle x² + y² = 16, line y = x and y-axis, but lying in the 1st quadrant.",
    answer: "2π square units",
    solutionSteps: ["[1 mark] The line y = x meets the circle in the first quadrant where 2x² = 16, i.e. at (2√2, 2√2).", "[1 mark] The region lies between y = x and the circle, for 0 ≤ x ≤ 2√2: area = ∫_{0}^{2√2} (√(16 − x²) − x) dx.", "[1.5 marks] = [(x/2)√(16 − x²) + 8 sin⁻¹(x/4) − x²/2] from 0 to 2√2.", "[1.5 marks] = (4 + 8·π/4 − 4) − 0 = 2π square units."],
    finalAnswer: "2π square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/2",
  },
];
