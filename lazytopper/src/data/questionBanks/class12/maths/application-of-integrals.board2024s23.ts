// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: application-of-integrals
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A₁ denotes the area of region bounded by y² = 4x, x = 1 and x-axis in the first quadrant and A₂ denotes the area of region bounded by y² = 4x, x = 4, find A₁ : A₂.",
    answer: "1 : 16",
    solutionSteps: ["[1 mark] y² = 4x gives y = 2√x in the first quadrant; A₁ is bounded by this curve, x = 1 and the x-axis, and A₂ by the curve and x = 4 (both branches, symmetric about the x-axis).", "[1.5 marks] A₁ = ∫_{0}^{1} 2√x dx = 2 · (2/3) = 4/3.", "[1.5 marks] A₂ = 2 ∫_{0}^{4} 2√x dx = 2 · (4/3) · 8 = 64/3.", "[1 mark] A₁ : A₂ = (4/3) : (64/3) = 1 : 16."],
    finalAnswer: "1 : 16",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
