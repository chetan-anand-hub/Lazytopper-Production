// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: matrices
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-2-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "Let P be a skew-symmetric matrix of order 3. If det(P) = α, then (2025)^α is",
    options: ["0", "1", "2025", "(2025)³"],
    answer: "1",
    solutionSteps: ["[1 mark] A skew-symmetric matrix of odd order has determinant 0, so α = 0 and (2025)⁰ = 1. Correct option: (b)."],
    finalAnswer: "(b) 1",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/2",
  },
  { id: "C12M-PYQ-2025-65-2-3-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "If A and B are square matrices of same order, then (ABᵀ − BAᵀ) is a",
    options: ["symmetric matrix", "skew-symmetric matrix", "null matrix", "unit matrix"],
    answer: "skew-symmetric matrix",
    solutionSteps: ["[1 mark] (ABᵀ − BAᵀ)ᵀ = (ABᵀ)ᵀ − (BAᵀ)ᵀ = BAᵀ − ABᵀ = −(ABᵀ − BAᵀ), so the matrix is skew-symmetric. Correct option: (b)."],
    finalAnswer: "(b) skew-symmetric matrix",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2025-65-4-3-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If A = [[2, −2], [−2, 2]] and A² = kA, then find the value of k.",
    answer: "k = 4",
    solutionSteps: ["[1 mark] A² = [[8, −8], [−8, 8]].", "[0.5 mark] A² = kA gives [[8, −8], [−8, 8]] = [[2k, −2k], [−2k, 2k]].", "[0.5 mark] Comparing entries, 2k = 8, so k = 4."],
    finalAnswer: "k = 4",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/3",
  },
];
