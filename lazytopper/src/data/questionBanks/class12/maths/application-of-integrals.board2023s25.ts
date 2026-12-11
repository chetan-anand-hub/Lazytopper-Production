// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: application-of-integrals
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of region bounded by line y = √3 x, the curve y = √(4 − x²) and y-axis in first quadrant.",
    answer: "π/3 square units",
    solutionSteps: ["[1 mark] Correct figure.", "[1 mark] Shaded region identified: bounded by y = √3x, the circle x² + y² = 4 and the y-axis; the line meets the circle at x = 1.", "[1 mark] Area = \\(\\int\\limits_{0}^{1} \\sqrt{4 - x^{2}}\\,dx\\) − \\(\\int\\limits_{0}^{1} \\sqrt{3} x\\,dx\\).", "[1 mark] = \\(\\Big[ (x/2)\\sqrt{4 - x^{2}} + 2 \\sin ^{-1}(x/2) \\Big]_{0}^{1}\\) − (√3/2)\\(\\Big[ x^{2} \\Big]_{0}^{1}\\).", "[1 mark] = (√3/2 + π/3) − √3/2 = π/3 square units."],
    finalAnswer: "π/3 square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-5-1-23", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Sketch the region bounded by the lines 2x + y = 8, y = 2, y = 4 and the y-axis. Hence, obtain its area using integration.",
    answer: "5 square units",
    solutionSteps: ["[1 mark] Correct figure: the region between the y-axis and the line x = (8 − y)/2, for 2 ≤ y ≤ 4.", "[1 mark] Area = \\(\\int\\limits_{2}^{4} (8 - y)/2\\,dy\\) = \\(\\frac{1}{2}\\Big[ 8y - y^{2}/2 \\Big]_{2}^{4}\\) = ½(24 − 14) = 5 square units."],
    finalAnswer: "5 square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2023-65-5-2-29", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the area of the minor segment of the circle x² + y² = 4 cut off by the line x = 1, using integration.",
    answer: "4π/3 − √3 square units",
    solutionSteps: ["[1 mark] The minor segment lies between x = 1 and x = 2 under y = √(4 − x²); area = \\(2\\int\\limits_{1}^{2} \\sqrt{4 - x^{2}}\\,dx\\).", "[1 mark] = \\(2\\Big[ (x/2)\\sqrt{4 - x^{2}} + 2 \\sin ^{-1}(x/2) \\Big]_{1}^{2}\\) = 2[(0 + π) − (√3/2 + π/3)].", "[1 mark] = 4π/3 − √3 square units."],
    finalAnswer: "4π/3 − √3 square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/5/2",
  },
  { id: "C12M-PYQ-2023-65-5-3-27", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "C", marks: 3, format: "Short", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by y = mx (m > 0), x = 1, x = 2 and the x-axis.",
    answer: "3m/2 square units",
    solutionSteps: ["[1 mark] Correct figure: the trapezium under the line y = mx between x = 1 and x = 2, above the x-axis.", "[1 mark] Area = \\(\\int\\limits_{1}^{2} mx\\,dx\\) = \\(m\\Big[ x^{2}/2 \\Big]_{1}^{2}\\).", "[1 mark] = m(2 − 1/2) = 3m/2 square units."],
    finalAnswer: "3m/2 square units",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/5/3",
  },
];
