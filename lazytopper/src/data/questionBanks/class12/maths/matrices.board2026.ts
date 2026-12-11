// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Matrices
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Invertible matrices; uniqueness of inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A² = 4A + 3I and A⁻¹ = xA + yI, then the value of (x + y) is :",
    options: ["−1", "1", "5/3", "7"],
    answer: "−1",
    solutionSteps: ["[1 mark] Multiply A² = 4A + 3I by A⁻¹: A = 4I + 3A⁻¹, so A⁻¹ = (1/3)A − (4/3)I. Hence x = 1/3, y = −4/3 and x + y = −1. Correct option: (a)."],
    finalAnswer: "(a) −1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A and B are skew-symmetric matrices of same order, then AB′ + BA′ is a/an :",
    options: ["symmetric matrix", "skew-symmetric matrix", "null matrix", "identity matrix"],
    answer: "symmetric matrix",
    solutionSteps: ["[1 mark] A′ = −A and B′ = −B, so AB′ + BA′ = −(AB + BA). Since (AB + BA)′ = B′A′ + A′B′ = BA + AB, the matrix AB + BA is symmetric, and so is its negative. Correct option: (a)."],
    finalAnswer: "(a) symmetric matrix",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If \\(\\begin{bmatrix} 4 \\\\ 1 \\\\ 3 \\end{bmatrix}\\) A = \\(\\begin{bmatrix} -4 & 8 & 4 \\\\ -1 & 2 & 1 \\\\ -3 & 6 & 3 \\end{bmatrix}\\), then order of A must be :",
    options: ["3 × 1", "1 × 3", "1 × 1", "3 × 3"],
    answer: "1 × 3",
    solutionSteps: ["[1 mark] The product of a 3 × 1 matrix and A is 3 × 3, so A must have 1 row and 3 columns: order 1 × 3. Correct option: (b)."],
    finalAnswer: "(b) 1 × 3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If a square matrix A is such that A² = A and (I − A)³ = xA + I, then value of x must be :",
    options: ["7", "5", "−7", "−1"],
    answer: "−1",
    solutionSteps: ["[1 mark] (I − A)³ = I − 3A + 3A² − A³. With A² = A and A³ = A: = I − 3A + 3A − A = I − A, so x = −1. Correct option: (d)."],
    finalAnswer: "(d) −1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-34b", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Given that P = \\(\\begin{bmatrix} 2 & -1 \\\\ 3 & 4 \\end{bmatrix}\\), Q = \\(\\begin{bmatrix} 5 & 2 \\\\ 7 & 4 \\end{bmatrix}\\) and R = \\(\\begin{bmatrix} 2 & 5 \\\\ 3 & 8 \\end{bmatrix}\\), find a matrix S such that PQ − RS is a null matrix.",
    answer: "S = \\(\\begin{bmatrix} -191 & -110 \\\\ 77 & 44 \\end{bmatrix}\\)",
    solutionSteps: ["[0.5 mark] Let S = \\(\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}\\).", "[1 mark] PQ = \\(\\begin{bmatrix} 3 & 0 \\\\ 43 & 22 \\end{bmatrix}\\).", "[1 mark] RS = \\(\\begin{bmatrix} 2a + 5c & 2b + 5d \\\\ 3a + 8c & 3b + 8d \\end{bmatrix}\\).", "[0.5 mark] PQ − RS = O gives 2a + 5c = 3, 2b + 5d = 0, 3a + 8c = 43, 3b + 8d = 22.", "[1.5 marks] Solving: a = −191, c = 77 and b = −110, d = 44.", "[0.5 mark] S = \\(\\begin{bmatrix} -191 & -110 \\\\ 77 & 44 \\end{bmatrix}\\)."],
    finalAnswer: "S = \\(\\begin{bmatrix} -191 & -110 \\\\ 77 & 44 \\end{bmatrix}\\)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
