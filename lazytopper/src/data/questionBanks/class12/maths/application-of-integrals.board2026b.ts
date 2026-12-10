// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Application of Integrals
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-4-1-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region enclosed by the curve y = |x − 6|, the x-axis, and between x = 4 and x = 8.",
    answer: "4 sq. units",
    solutionSteps: ["[1 mark] Draw the graph of y = |x − 6| (a V with vertex at (6, 0)) between x = 4 and x = 8.", "[1 mark] Area = ∫_{4}^{8} |x − 6| dx.", "[1 mark] = ∫_{4}^{6} (6 − x) dx + ∫_{6}^{8} (x − 6) dx.", "[2 marks] = [−(x − 6)²/2] from 4 to 6 + [(x − 6)²/2] from 6 to 8 = 2 + 2 = 4 sq. units."],
    finalAnswer: "4 sq. units",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-2-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by the curve y = x|x|, the x-axis, x = −2 and x = 2.",
    answer: "16/3 sq. units",
    solutionSteps: ["[1 mark] y = x|x| equals −x² for x < 0 and x² for x ≥ 0: draw the graph between x = −2 and x = 2.", "[1 mark] Area = ∫_{−2}^{0} |x|x|| dx + ∫_{0}^{2} x|x| dx.", "[1 mark] = ∫_{−2}^{0} x² dx + ∫_{0}^{2} x² dx.", "[2 marks] = [x³/3] from −2 to 0 + [x³/3] from 0 to 2 = 8/3 + 8/3 = 16/3 sq. units."],
    finalAnswer: "16/3 sq. units",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2026-65-4-3-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by y = 5x + 4, y = 0, x = −1 and x = 1.",
    answer: "41/5 sq. units",
    solutionSteps: ["[1 mark] Draw the line y = 5x + 4; it cuts the x-axis at x = −4/5, so the region lies below the axis on [−1, −4/5] and above it on [−4/5, 1].", "[1 mark] Area = ∫_{−1}^{−4/5} |5x + 4| dx + ∫_{−4/5}^{1} (5x + 4) dx.", "[1 mark] = −∫_{−1}^{−4/5} (5x + 4) dx + ∫_{−4/5}^{1} (5x + 4) dx.", "[2 marks] = 1/10 + 81/10 = 41/5 sq. units."],
    finalAnswer: "41/5 sq. units",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/3",
  },
];
