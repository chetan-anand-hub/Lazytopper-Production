// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Determinants
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-2-1-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3 × 3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If \\(\\begin{vmatrix} -1 & -2 & 5 \\\\ -2 & a & -1 \\\\ 0 & 4 & 2a \\end{vmatrix}\\) = −86, then the sum of all possible values of a is",
    options: ["4", "5", "−4", "9"],
    answer: "−4",
    solutionSteps: ["[1 mark] Expanding along the first row: −1(2a² + 4) + 2(−4a − 0) + 5(−8 − 0) = −2a² − 8a − 44 = −86, i.e. a² + 4a − 21 = 0, so a = 3 or −7 and the sum is −4. Correct option: (c)."],
    finalAnswer: "(c) −4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-32a", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If P = \\(\\begin{bmatrix} 1 & -1 & 0 \\\\ 2 & 3 & 4 \\\\ 0 & 1 & 2 \\end{bmatrix}\\) and Q = \\(\\begin{bmatrix} 2 & 2 & -4 \\\\ -4 & 2 & -4 \\\\ 2 & -1 & 5 \\end{bmatrix}\\), find (QP) and hence solve the following system of equations using matrices : x − y = 3, 2x + 3y + 4z = 17, y + 2z = 7.",
    answer: "QP = 6I; x = 2, y = −1, z = 4",
    solutionSteps: ["[2 marks] QP = \\(\\begin{bmatrix} 6 & 0 & 0 \\\\ 0 & 6 & 0 \\\\ 0 & 0 & 6 \\end{bmatrix}\\) = 6I.", "[0.5 mark] Hence P⁻¹ = (1/6) Q.", "[0.5 mark] The system is PX = R with X = \\((x, y, z)^{T}\\) and R = \\((3, 17, 7)^{T}\\), so X = P⁻¹R.", "[0.5 mark] X = (1/6) Q R = (1/6) \\(\\begin{bmatrix} 2 & 2 & -4 \\\\ -4 & 2 & -4 \\\\ 2 & -1 & 5 \\end{bmatrix}\\) \\((3, 17, 7)^{T}\\).", "[1.5 marks] X = (1/6)\\((12, -6, 24)^{T}\\), so x = 2, y = −1, z = 4."],
    finalAnswer: "QP = 6I; x = 2, y = −1, z = 4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-32b", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3 × 3, minors, cofactors", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Obtain the value of Δ = \\(\\begin{vmatrix} 1+x & 1 & 1 \\\\ 1 & 1+y & 1 \\\\ 1 & 1 & 1+z \\end{vmatrix}\\) in terms of x, y and z. Further, if Δ = 0 and x, y, z are non-zero real numbers, prove that x⁻¹ + y⁻¹ + z⁻¹ = −1.",
    answer: "Δ = xyz + xy + yz + zx; x⁻¹ + y⁻¹ + z⁻¹ = −1",
    solutionSteps: ["[2 marks] Expanding along the first row: Δ = (1 + x)[(1 + y)(1 + z) − 1] − 1[(1 + z) − 1] + 1[1 − (1 + y)].", "[1 mark] = (1 + x)(y + z + yz) − z − y = xy + yz + zx + xyz.", "[1 mark] Δ = 0 gives xy + yz + zx = −xyz.", "[1 mark] Dividing both sides by xyz (non-zero): 1/z + 1/x + 1/y = −1, i.e. x⁻¹ + y⁻¹ + z⁻¹ = −1."],
    finalAnswer: "Δ = xyz + xy + yz + zx; x⁻¹ + y⁻¹ + z⁻¹ = −1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
];
