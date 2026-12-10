// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Vector Algebra
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The value of p for which vectors î + 2ĵ + 3k̂ and 2î − pĵ + k̂ are perpendicular to each other is",
    options: ["0", "1", "5/2", "−5/2"],
    answer: "5/2",
    solutionSteps: ["[1 mark] Perpendicular vectors have dot product 0: (1)(2) + (2)(−p) + (3)(1) = 0 ⟹ 5 − 2p = 0 ⟹ p = 5/2. Correct option: (c)."],
    finalAnswer: "(c) 5/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The value of m for which the points with position vectors −î − ĵ + 2k̂, 2î + mĵ + 5k̂ and 3î + 11ĵ + 6k̂ are collinear, is",
    options: ["8", "−8", "2", "5/2"],
    answer: "8",
    solutionSteps: ["[1 mark] For A(−1, −1, 2), B(2, m, 5), C(3, 11, 6): AB = (3, m + 1, 3) and AC = (4, 12, 4) must be proportional: 3/4 = (m + 1)/12 ⟹ m + 1 = 9 ⟹ m = 8. Correct option: (a)."],
    finalAnswer: "(a) 8",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If |a⃗| = 8, |b⃗| = 3 and |a⃗ × b⃗| = 12, then the value of |a⃗ · b⃗|",
    options: ["6√3", "8√3", "12√3", "3√12"],
    answer: "12√3",
    solutionSteps: ["[1 mark] |a × b| = |a||b| sin θ ⟹ 12 = 24 sin θ ⟹ sin θ = 1/2, so cos θ = √3/2 (θ acute). |a · b| = |a||b||cos θ| = 24 × √3/2 = 12√3. Correct option: (c)."],
    finalAnswer: "(c) 12√3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-23", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Find the vector of magnitude 14 in the direction of QP⃗, where P and Q are the points (1, 3, 2) and (−1, 0, 8) respectively.",
    answer: "4î + 6ĵ − 12k̂",
    solutionSteps: ["[0.5 mark] QP = (1 − (−1))î + (3 − 0)ĵ + (2 − 8)k̂ = 2î + 3ĵ − 6k̂.", "[0.5 mark] |QP| = √(4 + 9 + 36) = 7.", "[1 mark] Required vector = 14 × QP/|QP| = 2(2î + 3ĵ − 6k̂) = 4î + 6ĵ − 12k̂."],
    finalAnswer: "4î + 6ĵ − 12k̂",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Vectors a⃗ = 3î − 2ĵ + 2k̂ and b⃗ = î + 2k̂ represent the two adjacent sides of a parallelogram. Find the vectors representing its diagonals and hence find their lengths.",
    answer: "Diagonals 4î − 2ĵ + 4k̂ and 2î − 2ĵ; lengths 6 and 2√2.",
    solutionSteps: ["[0.5 mark] One diagonal: a + b = 4î − 2ĵ + 4k̂.", "[0.5 mark] Other diagonal: a − b = 2î − 2ĵ.", "[1 mark] Lengths: |a + b| = √(16 + 4 + 16) = 6 and |a − b| = √(4 + 4) = 2√2."],
    finalAnswer: "Diagonals 4î − 2ĵ + 4k̂ and 2î − 2ĵ; lengths 6 and 2√2.",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
