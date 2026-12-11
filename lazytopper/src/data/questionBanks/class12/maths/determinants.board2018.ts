// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: determinants
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-25a", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A = \\(\\begin{bmatrix} 2 & -3 & 5 \\\\ 3 & 2 & -4 \\\\ 1 & 1 & -2 \\end{bmatrix}\\), find A⁻¹. Use it to solve the system of equations 2x − 3y + 5z = 11, 3x + 2y − 4z = −5, x + y − 2z = −3.",
    answer: "A⁻¹ = \\(\\begin{bmatrix} 0 & 1 & -2 \\\\ -2 & 9 & -23 \\\\ -1 & 5 & -13 \\end{bmatrix}\\); x = 1, y = 2, z = 3",
    solutionSteps: ["[1 mark] |A| = −1 ≠ 0, so A⁻¹ exists.", "[2 marks] Cofactors: A₁₁ = 0, A₁₂ = 2, A₁₃ = 1, A₂₁ = −1, A₂₂ = −9, A₂₃ = −5, A₃₁ = 2, A₃₂ = 23, A₃₃ = 13.", "[1 mark] adj A = \\(\\begin{bmatrix} 0 & -1 & 2 \\\\ 2 & -9 & 23 \\\\ 1 & -5 & 13 \\end{bmatrix}\\), so A⁻¹ = adj A/|A| = \\(\\begin{bmatrix} 0 & 1 & -2 \\\\ -2 & 9 & -23 \\\\ -1 & 5 & -13 \\end{bmatrix}\\). The system is AX = B with B = \\(\\begin{bmatrix} 11 \\\\ -5 \\\\ -3 \\end{bmatrix}\\).", "[1 mark] X = A⁻¹B = \\(\\begin{bmatrix} 1 \\\\ 2 \\\\ 3 \\end{bmatrix}\\), so x = 1, y = 2, z = 3."],
    finalAnswer: "A⁻¹ = \\(\\begin{bmatrix} 0 & 1 & -2 \\\\ -2 & 9 & -23 \\\\ -1 & 5 & -13 \\end{bmatrix}\\); x = 1, y = 2, z = 3",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
