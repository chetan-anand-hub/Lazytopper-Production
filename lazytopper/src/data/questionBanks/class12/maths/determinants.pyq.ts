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
  { id: "C12M-PYQ-2026-33a", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If A = [[0, 2, 1], [−2, −1, −2], [1, −1, 0]], find A⁻¹ and use it to solve the following system of equations : −2y + z = 7, 2x − y − z = 8, x − 2y = 10",
    answer: "A⁻¹ = [[2, 1, 3], [2, 1, 2], [−3, −2, −4]]; x = 0, y = −5, z = −3.",
    solutionSteps: ["[1 mark] |A| = −2(2) + 1(3) = −1 ≠ 0.", "[1.5 marks] adj A = [[−2, −1, −3], [−2, −1, −2], [3, 2, 4]].", "[0.5 mark] A⁻¹ = (1/|A|) adj A = [[2, 1, 3], [2, 1, 2], [−3, −2, −4]].", "[0.5 mark] The system is AᵀX = B with X = [[x], [y], [z]] and B = [[7], [8], [10]].", "[1.5 marks] X = (Aᵀ)⁻¹B = (A⁻¹)ᵀB = [[2, 2, −3], [1, 1, −2], [3, 2, −4]] [[7], [8], [10]] = [[0], [−5], [−3]], so x = 0, y = −5, z = −3."],
    finalAnswer: "A⁻¹ = [[2, 1, 3], [2, 1, 2], [−3, −2, −4]]; x = 0, y = −5, z = −3.",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-33b", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If [[3, −1, sin 3x], [−7, 4, cos 2x], [−11, 7, 2]] is a singular matrix, then find all values of x where x ∈ [0, π/2].",
    answer: "x = 0 or x = π/6",
    solutionSteps: ["[1 mark] A singular matrix has determinant 0: det[[3, −1, sin 3x], [−7, 4, cos 2x], [−11, 7, 2]] = 0.", "[1 mark] Expanding: 2cos 2x + sin 3x = 2.", "[1 mark] Using cos 2x = 1 − 2sin²x and sin 3x = 3 sin x − 4sin³x: 4sin³x + 4sin²x − 3sin x = 0.", "[1 mark] sin x (4sin²x + 4sin x − 3) = 0 ⟹ sin x (2sin x − 1)(2sin x + 3) = 0.", "[1 mark] sin x = 0 or 1/2 (sin x = −3/2 is rejected), so x = 0 or π/6 in [0, π/2]."],
    finalAnswer: "x = 0 or x = π/6",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
