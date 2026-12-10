// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Inverse Trigonometric Functions
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Remembering",
    questionText: "If 2 cos⁻¹x = y, then",
    options: ["0 ≤ y ≤ π", "−π ≤ y ≤ π", "0 ≤ y ≤ 2π", "−π ≤ y ≤ 0"],
    answer: "0 ≤ y ≤ 2π",
    solutionSteps: ["[1 mark] The principal value branch of cos⁻¹x is [0, π], so 0 ≤ cos⁻¹x ≤ π; multiplying by 2 gives 0 ≤ y ≤ 2π. Correct option: (c)."],
    finalAnswer: "(c) 0 ≤ y ≤ 2π",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
