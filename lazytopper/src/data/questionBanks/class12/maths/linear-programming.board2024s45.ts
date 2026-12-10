// Class 12 Maths — CBSE board-paper PYQs 2024, question-paper series 4 (65/4/1-3) and series 5 (65/5/1-3), chapter: linear-programming
// C12-BOARD-2024-S45. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); answers checked against the official marking scheme of the set.
// Deduped against every existing .pyq.ts / .board*.ts row and across sets; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2024S45: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-5-1-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Solve the following L.P.P. graphically : Maximise Z = 60x + 40y Subject to x + 2y ≤ 12, 2x + y ≤ 12, 4x + 5y ≥ 20, x, y ≥ 0",
    answer: "Maximum Z = 400 at (4, 4)",
    solutionSteps: ["[3 marks] Plot x + 2y = 12, 2x + y = 12 and 4x + 5y = 20 and shade the feasible region; its corner points are A(0, 4), B(0, 6), C(4, 4), D(6, 0), E(5, 0).", "[1 mark] Z at the corner points: A = 160, B = 240, C = 400, D = 360, E = 300.", "[1 mark] Maximum Z = 400 at x = 4, y = 4."],
    finalAnswer: "Maximum Z = 400 at (4, 4)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-2-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Solve the following Linear Programming problem graphically : Maximise Z = 300x + 600y Subject to x + 2y ≤ 12, 2x + y ≤ 12, x + (5/4)y ≥ 5, x ≥ 0, y ≥ 0.",
    answer: "Maximum Z = 3600 at all points of the segment joining (0, 6) and (4, 4)",
    solutionSteps: ["[3 marks] Plot x + 2y = 12, 2x + y = 12 and x + (5/4)y = 5 and shade the feasible region; its corner points are A(0, 4), B(0, 6), C(4, 4), D(6, 0), E(5, 0).", "[1 mark] Z at the corner points: A = 2400, B = 3600, C = 3600, D = 1800, E = 1500.", "[1 mark] Maximum Z = 3600, attained at every point on the line segment BC."],
    finalAnswer: "Maximum Z = 3600 at all points of the segment joining (0, 6) and (4, 4)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/2",
  },
  { id: "C12M-PYQ-2024-65-5-3-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Solve the following L.P.P. graphically : Minimise Z = 6x + 3y Subject to constraints 4x + y ≥ 80, x + 5y ≥ 115, 3x + 2y ≤ 150, x, y ≥ 0",
    answer: "Minimum Z = 150 at (15, 20)",
    solutionSteps: ["[3 marks] Plot 4x + y = 80, x + 5y = 115 and 3x + 2y = 150 and shade the feasible region (a bounded triangle); corner points are A(2, 72), B(15, 20), C(40, 15).", "[1 mark] Z at the corner points: A = 228, B = 150, C = 285.", "[1 mark] Minimum Z = 150 at x = 15, y = 20."],
    finalAnswer: "Minimum Z = 150 at (15, 20)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/3",
  },
];
