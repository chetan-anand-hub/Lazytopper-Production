// Class 12 Maths — CBSE board-paper PYQs 2025 (all sets other than 65/1/1, which is in determinants.pyq.ts), chapter: determinants
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2025: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-1-2-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A is a square matrix of order 3 such that det(A) = 9, then det(9 A⁻¹) is equal to",
    options: ["9", "9²", "9³", "9⁴"],
    answer: "9²",
    solutionSteps: ["[1 mark] det(kA) = kⁿ det(A) for order n, so det(9A⁻¹) = 9³ · det(A⁻¹) = 9³ · (1/9) = 9². Correct option: (b)."],
    finalAnswer: "(b) 9²",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2025-65-1-3-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A system of linear equations is represented as AX = B, where A is coefficient matrix, X is variable matrix and B is the constant matrix. Then the system of equations is",
    options: ["Consistent, if |A| ≠ 0, solution is given by X = BA⁻¹.", "Inconsistent if |A| = 0 and (adj A)B = 0", "Inconsistent if |A| ≠ 0", "May or may not be consistent if |A| = 0 and (adj A)B = 0"],
    answer: "May or may not be consistent if |A| = 0 and (adj A)B = 0",
    solutionSteps: ["[1 mark] If |A| ≠ 0 the system is consistent with the unique solution X = A⁻¹B (not BA⁻¹, so option A is wrong). If |A| = 0 and (adj A)B ≠ 0 it is inconsistent; if |A| = 0 and (adj A)B = O it may or may not be consistent. Correct option: (d)."],
    finalAnswer: "(d) May or may not be consistent if |A| = 0 and (adj A)B = 0",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2025-65-2-1-35a", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Given A = [[−4, 4, 4], [−7, 1, 3], [5, −3, −1]] and B = [[1, −1, 1], [1, −2, −2], [2, 1, 3]], find AB. Hence, solve the system of linear equations : x − y + z = 4, x − 2y − 2z = 9, 2x + y + 3z = 1",
    answer: "AB = 8I; x = 3, y = −2, z = −1",
    solutionSteps: ["[2 marks] AB = [[8, 0, 0], [0, 8, 0], [0, 0, 8]] = 8I.", "[0.5 mark] The system is BX = C with C = [4, 9, 1]ᵀ, X = [x, y, z]ᵀ, so X = B⁻¹C.", "[1 mark] AB = 8I gives B⁻¹ = (1/8)A.", "[1.5 marks] X = (1/8)[[−4, 4, 4], [−7, 1, 3], [5, −3, −1]][4, 9, 1]ᵀ = (1/8)[24, −16, −8]ᵀ = [3, −2, −1]ᵀ, so x = 3, y = −2, z = −1."],
    finalAnswer: "AB = 8I; x = 3, y = −2, z = −1",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2025-65-2-1-35b", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If A = [[1, 2, 0], [−2, −1, −2], [0, −1, 1]], then find A⁻¹. Hence, solve the system of linear equations : x − 2y = 10, 2x − y − z = 8, −2y + z = 7",
    answer: "A⁻¹ = [[−3, −2, −4], [2, 1, 2], [2, 1, 3]]; x = 0, y = −5, z = −3",
    solutionSteps: ["[1 mark] |A| = 1(−1 − 2) − 2(−2 − 0) + 0 = 1 ≠ 0, so A⁻¹ exists.", "[1.5 marks] adj A = [[−3, −2, −4], [2, 1, 2], [2, 1, 3]], so A⁻¹ = (1/|A|) adj A = adj A.", "[0.5 mark] The system is AᵀX = B with B = [10, 8, 7]ᵀ.", "[0.5 mark] X = (Aᵀ)⁻¹B = (A⁻¹)ᵀB.", "[1.5 marks] X = [[−3, 2, 2], [−2, 1, 1], [−4, 2, 3]][10, 8, 7]ᵀ = [0, −5, −3]ᵀ, so x = 0, y = −5, z = −3."],
    finalAnswer: "A⁻¹ = [[−3, −2, −4], [2, 1, 2], [2, 1, 3]]; x = 0, y = −5, z = −3",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
];
