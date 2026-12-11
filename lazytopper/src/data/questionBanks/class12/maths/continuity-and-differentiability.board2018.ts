// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: continuity-and-differentiability
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Differentiate tan⁻¹((1 + cos x)/sin x) with respect to x.",
    answer: "−1/2",
    solutionSteps: ["[1 mark] (1 + cos x)/sin x = 2cos²(x/2)/(2 sin(x/2)cos(x/2)) = cot(x/2), so y = tan⁻¹(cot(x/2)).", "[1 mark] y = tan⁻¹(tan(π/2 − x/2)) = π/2 − x/2, so \\(\\frac{dy}{dx}\\) = −1/2."],
    finalAnswer: "−1/2",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-14a", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If (x² + y²)² = xy, find \\(\\frac{dy}{dx}\\).",
    answer: "\\(\\frac{dy}{dx}\\) = (y − 4x³ − 4xy²)/(4x²y + 4y³ − x)",
    solutionSteps: ["[1 mark] Differentiating with respect to x: 2(x² + y²)(2x + 2y \\(\\frac{dy}{dx}\\)) = x \\(\\frac{dy}{dx}\\) + y.", "[1 mark] Collect the \\(\\frac{dy}{dx}\\) terms: (4x²y + 4y³ − x) \\(\\frac{dy}{dx}\\) = y − 4x³ − 4xy².", "[1 mark] \\(\\frac{dy}{dx}\\) = (y − 4x³ − 4xy²)/(4x²y + 4y³ − x)."],
    finalAnswer: "\\(\\frac{dy}{dx}\\) = (y − 4x³ − 4xy²)/(4x²y + 4y³ − x)",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-14b", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If x = a(2θ − sin 2θ) and y = a(1 − cos 2θ), find \\(\\frac{dy}{dx}\\) when θ = π/3.",
    answer: "1/√3",
    solutionSteps: ["[1 mark] \\(\\frac{dx}{d\\theta }\\) = a(2 − 2cos 2θ) = 4a sin²θ.", "[1 mark] \\(\\frac{dy}{d\\theta }\\) = 2a sin 2θ = 4a sin θ cos θ, so \\(\\frac{dy}{dx}\\) = cot θ.", "[1 mark] At θ = π/3: \\(\\frac{dy}{dx}\\) = cot(π/3) = 1/√3."],
    finalAnswer: "1/√3",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If y = sin(sin x), prove that \\(\\frac{d^{2}y}{dx^{2}}\\) + tan x · \\(\\frac{dy}{dx}\\) + y cos²x = 0.",
    answer: "Proved: LHS = 0",
    solutionSteps: ["[1 mark] \\(\\frac{dy}{dx}\\) = cos(sin x) · cos x.", "[1 mark] \\(\\frac{d^{2}y}{dx^{2}}\\) = −sin(sin x) cos²x − sin x cos(sin x).", "[1 mark] LHS = −sin(sin x)cos²x − sin x cos(sin x) + tan x · cos(sin x) cos x + sin(sin x) cos²x = 0 = RHS."],
    finalAnswer: "Proved: LHS = 0",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
