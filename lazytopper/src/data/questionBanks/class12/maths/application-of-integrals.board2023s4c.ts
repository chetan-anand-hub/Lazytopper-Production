// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: application-of-integrals
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-2-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area of a region bounded by a curve and a line (e.g. parabola and line)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by the circle x² + y² = 16, line y = x and y-axis, but lying in the 1st quadrant.",
    answer: "2π square units",
    solutionSteps: ["[1 mark] The line y = x meets the circle in the first quadrant where 2x² = 16, i.e. at (2√2, 2√2).", "[1 mark] The region lies between y = x and the circle, for 0 ≤ x ≤ 2√2: area = \\(\\int\\limits_{0}^{2\\sqrt{2}} (\\sqrt{16 - x^{2}} - x)\\,dx\\).", "[1.5 marks] = \\(\\Big[ (x/2)\\sqrt{16 - x^{2}} + 8 \\sin ^{-1}(x/4) - x^{2}/2 \\Big]_{0}^{2\\sqrt{2}}\\).", "[1.5 marks] = (4 + 8·π/4 − 4) − 0 = 2π square units."],
    finalAnswer: "2π square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2023-65-C-1-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the area of the triangle ABC bounded by the lines represented by the equations 5x − 2y − 10 = 0, x − y − 9 = 0 and 3x − 4y − 6 = 0, using integration method.",
    answer: "343/3 square units",
    solutionSteps: ["[1 mark] Vertices: 5x − 2y = 10 and x − y = 9 meet at (−8/3, −35/3); 5x − 2y = 10 and 3x − 4y = 6 meet at (2, 0); x − y = 9 and 3x − 4y = 6 meet at (30, 21).", "[1 mark] On [−8/3, 2] the upper boundary is y = (5x − 10)/2 and the lower is y = x − 9; on [2, 30] the upper is y = (3x − 6)/4 and the lower is y = x − 9.", "[1.5 marks] Area = \\(\\int\\limits_{-8/3}^{2} ((3x + 8)/2)\\,dx\\) + \\(\\int\\limits_{2}^{30} ((30 - x)/4)\\,dx\\).", "[1 mark] First integral = \\(\\Big[ 3x^{2}/4 + 4x \\Big]_{-8/3}^{2}\\) = 49/3; second integral = \\(\\Big[ (30x - x^{2}/2)/4 \\Big]_{2}^{30}\\) = 98.", "[0.5 mark] Area = 49/3 + 98 = 343/3 square units."],
    finalAnswer: "343/3 square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/C/1",
  },
  { id: "C12M-PYQ-2023-65-C-2-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by the triangle ABC when its sides are given by the lines 4x − y + 5 = 0, x + y − 5 = 0 and x − 4y + 5 = 0.",
    answer: "15/2 square units",
    solutionSteps: ["[1 mark] Vertices: 4x − y + 5 = 0 and x + y − 5 = 0 meet at (0, 5); 4x − y + 5 = 0 and x − 4y + 5 = 0 meet at (−1, 1); x + y − 5 = 0 and x − 4y + 5 = 0 meet at (3, 2).", "[1 mark] The upper boundary is y = 4x + 5 on [−1, 0] and y = 5 − x on [0, 3]; the lower boundary is y = (x + 5)/4 on [−1, 3].", "[1.5 marks] Area = \\(\\int\\limits_{-1}^{0} ((15x + 15)/4)\\,dx\\) + \\(\\int\\limits_{0}^{3} ((15 - 5x)/4)\\,dx\\).", "[1 mark] First integral = \\(\\Big[ 15x^{2}/8 + 15x/4 \\Big]_{-1}^{0}\\) = 15/8; second integral = \\(\\Big[ 15x/4 - 5x^{2}/8 \\Big]_{0}^{3}\\) = 45/8.", "[0.5 mark] Area = 15/8 + 45/8 = 15/2 square units."],
    finalAnswer: "15/2 square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/C/2",
  },
  { id: "C12M-PYQ-2023-65-C-3-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by the triangle whose vertices are (−1, 2), (1, 5) and (3, 4).",
    answer: "4 square units",
    solutionSteps: ["[1 mark] Sides: AB (A(−1, 2), B(1, 5)): y = (3x + 7)/2; BC (C(3, 4)): y = (11 − x)/2; AC: y = (x + 5)/2.", "[1 mark] Area = \\(\\int\\limits_{-1}^{1} [(3x + 7)/2 - (x + 5)/2]\\,dx\\) + \\(\\int\\limits_{1}^{3} [(11 - x)/2 - (x + 5)/2]\\,dx\\).", "[1.5 marks] = \\(\\int\\limits_{-1}^{1} (x + 1)\\,dx\\) + \\(\\int\\limits_{1}^{3} (3 - x)\\,dx\\).", "[1 mark] = \\(\\Big[ x^{2}/2 + x \\Big]_{-1}^{1}\\) = 2 and \\(\\Big[ 3x - x^{2}/2 \\Big]_{1}^{3}\\) = 2.", "[0.5 mark] Area = 2 + 2 = 4 square units."],
    finalAnswer: "4 square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/C/3",
  },
];
