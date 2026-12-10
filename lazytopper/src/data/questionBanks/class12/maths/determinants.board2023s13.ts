// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Determinants
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-2-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If |A⁻¹/2| = 1/(k|A|), where A is a 3 × 3 matrix, then the value of k is :",
    options: ["1/8", "8", "2", "1/2"],
    answer: "8",
    solutionSteps: ["[1 mark] For a 3 × 3 matrix, |A⁻¹/2| = (1/2)³ |A⁻¹| = (1/8)(1/|A|) = 1/(8|A|), so k = 8. Correct option: (b)."],
    finalAnswer: "(b) 8",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-3-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If det[[x, 2], [3, x − 1]] is a singular matrix, then the product of all possible values of x is :",
    options: ["6", "−6", "0", "−7"],
    answer: "−6",
    solutionSteps: ["[1 mark] Singular means the determinant is 0: x(x − 1) − 6 = 0, i.e. x² − x − 6 = 0. The product of the roots is −6. Correct option: (b)."],
    finalAnswer: "(b) −6",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
];
