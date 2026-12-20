// Class 12 Maths — CBSE board-paper PYQs 2024, series 1-3 (sets 65/1/2, 65/1/3, 65/2/1-3, 65/3/1-3), chapter: linear-programming
// C12-BOARD-2024-S123. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2024S123: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-1-2-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximise z = 5x + 4y subject to the constraints x + 2y ≥ 4, 3x + y ≤ 6, x + y ≤ 4, x, y ≥ 0.",
    answer: "Maximum z = 17 at (1, 3)",
    solutionSteps: ["[1 mark] Draw the lines x + 2y = 4, 3x + y = 6, x + y = 4 and shade the feasible region, a quadrilateral with corner points A(0, 2), B(0, 4), C(1, 3) and D(8/5, 6/5).", "[1 mark] z at A(0, 2) = 8; at B(0, 4) = 16; at C(1, 3) = 17; at D(8/5, 6/5) = 64/5.", "[1 mark] The maximum value of z is 17, at x = 1, y = 3."],
    finalAnswer: "Maximum z = 17 at (1, 3)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2024-65-1-3-26", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Minimise z = 5x − 2y subject to the constraints x + 2y ≤ 120, x + y ≥ 60, x − 2y ≥ 0, x, y ≥ 0.",
    answer: "Minimum z = 160 at (40, 20)",
    solutionSteps: ["[1 mark] Diagram: on labelled x- and y-axes with a suitable scale, the lines x + 2y = 120 (through (120, 0) and (0, 60)), x + y = 60 (through (60, 0) and (0, 60)), x − 2y = 0 (through O(0, 0) and (120, 60)) are drawn; the bounded feasible region (x + 2y ≤ 120, x + y ≥ 60, x − 2y ≥ 0, x, y ≥ 0) is shaded, with corner points A(60, 0), B(40, 20), C(60, 30) and D(120, 0) marked.", "[1 mark] z at A = 300, at B = 160, at C = 240, at D = 600.", "[1 mark] Minimum z = 160 at x = 40, y = 20."],
    finalAnswer: "Minimum z = 160 at (40, 20)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/3",
  },
];
