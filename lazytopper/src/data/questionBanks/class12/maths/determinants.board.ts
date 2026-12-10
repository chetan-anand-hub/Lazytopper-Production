// Class 12 Maths — CBSE board-paper PYQs 2019, 2020 and 2024 compartment, chapter: Determinants
// C12-NIGHT-BOARD. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbseacademic.nic.in);
// 2024 compartment papers (65/S/1-3) have no published marking scheme: solved and verified by LazyTopper (rows flagged in the PR).
// Old-pattern mapping: 6-mark long answers -> 5-mark Section D; 4-mark -> 3-mark Section C (steps merged to fit; no marks invented).
// Notation as the existing 65/1/1 rows. ncertRef unset. pyqSet = first set (of those with a question paper) in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2019-65-2-3-24a", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "For the matrix A = [[1, 1, 1], [1, 2, −3], [2, −1, 3]], show that A³ − 6A² + 5A + 11I = O. Hence, find A⁻¹.",
    answer: "A⁻¹ = (1/11)[[−3, 4, 5], [9, −1, −4], [5, −3, −1]]",
    solutionSteps: ["[1 mark] A² = [[4, 2, 1], [−3, 8, −14], [7, −3, 14]].", "[1 mark] A³ = A² · A = [[8, 7, 1], [−23, 27, −69], [32, −13, 58]].", "[1 mark] A³ − 6A² + 5A + 11I = O (entry by entry).", "[1 mark] Multiply by A⁻¹: A² − 6A + 5I + 11A⁻¹ = O, so A⁻¹ = −(1/11)(A² − 6A + 5I).", "[1 mark] A⁻¹ = [[−3/11, 4/11, 5/11], [9/11, −1/11, −4/11], [5/11, −3/11, −1/11]]."],
    finalAnswer: "A⁻¹ = (1/11)[[−3, 4, 5], [9, −1, −4], [5, −3, −1]]",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2019-65-2-3-24b", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using matrix method, solve the following system of equations : 3x − 2y + 3z = 8, 2x + y − z = 1, 4x − 3y + 2z = 4",
    answer: "x = 1, y = 2, z = 3",
    solutionSteps: ["[1 mark] Write AX = B with A = [[3, −2, 3], [2, 1, −1], [4, −3, 2]], X = [x, y, z]ᵀ, B = [8, 1, 4]ᵀ.", "[1 mark] |A| = −17 ≠ 0, so the unique solution X = A⁻¹B exists.", "[1 mark] Cofactors give adj A = [[−1, −5, −1], [−8, −6, 9], [−10, 1, 7]].", "[1 mark] X = (1/|A|) adj A · B = (−1/17)[−17, −34, −51]ᵀ.", "[1 mark] x = 1, y = 2, z = 3."],
    finalAnswer: "x = 1, y = 2, z = 3",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2019-65-3-1-24a", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If A = [[1, 1, 1], [0, 1, 3], [1, −2, 1]], find A⁻¹. Hence, solve the following system of equations : x + y + z = 6, y + 3z = 11 and x − 2y + z = 0.",
    answer: "x = 1, y = 2, z = 3",
    solutionSteps: ["[1 mark] |A| = 1(1 + 6) − 1(0 − 3) + 1(0 − 1) = 9 ≠ 0, so A⁻¹ exists.", "[1 mark] Cofactors: C₁₁ = 7, C₁₂ = 3, C₁₃ = −1, C₂₁ = −3, C₂₂ = 0, C₂₃ = 3, C₃₁ = 2, C₃₂ = −3, C₃₃ = 1.", "[1 mark] adj A = [[7, −3, 2], [3, 0, −3], [−1, 3, 1]], so A⁻¹ = (1/9) [[7, −3, 2], [3, 0, −3], [−1, 3, 1]].", "[1 mark] The system is AX = B with B = [6, 11, 0]ᵀ, so X = A⁻¹B.", "[1 mark] X = (1/9)[9, 18, 27]ᵀ, so x = 1, y = 2, z = 3."],
    finalAnswer: "A⁻¹ = (1/9)[[7, −3, 2], [3, 0, −3], [−1, 3, 1]]; x = 1, y = 2, z = 3",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2019-65-4-1-26b", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using matrices, solve the following system of linear equations : x + 2y − 3z = −4, 2x + 3y + 2z = 2, 3x − 3y − 4z = 11",
    answer: "x = 3, y = −2, z = 1",
    solutionSteps: ["[1 mark] AX = B with A = [[1, 2, −3], [2, 3, 2], [3, −3, −4]], X = [x, y, z]ᵀ, B = [−4, 2, 11]ᵀ.", "[1 mark] |A| = 67 ≠ 0, so the unique solution X = A⁻¹B exists.", "[1 mark] adj A = [[−6, 17, 13], [14, 5, −8], [−15, 9, −1]].", "[1 mark] X = (1/67) adj A · B = (1/67)[201, −134, 67]ᵀ.", "[1 mark] x = 3, y = −2, z = 1."],
    finalAnswer: "x = 3, y = −2, z = 1",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/4/1",
  },
];
