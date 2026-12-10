// Class 12 Maths — CBSE board-paper PYQs 2022 (Term-2 papers 65/1/1-65/5/3) and 2022 compartment (65/6/1-65/6/3), chapter: application-of-integrals
// C12-BOARD-2022. Source: CBSE Class XII Mathematics (041) Term-II 2022 official question papers + marking schemes (cbse.gov.in). Rows were transcribed from page images; every answer checked against the marking scheme and recomputed.
// Term-2 mapping: 2-mark -> Section B; 3-mark -> Section C; 4-mark case study -> Section E; 4-mark long answer -> 3-mark Section C (steps merged to fit; no marks invented). OR parts are separate a/b rows. pyqSet = first set in which the question appears.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2022: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2022-65-1-1-11a", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area of a region bounded by a curve and a line (e.g. parabola and line)", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region {(x, y) : 4x² + 9y² ≤ 36, 2x + 3y ≥ 6}.",
    answer: "3π/2 − 3 sq. units",
    solutionSteps: ["[1 mark] The ellipse x²/9 + y²/4 = 1 and the line x/3 + y/2 = 1 meet at (3, 0) and (0, 2).", "[1 mark] Area = ∫₀³ (2/3)√(9 − x²) dx − ∫₀³ (2 − 2x/3) dx.", "[1 mark] = (2/3)(9π/4) − 3 = 3π/2 − 3 sq. units."],
    finalAnswer: "3π/2 − 3 sq. units",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2022-65-1-1-11b", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by lines x − y + 1 = 0, x = −2, x = 3 and x-axis.",
    answer: "17/2 sq. units",
    solutionSteps: ["[1 mark] The line y = x + 1 lies below the x-axis for −2 ≤ x < −1 and above it for −1 < x ≤ 3.", "[1 mark] Area = ∫₋₂⁻¹ |x + 1| dx + ∫₋₁³ (x + 1) dx = 1/2 + 8.", "[1 mark] = 17/2 sq. units."],
    finalAnswer: "17/2 sq. units",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2022-65-1-3-13a", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "C", marks: 3, format: "Short", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region enclosed by the curve y = x², the x-axis and the ordinates x = −2 and x = 1.",
    answer: "3 sq. units",
    solutionSteps: ["[1 mark] The curve lies above the x-axis, so area = ∫₋₂¹ x² dx.", "[1 mark] = [x³/3]₋₂¹.", "[1 mark] = 1/3 + 8/3 = 3 sq. units."],
    finalAnswer: "3 sq. units",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2022-65-1-3-13b", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area of a region bounded by a curve and a line (e.g. parabola and line)", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region enclosed by line y = √3 x, semi-circle y = √(4 − x²) and x-axis in first quadrant.",
    answer: "2π/3 sq. units",
    solutionSteps: ["[1 mark] The line meets the circle at (1, √3).", "[1 mark] Area = ∫₀¹ √3 x dx + ∫₁² √(4 − x²) dx.", "[1 mark] = √3/2 + (π − √3/2 − π/3) = 2π/3 sq. units."],
    finalAnswer: "2π/3 sq. units",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/3",
  },
];
