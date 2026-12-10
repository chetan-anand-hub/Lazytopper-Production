// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: vectors
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-8", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Unit vector along PQ⃗, where coordinates of P and Q respectively are (2, 1, −1) and (4, 4, −7), is",
    options: ["2î + 3ĵ − 6k̂", "−2î − 3ĵ + 6k̂", "−2î/7 − 3ĵ/7 + 6k̂/7", "2î/7 + 3ĵ/7 − 6k̂/7"],
    answer: "2î/7 + 3ĵ/7 − 6k̂/7",
    solutionSteps: ["[1 mark] PQ⃗ = (4 − 2)î + (4 − 1)ĵ + (−7 + 1)k̂ = 2î + 3ĵ − 6k̂, |PQ⃗| = √(4 + 9 + 36) = 7. Unit vector = (2î + 3ĵ − 6k̂)/7 = 2î/7 + 3ĵ/7 − 6k̂/7. Correct option: (d)."],
    finalAnswer: "(d) 2î/7 + 3ĵ/7 − 6k̂/7",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-9", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Addition, scalar multiple, section formula (position vector dividing a segment)", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Position vector of the mid-point of line segment AB is 3î + 2ĵ − 3k̂. If position vector of the point A is 2î + 3ĵ − 4k̂, then position vector of the point B is",
    options: ["5î/2 + 5ĵ/2 − 7k̂/2", "4î + ĵ − 2k̂", "5î + 5ĵ − 7k̂", "î/2 − ĵ/2 + k̂/2"],
    answer: "4î + ĵ − 2k̂",
    solutionSteps: ["[1 mark] Mid-point = (A + B)/2, so B = 2(3î + 2ĵ − 3k̂) − (2î + 3ĵ − 4k̂) = 4î + ĵ − 2k̂. Correct option: (b)."],
    finalAnswer: "(b) 4î + ĵ − 2k̂",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Projection of vector 2î + 3ĵ on the vector 3î − 2ĵ is",
    options: ["0", "12", "12/√13", "−12/√13"],
    answer: "0",
    solutionSteps: ["[1 mark] Projection = (2î + 3ĵ)·(3î − 2ĵ)/|3î − 2ĵ| = (6 − 6)/√13 = 0. Correct option: (a)."],
    finalAnswer: "(a) 0",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-23", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If a⃗, b⃗, c⃗ are three non-zero unequal vectors such that a⃗ · b⃗ = a⃗ · c⃗, then find the angle between a⃗ and b⃗ − c⃗.",
    answer: "π/2",
    solutionSteps: ["[1 mark] a⃗ · b⃗ = a⃗ · c⃗ ⟹ a⃗ · (b⃗ − c⃗) = 0.", "[1 mark] Since a⃗ ≠ 0⃗ and b⃗ ≠ c⃗, a⃗ ⊥ (b⃗ − c⃗): the angle is π/2."],
    finalAnswer: "π/2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
];
