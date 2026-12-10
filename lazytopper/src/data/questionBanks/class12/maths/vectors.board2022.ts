// Class 12 Maths — CBSE board-paper PYQs 2022 (Term-2 papers 65/1/1-65/5/3) and 2022 compartment (65/6/1-65/6/3), chapter: vectors
// C12-BOARD-2022. Source: CBSE Class XII Mathematics (041) Term-II 2022 official question papers + marking schemes (cbse.gov.in). Rows were transcribed from page images; every answer checked against the marking scheme and recomputed.
// Term-2 mapping: 2-mark -> Section B; 3-mark -> Section C; 4-mark case study -> Section E; 4-mark long answer -> 3-mark Section C (steps merged to fit; no marks invented). OR parts are separate a/b rows. pyqSet = first set in which the question appears.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2022: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2022-65-1-1-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "In a parallelogram PQRS, PQ⃗ = 3î − 2ĵ + 2k̂ and PS⃗ = −î − 2k̂. Find |PR⃗| and |QS⃗|.",
    answer: "|PR⃗| = 2√2, |QS⃗| = 6",
    solutionSteps: ["[1 mark] PR⃗ = PQ⃗ + PS⃗ = 2î − 2ĵ, so |PR⃗| = √(4 + 4) = 2√2.", "[1 mark] QS⃗ = PS⃗ − PQ⃗ = −4î + 2ĵ − 4k̂, so |QS⃗| = √(16 + 4 + 16) = 6."],
    finalAnswer: "|PR⃗| = 2√2, |QS⃗| = 6",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2022-65-1-1-7a", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If a⃗, b⃗, c⃗ and d⃗ are four non-zero vectors such that a⃗ × b⃗ = c⃗ × d⃗ and a⃗ × c⃗ = 4b⃗ × d⃗, then show that (a⃗ − 2d⃗) is parallel to (2b⃗ − c⃗), where a⃗ ≠ 2d⃗, c⃗ ≠ 2b⃗.",
    answer: "(a⃗ − 2d⃗) × (2b⃗ − c⃗) = 0⃗, so the vectors are parallel",
    solutionSteps: ["[1 mark] (a⃗ − 2d⃗) × (2b⃗ − c⃗) = 2a⃗ × b⃗ − a⃗ × c⃗ − 4d⃗ × b⃗ + 2d⃗ × c⃗.", "[1 mark] Using a⃗ × b⃗ = c⃗ × d⃗: 2a⃗ × b⃗ + 2d⃗ × c⃗ = 2c⃗ × d⃗ − 2c⃗ × d⃗ = 0. Using a⃗ × c⃗ = 4b⃗ × d⃗: −a⃗ × c⃗ − 4d⃗ × b⃗ = −4b⃗ × d⃗ + 4b⃗ × d⃗ = 0.", "[1 mark] The cross product is the zero vector, hence (a⃗ − 2d⃗) ∥ (2b⃗ − c⃗)."],
    finalAnswer: "(a⃗ − 2d⃗) × (2b⃗ − c⃗) = 0⃗, so the vectors are parallel",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2022-65-1-1-7b", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The two adjacent sides of a parallelogram are represented by 2î − 4ĵ − 5k̂ and 2î + 2ĵ + 3k̂. Find the unit vectors parallel to its diagonals. Using the diagonal vectors, find the area of the parallelogram also.",
    answer: "Unit vectors (2î − ĵ − k̂)/√6 and (3ĵ + 4k̂)/5 (up to sign); area = 2√101 sq. units",
    solutionSteps: ["[1 mark] Diagonals: d₁ = 4î − 2ĵ − 2k̂ and d₂ = 6ĵ + 8k̂ (|d₁| = 2√6, |d₂| = 10).", "[1 mark] Unit vectors: (2î − ĵ − k̂)/√6 and (3ĵ + 4k̂)/5.", "[1 mark] Area = ½|d₁ × d₂| = ½|−4î − 32ĵ + 24k̂| = ½ × 4√101 = 2√101 sq. units."],
    finalAnswer: "Unit vectors (2î − ĵ − k̂)/√6 and (3ĵ + 4k̂)/5 (up to sign); area = 2√101 sq. units",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2022-65-1-3-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If a⃗ = 2î + yĵ + k̂ and b⃗ = î + 2ĵ + 3k̂ are two vectors for which the vector (a⃗ + b⃗) is perpendicular to the vector (a⃗ − b⃗), then find all the possible values of y.",
    answer: "y = 3 or y = −3",
    solutionSteps: ["[1 mark] (a⃗ + b⃗) · (a⃗ − b⃗) = 0 gives |a⃗|² = |b⃗|², i.e. 4 + y² + 1 = 1 + 4 + 9.", "[1 mark] y² = 9, so y = ±3."],
    finalAnswer: "y = 3 or y = −3",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/3",
  },
];
