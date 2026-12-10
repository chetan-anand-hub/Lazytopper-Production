// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Vector Algebra
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For any two vectors a⃗ and b⃗, which of the following statements is always true ?",
    options: ["a⃗ · b⃗ ≤ |a⃗| |b⃗|", "|a⃗ + b⃗| ≥ |a⃗| + |b⃗|", "|a⃗ − b⃗| = |a⃗| − |b⃗|", "|a⃗ × b⃗| ≥ |a⃗| |b⃗|"],
    answer: "a⃗ · b⃗ ≤ |a⃗| |b⃗|",
    solutionSteps: ["[1 mark] a⃗ · b⃗ = |a⃗||b⃗| cos θ ≤ |a⃗||b⃗| always. The triangle inequality gives |a⃗ + b⃗| ≤ |a⃗| + |b⃗|, and |a⃗ × b⃗| = |a⃗||b⃗| sin θ ≤ |a⃗||b⃗|, so the other options are not always true. Correct option: (a)."],
    finalAnswer: "(a) a⃗ · b⃗ ≤ |a⃗| |b⃗|",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If (a⃗ + b⃗) · (a⃗ − b⃗) = 198 and |a⃗| = 10|b⃗|, then :",
    options: ["|a⃗| = √2", "|b⃗| = √2", "|b⃗| = 10√2", "|a⃗| = 10/√2"],
    answer: "|b⃗| = √2",
    solutionSteps: ["[1 mark] (a⃗ + b⃗) · (a⃗ − b⃗) = |a⃗|² − |b⃗|² = 100|b⃗|² − |b⃗|² = 99|b⃗|² = 198, so |b⃗|² = 2 and |b⃗| = √2. Correct option: (b)."],
    finalAnswer: "(b) |b⃗| = √2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-20", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Easy", bloomSkill: "Analysing",
    questionText: "Assertion (A) : The vectors a⃗ and (−2a⃗), where a⃗ ≠ 0⃗, are collinear vectors. Reason (R) : a⃗ · (−2a⃗) = 0.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is true and Reason (R) is false.",
    solutionSteps: ["[1 mark] (−2a⃗) is a scalar multiple of a⃗, so the two are collinear and A is true. a⃗ · (−2a⃗) = −2|a⃗|² ≠ 0 for a⃗ ≠ 0⃗, so R is false. Correct option: (c)."],
    finalAnswer: "(c) Assertion (A) is true and Reason (R) is false.",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If for two unit vectors a⃗ and b⃗, |a⃗ + 2b⃗| = |2a⃗ − b⃗|, then find the angle between a⃗ and b⃗.",
    answer: "π/2",
    solutionSteps: ["[0.5 mark] |a⃗| = |b⃗| = 1.", "[0.5 mark] Square both sides: |a⃗|² + 4|b⃗|² + 4 a⃗ · b⃗ = 4|a⃗|² + |b⃗|² − 4 a⃗ · b⃗.", "[0.5 mark] This gives 8 a⃗ · b⃗ = 0, so a⃗ · b⃗ = 0.", "[0.5 mark] The angle between a⃗ and b⃗ is π/2."],
    finalAnswer: "π/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
