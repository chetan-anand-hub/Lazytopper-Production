// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Linear Programming
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following Linear Programming Problem graphically : Maximise Z = 12x + 18y subject to the constraints x + y ≤ 1200, x − 2y ≥ 0, x + 3y ≥ 600, x ≥ 0, y ≥ 0.",
    answer: "Maximum Z = 16800 at (800, 400)",
    solutionSteps: ["[3 marks] Draw the lines x + y = 1200, x − 2y = 0 and x + 3y = 600 and shade the feasible region; its corner points are A(600, 0), B(1200, 0), C(800, 400) and D(240, 120).", "[1.5 marks] Z at A(600, 0) = 7200; B(1200, 0) = 14400; C(800, 400) = 16800; D(240, 120) = 5040.", "[0.5 mark] The maximum value of Z is 16800 at the point (800, 400)."],
    finalAnswer: "Maximum Z = 16800 at (800, 400)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
];
