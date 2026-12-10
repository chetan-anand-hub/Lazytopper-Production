// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: matrices
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If x[[1], [2]] + y[[2], [5]] = [[4], [9]], then :",
    options: ["x = 1, y = 2", "x = 2, y = 1", "x = 1, y = −1", "x = 3, y = 2"],
    answer: "x = 2, y = 1",
    solutionSteps: ["[1 mark] Equating entries: x + 2y = 4 and 2x + 5y = 9; solving gives y = 1, x = 2. Correct option: (b)."],
    finalAnswer: "(b) x = 2, y = 1",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The product [[a, b], [−b, a]] [[a, −b], [b, a]] is equal to :",
    options: ["[[a² + b², 0], [0, a² + b²]]", "[[(a + b)², 0], [(a + b)², 0]]", "[[a² + b², 0], [a² + b², 0]]", "[[a, 0], [0, b]]"],
    answer: "[[a² + b², 0], [0, a² + b²]]",
    solutionSteps: ["[1 mark] Entries: a² + b², −ab + ab = 0, −ab + ab = 0, b² + a². Correct option: (a)."],
    finalAnswer: "(a) [[a² + b², 0], [0, a² + b²]]",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A is a square matrix and A² = A, then (I + A)² − 3A is equal to :",
    options: ["I", "A", "2A", "3I"],
    answer: "I",
    solutionSteps: ["[1 mark] (I + A)² − 3A = I + 2A + A² − 3A = I + 2A + A − 3A = I. Correct option: (a)."],
    finalAnswer: "(a) I",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If a matrix A = [1 2 3], then the matrix AA′ (where A′ is the transpose of A) is :",
    options: ["14", "[[1, 0, 0], [0, 2, 0], [0, 0, 3]]", "[[1, 2, 3], [2, 3, 1], [3, 1, 2]]", "[14]"],
    answer: "[14]",
    solutionSteps: ["[1 mark] A is 1 × 3 and A′ is 3 × 1, so AA′ is the 1 × 1 matrix [1 + 4 + 9] = [14]. Correct option: (d)."],
    finalAnswer: "(d) [14]",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-2-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If [[1, 1, 1], [0, 1, 1], [0, 0, 1]] [[x], [y], [z]] = [[6], [3], [2]], then the value of (2x + y − z) is :",
    options: ["1", "2", "3", "5"],
    answer: "5",
    solutionSteps: ["[1 mark] Back-substituting: z = 2, y + z = 3 gives y = 1, x + y + z = 6 gives x = 3; so 2x + y − z = 6 + 1 − 2 = 5. Correct option: (d)."],
    finalAnswer: "(d) 5",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/2",
  },
];
