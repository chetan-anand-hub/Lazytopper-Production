// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: linear-programming
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Remembering",
    questionText: "The common region determined by all the constraints of a linear programming problem is called :",
    options: ["an unbounded region", "an optimal region", "a bounded region", "a feasible region"],
    answer: "a feasible region",
    solutionSteps: ["[1 mark] The common region determined by all the constraints of an LPP, including the non-negativity constraints, is called the feasible region. Correct option: (D)."],
    finalAnswer: "a feasible region",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-37", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The month of September is celebrated as the Rashtriya Poshan Maah across the country. Following a healthy and well-balanced diet is crucial in order to supply the body with the proper nutrients it needs. A balanced diet also keeps us mentally fit and promotes improved level of energy. [Figure-1: a food pyramid (cereals and millets, fruits and vegetables, pulses and dairy, fats and sugar) with portions. Figure-2: the unbounded feasible region with corner points A(10, 0), B(2, 4), C(1, 5), D(0, 8) bounded by the lines x + 2y = 10, x + y = 6 and 3x + y = 8.] A dietician wishes to minimize the cost of a diet involving two types of foods, food X (x kg) and food Y (y kg) which are available at the rate of ₹ 16/kg and ₹ 20/kg respectively. The feasible region satisfying the constraints is shown in Figure-2. On the basis of the above information, answer the following questions : (i) Identify and write all the constraints which determine the given feasible region in Figure-2. (ii) If the objective is to minimize cost Z = 16x + 20y, find the values of x and y at which cost is minimum. Also, find minimum cost assuming that minimum cost is possible for the given unbounded region.",
    answer: "(i) x + 2y ≥ 10, x + y ≥ 6, 3x + y ≥ 8, x ≥ 0, y ≥ 0 (ii) x = 2, y = 4; minimum cost ₹ 112",
    solutionSteps: ["[1 mark] (i) From Figure-2 the boundary lines are x + 2y = 10, x + y = 6 and 3x + y = 8.", "[1 mark] The feasible region satisfies x + 2y ≥ 10, x + y ≥ 6, 3x + y ≥ 8 together with x ≥ 0, y ≥ 0.", "[1 mark] (ii) Z = 16x + 20y at the corner points A(10, 0) = 160, B(2, 4) = 112, C(1, 5) = 116, D(0, 8) = 160.", "[1 mark] The minimum cost is ₹ 112 at x = 2, y = 4 (taking the minimum to exist for the unbounded region)."],
    finalAnswer: "(i) x + 2y ≥ 10, x + y ≥ 6, 3x + y ≥ 8, x ≥ 0, y ≥ 0 (ii) x = 2, y = 4; minimum cost ₹ 112",
    requiresDiagram: true, diagramDescription: "Figure-1 is a food pyramid illustration; Figure-2 is the shaded unbounded feasible region in the first quadrant with corner points A(10, 0), B(2, 4), C(1, 5), D(0, 8) and boundary lines x + 2y = 10, x + y = 6, 3x + y = 8.",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
