// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: application-of-integrals
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A₁ denotes the area of region bounded by y² = 4x, x = 1 and x-axis in the first quadrant and A₂ denotes the area of region bounded by y² = 4x, x = 4, find A₁ : A₂.",
    answer: "1 : 16",
    solutionSteps: ["[1 mark] y² = 4x gives y = 2√x in the first quadrant; A₁ is bounded by this curve, x = 1 and the x-axis, and A₂ by the curve and x = 4 (both branches, symmetric about the x-axis).", "[1.5 marks] A₁ = \\(\\int\\limits_{0}^{1} 2\\sqrt{x}\\,dx\\) = 2 · (2/3) = 4/3.", "[1.5 marks] A₂ = 2 \\(\\int\\limits_{0}^{4} 2\\sqrt{x}\\,dx\\) = 2 · (4/3) · 8 = 64/3.", "[1 mark] A₁ : A₂ = (4/3) : (64/3) = 1 : 16."],
    finalAnswer: "1 : 16",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-3-1-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region enclosed between the circle x² + y² = 16 and the lines x = −2 and x = 2.",
    answer: "8√3 + 16π/3 square units",
    solutionSteps: ["[1 mark] Sketch the circle x² + y² = 16 and the lines x = −2, x = 2; the region is symmetric about both axes.", "[1 mark] Required area = 4 \\(\\int\\limits_{0}^{2} \\sqrt{16 - x^{2}}\\,dx\\).", "[2 marks] = 4 \\(\\Big[ (x/2)\\sqrt{16 - x^{2}} + 8 \\sin ^{-1}(x/4) \\Big]_{0}^{2}\\) = 4(√12 + 8 · π/6).", "[1 mark] = 8√3 + 16π/3 square units."],
    finalAnswer: "8√3 + 16π/3 square units",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2024-65-3-2-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the area of the region bounded by the lines x − 2y = 4, x = −1, x = 6 and x-axis, using integration.",
    answer: "29/4 square units",
    solutionSteps: ["[1 mark] Sketch the line y = (x − 4)/2, which meets the x-axis at x = 4, with the ordinates x = −1 and x = 6; the region lies below the axis for −1 ≤ x ≤ 4 and above it for 4 ≤ x ≤ 6.", "[2 marks] Required area = \\(\\int\\limits_{-1}^{4} (4 - x)/2\\,dx\\) + \\(\\int\\limits_{4}^{6} (x - 4)/2\\,dx\\).", "[1 mark] = \\(\\Big[ -(4 - x)^{2}/4 \\Big]_{-1}^{4}\\) + \\(\\Big[ (x - 4)^{2}/4 \\Big]_{4}^{6}\\) = 25/4 + 1.", "[1 mark] = 29/4 square units."],
    finalAnswer: "29/4 square units",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2024-65-3-3-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region enclosed between the curve y = √(4 − x²) and the lines x = −1, x = 1 and the x-axis.",
    answer: "√3 + 2π/3 square units",
    solutionSteps: ["[1 mark] Sketch the upper semicircle y = √(4 − x²) with the lines x = −1 and x = 1; the region is symmetric about the y-axis.", "[1 mark] Required area = 2 \\(\\int\\limits_{0}^{1} \\sqrt{4 - x^{2}}\\,dx\\).", "[2 marks] = 2 \\(\\Big[ (x/2)\\sqrt{4 - x^{2}} + 2 \\sin ^{-1}(x/2) \\Big]_{0}^{1}\\) = 2(√3/2 + 2 · π/6).", "[1 mark] = √3 + 2π/3 square units."],
    finalAnswer: "√3 + 2π/3 square units",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/3/3",
  },
];
