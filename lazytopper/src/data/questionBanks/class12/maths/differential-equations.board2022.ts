// Class 12 Maths — CBSE board-paper PYQs 2022 (Term-2 papers 65/1/1-65/5/3) and 2022 compartment (65/6/1-65/6/3), chapter: differential-equations
// C12-BOARD-2022. Source: CBSE Class XII Mathematics (041) Term-II 2022 official question papers + marking schemes (cbse.gov.in). Rows were transcribed from page images; every answer checked against the marking scheme and recomputed.
// Term-2 mapping: 2-mark -> Section B; 3-mark -> Section C; 4-mark case study -> Section E; 4-mark long answer -> 3-mark Section C (steps merged to fit; no marks invented). OR parts are separate a/b rows. pyqSet = first set in which the question appears.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2022: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2022-65-1-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Find the sum of the order and the degree of the differential equation : (x + dy/dx)² = (dy/dx)² + 1",
    answer: "2",
    solutionSteps: ["[1 mark] Expanding, x² + 2x(dy/dx) + (dy/dx)² = (dy/dx)² + 1, i.e. x² + 2x(dy/dx) = 1.", "[1 mark] Highest derivative is dy/dx with power 1, so order = 1 and degree = 1; sum = 2."],
    finalAnswer: "2",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2022-65-1-1-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation x dy/dx + x cos²(y/x) = y; given that when x = 1, y = π/4.",
    answer: "tan(y/x) = 1 − log|x|",
    solutionSteps: ["[1 mark] dy/dx = y/x − cos²(y/x). Put y = vx: v + x dv/dx = v − cos²v.", "[1 mark] sec²v dv = −dx/x, so tan v = −log|x| + c, i.e. tan(y/x) = −log|x| + c.", "[1 mark] x = 1, y = π/4 gives tan(π/4) = 1 = c; so tan(y/x) = 1 − log|x|."],
    finalAnswer: "tan(y/x) = 1 − log|x|",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2022-65-1-2-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Solve the differential equation : log(dy/dx) = x − y.",
    answer: "eʸ = eˣ + C",
    solutionSteps: ["[1 mark] dy/dx = e^(x−y), so eʸ dy = eˣ dx.", "[1 mark] Integrating, eʸ = eˣ + C."],
    finalAnswer: "eʸ = eˣ + C",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2022-65-1-3-9", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the differential equation : dy/dx = (x² + y²)/(xy).",
    answer: "y² = 2x²(log|x| + c)",
    solutionSteps: ["[1 mark] Homogeneous: put y = vx, v + x dv/dx = (1 + v²)/v.", "[1 mark] x dv/dx = 1/v, so v dv = dx/x.", "[1 mark] v²/2 = log|x| + c, i.e. y² = 2x²(log|x| + c)."],
    finalAnswer: "y² = 2x²(log|x| + c)",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/3",
  },
];
