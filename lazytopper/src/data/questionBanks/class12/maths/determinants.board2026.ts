// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Determinants
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If B(adj B) = \\(\\begin{bmatrix} \\frac{1}{3} & 0 & 0 \\\\ 0 & \\frac{1}{3} & 0 \\\\ 0 & 0 & \\frac{1}{3} \\end{bmatrix}\\), then the value of det (B⁻¹) = ",
    options: ["1/3", "1/9", "3", "9"],
    answer: "3",
    solutionSteps: ["[1 mark] B(adj B) = |B| I, so |B| = 1/3 and det (B⁻¹) = 1/|B| = 3. Correct option: (c)."],
    finalAnswer: "(c) 3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-34a", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "On the inauguration day of a new showroom, a lucky draw was organized and some vouchers of ₹ 1,000 and ₹ 500 were given to the lucky draw winners. A total of 60 vouchers were given on the day. The number of ₹ 1,000 vouchers added to 3 times the number of ₹ 500 vouchers, gives 100. Express the given information as a system of linear equations in two variables. Hence, find the number of vouchers of each type by matrix method.",
    answer: "₹ 1,000 vouchers = 40; ₹ 500 vouchers = 20",
    solutionSteps: ["[1 mark] Let the number of ₹ 1,000 vouchers be x and of ₹ 500 vouchers be y: x + y = 60 and x + 3y = 100.", "[1 mark] In matrix form AX = B with A = \\(\\begin{bmatrix} 1 & 1 \\\\ 1 & 3 \\end{bmatrix}\\), X = \\(\\begin{bmatrix} x \\\\ y \\end{bmatrix}\\), B = \\(\\begin{bmatrix} 60 \\\\ 100 \\end{bmatrix}\\), so X = A⁻¹B.", "[0.5 mark] |A| = 2 ≠ 0, so A is invertible.", "[1.5 marks] adj A = \\(\\begin{bmatrix} 3 & -1 \\\\ -1 & 1 \\end{bmatrix}\\) and A⁻¹ = (1/2)\\(\\begin{bmatrix} 3 & -1 \\\\ -1 & 1 \\end{bmatrix}\\).", "[1 mark] X = (1/2)\\(\\begin{bmatrix} 3 & -1 \\\\ -1 & 1 \\end{bmatrix}\\)\\(\\begin{bmatrix} 60 \\\\ 100 \\end{bmatrix}\\) = \\(\\begin{bmatrix} 40 \\\\ 20 \\end{bmatrix}\\): 40 vouchers of ₹ 1,000 and 20 vouchers of ₹ 500."],
    finalAnswer: "₹ 1,000 vouchers = 40; ₹ 500 vouchers = 20",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
