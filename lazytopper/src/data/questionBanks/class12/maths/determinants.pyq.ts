// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Determinants
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If Δ₁ = det[[1, 0, 0], [0, 2, 0], [0, 0, 3]] and Δ₂ = det[[0, 2, 0], [1, 0, 0], [0, 0, 6]], then",
    options: ["Δ₁ = 2Δ₂", "Δ₂ = −2Δ₁", "Δ₁ = Δ₂", "Δ₂ = −Δ₁"],
    answer: "Δ₂ = −2Δ₁",
    solutionSteps: ["[1 mark] Expanding directly: Δ₁ = 1 × (2 × 3) = 6. Δ₂ = −2 × (1 × 6 − 0 × 0) = −12. So Δ₂ = −2Δ₁. Correct option: (b)."],
    finalAnswer: "(b) Δ₂ = −2Δ₁",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "One of the values of x for which det[[cos x, sin x], [−cos x, sin x]] = 1 is",
    options: ["0", "π/4", "π/3", "π/2"],
    answer: "π/4",
    solutionSteps: ["[1 mark] The determinant = cos x · sin x − sin x · (−cos x) = 2 sin x cos x = sin 2x. Setting sin 2x = 1 gives 2x = π/2, so x = π/4. Correct option: (b)."],
    finalAnswer: "(b) π/4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
