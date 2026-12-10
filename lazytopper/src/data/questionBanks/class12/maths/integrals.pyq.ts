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
];
