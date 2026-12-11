// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: matrices
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Invertible matrices; uniqueness of inverse", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Given A = \\(\\begin{bmatrix} 2 & -3 \\\\ -4 & 7 \\end{bmatrix}\\), compute A⁻¹ and show that 2A⁻¹ = 9I − A.",
    answer: "A⁻¹ = (1/2)\\(\\begin{bmatrix} 7 & 3 \\\\ 4 & 2 \\end{bmatrix}\\); 2A⁻¹ = 9I − A = \\(\\begin{bmatrix} 7 & 3 \\\\ 4 & 2 \\end{bmatrix}\\)",
    solutionSteps: ["[1 mark] |A| = 14 − 12 = 2, so A⁻¹ = (1/|A|) adj A = (1/2)\\(\\begin{bmatrix} 7 & 3 \\\\ 4 & 2 \\end{bmatrix}\\).", "[1 mark] LHS = 2A⁻¹ = \\(\\begin{bmatrix} 7 & 3 \\\\ 4 & 2 \\end{bmatrix}\\) and RHS = \\(9\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}\\) − \\(\\begin{bmatrix} 2 & -3 \\\\ -4 & 7 \\end{bmatrix}\\) = \\(\\begin{bmatrix} 7 & 3 \\\\ 4 & 2 \\end{bmatrix}\\), so LHS = RHS."],
    finalAnswer: "A⁻¹ = (1/2)\\(\\begin{bmatrix} 7 & 3 \\\\ 4 & 2 \\end{bmatrix}\\); 2A⁻¹ = 9I − A = \\(\\begin{bmatrix} 7 & 3 \\\\ 4 & 2 \\end{bmatrix}\\)",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
