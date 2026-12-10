// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Matrices
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-1-2-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Which of the following cannot be an order of a column-matrix ?",
    options: ["1 × 2", "2 × 1", "1 × 1", "m × 1, where m ∈ N"],
    answer: "1 × 2",
    solutionSteps: ["[1 mark] A column matrix has exactly one column, so its order is m × 1. The order 1 × 2 has two columns and so cannot be the order of a column matrix. Correct option: (a)."],
    finalAnswer: "(a) 1 × 2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-2-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A and B are symmetric matrices of same order, then which of the following matrices is a skew-symmetric matrix ?",
    options: ["A² + B²", "A² − B²", "AB + BA", "AB − BA"],
    answer: "AB − BA",
    solutionSteps: ["[1 mark] (AB − BA)′ = B′A′ − A′B′ = BA − AB = −(AB − BA), so AB − BA is skew-symmetric. A² + B², A² − B² and AB + BA are symmetric. Correct option: (d)."],
    finalAnswer: "(d) AB − BA",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-3-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If A = [aᵢⱼ] of order 3 × 3 is a scalar matrix then which of the following must be true ?",
    options: ["A must be a symmetric matrix.", "A must be a skew-symmetric matrix.", "A must be an identity matrix.", "A must be a null matrix."],
    answer: "A must be a symmetric matrix.",
    solutionSteps: ["[1 mark] A scalar matrix is a diagonal matrix with equal diagonal entries, so A = kI. Then A′ = A, so A must be symmetric (it need not be an identity or null matrix, and is skew-symmetric only when k = 0). Correct option: (a)."],
    finalAnswer: "(a) A must be a symmetric matrix.",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2026-65-1-3-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A and B are symmetric matrices of same order, then (AB − BA) is a",
    options: ["Zero matrix", "Identity matrix", "Symmetric matrix", "Skew symmetric matrix"],
    answer: "Skew symmetric matrix",
    solutionSteps: ["[1 mark] (AB − BA)′ = B′A′ − A′B′ = BA − AB = −(AB − BA), so AB − BA is a skew symmetric matrix. Correct option: (d)."],
    finalAnswer: "(d) Skew symmetric matrix",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
];
