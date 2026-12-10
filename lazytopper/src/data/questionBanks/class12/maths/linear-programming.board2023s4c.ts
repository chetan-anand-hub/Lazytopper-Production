// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: linear-programming
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "The solution set of the inequation 3x + 5y < 7 is :",
    options: ["whole xy-plane except the points lying on the line 3x + 5y = 7.", "whole xy-plane along with the points lying on the line 3x + 5y = 7.", "open half plane containing the origin except the points of line 3x + 5y = 7.", "open half plane not containing the origin."],
    answer: "open half plane containing the origin except the points of line 3x + 5y = 7.",
    solutionSteps: ["[1 mark] The origin satisfies 0 < 7, so the region is the open half-plane containing the origin, excluding the boundary line (strict inequality). Correct option: (c)."],
    finalAnswer: "(c) open half plane containing the origin except the points of line 3x + 5y = 7.",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Which of the following points satisfies both the inequations 2x + y ≤ 10 and x + 2y ≥ 8 ?",
    options: ["(−2, 4)", "(3, 2)", "(−5, 6)", "(4, 2)"],
    answer: "(4, 2)",
    solutionSteps: ["[1 mark] (4, 2): 8 + 2 = 10 ≤ 10 and 4 + 4 = 8 ≥ 8. The others fail x + 2y ≥ 8 ((−2, 4) gives 6; (3, 2) gives 7; (−5, 6) gives 7). Correct option: (d)."],
    finalAnswer: "(d) (4, 2)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-30", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Minimise z = −3x + 4y subject to the constraints x + 2y ≤ 8, 3x + 2y ≤ 12, x, y ≥ 0.",
    answer: "Minimum z = −12 at (4, 0)",
    solutionSteps: ["[2 marks] Draw the lines x + 2y = 8 and 3x + 2y = 12 with x, y ≥ 0; the feasible region is OABC with corner points O(0, 0), A(4, 0), B(2, 3) (intersection of the two lines) and C(0, 4).", "[1 mark] z at O = 0, at A = −12, at B = 6, at C = 16. The minimum value of z is −12, attained at (4, 0)."],
    finalAnswer: "Minimum z = −12 at (4, 0)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-2-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximise z = −3x − 5y subject to the constraints −2x + y ≤ 4, x + y ≥ 3, x − 2y ≤ 2, x, y ≥ 0.",
    answer: "Maximum z = −29/3 at (8/3, 1/3)",
    solutionSteps: ["[2 marks] Draw the lines −2x + y = 4, x + y = 3 and x − 2y = 2; the feasible region (in the first quadrant, unbounded) has corner points (0, 3), (0, 4) and (8/3, 1/3), the last being the intersection of x + y = 3 and x − 2y = 2.", "[1 mark] z(0, 3) = −15, z(0, 4) = −20, z(8/3, 1/3) = −8 − 5/3 = −29/3. The maximum value of z is −29/3, at (8/3, 1/3)."],
    finalAnswer: "Maximum z = −29/3 at (8/3, 1/3)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2023-65-4-3-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximise z = 5x + 3y subject to the constraints 3x + 5y ≤ 15, 5x + 2y ≤ 10, x, y ≥ 0.",
    answer: "Maximum z = 235/19 at (20/19, 45/19)",
    solutionSteps: ["[2 marks] Draw 3x + 5y = 15 and 5x + 2y = 10 with x, y ≥ 0; the feasible region has corner points O(0, 0), A(2, 0), B(20/19, 45/19) (intersection of the two lines) and C(0, 3).", "[1 mark] z(O) = 0, z(A) = 10, z(B) = 100/19 + 135/19 = 235/19, z(C) = 9. The maximum value is 235/19 at (20/19, 45/19)."],
    finalAnswer: "Maximum z = 235/19 at (20/19, 45/19)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/3",
  },
];
