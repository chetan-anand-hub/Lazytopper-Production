// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: linear-programming
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-2-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The feasible region along with corner points for a linear programming problem are shown in the graph [figure: shaded region with corner points A(0, 30), B(15, 25), C(30, 10), D(35, 0) and the origin]. Write all the constraints for the given linear programming problem.",
    answer: "x + 3y ≤ 90, x + y ≤ 40, 2x + y ≤ 70, x ≥ 0, y ≥ 0",
    solutionSteps: ["[1.5 marks] Line AB through (0, 30) and (15, 25): y − 30 = ((25 − 30)/(15 − 0))(x − 0), i.e. x + 3y = 90. Line BC through (15, 25) and (30, 10): x + y = 40. Line CD through (30, 10) and (35, 0): 2x + y = 70.", "[1 mark] The origin lies in the shaded region, so the constraints are x + 3y ≤ 90, x + y ≤ 40, 2x + y ≤ 70.", "[0.5 mark] Non-negativity: x ≥ 0, y ≥ 0."],
    finalAnswer: "x + 3y ≤ 90, x + y ≤ 40, 2x + y ≤ 70, x ≥ 0, y ≥ 0",
    requiresDiagram: true, diagramDescription: "Graph showing a shaded feasible region in the first quadrant bounded by three lines eq1, eq2, eq3 with corner points A(0, 30), B(15, 25), C(30, 10), D(35, 0) and the intercept E(0, 70) of the steepest line marked.",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/2",
  },
  { id: "C12M-PYQ-2025-65-2-3-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Minimise Z = 2x + y subject to the constraints : 3x + y ≥ 9, x + y ≥ 7, x + 2y ≥ 8, x, y ≥ 0",
    answer: "Minimum Z = 8 at (1, 6)",
    solutionSteps: ["[1.5 marks] Draw the lines 3x + y = 9, x + y = 7 and x + 2y = 8 and shade the feasible region (unbounded, lying above all three lines in the first quadrant).", "[1 mark] Corner points: A(0, 9), B(1, 6), C(6, 1), D(8, 0). Z = 2x + y: A = 9, B = 8, C = 13, D = 16.", "[0.5 mark] The region is unbounded; the half-plane 2x + y < 8 has no point in common with the feasible region, so the minimum value of Z is 8 at (1, 6)."],
    finalAnswer: "Minimum Z = 8 at (1, 6)",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2025-65-4-3-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For the given graph of a Linear Programming Problem, write all the constraints satisfying the given feasible region. [figure: feasible region OABCD with A(0, 200), B(50, 250), C(150, 150), D(200, 0)]",
    answer: "−x + y ≤ 200, x + y ≤ 300, 3x + y ≤ 600, x ≥ 0, y ≥ 0",
    solutionSteps: ["[1 mark] Line AB through (0, 200) and (50, 250): slope 1, so −x + y = 200. The feasible region (containing O) gives −x + y ≤ 200.", "[1 mark] Line BC through (50, 250) and (150, 150): x + y = 300, so x + y ≤ 300. Line CD through (150, 150) and (200, 0): 3x + y = 600, so 3x + y ≤ 600.", "[1 mark] The region lies in the first quadrant, so x ≥ 0, y ≥ 0."],
    finalAnswer: "−x + y ≤ 200, x + y ≤ 300, 3x + y ≤ 600, x ≥ 0, y ≥ 0",
    requiresDiagram: true, diagramDescription: "Graph of a linear programming feasible region: the shaded quadrilateral OABCD in the first quadrant with O(0, 0), A(0, 200), B(50, 250), C(150, 150) and D(200, 0). Its slanted edges lie on the lines AB (through (0, 200) and (50, 250)), BC (x + y = 300, meeting the x-axis at 300) and CD (through (150, 150) and (200, 0)); the axes are marked from −200 to 400 (x) and −200 to 300 (y).",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/3",
  },
];
