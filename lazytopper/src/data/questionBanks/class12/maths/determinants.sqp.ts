// Class 12 Maths — CBSE Sample Question Papers 2018-19 … 2026-27 (C12-NIGHT-SQP), official cbseacademic.nic.in Maths SQP + marking scheme.
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking schemes. Ids C12M-SQP-<session>-<qNo>[a|b].
// NOTATION as the board-PYQ files: plain Unicode, fractions a/b, vectors î ĵ k̂ and a⃗, ∫_{a}^{b} f(x) dx. ncertRef deliberately unset.
// Sessions present: see ids. Case-study photographs that are decorative are not bound; real figures are (see crop-manifest.json).
// Chapter: Determinants
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_SQP: CanonicalQuestion[] = [
  { id: "C12M-SQP-2026-27-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If P and Q are matrices of the same order such that P = [[2, 1], [0, 1]] and |Q| = 3, then find |adj(PQ)|.",
    options: ["−3", "1", "6", "36"],
    answer: "6",
    solutionSteps: ["[1 mark] For a 2 × 2 matrix |adj M| = |M|. So |adj(PQ)| = |PQ| = |P||Q| = 2 × 3 = 6. Correct option: (C)."],
    finalAnswer: "(C) 6",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2026-27-38", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "To celebrate their child's birthday, a family decided to distribute fruits among children in three orphanages. The fruit vendor packed three different types of baskets according to the quantity required at each orphanage. Basket A contains 5 kg Apples, 10 kg Oranges and 5 kg Pomegranate; Basket B contains 10 kg Apples, 10 kg Oranges and 5 kg Pomegranate; Basket C contains 8 kg Apples, 15 kg Oranges and 7 kg Pomegranate. Cost of baskets A, B and C are respectively ₹2750, ₹3500 and ₹4100. Based on the given information, answer the following questions: (i) Write the matrix form of the equations involved in this situation and find the adjoint of the coefficient matrix involved. (ii) Using the inverse of the matrix, calculate the price of each fruit per kg.",
    answer: "(i) AX = B with adj A = [[−5, 5, 0], [−30, −5, 25], [70, 5, −50]] (ii) Apples ₹150, Oranges ₹100, Pomegranate ₹200 per kg",
    solutionSteps: ["[1 mark] (i) With x, y, z the prices per kg of apples, oranges and pomegranate: AX = B, A = [[5, 10, 5], [10, 10, 5], [8, 15, 7]], X = [x, y, z]ᵀ, B = [2750, 3500, 4100]ᵀ.", "[1 mark] |A| = 25 ≠ 0, so a unique solution exists; adj A = [[−5, 5, 0], [−30, −5, 25], [70, 5, −50]].", "[1 mark] (ii) X = A⁻¹B = (1/25)[[−5, 5, 0], [−30, −5, 25], [70, 5, −50]] [2750, 3500, 4100]ᵀ = [150, 100, 200]ᵀ.", "[1 mark] So apples cost ₹150 per kg, oranges ₹100 per kg and pomegranate ₹200 per kg."],
    finalAnswer: "(i) AX = B with adj A = [[−5, 5, 0], [−30, −5, 25], [70, 5, −50]] (ii) Apples ₹150, Oranges ₹100, Pomegranate ₹200 per kg",
    isCompetencyBased: true,
  },
  { id: "C12M-SQP-2025-26-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A is a square matrix of order 4 and |adj A| = 27, then A(adj A) is equal to",
    options: ["3", "9", "3I", "9I"],
    answer: "3I",
    solutionSteps: ["[1 mark] |adj A| = |A|³ = 27 = 3³, so |A| = 3. Then A(adj A) = |A| I = 3I. Correct option: (C)."],
    finalAnswer: "(C) 3I",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2025-26-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Determinant up to 3x3, minors, cofactors", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The value of the determinant det[[cos 67°, sin 67°], [sin 23°, cos 23°]] is",
    options: ["0", "1/2", "√3/2", "1"],
    answer: "0",
    solutionSteps: ["[1 mark] The determinant = cos 67° cos 23° − sin 67° sin 23° = cos(67° + 23°) = cos 90° = 0. Correct option: (A)."],
    finalAnswer: "(A) 0",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2025-26-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For two matrices A = [[3, −6, −1], [2, −5, −1], [−2, 4, 1]] and B = [[1, −2, −1], [0, −1, −1], [2, 0, 3]], find the product AB and hence solve the system of equations 3x − 6y − z = 3, 2x − 5y − z + 2 = 0, −2x + 4y + z = 5.",
    answer: "AB = I; x = 2, y = −3, z = 21",
    solutionSteps: ["[1 mark] AB = [[1, 0, 0], [0, 1, 0], [0, 0, 1]] = I, so A⁻¹ = B.", "[1 mark] The system is AX = C with X = [x, y, z]ᵀ and C = [3, −2, 5]ᵀ.", "[1 mark] |A| = −1 ≠ 0, so the system is consistent with a unique solution X = A⁻¹C = BC.", "[1 mark] X = [[1, −2, −1], [0, −1, −1], [2, 0, 3]] [3, −2, 5]ᵀ = [2, −3, 21]ᵀ.", "[1 mark] Hence x = 2, y = −3, z = 21."],
    finalAnswer: "AB = I; x = 2, y = −3, z = 21",
    isCompetencyBased: false,
  },
];
