// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Application of Derivatives
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The least value of f(x) = x³ − 12x, x ∈ [0, 3] is",
    options: ["−16", "−9", "0", "16"],
    answer: "−16",
    solutionSteps: ["[1 mark] f′(x) = 3x² − 12 = 0 gives x = 2 in [0, 3]. f(0) = 0, f(2) = 8 − 24 = −16, f(3) = 27 − 36 = −9. The least value is −16. Correct option: (a)."],
    finalAnswer: "(a) −16",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
