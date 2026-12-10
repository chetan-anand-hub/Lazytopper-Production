// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: vectors
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "A unit vector along the vector 4î − 3k̂ is :",
    options: ["(1/7)(4î − 3k̂)", "(1/5)(4î − 3k̂)", "(1/√7)(4î − 3k̂)", "(1/√5)(4î − 3k̂)"],
    answer: "(1/5)(4î − 3k̂)",
    solutionSteps: ["[1 mark] |4î − 3k̂| = √(16 + 9) = 5, so the unit vector is (1/5)(4î − 3k̂). Correct option: (b)."],
    finalAnswer: "(b) (1/5)(4î − 3k̂)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "If θ is the angle between two vectors a⃗ and b⃗, then a⃗ · b⃗ ≥ 0 only when :",
    options: ["0 < θ < π/2", "0 ≤ θ ≤ π/2", "0 < θ < π", "0 ≤ θ ≤ π"],
    answer: "0 ≤ θ ≤ π/2",
    solutionSteps: ["[1 mark] a⃗ · b⃗ = |a⃗||b⃗| cos θ ≥ 0 exactly when cos θ ≥ 0, i.e. 0 ≤ θ ≤ π/2. Correct option: (b)."],
    finalAnswer: "(b) 0 ≤ θ ≤ π/2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-2-25", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If a⃗ = 4î − ĵ + k̂ and b⃗ = 2î − 2ĵ + k̂, then find a unit vector along the vector a⃗ × b⃗.",
    answer: "(1/√41)(î − 2ĵ − 6k̂)",
    solutionSteps: ["[1 mark] a⃗ × b⃗ = |î ĵ k̂; 4 −1 1; 2 −2 1| = î(−1 + 2) − ĵ(4 − 2) + k̂(−8 + 2) = î − 2ĵ − 6k̂.", "[0.5 mark] |a⃗ × b⃗| = √(1 + 4 + 36) = √41.", "[0.5 mark] Unit vector = (1/√41)(î − 2ĵ − 6k̂)."],
    finalAnswer: "(1/√41)(î − 2ĵ − 6k̂)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2023-65-4-3-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The sine of the angle between the vectors a⃗ = 3î + ĵ + 2k̂ and b⃗ = î + ĵ + 2k̂ is :",
    options: ["√(5/21)", "5/√21", "√(3/21)", "4/√21"],
    answer: "√(5/21)",
    solutionSteps: ["[1 mark] a⃗ · b⃗ = 3 + 1 + 4 = 8, |a⃗| = √14, |b⃗| = √6, so cos θ = 8/√84 and sin²θ = 1 − 64/84 = 5/21, giving sin θ = √(5/21). Correct option: (a)."],
    finalAnswer: "(a) √(5/21)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/3",
  },
  { id: "C12M-PYQ-2023-65-4-3-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Addition, scalar multiple, section formula (position vector dividing a segment)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The point (x, y, 0) on the xy-plane divides the line segment joining the points (1, 2, 3) and (3, 2, 1) in the ratio :",
    options: ["1 : 2 internally", "2 : 1 internally", "3 : 1 internally", "3 : 1 externally"],
    answer: "3 : 1 externally",
    solutionSteps: ["[1 mark] If the ratio is m : n, the z-coordinate is (m·1 + n·3)/(m + n) = 0, so m = −3n: the ratio is 3 : 1 externally. Correct option: (d)."],
    finalAnswer: "(d) 3 : 1 externally",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/3",
  },
];
