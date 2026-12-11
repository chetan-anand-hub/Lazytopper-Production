// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Application Of Integrals
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-3-1-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "The area of the region bounded by the line y = mx (m > 0), the curve x² + y² = 4 and the x-axis in the first quadrant is π/2 units. Using integration, find the value of m.",
    answer: "m = 1",
    solutionSteps: ["[1 mark] Sketch the line, the circle and the x-axis in the first quadrant.", "[1 mark] Intersection of y = mx and x² + y² = 4: x² + m²x² = 4, so x = 2/√(1 + m²) = a.", "[1.5 marks] Area = \\(\\int\\limits_{0}^{a} mx\\,dx\\) + \\(\\int\\limits_{a}^{2} \\sqrt{4 - x^{2}}\\,dx\\) = m a²/2 + \\(\\Big[ x/2 \\cdot \\sqrt{4 - x^{2}} + 2 \\sin ^{-1}(x/2) \\Big]_{a}^{2}\\).", "[1 mark] Simplifying, the area = π − 2 sin⁻¹(1/√(1 + m²)) = π/2.", "[0.5 mark] So sin⁻¹(1/√(1 + m²)) = π/4, 1 + m² = 2 and m = 1 (m > 0)."],
    finalAnswer: "m = 1",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
];
