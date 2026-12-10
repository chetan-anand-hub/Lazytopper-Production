// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: application-of-integrals
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "LA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of region bounded by line y = √3 x, the curve y = √(4 − x²) and y-axis in first quadrant.",
    answer: "π/3 square units",
    solutionSteps: ["[1 mark] Correct figure.", "[1 mark] Shaded region identified: bounded by y = √3x, the circle x² + y² = 4 and the y-axis; the line meets the circle at x = 1.", "[1 mark] Area = ∫_{0}^{1} √(4 − x²) dx − ∫_{0}^{1} √3 x dx.", "[1 mark] = [(x/2)√(4 − x²) + 2 sin⁻¹(x/2)]_{0}^{1} − (√3/2)[x²]_{0}^{1}.", "[1 mark] = (√3/2 + π/3) − √3/2 = π/3 square units."],
    finalAnswer: "π/3 square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-2-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "LA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of triangle whose vertices are (−1, 1), (0, 5) and (3, 2).",
    answer: "15/2 square units",
    solutionSteps: ["[1 mark] Correct figure of the triangle with A(−1, 1), B(0, 5), C(3, 2).", "[1 mark] Equations of the sides: AB : y = 4x + 5, BC : y = 5 − x, AC : y = x/4 + 5/4.", "[1 mark] Area = ∫_{−1}^{0} (4x + 5) dx + ∫_{0}^{3} (5 − x) dx − ∫_{−1}^{3} (x/4 + 5/4) dx.", "[1 mark] = [2x² + 5x]_{−1}^{0} + [5x − x²/2]_{0}^{3} − [x²/8 + 5x/4]_{−1}^{3} = 3 + 21/2 − 6.", "[1 mark] Area = 15/2 square units."],
    finalAnswer: "15/2 square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/2",
  },
];
