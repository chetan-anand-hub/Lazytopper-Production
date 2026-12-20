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
    solutionSteps: ["[2 marks] Diagram: on labelled x- and y-axes with a suitable scale, the lines x + y = 300 (through (300, 0) and (0, 300)), 3x + y = 600 (through (200, 0) and (0, 600)), y = x + 200 (through (−200, 0) and (0, 200)) are drawn; the feasible region, a pentagon, is shaded, with corner points (0, 0), (200, 0), (150, 150), (50, 250) and (0, 200) marked.", "[1 mark] P(0, 0) = 0; P(200, 0) = 20000; P(150, 150) = 15750; P(50, 250) = 6250; P(0, 200) = 1000. Maximum P = 20000 at (200, 0)."],
    finalAnswer: "Maximum P = 20000 at (200, 0)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-3-1-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The number of feasible solutions of the linear programming problem given as Maximize z = 15x + 30y subject to constraints : 3x + y ≤ 12, x + 2y ≤ 10, x ≥ 0, y ≥ 0 is",
    options: ["1", "2", "3", "infinite"],
    answer: "infinite",
    solutionSteps: ["[1 mark] The feasible region is a bounded polygon with non-empty interior, and every point of it is a feasible solution, so there are infinitely many. Correct option: (d)."],
    finalAnswer: "(d) infinite",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-1-30", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Determine graphically the minimum value of the following objective function : z = 500x + 400y subject to constraints x + y ≤ 200, x ≥ 20, y ≥ 4x, y ≥ 0.",
    answer: "Minimum z = 42000 at (20, 80)",
    solutionSteps: ["[2 marks] Draw x + y = 200, x = 20 and y = 4x and shade the feasible region: a triangle with corner points (20, 80), (20, 180) and (40, 160).", "[1 mark] z(20, 80) = 42000; z(20, 180) = 82000; z(40, 160) = 84000. Minimum z = 42000 at (20, 80)."],
    finalAnswer: "Minimum z = 42000 at (20, 80)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-2-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximize z = 3x + 9y subject to the constraints x + y ≥ 10, x + 3y ≤ 60, x ≤ y, x ≥ 0, y ≥ 0.",
    answer: "Maximum z = 180, attained at every point of the segment joining (0, 20) and (15, 15)",
    solutionSteps: ["[2 marks] Draw x + y = 10, x + 3y = 60 and x = y and shade the feasible region: a quadrilateral with corner points A(0, 20), B(0, 10), C(5, 5) and D(15, 15).", "[1 mark] z(A) = 180, z(B) = 90, z(C) = 60, z(D) = 180. The maximum value 180 is attained at A and D, hence at every point of the line segment AD (infinitely many optimal solutions)."],
    finalAnswer: "Maximum z = 180, attained at every point of the segment joining (0, 20) and (15, 15)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2023-65-3-3-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Minimize z = x + 2y subject to the constraints 2x + y ≥ 3, x + 2y ≥ 6, x ≥ 0, y ≥ 0.",
    answer: "Minimum z = 6, attained at every point of the segment joining (0, 3) and (6, 0)",
    solutionSteps: ["[2 marks] Draw 2x + y = 3 and x + 2y = 6 and shade the unbounded feasible region; its corner points are (0, 3) and (6, 0).", "[1 mark] z(0, 3) = 6 and z(6, 0) = 6. The half-plane x + 2y < 6 has no point in common with the feasible region, so the minimum value is 6 at every point of the line segment joining (0, 3) and (6, 0)."],
    finalAnswer: "Minimum z = 6, attained at every point of the segment joining (0, 3) and (6, 0)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/3",
  },
];
