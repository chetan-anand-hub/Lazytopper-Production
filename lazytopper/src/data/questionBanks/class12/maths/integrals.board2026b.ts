// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Integrals
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INTEGRALS_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "∫ dx/√(e⁻²ˣ − 1) is equal to :",
    options: ["sin⁻¹ e⁻ˣ + C", "log|e⁻ˣ + √(e⁻²ˣ − 1)| + C", "sin⁻¹ eˣ + C", "log|e⁻ˣ − √(e⁻²ˣ − 1)| + C"],
    answer: "sin⁻¹ eˣ + C",
    solutionSteps: ["[1 mark] Multiply numerator and denominator by eˣ: ∫ eˣ dx/√(1 − e²ˣ). Put eˣ = t, so eˣ dx = dt, giving ∫ dt/√(1 − t²) = sin⁻¹ t + C = sin⁻¹ eˣ + C. Correct option: (c)."],
    finalAnswer: "(c) sin⁻¹ eˣ + C",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-2-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Evaluate : ∫_{−π/2}^{π/2} cos² x/(2ˣ + 1) dx",
    answer: "π/4",
    solutionSteps: ["[1 mark] Let I = ∫ cos² x/(2ˣ + 1) dx over [−π/2, π/2]. Using ∫_a^b f(x) dx = ∫_a^b f(a + b − x) dx: I = ∫ 2ˣ cos² x/(2ˣ + 1) dx.", "[1 mark] Adding: 2I = ∫_{−π/2}^{π/2} cos² x dx = 2∫_{0}^{π/2} cos² x dx, so I = ∫_{0}^{π/2} cos² x dx.", "[0.5 mark] Also I = ∫_{0}^{π/2} sin² x dx.", "[0.5 mark] Adding: 2I = ∫_{0}^{π/2} 1 dx = π/2, so I = π/4."],
    finalAnswer: "π/4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-3-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "∫ cos x/√(sin² x + 1) dx is equal to :",
    options: ["tan⁻¹(sin x) + C", "sin⁻¹(sin x) + C", "log|sin x + √(1 + sin² x)| + C", "log|sin x − √(sin² x + 1)| + C"],
    answer: "log|sin x + √(1 + sin² x)| + C",
    solutionSteps: ["[1 mark] Put sin x = t, cos x dx = dt: ∫ dt/√(t² + 1) = log|t + √(t² + 1)| + C = log|sin x + √(1 + sin² x)| + C. Correct option: (c)."],
    finalAnswer: "(c) log|sin x + √(1 + sin² x)| + C",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
  { id: "C12M-PYQ-2026-65-3-3-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Evaluate : ∫_{0}^{π/2} sin² x/(1 + sin 2x) dx",
    answer: "1/2",
    solutionSteps: ["[1 mark] Let I = ∫_0^{π/2} sin² x/(1 + sin 2x) dx. Using ∫_0^a f(x) dx = ∫_0^a f(a − x) dx: I = ∫_0^{π/2} cos² x/(1 + sin 2x) dx.", "[0.5 mark] Adding: 2I = ∫_0^{π/2} dx/(1 + sin 2x).", "[0.5 mark] 1/(1 + sin 2x) = (1 − sin 2x)/cos² 2x = sec² 2x − sec 2x tan 2x.", "[1 mark] 2I = [(tan 2x)/2 − (sec 2x)/2] from 0 to π/2 = 1/2 + 1/2 = 1, so I = 1/2."],
    finalAnswer: "1/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
];
