// Class 12 Maths — CBSE board-paper PYQs 2024 (main sets 65/1/1-65/5/3 and compartment 65/S/1-3), chapter: determinants
// C12-BOARD-2024. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); answers checked against the official marking scheme of the set.
// Deduped against the existing .pyq.ts / .board.ts rows; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2024: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-S-1-38", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "An architect is developing a plot of land for a commercial complex. When asked about the dimensions of the plot, he said that if the length is decreased by 25 m and the breadth is increased by 25 m, then its area increases by 625 m². If the length is decreased by 20 m and the breadth is increased by 10 m, then its area decreases by 200 m². (The plot is a rectangle of length x m and breadth y m, as in the figure.) On the basis of the above information, answer the following questions : (i) Formulate the linear equations in x and y to represent the given information. (ii) Find the dimensions of the plot of land by matrix method.",
    answer: "(i) x − y = 50 and x − 2y = 0 (ii) x = 100 m, y = 50 m",
    solutionSteps: ["[1 mark] (i) (x − 25)(y + 25) = xy + 625 gives x − y = 50.", "[1 mark] (i) (x − 20)(y + 10) = xy − 200 gives x − 2y = 0.", "[0.5 mark] (ii) In matrix form, \\(\\begin{bmatrix} 1 & -1 \\\\ 1 & -2 \\end{bmatrix}\\) \\(\\begin{bmatrix} x \\\\ y \\end{bmatrix}\\) = \\(\\begin{bmatrix} 50 \\\\ 0 \\end{bmatrix}\\), i.e. AX = B.", "[1 mark] X = A⁻¹B, with |A| = −1 and A⁻¹ = −\\(\\begin{bmatrix} -2 & 1 \\\\ -1 & 1 \\end{bmatrix}\\): \\(\\begin{bmatrix} x \\\\ y \\end{bmatrix}\\) = −\\(\\begin{bmatrix} -2 & 1 \\\\ -1 & 1 \\end{bmatrix}\\) \\(\\begin{bmatrix} 50 \\\\ 0 \\end{bmatrix}\\) = \\(\\begin{bmatrix} 100 \\\\ 50 \\end{bmatrix}\\).", "[0.5 mark] The plot has length x = 100 m and breadth y = 50 m."],
    finalAnswer: "(i) x − y = 50 and x − 2y = 0 (ii) x = 100 m, y = 50 m",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/S/1",
  },
];
