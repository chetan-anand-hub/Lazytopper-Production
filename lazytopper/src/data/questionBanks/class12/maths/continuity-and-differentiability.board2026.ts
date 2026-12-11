// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Continuity and Differentiability
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The value of k for which the function f(x) = x² sin(1/x) for x ≠ 0, and f(x) = k(x + 1) for x = 0, is a continuous function, is :",
    options: ["1/4", "2", "1/2", "0"],
    answer: "0",
    solutionSteps: ["[1 mark] lim as x → 0 of x² sin(1/x) = 0 (bounded sine times x²). Continuity needs f(0) = k(0 + 1) = 0, so k = 0. Correct option: (d)."],
    finalAnswer: "(d) 0",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-8", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If sin⁻¹ x = y, then \\(\\frac{dy}{dx}\\) is :",
    options: ["cos⁻¹ x", "cos y", "1/(1 − x²)", "sec y"],
    answer: "sec y",
    solutionSteps: ["[1 mark] x = sin y gives \\(\\frac{dx}{dy}\\) = cos y, so \\(\\frac{dy}{dx}\\) = 1/cos y = sec y. Correct option: (d)."],
    finalAnswer: "(d) sec y",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If x = t + 1/t and y = t − 1/t, find \\(\\frac{dy}{dx}\\) at t = 2.",
    answer: "5/3",
    solutionSteps: ["[0.5 mark] \\(\\frac{dx}{dt}\\) = 1 − 1/t².", "[0.5 mark] \\(\\frac{dy}{dt}\\) = 1 + 1/t².", "[0.5 mark] \\(\\frac{dy}{dx}\\) = (t² + 1)/(t² − 1).", "[0.5 mark] At t = 2: \\(\\frac{dy}{dx}\\) = 5/3."],
    finalAnswer: "5/3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-30", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If \\((\\sin x)^{y}\\) = \\(y^{\\cos x}\\), then find \\(\\frac{dy}{dx}\\).",
    answer: "\\(\\frac{dy}{dx}\\) = y(y cot x + sin x log y)/(cos x − y log sin x)",
    solutionSteps: ["[1 mark] Take logs: y log sin x = cos x log y.", "[1 mark] Differentiate: y cot x + log sin x · \\(\\frac{dy}{dx}\\) = (cos x/y) \\(\\frac{dy}{dx}\\) − sin x log y.", "[1 mark] \\(\\frac{dy}{dx}\\) = y(y cot x + sin x log y)/(cos x − y log sin x)."],
    finalAnswer: "\\(\\frac{dy}{dx}\\) = y(y cot x + sin x log y)/(cos x − y log sin x)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
