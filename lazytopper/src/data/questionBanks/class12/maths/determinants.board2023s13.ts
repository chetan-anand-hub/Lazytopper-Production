// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Determinants
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-2-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3 × 3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If |A⁻¹/2| = 1/(k|A|), where A is a 3 × 3 matrix, then the value of k is :",
    options: ["1/8", "8", "2", "1/2"],
    answer: "8",
    solutionSteps: ["[1 mark] For a 3 × 3 matrix, |A⁻¹/2| = (1/2)³ |A⁻¹| = (1/8)(1/|A|) = 1/(8|A|), so k = 8. Correct option: (b)."],
    finalAnswer: "(b) 8",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-3-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3 × 3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If \\(\\begin{vmatrix} x & 2 \\\\ 3 & x - 1 \\end{vmatrix}\\) is a singular matrix, then the product of all possible values of x is :",
    options: ["6", "−6", "0", "−7"],
    answer: "−6",
    solutionSteps: ["[1 mark] Singular means the determinant is 0: x(x − 1) − 6 = 0, i.e. x² − x − 6 = 0. The product of the roots is −6. Correct option: (b)."],
    finalAnswer: "(b) −6",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2023-65-3-1-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A · (adj A) = \\(\\begin{bmatrix} 3 & 0 & 0 \\\\ 0 & 3 & 0 \\\\ 0 & 0 & 3 \\end{bmatrix}\\), then the value of |A| + |adj A| is equal to :",
    options: ["12", "9", "3", "27"],
    answer: "12",
    solutionSteps: ["[1 mark] A(adj A) = |A| I = 3I, so |A| = 3 and |adj A| = |A|² = 9 (A is 3 × 3), giving |A| + |adj A| = 12. Correct option: (a)."],
    finalAnswer: "(a) 12",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-1-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3 × 3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Remembering",
    questionText: "Let A be the area of a triangle having vertices (x₁, y₁), (x₂, y₂) and (x₃, y₃). Which of the following is correct ?",
    options: ["\\(\\begin{vmatrix} x_{1} & y_{1} & 1 \\\\ x_{2} & y_{2} & 1 \\\\ x_{3} & y_{3} & 1 \\end{vmatrix}\\) = ±A", "\\(\\begin{vmatrix} x_{1} & y_{1} & 1 \\\\ x_{2} & y_{2} & 1 \\\\ x_{3} & y_{3} & 1 \\end{vmatrix}\\) = ±2A", "\\(\\begin{vmatrix} x_{1} & y_{1} & 1 \\\\ x_{2} & y_{2} & 1 \\\\ x_{3} & y_{3} & 1 \\end{vmatrix}\\) = ±A/2", "(\\(\\begin{vmatrix} x_{1} & y_{1} & 1 \\\\ x_{2} & y_{2} & 1 \\\\ x_{3} & y_{3} & 1 \\end{vmatrix}\\))² = A²"],
    answer: "\\(\\begin{vmatrix} x_{1} & y_{1} & 1 \\\\ x_{2} & y_{2} & 1 \\\\ x_{3} & y_{3} & 1 \\end{vmatrix}\\) = ±2A",
    solutionSteps: ["[1 mark] Area A = (1/2)|\\(\\begin{vmatrix} x_{1} & y_{1} & 1 \\\\ x_{2} & y_{2} & 1 \\\\ x_{3} & y_{3} & 1 \\end{vmatrix}\\)|, so the determinant = ±2A. Correct option: (b)."],
    finalAnswer: "(b) \\(\\begin{vmatrix} x_{1} & y_{1} & 1 \\\\ x_{2} & y_{2} & 1 \\\\ x_{3} & y_{3} & 1 \\end{vmatrix}\\) = ±2A",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-1-34b", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If A = \\(\\begin{bmatrix} 3 & 2 \\\\ 5 & -7 \\end{bmatrix}\\), then find A⁻¹ and use it to solve the following system of equations : 3x + 5y = 11, 2x − 7y = −3.",
    answer: "A⁻¹ = (1/31)\\(\\begin{bmatrix} 7 & 2 \\\\ 5 & -3 \\end{bmatrix}\\); x = 2, y = 1",
    solutionSteps: ["[1 mark] adj A = \\(\\begin{bmatrix} -7 & -2 \\\\ -5 & 3 \\end{bmatrix}\\).", "[1 mark] |A| = −21 − 10 = −31.", "[0.5 mark] A⁻¹ = −(1/31)\\(\\begin{bmatrix} -7 & -2 \\\\ -5 & 3 \\end{bmatrix}\\) = (1/31)\\(\\begin{bmatrix} 7 & 2 \\\\ 5 & -3 \\end{bmatrix}\\).", "[1 mark] The system is \\(\\begin{bmatrix} 3 & 5 \\\\ 2 & -7 \\end{bmatrix}\\) [x, y] = [11, −3], i.e. \\(A^{T}X\\) = B, so X = (\\(A^{T}\\))⁻¹B = \\((A^{-1})^{T}B\\).", "[1.5 marks] X = (1/31)\\(\\begin{bmatrix} 7 & 5 \\\\ 2 & -3 \\end{bmatrix}\\) [11, −3] = (1/31)[62, 31] = [2, 1], so x = 2 and y = 1."],
    finalAnswer: "A⁻¹ = (1/31)\\(\\begin{bmatrix} 7 & 2 \\\\ 5 & -3 \\end{bmatrix}\\); x = 2, y = 1",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
];
