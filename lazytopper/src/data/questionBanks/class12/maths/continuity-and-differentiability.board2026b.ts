// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Continuity and Differentiability
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If tan⁻¹ x = y, then dy/dx is equal to :",
    options: ["(sec⁻¹ x)²", "sec² y", "1/√(1 + x²)", "cos² y"],
    answer: "cos² y",
    solutionSteps: ["[1 mark] x = tan y gives dx/dy = sec² y, so dy/dx = 1/sec² y = cos² y. Correct option: (d)."],
    finalAnswer: "(d) cos² y",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-2-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If x = e^(t + 1/t) and y = e^(t − 1/t), then find dy/dx at t = −2.",
    answer: "5e/3",
    solutionSteps: ["[0.5 mark] dx/dt = (1 − 1/t²) e^(t + 1/t).", "[0.5 mark] dy/dt = (1 + 1/t²) e^(t − 1/t).", "[0.5 mark] dy/dx = ((t² + 1)/(t² − 1)) · e^(t − 1/t)/e^(t + 1/t).", "[0.5 mark] At t = −2: dy/dx = (5/3)e = 5e/3."],
    finalAnswer: "5e/3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
];
