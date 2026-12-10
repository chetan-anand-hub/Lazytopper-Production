// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: three-dimensional-geometry
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the shortest distance between the lines r⃗ = (4î − ĵ) + λ(î + 2ĵ − 3k̂) and r⃗ = (î − ĵ + 2k̂) + μ(2î + 4ĵ − 5k̂).",
    answer: "6/√5 (= 6√5/5) units",
    solutionSteps: ["[1 mark] a⃗₂ − a⃗₁ = −3î + 2k̂.", "[1 mark] b⃗₁ × b⃗₂ = (î + 2ĵ − 3k̂) × (2î + 4ĵ − 5k̂) = 2î − ĵ, of magnitude √5.", "[1 mark] Shortest distance = |(a⃗₂ − a⃗₁) · (b⃗₁ × b⃗₂)|/|b⃗₁ × b⃗₂| = |−6|/√5 = 6/√5 units."],
    finalAnswer: "6/√5 (= 6√5/5) units",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
