// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: vectors
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If θ is the angle between two vectors î − 2ĵ + 3k̂ and 3î − 2ĵ + k̂, find sin θ.",
    answer: "2√6/7",
    solutionSteps: ["[1 mark] (î − 2ĵ + 3k̂) × (3î − 2ĵ + k̂) = 4î + 8ĵ + 4k̂, of magnitude 4√6; each vector has magnitude √14.", "[1 mark] sin θ = |a⃗ × b⃗|/(|a⃗||b⃗|) = 4√6/14 = 2√6/7."],
    finalAnswer: "2√6/7",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-20", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let a⃗ = 4î + 5ĵ − k̂, b⃗ = î − 4ĵ + 5k̂ and c⃗ = 3î + ĵ − k̂. Find a vector d⃗ which is perpendicular to both c⃗ and b⃗ and d⃗ · a⃗ = 21.",
    answer: "d⃗ = −(1/3)î + (16/3)ĵ + (13/3)k̂",
    solutionSteps: ["[1 mark] d⃗ is parallel to c⃗ × b⃗ = î − 16ĵ − 13k̂, so d⃗ = λ(î − 16ĵ − 13k̂).", "[1 mark] d⃗ · a⃗ = 21 gives 4λ − 80λ + 13λ = 21, so λ = −1/3.", "[1 mark] d⃗ = −(1/3)î + (16/3)ĵ + (13/3)k̂."],
    finalAnswer: "d⃗ = −(1/3)î + (16/3)ĵ + (13/3)k̂",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
