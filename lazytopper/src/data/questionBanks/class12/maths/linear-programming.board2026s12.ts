// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Linear Programming
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-2-1-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "In a linear programming problem, the linear function which has to be maximized or minimized is called",
    options: ["a feasible function", "an objective function", "an optimal function", "a constraint"],
    answer: "an objective function",
    solutionSteps: ["[1 mark] The linear function to be optimised (maximised or minimised) in a linear programming problem is called the objective function. Correct option: (b)."],
    finalAnswer: "(b) an objective function",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For the feasible region shown below, the non-trivial constraints of the linear programming problem are",
    options: ["x + y ≤ 5, x + 3y ≤ 9", "x + y ≤ 5, x + 3y ≥ 9", "x + y ≥ 5, x + 3y ≤ 9", "x + y ≥ 5, 3x + y ≤ 9"],
    answer: "x + y ≥ 5, x + 3y ≤ 9",
    solutionSteps: ["[1 mark] The boundary lines are x + y = 5 (through (5, 0), (0, 5)) and x + 3y = 9 (through (9, 0), (0, 3)). The shaded region lies on the origin-far side of x + y = 5, so x + y ≥ 5, and on the origin side of x + 3y = 9, so x + 3y ≤ 9. Correct option: (c)."],
    finalAnswer: "(c) x + y ≥ 5, x + 3y ≤ 9",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
    requiresDiagram: true, diagramDescription: "A graph in the first quadrant with two straight lines, one through (5, 0) and (0, 5) and one through (9, 0) and (0, 3); the shaded region is the thin triangle-like region between them, bounded below by the X-axis, with corners at about (3, 2), (5, 0) and (9, 0).",
  },
  { id: "C12M-PYQ-2026-65-2-1-30", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximize Z = 10500x + 9000y subject to constraints x + y ≤ 50, 2x + y ≤ 80, x, y ≥ 0.",
    answer: "Maximum Z = 4,95,000 at x = 30, y = 20",
    solutionSteps: ["[1.5 marks] Draw x + y = 50 and 2x + y = 80 and shade the feasible region, with corner points O(0, 0), A(0, 50), B(30, 20), C(40, 0).", "[1 mark] Z at O = 0, at A = 4,50,000, at B = 4,95,000, at C = 4,20,000.", "[0.5 mark] The maximum value of Z is 4,95,000 at x = 30, y = 20."],
    finalAnswer: "Maximum Z = 4,95,000 at x = 30, y = 20",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-2-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximize Z = 8000x + 12000y subject to constraints 3x + 4y ≤ 60, x + 3y ≤ 30, x ≥ 0, y ≥ 0.",
    answer: "Maximum Z = 1,68,000 at x = 12, y = 6",
    solutionSteps: ["[1.5 marks] Draw 3x + 4y = 60 and x + 3y = 30 and shade the feasible region, with corner points O(0, 0), A(0, 10), B(12, 6), C(20, 0).", "[1 mark] Z at O = 0, at A = 1,20,000, at B = 1,68,000, at C = 1,60,000.", "[0.5 mark] The maximum value of Z is 1,68,000 at x = 12, y = 6."],
    finalAnswer: "Maximum Z = 1,68,000 at x = 12, y = 6",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/2",
  },
  { id: "C12M-PYQ-2026-65-2-3-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximize Z = 4500x + 5000y subject to constraints x + y ≤ 250, 25x + 40y ≤ 7000, x ≥ 0, y ≥ 0.",
    answer: "Maximum Z = 11,50,000 at x = 200, y = 50",
    solutionSteps: ["[1.5 marks] Diagram: on labelled x- and y-axes with a suitable scale, the lines x + y = 250 (through (250, 0) and (0, 250)), 25x + 40y = 7000 (through (280, 0) and (0, 175)) are drawn; the bounded feasible region on the origin side of both lines is shaded, with corner points O(0, 0), A(250, 0), B(200, 50) and C(0, 175) marked.", "[1 mark] Z at O = 0, at A = 11,25,000, at B = 11,50,000, at C = 8,75,000.", "[0.5 mark] The maximum value of Z is 11,50,000 at x = 200, y = 50."],
    finalAnswer: "Maximum Z = 11,50,000 at x = 200, y = 50",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/3",
  },
];
