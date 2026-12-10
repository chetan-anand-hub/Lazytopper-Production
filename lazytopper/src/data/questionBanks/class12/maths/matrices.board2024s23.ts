// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: matrices
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If the sum of all the elements of a 3 × 3 scalar matrix is 9, then the product of all its elements is :",
    options: ["0", "9", "27", "729"],
    answer: "0",
    solutionSteps: ["[1 mark] A 3 × 3 scalar matrix is kI with diagonal sum 3k = 9, so k = 3; its off-diagonal elements are 0, so the product of all nine elements is 0. Correct option: (A)."],
    finalAnswer: "0",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A = [aᵢⱼ] be a 3 × 3 matrix, where aᵢⱼ = i − 3j, then which of the following is false ?",
    options: ["a₁₁ < 0", "a₁₂ + a₂₁ = −6", "a₁₃ > a₃₁", "a₃₁ = 0"],
    answer: "a₁₃ > a₃₁",
    solutionSteps: ["[1 mark] a₁₁ = −2 < 0; a₁₂ + a₂₁ = −5 + (−1) = −6; a₁₃ = −8 and a₃₁ = 0, so a₁₃ > a₃₁ is false; a₃₁ = 0. The false statement is a₁₃ > a₃₁. Correct option: (C)."],
    finalAnswer: "a₁₃ > a₃₁",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If F(x) = [[cos x, −sin x, 0], [sin x, cos x, 0], [0, 0, 1]] and [F(x)]² = F(kx), then the value of k is :",
    options: ["1", "2", "0", "−2"],
    answer: "2",
    solutionSteps: ["[1 mark] F(x)F(y) = F(x + y) (the rotation-matrix addition formula), so [F(x)]² = F(2x) and k = 2. Correct option: (B)."],
    finalAnswer: "2",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "Assertion (A) : For any symmetric matrix A, B′AB is a skew-symmetric matrix. Reason (R) : A square matrix P is skew-symmetric if P′ = −P.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is false and Reason (R) is true.",
    solutionSteps: ["[1 mark] For symmetric A, (B′AB)′ = B′A′B = B′AB, so B′AB is symmetric, not skew-symmetric: A is false. R is the true definition of a skew-symmetric matrix. Correct option: (D)."],
    finalAnswer: "Assertion (A) is false and Reason (R) is true.",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
