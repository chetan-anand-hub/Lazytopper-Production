// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Application of Integrals
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The area bounded by the curve y = x|x|, x-axis and the ordinates x = −1 and x = 1 is given by",
    options: ["0", "1/3", "2/3", "4/3"],
    answer: "2/3",
    solutionSteps: ["[1 mark] y = x|x| is an odd function, so the areas on either side of the y-axis are equal: area = 2 ∫_{0}^{1} x² dx = 2 × (1/3) = 2/3. Correct option: (c)."],
    finalAnswer: "(c) 2/3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
