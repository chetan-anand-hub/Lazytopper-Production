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
  { id: "C12M-PYQ-2026-65-3-3-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following Linear Programming Problem graphically : Maximise Z = 8x + 8y subject to the constraints x − 20 ≤ 0, 2x + 3y ≤ 120, 2x + y ≤ 60, x ≥ 0, y ≥ 0.",
    answer: "Maximum Z = 360 at (15, 30)",
    solutionSteps: ["[3 marks] Draw the lines x = 20, 2x + 3y = 120 and 2x + y = 60 and shade the feasible region; its corner points are O(0, 0), A(20, 0), B(20, 20), C(15, 30) and D(0, 40).", "[1.5 marks] Z at O(0, 0) = 0; A(20, 0) = 160; B(20, 20) = 320; C(15, 30) = 360; D(0, 40) = 320.", "[0.5 mark] The maximum value of Z is 360 at the point (15, 30)."],
    finalAnswer: "Maximum Z = 360 at (15, 30)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
  { id: "C12M-PYQ-2026-65-4-1-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The region represented by the system of inequalities 3x + y ≥ 3, 2x − y ≥ −5, x, y ≥ 0 is :",
    options: ["unbounded in 1st quadrant", "bounded in 1st quadrant", "unbounded in 2nd quadrant", "bounded in 2nd quadrant"],
    answer: "unbounded in 1st quadrant",
    solutionSteps: ["[1 mark] With x, y ≥ 0 the region lies in the first quadrant. For large x every y with max(0, 3 − 3x) ≤ y ≤ 2x + 5 is feasible (e.g. all points (x, 0) with x ≥ 1), so the region extends to infinity: it is unbounded. Correct option: (a)."],
    finalAnswer: "(a) unbounded in 1st quadrant",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "In the graph, the feasible region representing the Linear Programming Problem for maximising the objective function Z = px + qy, p, q > 0 is shaded. If all points on segment AB give max (Z), then which of the following is true ?",
    options: ["p = 2q", "p = 3q", "q = 3p", "q = 2p"],
    answer: "q = 3p",
    solutionSteps: ["[1 mark] All points of AB give the same Z, so Z(A) = Z(B): 5q = 3p + 4q, hence q = 3p. Correct option: (c)."],
    finalAnswer: "(c) q = 3p",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
    requiresDiagram: true, diagramDescription: "Graph of a feasible region ABCO (shaded) with A(0, 5), B(3, 4), C(5, 0), O(0, 0). The line through A and B meets the x-axis at (15, 0); the line through B and C meets the y-axis at (0, 10).",
  },
  { id: "C12M-PYQ-2026-65-4-1-29", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following Linear Programming Problem graphically : Maximise Z = 200x + 120y subject to the constraints x + y ≤ 300, 3x + y ≤ 600, x − y ≥ −100, x, y ≥ 0.",
    answer: "Maximum Z = 48000 at (150, 150)",
    solutionSteps: ["[1.5 marks] Draw the lines x + y = 300, 3x + y = 600 and x − y = −100 and shade the feasible region; its corner points are A(100, 200), B(150, 150), C(0, 100), D(0, 0) and E(200, 0).", "[1 mark] Z at A = 44000, B = 48000, C = 12000, D = 0, E = 40000.", "[0.5 mark] The maximum value of Z is 48000 at x = 150, y = 150."],
    finalAnswer: "Maximum Z = 48000 at (150, 150)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
];
