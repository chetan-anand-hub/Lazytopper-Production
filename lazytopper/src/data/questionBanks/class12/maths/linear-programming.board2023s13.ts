// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Linear Programming
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-2-27", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximize P = 100x + 5y subject to the constraints x + y ≤ 300, 3x + y ≤ 600, y ≤ x + 200, x, y ≥ 0.",
    answer: "Maximum P = 20000 at (200, 0)",
    solutionSteps: ["[2 marks] Draw the lines x + y = 300, 3x + y = 600 and y = x + 200 and shade the feasible region: a pentagon with corner points (0, 0), (200, 0), (150, 150), (50, 250) and (0, 200).", "[1 mark] P(0, 0) = 0; P(200, 0) = 20000; P(150, 150) = 15750; P(50, 250) = 6250; P(0, 200) = 1000. Maximum P = 20000 at (200, 0)."],
    finalAnswer: "Maximum P = 20000 at (200, 0)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-3-30", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximize z = 600x + 400y subject to the constraints x + 2y ≤ 12, 2x + y ≤ 12, x + 1·25y ≥ 5, x, y ≥ 0.",
    answer: "Maximum z = 4000 at (4, 4)",
    solutionSteps: ["[2 marks] Draw the lines x + 2y = 12, 2x + y = 12 and x + 1·25y = 5 and shade the feasible region: a pentagon with corner points (0, 4), (0, 6), (4, 4), (6, 0) and (5, 0).", "[1 mark] z(0, 4) = 1600; z(0, 6) = 2400; z(4, 4) = 4000; z(5, 0) = 3000; z(6, 0) = 3600. Maximum z = 4000 at (4, 4)."],
    finalAnswer: "Maximum z = 4000 at (4, 4)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
];
