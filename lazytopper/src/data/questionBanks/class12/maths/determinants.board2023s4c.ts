// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: determinants
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the inverse of the matrix A = [[1, −1, 2], [0, 2, −3], [3, −2, 4]]. Using the inverse A⁻¹, solve the system of linear equations x − y + 2z = 1, 2y − 3z = 1, 3x − 2y + 4z = 3.",
    answer: "A⁻¹ = [[−2, 0, 1], [9, 2, −3], [6, 1, −2]]; x = 1, y = 2, z = 1",
    solutionSteps: ["[1 mark] |A| = 1(8 − 6) + 1(0 + 9) + 2(0 − 6) = −1 ≠ 0, so A⁻¹ exists.", "[1.5 marks] adj A = [[2, 0, −1], [−9, −2, 3], [−6, −1, 2]].", "[0.5 mark] A⁻¹ = (1/|A|) adj A = [[−2, 0, 1], [9, 2, −3], [6, 1, −2]].", "[1 mark] The system is AX = B with B = [1, 1, 3]ᵀ, so X = A⁻¹B.", "[1 mark] X = [−2 + 3, 9 + 2 − 9, 6 + 1 − 6]ᵀ = [1, 2, 1]ᵀ, i.e. x = 1, y = 2, z = 1."],
    finalAnswer: "A⁻¹ = [[−2, 0, 1], [9, 2, −3], [6, 1, −2]]; x = 1, y = 2, z = 1",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-3-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Area of a triangle using determinants", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If the area of a triangle with vertices (2, −6), (5, 4) and (k, 4) is 35 sq units, then k is",
    options: ["12", "−2", "−12, −2", "12, −2"],
    answer: "12, −2",
    solutionSteps: ["[1 mark] (1/2)|2(4 − 4) + 5(4 + 6) + k(−6 − 4)| = 35 gives |50 − 10k| = 70, so k = −2 or k = 12. Correct option: (d)."],
    finalAnswer: "(d) 12, −2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/3",
  },
];
