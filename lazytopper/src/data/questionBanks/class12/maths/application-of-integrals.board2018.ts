// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: application-of-integrals
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-26", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area of a region bounded by a curve and a line (e.g. parabola and line)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region in the first quadrant enclosed by the x-axis, the line y = x and the circle x² + y² = 32.",
    answer: "4π square units",
    solutionSteps: ["[1 mark] Sketch the region: the line y = x meets the circle x² + y² = 32 in the first quadrant at x = 4 (point (4, 4)); the circle meets the x-axis at x = 4√2.", "[1 mark] Area = \\(\\int\\limits_{0}^{4} x\\,dx\\) + \\(\\int\\limits_{4}^{4\\sqrt{2}} \\sqrt{32 - x^{2}}\\,dx\\).", "[2 marks] \\(\\int\\limits_{0}^{4} x\\,dx\\) = 8 and ∫ √(32 − x²) dx = (x/2)√(32 − x²) + 16 sin⁻¹(x/(4√2)).", "[1 mark] Area = 8 + [0 + 16(π/2) − 8 − 16(π/4)] = 8 + 4π − 8 = 4π square units."],
    finalAnswer: "4π square units",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
