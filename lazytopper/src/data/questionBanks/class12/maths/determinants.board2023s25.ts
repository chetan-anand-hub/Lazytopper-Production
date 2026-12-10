// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: determinants
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If det[[1, 2, 1], [2, 3, 1], [3, a, 1]] is a non-singular matrix and a ∈ A, then the set A is",
    options: ["R", "{0}", "{4}", "R − {4}"],
    answer: "R − {4}",
    solutionSteps: ["[1 mark] Expanding, the determinant = 1(3 − a) − 2(2 − 3) + 1(2a − 9) = a − 4. Non-singular requires a − 4 ≠ 0, so A = R − {4}. Correct option: (d)."],
    finalAnswer: "(d) R − {4}",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If |A| = |kA|, where A is a square matrix of order 2, then sum of all possible values of k is",
    options: ["1", "−1", "2", "0"],
    answer: "0",
    solutionSteps: ["[1 mark] |kA| = k²|A|, so k² = 1 and k = ±1 (taking |A| ≠ 0). Sum of the possible values = 1 + (−1) = 0. Correct option: (d)."],
    finalAnswer: "(d) 0",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If (a, b), (c, d) and (e, f) are the vertices of ΔABC and Δ denotes the area of ΔABC, then det[[a, c, e], [b, d, f], [1, 1, 1]]² is equal to",
    options: ["2Δ²", "4Δ²", "2Δ", "4Δ"],
    answer: "4Δ²",
    solutionSteps: ["[1 mark] Area Δ = ½|det[[a, c, e], [b, d, f], [1, 1, 1]]|, so the determinant is ±2Δ and its square is 4Δ². Correct option: (b)."],
    finalAnswer: "(b) 4Δ²",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-32a", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "LA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If A = [[−3, −2, −4], [2, 1, 2], [2, 1, 3]], B = [[1, 2, 0], [−2, −1, −2], [0, −1, 1]], then find AB and use it to solve the following system of equations : x − 2y = 3, 2x − y − z = 2, −2y + z = 3.",
    answer: "AB = I; x = 1, y = −1, z = 1",
    solutionSteps: ["[1 mark] AB = [[1, 0, 0], [0, 1, 0], [0, 0, 1]] = I.", "[1 mark] Hence B⁻¹ = A.", "[1 mark] The system is BᵀX = C with X = [x, y, z]ᵀ and C = [3, 2, 3]ᵀ.", "[1 mark] X = (Bᵀ)⁻¹C = (B⁻¹)ᵀC = AᵀC = [[−3, 2, 2], [−2, 1, 1], [−4, 2, 3]] [3, 2, 3]ᵀ.", "[1 mark] X = [1, −1, 1]ᵀ: x = 1, y = −1, z = 1."],
    finalAnswer: "AB = I; x = 1, y = −1, z = 1",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
];
