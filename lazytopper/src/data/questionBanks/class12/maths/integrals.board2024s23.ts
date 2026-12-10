// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: integrals
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INTEGRALS_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "∫_{0}^{π/2} (sin x − cos x)/(1 + sin x cos x) dx is equal to :",
    options: ["π", "Zero (0)", "∫_{0}^{π/2} 2 sin x/(1 + sin x cos x) dx", "π²/4"],
    answer: "Zero (0)",
    solutionSteps: ["[1 mark] Let I = ∫_{0}^{π/2} (sin x − cos x)/(1 + sin x cos x) dx. Using ∫_{0}^{a} f(x) dx = ∫_{0}^{a} f(a − x) dx, I = ∫_{0}^{π/2} (cos x − sin x)/(1 + sin x cos x) dx = −I, so I = 0. Correct option: (B)."],
    finalAnswer: "Zero (0)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find : ∫ (e^(4x) − 1)/(e^(4x) + 1) dx",
    answer: "(1/2) log|e^(2x) + e^(−2x)| + C",
    solutionSteps: ["[1 mark] (e^(4x) − 1)/(e^(4x) + 1) = (e^(2x) − e^(−2x))/(e^(2x) + e^(−2x)) (divide by e^(2x)).", "[1 mark] Numerator is half the derivative of the denominator, so the integral is (1/2) log|e^(2x) + e^(−2x)| + C."],
    finalAnswer: "(1/2) log|e^(2x) + e^(−2x)| + C",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-27a", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Evaluate : ∫_{−2}^{2} √((2 − x)/(2 + x)) dx",
    answer: "2π",
    solutionSteps: ["[1 mark] √((2 − x)/(2 + x)) = (2 − x)/√(4 − x²), so the integral is ∫_{−2}^{2} 2/√(4 − x²) dx − ∫_{−2}^{2} x/√(4 − x²) dx.", "[1 mark] The first integrand is even and the second is odd, so the integral = 4 ∫_{0}^{2} dx/√(4 − x²).", "[1 mark] = 4[sin⁻¹(x/2)]_{0}^{2} = 4(π/2) = 2π."],
    finalAnswer: "2π",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-27b", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find : ∫ 1/(x[(log x)² − 3 log x − 4]) dx",
    answer: "(1/5) log|(log x − 4)/(log x + 1)| + C",
    solutionSteps: ["[1 mark] Put log x = t, so dx/x = dt; the integral becomes ∫ dt/(t² − 3t − 4).", "[1 mark] t² − 3t − 4 = (t − 3/2)² − (5/2)², so the integral = (1/5) log|(t − 4)/(t + 1)| + C.", "[1 mark] = (1/5) log|(log x − 4)/(log x + 1)| + C."],
    finalAnswer: "(1/5) log|(log x − 4)/(log x + 1)| + C",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Find : ∫ x² · sin⁻¹(x^(3/2)) dx",
    answer: "(1/3)[x³ sin⁻¹(x^(3/2)) + (x^(3/2)/2)√(1 − x³) − (1/2) sin⁻¹(x^(3/2))] + C",
    solutionSteps: ["[1 mark] Put x^(3/2) = t, so (3/2)x^(1/2) dx = dt and x² dx = x^(3/2) · x^(1/2) dx = (2/3) t dt; the integral becomes (2/3) ∫ t sin⁻¹ t dt.", "[1 mark] By parts: ∫ t sin⁻¹ t dt = (t²/2) sin⁻¹ t − (1/2) ∫ t²/√(1 − t²) dt.", "[1 mark] ∫ t²/√(1 − t²) dt = (1/2) sin⁻¹ t − (t/2)√(1 − t²), so the integral = (1/3)[(t² − 1/2) sin⁻¹ t + (t/2)√(1 − t²)] + C with t = x^(3/2)."],
    finalAnswer: "(1/3)[x³ sin⁻¹(x^(3/2)) + (x^(3/2)/2)√(1 − x³) − (1/2) sin⁻¹(x^(3/2))] + C",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
