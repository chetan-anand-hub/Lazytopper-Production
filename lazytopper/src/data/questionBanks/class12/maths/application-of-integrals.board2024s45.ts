// Class 12 Maths — CBSE board-paper PYQs 2024, question-paper series 4 (65/4/1-3) and series 5 (65/5/1-3), chapter: application-of-integrals
// C12-BOARD-2024-S45. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); answers checked against the official marking scheme of the set.
// Deduped against every existing .pyq.ts / .board*.ts row and across sets; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2024S45: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-5-1-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Area of the region bounded by curve y² = 4x and the X-axis between x = 0 and x = 1 is :",
    options: ["2/3", "8/3", "3", "4/3"],
    answer: "4/3",
    solutionSteps: ["[1 mark] Above the X-axis y = 2√x, so area = ∫₀¹ 2√x dx = 2 · (2/3) = 4/3 sq. units. Correct option: (d)."],
    finalAnswer: "(d) 4/3",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-1-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the area of the region bounded by the curve 4x² + y² = 36 using integration.",
    answer: "18π sq. units",
    solutionSteps: ["[1 mark] The curve is the ellipse x²/9 + y²/36 = 1; sketch it (symmetric about both axes).", "[2 marks] Area = 4 ∫₀³ 2√(9 − x²) dx = 8 ∫₀³ √(9 − x²) dx.", "[1 mark] = 8 [ (x/2)√(9 − x²) + (9/2) sin⁻¹(x/3) ]₀³.", "[1 mark] = 8 · (9/2)(π/2) = 18π sq. units."],
    finalAnswer: "18π sq. units",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-2-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The area of the region bounded by the curve y² = 4x and x = 1 is :",
    options: ["4/3", "8/3", "64/3", "32/3"],
    answer: "8/3",
    solutionSteps: ["[1 mark] The region is symmetric about the X-axis, so area = 2∫₀¹ 2√x dx = 4 · (2/3) = 8/3 sq. units. Correct option: (b)."],
    finalAnswer: "(b) 8/3",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/2",
  },
  { id: "C12M-PYQ-2024-65-5-3-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The area bounded by the curve y = √x, Y-axis and between the lines y = 0 and y = 3 is :",
    options: ["2√3", "27", "9", "3"],
    answer: "9",
    solutionSteps: ["[1 mark] Here x = y², so the area is ∫₀³ y² dy = 27/3 = 9 sq. units. Correct option: (c)."],
    finalAnswer: "(c) 9",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/3",
  },
];
