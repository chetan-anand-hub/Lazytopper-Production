// Class 12 Maths — CBSE practice papers / question bank / competency booklet (C12-NIGHT-SQP). Ids C12M-CBSEPP-/CBSEQB-/CBSECB-.
// Transcribed from the page IMAGES. NOTE: CBSE publishes NO answer key for the 'Additional Practice Questions' papers, so those answers and step marks are lane-derived (solved and re-checked), not copied from a marking scheme. ncertRef deliberately unset.
// Chapter: Matrices
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_CBSE: CanonicalQuestion[] = [
  { id: "C12M-CBSEPP-2023-24-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Addition, multiplication, scalar multiplication and simple properties", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "For any 2 × 2 matrix P, which of the following matrices can be Q such that PQ = QP?",
    options: ["[1]", "[[1, 0], [0, 1]]", "[[1, 1], [1, 1]]", "No such matrix exists as matrix multiplication is not commutative."],
    answer: "[[1, 0], [0, 1]]",
    solutionSteps: ["[1 mark] The identity matrix I of order 2 satisfies PI = IP = P for every 2 × 2 matrix P. [1] is not a 2 × 2 matrix and [[1, 1], [1, 1]] does not commute with every P."],
    finalAnswer: "(B) [[1, 0], [0, 1]]",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-22", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The sum of a matrix and its transpose is [[6, −1], [−1, 4]]. Find one such matrix for which this holds true. Show your work.",
    answer: "For example A = [[3, −1/2], [−1/2, 2]]",
    solutionSteps: ["[1 mark] Let A = [[a, b], [c, d]]. Then A + Aᵀ = [[2a, b + c], [b + c, 2d]], so 2a = 6, 2d = 4 and b + c = −1.", "[1 mark] a = 3, d = 2 and any b, c with b + c = −1, for example b = c = −1/2: A = [[3, −1/2], [−1/2, 2]]. Check: A + Aᵀ = [[6, −1], [−1, 4]]."],
    finalAnswer: "For example A = [[3, −1/2], [−1/2, 2]]",
    isCompetencyBased: false,
  },
];
