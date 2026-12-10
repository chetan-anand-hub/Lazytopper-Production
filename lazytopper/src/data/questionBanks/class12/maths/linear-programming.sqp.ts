// Class 12 Maths — CBSE Sample Question Papers 2018-19 … 2026-27 (C12-NIGHT-SQP), official cbseacademic.nic.in Maths SQP + marking scheme.
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking schemes. Ids C12M-SQP-<session>-<qNo>[a|b].
// NOTATION as the board-PYQ files: plain Unicode, fractions a/b, vectors î ĵ k̂ and a⃗, ∫_{a}^{b} f(x) dx. ncertRef deliberately unset.
// Sessions present: see ids. Case-study photographs that are decorative are not bound; real figures are (see crop-manifest.json).
// Chapter: Linear Programming
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_SQP: CanonicalQuestion[] = [
  { id: "C12M-SQP-2026-27-25", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The feasible region of a linear programming problem is shown in the given figure (the shaded triangle ABC lies above the line 3x + 2y = 10 and below the line x + 2y = 6, with A on the x-axis on the line 3x + 2y = 10, B on the x-axis on the line x + 2y = 6, and C the point where the two lines meet). Write all the constraints on the decision variables involved.",
    answer: "3x + 2y ≥ 10, x + 2y ≤ 6, y ≥ 0",
    solutionSteps: ["[1.5 marks] The region lies on the origin-far side of 3x + 2y = 10 and on the origin side of x + 2y = 6: constraints 3x + 2y ≥ 10 and x + 2y ≤ 6.", "[0.5 mark] The region lies on or above the x-axis: y ≥ 0 (x ≥ 0 then holds automatically)."],
    finalAnswer: "3x + 2y ≥ 10, x + 2y ≤ 6, y ≥ 0",
    requiresDiagram: true, diagramDescription: "First-quadrant axes O, X, Y with the line x + 2y = 6 and the steeper line 3x + 2y = 10 drawn; they meet at C. The shaded triangle ABC lies between them above the x-axis, A on the x-axis at the line 3x + 2y = 10 and B on the x-axis at the line x + 2y = 6.",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2026-27-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the linear programming problem graphically: Maximise Z = 40x + 30y subject to the constraints x + y ≤ 6, 2x ≥ y, y ≥ 2.",
    answer: "Maximum Z = 220 at (4, 2)",
    solutionSteps: ["[1.5 marks] Draw the lines x + y = 6, y = 2x and y = 2 and shade the region x + y ≤ 6, y ≤ 2x, y ≥ 2.", "[1 mark] The feasible region is bounded with vertices A(1, 2), B(4, 2) and C(2, 4).", "[0.5 mark] Z(A) = 100, Z(B) = 220, Z(C) = 200, so the maximum value of Z is 220 at B(4, 2)."],
    finalAnswer: "Maximum Z = 220 at (4, 2)",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2025-26-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "A student of class XII studying Mathematics comes across an incomplete question in a book. Maximise Z = 3x + 2y + 1 subject to the constraints x ≥ 0, y ≥ 0, 3x + 4y ≤ 12. He/she notices the shown graph for the said LPP and finds that a constraint is missing in it (the shaded region is bounded by the axes, the line 3x + 4y = 12 and another line through (1, 0) and (0, 2), and does not contain the origin). Help him/her choose the required constraint from the graph. The missing constraint is",
    options: ["x + 2y ≤ 2", "2x + y ≥ 2", "2x + y ≤ 2", "x + 2y ≥ 2"],
    answer: "2x + y ≥ 2",
    solutionSteps: ["[1 mark] The line through (1, 0) and (0, 2) is 2x + y = 2. The shaded region does not contain the origin, where 2x + y = 0 < 2, so the missing constraint is 2x + y ≥ 2. Correct option: (B)."],
    finalAnswer: "(B) 2x + y ≥ 2",
    requiresDiagram: true, diagramDescription: "Graph with x from −1 to 7 and y from −1 to 6: a shaded polygon with vertices near (1, 0), (4, 0), (0, 3) and (0, 2), bounded by the line 3x + 4y = 12 and a second line through (1, 0) and (0, 2).",
    isCompetencyBased: true,
  },
  { id: "C12M-SQP-2025-26-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "The feasible region of a linear programming problem is bounded but the objective function attains its minimum value at more than one point. One of the points is (5, 0). (The shaded feasible region is the triangle with vertices (0, 15), (5, 0) and (10, 0).) Then one of the other possible points at which the objective function attains its minimum value is",
    options: ["(2, 9)", "(6, 6)", "(4, 7)", "(0, 0)"],
    answer: "(2, 9)",
    solutionSteps: ["[1 mark] The minimum is attained at two corner points, hence at every point of the segment joining them. The corner points are (5, 0) and (0, 15), which lie on the line 3x + y = 15. Of the options only (2, 9) satisfies 3x + y = 15. Correct option: (A)."],
    finalAnswer: "(A) (2, 9)",
    requiresDiagram: true, diagramDescription: "Grid graph (x from −2 to 16, y up to 18): a shaded triangular feasible region with vertices (0, 15), (5, 0) and (10, 0).",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2025-26-30", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve graphically: Maximise Z = 2x + y subject to x + y ≤ 1200, x + y ≥ 600, y ≤ x/2, x ≥ 0, y ≥ 0.",
    answer: "Maximum Z = 2400 at (1200, 0)",
    solutionSteps: ["[1 mark] Draw the lines x + y = 1200, x + y = 600 and y = x/2 and shade the feasible region.", "[1 mark] The corner points of the feasible region are A(600, 0), B(1200, 0), C(800, 400) and D(400, 200).", "[0.5 mark] Z(A) = 1200, Z(B) = 2400, Z(C) = 2000, Z(D) = 1000.", "[0.5 mark] The maximum value of Z is 2400, at x = 1200, y = 0."],
    finalAnswer: "Maximum Z = 2400 at (1200, 0)",
    isCompetencyBased: false,
  },
];
