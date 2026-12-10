// Class 12 Maths — CBSE board-paper PYQs 2019, 2020 and 2024 compartment, chapter: Matrices
// C12-NIGHT-BOARD. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbseacademic.nic.in);
// 2024 compartment papers (65/S/1-3) have no published marking scheme: solved and verified by LazyTopper (rows flagged in the PR).
// Old-pattern mapping: 6-mark long answers -> 5-mark Section D; 4-mark -> 3-mark Section C (steps merged to fit; no marks invented).
// Notation as the existing 65/1/1 rows. ncertRef unset. pyqSet = first set (of those with a question paper) in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2019-65-2-3-8", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If A = [[4, 2], [−1, 1]], show that (A − 2I)(A − 3I) = 0.",
    answer: "(A − 2I)(A − 3I) = 0 (shown)",
    solutionSteps: ["[1 mark] A − 2I = [[2, 2], [−1, −1]] and A − 3I = [[1, 2], [−1, −2]].", "[1 mark] (A − 2I)(A − 3I) = [[2 − 2, 4 − 4], [−1 + 1, −2 + 2]] = [[0, 0], [0, 0]] = 0."],
    finalAnswer: "(A − 2I)(A − 3I) = 0 (shown)",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2019-65-3-1-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If A = [[0, 2], [3, −4]] and kA = [[0, 3a], [2b, 24]], then find the values of k, a and b.",
    answer: "k = −6, a = −4, b = −9",
    solutionSteps: ["[1 mark] kA = [[0, 2k], [3k, −4k]]; equating with [[0, 3a], [2b, 24]] gives 2k = 3a, 3k = 2b and −4k = 24.", "[1 mark] k = −6, a = 2k/3 = −4, b = 3k/2 = −9."],
    finalAnswer: "k = −6, a = −4, b = −9",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2019-65-4-1-8", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "If A and B are symmetric matrices, such that AB and BA are both defined, then prove that AB − BA is a skew symmetric matrix.",
    answer: "AB − BA is skew symmetric (shown)",
    solutionSteps: ["[1 mark] A′ = A and B′ = B, so (AB − BA)′ = (AB)′ − (BA)′ = B′A′ − A′B′.", "[1 mark] = BA − AB = −(AB − BA), so AB − BA is skew symmetric."],
    finalAnswer: "AB − BA is skew symmetric (shown)",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2019-65-5-1-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Find the value of (x − y) from the matrix equation 2[[x, 5], [7, y − 3]] + [[−3, −4], [1, 2]] = [[7, 6], [15, 14]].",
    answer: "−4",
    solutionSteps: ["[1 mark] Equating entries: 2x − 3 = 7 and 2(y − 3) + 2 = 14.", "[1 mark] x = 5, y = 9, so x − y = −4."],
    finalAnswer: "−4",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/5/1",
  },
];
