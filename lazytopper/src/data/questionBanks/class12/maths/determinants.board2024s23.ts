// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: determinants
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-34a", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Solve the following system of equations, using matrices : 2/x + 3/y + 10/z = 4, 4/x − 6/y + 5/z = 1, 6/x + 9/y − 20/z = 2, where x, y, z ≠ 0",
    answer: "x = 2, y = 3, z = 5",
    solutionSteps: ["[1 mark] Put 1/x = p, 1/y = q, 1/z = r: AX = B with A = [[2, 3, 10], [4, −6, 5], [6, 9, −20]], X = [p, q, r]ᵀ, B = [4, 1, 2]ᵀ.", "[1 mark] |A| = 1200 ≠ 0.", "[1.5 marks] Cofactors: A₁₁ = 75, A₁₂ = 110, A₁₃ = 72, A₂₁ = 150, A₂₂ = −100, A₂₃ = 0, A₃₁ = 75, A₃₂ = 30, A₃₃ = −24, so adj A = [[75, 150, 75], [110, −100, 30], [72, 0, −24]].", "[1.5 marks] X = A⁻¹B = (1/1200)[600, 400, 240]ᵀ = [1/2, 1/3, 1/5]ᵀ, so x = 2, y = 3, z = 5."],
    finalAnswer: "x = 2, y = 3, z = 5",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-34b", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If A = [[1, cot x], [−cot x, 1]], show that A′A⁻¹ = [[−cos 2x, −sin 2x], [sin 2x, −cos 2x]].",
    answer: "Proved",
    solutionSteps: ["[1 mark] |A| = 1 + cot²x = cosec²x; adj A = [[1, −cot x], [cot x, 1]], so A⁻¹ = sin²x [[1, −cot x], [cot x, 1]].", "[1 mark] A′ = [[1, −cot x], [cot x, 1]].", "[1.5 marks] A′A⁻¹ = sin²x [[1 − cot²x, −2cot x], [2cot x, 1 − cot²x]] = [[sin²x − cos²x, −2 sin x cos x], [2 sin x cos x, sin²x − cos²x]].", "[1.5 marks] = [[−cos 2x, −sin 2x], [sin 2x, −cos 2x]]."],
    finalAnswer: "Proved",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
