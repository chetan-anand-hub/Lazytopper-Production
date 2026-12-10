// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Matrices
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If a matrix B is such that B[1 2 3] = [[1, 2, 3], [0, 1, 1], [2, 0, 1]], then the order of matrix B is :",
    options: ["1 × 3", "3 × 1", "3 × 3", "1 × 1"],
    answer: "3 × 1",
    solutionSteps: ["[1 mark] The product on the left is 3 × 3 and [1 2 3] is 1 × 3, so B must have 3 rows and 1 column: order 3 × 1. Correct option: (b)."],
    finalAnswer: "(b) 3 × 1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-3-8", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If a matrix X is such that [2 1] X = [3 4 5], then the order of matrix X is :",
    options: ["3 × 1", "2 × 3", "1 × 2", "1 × 3"],
    answer: "2 × 3",
    solutionSteps: ["[1 mark] [2 1] is 1 × 2 and the product [3 4 5] is 1 × 3, so X must have 2 rows and 3 columns: order 2 × 3. Correct option: (b)."],
    finalAnswer: "(b) 2 × 3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
];
