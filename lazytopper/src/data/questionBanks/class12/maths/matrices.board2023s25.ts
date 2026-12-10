// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: matrices
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If A = [[0, 1], [0, 0]], then A²⁰²³ is equal to",
    options: ["[[0, 1], [0, 0]]", "[[0, 2023], [0, 0]]", "[[0, 0], [0, 0]]", "[[2023, 0], [0, 2023]]"],
    answer: "[[0, 0], [0, 0]]",
    solutionSteps: ["[1 mark] A² = [[0, 1], [0, 0]] × [[0, 1], [0, 0]] = [[0, 0], [0, 0]], so every higher power Aⁿ (n ≥ 2), including A²⁰²³, is the zero matrix. Correct option: (c)."],
    finalAnswer: "(c) [[0, 0], [0, 0]]",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If [[2, 0], [5, 4]] = P + Q, where P is a symmetric and Q is a skew symmetric matrix, then Q is equal to",
    options: ["[[2, 5/2], [5/2, 4]]", "[[0, −5/2], [5/2, 0]]", "[[0, 5/2], [−5/2, 0]]", "[[2, −5/2], [5/2, 4]]"],
    answer: "[[0, −5/2], [5/2, 0]]",
    solutionSteps: ["[1 mark] Q = (A − Aᵀ)/2 = ½([[2, 0], [5, 4]] − [[2, 5], [0, 4]]) = ½[[0, −5], [5, 0]] = [[0, −5/2], [5/2, 0]]. Correct option: (b)."],
    finalAnswer: "(b) [[0, −5/2], [5/2, 0]]",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-32b", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "D", marks: 5, format: "LA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If f(α) = [[cos α, −sin α, 0], [sin α, cos α, 0], [0, 0, 1]], prove that f(α) · f(−β) = f(α − β).",
    answer: "Proved",
    solutionSteps: ["[1 mark] f(−β) = [[cos β, sin β, 0], [−sin β, cos β, 0], [0, 0, 1]], so LHS = f(α) f(−β) is the product of the two matrices.", "[2 marks] Multiplying: row 1 = [cos α cos β + sin α sin β, cos α sin β − sin α cos β, 0]; row 2 = [sin α cos β − cos α sin β, sin α sin β + cos α cos β, 0]; row 3 = [0, 0, 1].", "[1 mark] Using cos(α − β) and sin(α − β): the product = [[cos(α − β), −sin(α − β), 0], [sin(α − β), cos(α − β), 0], [0, 0, 1]].", "[1 mark] This is f(α − β) = RHS."],
    finalAnswer: "Proved",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-2-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If A is a 2 × 3 matrix such that AB and AB′ both are defined, then order of the matrix B is",
    options: ["2 × 2", "2 × 1", "3 × 2", "3 × 3"],
    answer: "3 × 3",
    solutionSteps: ["[1 mark] AB defined requires B to have 3 rows; AB′ defined requires B′ to have 3 rows, i.e. B has 3 columns. So B is 3 × 3. Correct option: (d)."],
    finalAnswer: "(d) 3 × 3",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/2",
  },
];
