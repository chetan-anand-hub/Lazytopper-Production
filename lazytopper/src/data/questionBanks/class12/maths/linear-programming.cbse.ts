// Class 12 Maths — CBSE practice papers / question bank / competency booklet (C12-NIGHT-SQP). Ids C12M-CBSEPP-/CBSEQB-/CBSECB-.
// Transcribed from the page IMAGES. NOTE: CBSE publishes NO answer key for the 'Additional Practice Questions' papers, so those answers and step marks are lane-derived (solved and re-checked), not copied from a marking scheme. ncertRef deliberately unset.
// Chapter: Linear Programming
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_CBSE: CanonicalQuestion[] = [
  { id: "C12M-CBSEPP-2023-24-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "A linear programming problem along with the graph of its constraints is shown (an unbounded feasible region with corner points (0, 4), (2, 0) and (5, 0)). The objective function is Minimize Z = 3x + 2y. The minimum value of the objective function is obtained at the corner point (2, 0). The optimal solution of the above linear programming problem __________.",
    options: ["does not exist as the feasible region is unbounded.", "does not exist as the inequality 3x + 2y < 6 does not have any point in common with the feasible region.", "exists as the inequality 3x + 2y > 6 has infinitely many points in common with the feasible region.", "exists as the inequality 3x + 2y < 6 does not have any point in common with the feasible region."],
    answer: "exists as the inequality 3x + 2y < 6 does not have any point in common with the feasible region.",
    solutionSteps: ["[1 mark] Z = 6 at (2, 0) (and 8 at (0, 4), 15 at (5, 0)). For an unbounded region the minimum exists only if the open half plane 3x + 2y < 6 has no point in common with the feasible region; the graph shows no common point, so the optimal solution exists."],
    finalAnswer: "(D) exists as the inequality 3x + 2y < 6 does not have any point in common with the feasible region.",
    requiresDiagram: true, diagramDescription: "Unbounded shaded feasible region in the first quadrant with corner points (0, 4), (2, 0) and (5, 0); the boundary line through (0, 4) and (2, 0) and another line through (5, 0) are drawn.",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "The feasible region of a linear programming problem is bounded. The corresponding objective function is Z = 6x − 7y. The objective function attains __________ in the feasible region.",
    options: ["only minimum", "only maximum", "both maximum and minimum", "either maximum or minimum but not both"],
    answer: "both maximum and minimum",
    solutionSteps: ["[1 mark] For a bounded feasible region a linear objective function always attains both a maximum and a minimum, at corner points."],
    finalAnswer: "(C) both maximum and minimum",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-30b", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Shown is the feasible region of a maximisation problem whose objective function is Z = 5x + 3y (the shaded region has corner points (0, 0), (4, 0), (2, 3) and (0, 4), bounded by the lines 3x + 2y = 12 and x + 2y = 8 and the axes). (i) List all the constraints the problem is subjected to. (ii) Find the optimal solution of the problem. Show your work.",
    answer: "(i) 3x + 2y ≤ 12, x + 2y ≤ 8, x ≥ 0, y ≥ 0 (ii) maximum Z = 20 at (4, 0)",
    solutionSteps: ["[1 mark] (i) The boundary lines through (4, 0), (0, 6) and (0, 4), (8, 0) are 3x + 2y = 12 and x + 2y = 8; the origin lies in the region, so the constraints are 3x + 2y ≤ 12, x + 2y ≤ 8, x ≥ 0, y ≥ 0.", "[1 mark] (ii) The corner points are (0, 0), (4, 0), (2, 3) and (0, 4), where (2, 3) is the intersection of the two lines.", "[1 mark] Z = 0, 20, 19 and 12 respectively, so the maximum value is Z = 20 at (4, 0)."],
    finalAnswer: "(i) 3x + 2y ≤ 12, x + 2y ≤ 8, x ≥ 0, y ≥ 0 (ii) maximum Z = 20 at (4, 0)",
    requiresDiagram: true, diagramDescription: "Shaded bounded feasible region in the first quadrant with corner points (0, 0), (4, 0), (2, 3) and (0, 4); the line through (0, 6), (2, 3), (4, 0) and the line through (0, 4), (2, 3), (8, 0) are drawn on a grid.",
    isCompetencyBased: false,
  },
];
