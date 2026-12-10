// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: determinants
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-4-2-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If the determinant |−1 2 4; 1 x 1; 0 3 3x| = −57, the product of the possible values of x is :",
    options: ["−24", "−16", "16", "24"],
    answer: "−24",
    solutionSteps: ["[1 mark] Expanding along the first column: −1(3x² − 3) − 1(6x − 12) + 0 = −3x² − 6x + 15. Setting this equal to −57 gives x² + 2x − 24 = 0, whose roots have product −24. Correct option: (a)."],
    finalAnswer: "(a) −24",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2025-65-4-2-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using matrices and determinants, find the value(s) of k for which the pair of equations 5x − ky = 2; 7x − 5y = 3 has a unique solution.",
    answer: "k ≠ 25/7 (k ∈ ℝ − {25/7})",
    solutionSteps: ["[1 mark] For a unique solution the coefficient determinant is non-zero: |5 −k; 7 −5| ≠ 0.", "[1 mark] −25 + 7k ≠ 0, so k ≠ 25/7, i.e. k ∈ ℝ − {25/7}."],
    finalAnswer: "k ≠ 25/7 (k ∈ ℝ − {25/7})",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2025-65-4-3-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A and B are invertible matrices of order 3 × 3 such that det(A) = 4 and det[(AB)⁻¹] = 1/20, then det(B) is equal to :",
    options: ["1/20", "1/5", "20", "5"],
    answer: "5",
    solutionSteps: ["[1 mark] det(AB)⁻¹ = 1/det(AB) = 1/20, so det(AB) = 20. Then det(A)·det(B) = 20 gives det(B) = 20/4 = 5. Correct option: (d)."],
    finalAnswer: "(d) 5",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/3",
  },
];
