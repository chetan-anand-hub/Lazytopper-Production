// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Matrices
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-3-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If A = [[1, 4, x], [z, 2, y], [−3, −1, 3]] is a symmetric matrix, then the value of x + y + z is :",
    options: ["10", "6", "8", "0"],
    answer: "0",
    solutionSteps: ["[1 mark] Symmetric means aᵢⱼ = aⱼᵢ: x = a₁₃ = a₃₁ = −3, y = a₂₃ = a₃₂ = −1, z = a₂₁ = a₁₂ = 4, so x + y + z = 0. Correct option: (d)."],
    finalAnswer: "(d) 0",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-1-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A and B are skew-symmetric matrices of same order. AB is symmetric, if :",
    options: ["AB = O", "AB = −BA", "AB = BA", "BA = O"],
    answer: "AB = BA",
    solutionSteps: ["[1 mark] (AB)ᵀ = BᵀAᵀ = (−B)(−A) = BA. AB is symmetric when (AB)ᵀ = AB, i.e. AB = BA. Correct option: (c)."],
    finalAnswer: "(c) AB = BA",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-1-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For what value of x ∈ [0, π/2], is A + A′ = √3 I, where A = [[cos x, sin x], [−sin x, cos x]] ?",
    options: ["π/3", "π/6", "0", "π/2"],
    answer: "π/6",
    solutionSteps: ["[1 mark] A + A′ = [[2cos x, 0], [0, 2cos x]] = √3 I gives cos x = √3/2, so x = π/6. Correct option: (b)."],
    finalAnswer: "(b) π/6",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-1-34a", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If A = [[1, 0, 2], [0, 2, 1], [2, 0, 3]], then show that A³ − 6A² + 7A + 2I = O.",
    answer: "Shown",
    solutionSteps: ["[1 mark] A² = A · A = [[5, 0, 8], [2, 4, 5], [8, 0, 13]].", "[2 marks] A³ = A² · A = [[21, 0, 34], [12, 8, 23], [34, 0, 55]].", "[1 mark] A³ − 6A² = [[−9, 0, −14], [0, −16, −7], [−14, 0, −23]]; 7A = [[7, 0, 14], [0, 14, 7], [14, 0, 21]].", "[1 mark] A³ − 6A² + 7A + 2I = [[−9 + 7 + 2, 0, 0], [0, −16 + 14 + 2, 0], [0, 0, −23 + 21 + 2]] = O."],
    finalAnswer: "Shown",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
];
