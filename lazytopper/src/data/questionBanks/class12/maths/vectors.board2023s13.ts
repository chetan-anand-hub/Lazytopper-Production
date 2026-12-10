// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Vectors
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-2-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If the vector î − bĵ + k̂ is equally inclined to the coordinate axes, then the value of b is :",
    options: ["−1", "1", "−√3", "−1/√3"],
    answer: "−1",
    solutionSteps: ["[1 mark] Equally inclined to the axes means the direction cosines are equal, so the coefficients of î, ĵ, k̂ are equal: −b = 1, so b = −1. Correct option: (a)."],
    finalAnswer: "(a) −1",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-2-25", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "For two non-zero vectors a⃗ and b⃗, if |a⃗ − b⃗| = |a⃗ + b⃗|, then find the angle between a⃗ and b⃗.",
    answer: "90° (π/2)",
    solutionSteps: ["[1 mark] Squaring: |a⃗|² − 2a⃗·b⃗ + |b⃗|² = |a⃗|² + 2a⃗·b⃗ + |b⃗|², so 4a⃗·b⃗ = 0, i.e. a⃗·b⃗ = 0.", "[1 mark] Both vectors are non-zero, so cos θ = 0 and the angle between a⃗ and b⃗ is 90° (π/2)."],
    finalAnswer: "90° (π/2)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-3-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For what value of λ, the projection of vector î + λĵ on vector î − ĵ is √2 ?",
    options: ["−1", "1", "0", "3"],
    answer: "−1",
    solutionSteps: ["[1 mark] Projection = (î + λĵ)·(î − ĵ)/|î − ĵ| = (1 − λ)/√2 = √2, so 1 − λ = 2 and λ = −1. Correct option: (a)."],
    finalAnswer: "(a) −1",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
];
