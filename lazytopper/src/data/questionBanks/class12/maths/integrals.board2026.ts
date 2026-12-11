// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Integrals
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INTEGRALS_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "∫ dx/(\\(2^{x}\\) + \\(2^{-x}\\)) is equal to :",
    options: ["tan⁻¹(\\(2^{x}\\)) + C", "tan⁻¹(\\(2^{-x}\\)) + C", "tan⁻¹(\\(2^{x}\\))/log 2 + C", "(log 2) tan⁻¹(\\(2^{x}\\)) + C"],
    answer: "tan⁻¹(\\(2^{x}\\))/log 2 + C",
    solutionSteps: ["[1 mark] Write the integrand as \\(2^{x}\\)/(1 + \\(2^{2x}\\)). Put \\(2^{x}\\) = t, so \\(2^{x}\\) log 2 dx = dt. Then ∫ = (1/log 2)∫ dt/(1 + t²) = tan⁻¹(\\(2^{x}\\))/log 2 + C. Correct option: (c)."],
    finalAnswer: "(c) tan⁻¹(\\(2^{x}\\))/log 2 + C",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "\\(\\int\\limits_{-1}^{1} (1 - |x|)\\,dx\\) is equal to :",
    options: ["2 \\(\\int\\limits_{0}^{1} (1 + x)\\,dx\\)", "2 \\(\\int\\limits_{-1}^{0} (1 + x)\\,dx\\)", "0", "2 \\(\\int\\limits_{-1}^{0} (1 - x)\\,dx\\)"],
    answer: "2 \\(\\int\\limits_{-1}^{0} (1 + x)\\,dx\\)",
    solutionSteps: ["[1 mark] 1 − |x| is an even function, so the integral is 2 \\(\\int\\limits_{-1}^{0} (1 - |x|)\\,dx\\). For x < 0, |x| = −x, giving 2 \\(\\int\\limits_{-1}^{0} (1 + x)\\,dx\\). Correct option: (b)."],
    finalAnswer: "(b) 2 \\(\\int\\limits_{-1}^{0} (1 + x)\\,dx\\)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-26", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find : ∫ dx/(\\(x^{1/2}\\) + \\(x^{1/3}\\))",
    answer: "2\\(x^{1/2}\\) − 3\\(x^{1/3}\\) + 6\\(x^{1/6}\\) − 6 log|\\(x^{1/6}\\) + 1| + c",
    solutionSteps: ["[1 mark] Put x = t⁶, dx = 6t⁵ dt: ∫ = 6 ∫ t⁵/(t³ + t²) dt = 6 ∫ t³/(t + 1) dt.", "[1 mark] t³/(t + 1) = t² − t + 1 − 1/(t + 1), so ∫ = 6(t³/3 − t²/2 + t − log|t + 1|) + c.", "[1 mark] Back-substituting t = \\(x^{1/6}\\): 2\\(x^{1/2}\\) − 3\\(x^{1/3}\\) + 6\\(x^{1/6}\\) − 6 log|\\(x^{1/6}\\) + 1| + c."],
    finalAnswer: "2\\(x^{1/2}\\) − 3\\(x^{1/3}\\) + 6\\(x^{1/6}\\) − 6 log|\\(x^{1/6}\\) + 1| + c",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-27", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Evaluate : \\(\\int\\limits_{0}^{\\pi} \\sin ^{2026} x/(\\sin ^{2026} x + \\cos ^{2026} x)\\,dx\\)",
    answer: "π/2",
    solutionSteps: ["[1 mark] The integrand is symmetric about π/2 (f(π − x) = f(x)), so I = 2 \\(\\int\\limits_{0}^{\\pi /2} \\sin ^{2026} x/(\\sin ^{2026} x + \\cos ^{2026} x)\\,dx\\).", "[1 mark] Using \\(\\int\\limits_{0}^{a} f(x)\\,dx\\) = \\(\\int\\limits_{0}^{a} f(a - x)\\,dx\\): I = 2 \\(\\int\\limits_{0}^{\\pi /2} \\cos ^{2026} x/(\\sin ^{2026} x + \\cos ^{2026} x)\\,dx\\).", "[1 mark] Adding the two forms: 2I = 2 \\(\\int\\limits_{0}^{\\pi /2} 1\\,dx\\) = π, so I = π/2."],
    finalAnswer: "π/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-28a", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find : ∫ cos x/((2 + sin x)(4 + sin x)) dx",
    answer: "(1/2) log|(2 + sin x)/(4 + sin x)| + c",
    solutionSteps: ["[1 mark] Put sin x = t, cos x dx = dt: ∫ dt/((2 + t)(4 + t)).", "[1.5 marks] 1/((2 + t)(4 + t)) = (1/2)[1/(2 + t) − 1/(4 + t)], so ∫ = (1/2) log|(2 + t)/(4 + t)| + c.", "[0.5 mark] = (1/2) log|(2 + sin x)/(4 + sin x)| + c."],
    finalAnswer: "(1/2) log|(2 + sin x)/(4 + sin x)| + c",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-28b", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find : ∫ (x + 3)/(x² + 4x + 5) dx",
    answer: "(1/2) log|x² + 4x + 5| + tan⁻¹(x + 2) + c",
    solutionSteps: ["[1 mark] Write x + 3 = (1/2)(2x + 4) + 1: ∫ = (1/2)∫ (2x + 4)/(x² + 4x + 5) dx + ∫ dx/(x² + 4x + 5).", "[1 mark] First integral = (1/2) log|x² + 4x + 5|; second = ∫ dx/((x + 2)² + 1).", "[1 mark] = (1/2) log|x² + 4x + 5| + tan⁻¹(x + 2) + c."],
    finalAnswer: "(1/2) log|x² + 4x + 5| + tan⁻¹(x + 2) + c",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
