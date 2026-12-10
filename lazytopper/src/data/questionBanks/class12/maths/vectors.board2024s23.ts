// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: vectors
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The unit vector perpendicular to both vectors î + k̂ and î − k̂ is :",
    options: ["2ĵ", "ĵ", "(î − k̂)/√2", "(î + k̂)/√2"],
    answer: "ĵ",
    solutionSteps: ["[1 mark] (î + k̂) × (î − k̂) = −î × k̂ + k̂ × î = ĵ + ĵ = 2ĵ, whose magnitude is 2, so the unit vector is ĵ. Correct option: (B)."],
    finalAnswer: "ĵ",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-20", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "Assertion (A) : For two non-zero vectors a⃗ and b⃗, a⃗ · b⃗ = b⃗ · a⃗. Reason (R) : For two non-zero vectors a⃗ and b⃗, a⃗ × b⃗ = b⃗ × a⃗.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is true and Reason (R) is false.",
    solutionSteps: ["[1 mark] The dot product is commutative, so a⃗ · b⃗ = b⃗ · a⃗: A is true. But a⃗ × b⃗ = −(b⃗ × a⃗), so R is false. Correct option: (C)."],
    finalAnswer: "Assertion (A) is true and Reason (R) is false.",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-29", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The position vectors of vertices of Δ ABC are A(2î − ĵ + k̂), B(î − 3ĵ − 5k̂) and C(3î − 4ĵ − 4k̂). Find all the angles of Δ ABC.",
    answer: "A = cos⁻¹(√35/√41), B = cos⁻¹(√6/√41), C = π/2",
    solutionSteps: ["[1 mark] AB⃗ = −î − 2ĵ − 6k̂, AC⃗ = î − 3ĵ − 5k̂, BC⃗ = 2î − ĵ + k̂; |AB⃗| = √41, |AC⃗| = √35, |BC⃗| = √6.", "[1 mark] cos A = AB⃗·AC⃗/(|AB⃗||AC⃗|) = 35/(√41√35) = √35/√41, so A = cos⁻¹(√35/√41); cos B = BA⃗·BC⃗/(|BA⃗||BC⃗|) = 6/(√41√6) = √6/√41, so B = cos⁻¹(√6/√41).", "[1 mark] cos C = CB⃗·CA⃗/(|CB⃗||CA⃗|) = 0, so C = π/2."],
    finalAnswer: "A = cos⁻¹(√35/√41), B = cos⁻¹(√6/√41), C = π/2",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
