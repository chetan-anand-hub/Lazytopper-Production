// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Integrals
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INTEGRALS_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-8", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If ∫ (3ax)/(b² + c²x²) dx = A log |b² + c²x²| + K, then the value of A is",
    options: ["3a", "3a/(2b²)", "3a/(b²c²)", "3a/(2c²)"],
    answer: "3a/(2c²)",
    solutionSteps: ["[1 mark] Put t = b² + c²x², so dt = 2c²x dx: ∫ (3ax)/(b² + c²x²) dx = (3a/(2c²)) ∫ dt/t = (3a/(2c²)) log |b² + c²x²| + K. So A = 3a/(2c²). Correct option: (d)."],
    finalAnswer: "(d) 3a/(2c²)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-9", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The value of ∫_{−1}^{1} x³/(x² + 2|x| + 1) dx is",
    options: ["0", "log 2", "2 log 2", "(1/2) log 2"],
    answer: "0",
    solutionSteps: ["[1 mark] Let f(x) = x³/(x² + 2|x| + 1). Then f(−x) = −f(x), so f is an odd function and its integral over the symmetric interval [−1, 1] is 0. Correct option: (a)."],
    finalAnswer: "(a) 0",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-26", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : ∫_{0}^{1} x tan⁻¹x dx.",
    answer: "π/4 − 1/2",
    solutionSteps: ["[1 mark] By parts: ∫_{0}^{1} x tan⁻¹x dx = [tan⁻¹x · x²/2]_{0}^{1} − ∫_{0}^{1} (1/(1 + x²)) · (x²/2) dx = π/8 − (1/2)∫_{0}^{1} (1 + x² − 1)/(1 + x²) dx.", "[1 mark] = π/8 − (1/2)[∫_{0}^{1} dx − ∫_{0}^{1} dx/(1 + x²)] = π/8 − (1/2)[x − tan⁻¹x]_{0}^{1}.", "[1 mark] = π/8 − 1/2 + π/8 = π/4 − 1/2."],
    finalAnswer: "π/4 − 1/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-27a", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find ∫ √((x + 2)/(x − 2)) dx.",
    answer: "√(x² − 4) + 2 log|x + √(x² − 4)| + C",
    solutionSteps: ["[1 mark] Multiply and divide by (x + 2): I = ∫ (x + 2)/√(x² − 4) dx.", "[1 mark] = (1/2)∫ 2x/√(x² − 4) dx + 2∫ dx/√(x² − 4).", "[0.5 mark] First part: put x² − 4 = t, 2x dx = dt: (1/2)∫ dt/√t = √t = √(x² − 4).", "[0.5 mark] Second part: 2 log|x + √(x² − 4)|. So I = √(x² − 4) + 2 log|x + √(x² − 4)| + C."],
    finalAnswer: "√(x² − 4) + 2 log|x + √(x² − 4)| + C",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-27b", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find : ∫ x²/((x² + 9)(x² + 16)) dx.",
    answer: "−(3/7) tan⁻¹(x/3) + (4/7) tan⁻¹(x/4) + C",
    solutionSteps: ["[0.5 mark] Put x² = t: x²/((x² + 9)(x² + 16)) = t/((t + 9)(t + 16)) = A/(t + 9) + B/(t + 16).", "[1 mark] A = −9/7, B = 16/7.", "[0.5 mark] Integral = (−9/7)∫ dx/(x² + 9) + (16/7)∫ dx/(x² + 16).", "[1 mark] = −(3/7) tan⁻¹(x/3) + (4/7) tan⁻¹(x/4) + C."],
    finalAnswer: "−(3/7) tan⁻¹(x/3) + (4/7) tan⁻¹(x/4) + C",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "If I₁ = ∫_{−π/4}^{π/4} dx/(1 + cos 2x) and I₂ = ∫_{−1/2}^{1/2} |x| dx, then show that I₁ − 4I₂ = 0.",
    answer: "I₁ = 1, I₂ = 1/4, so I₁ − 4I₂ = 0 (shown).",
    solutionSteps: ["[1.5 marks] 1/(1 + cos 2x) is even, so I₁ = 2∫_{0}^{π/4} dx/(2cos²x) = ∫_{0}^{π/4} sec²x dx = [tan x]_{0}^{π/4} = 1.", "[0.5 mark] |x| is even, so I₂ = 2∫_{0}^{1/2} x dx.", "[0.5 mark] = [x²]_{0}^{1/2} = 1/4.", "[0.5 mark] I₁ − 4I₂ = 1 − 4(1/4) = 0."],
    finalAnswer: "I₁ = 1, I₂ = 1/4, so I₁ − 4I₂ = 0 (shown).",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
