// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Vector Algebra
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For any two vectors \\(\\vec{a}\\) and \\(\\vec{b}\\), which of the following statements is always true ?",
    options: ["\\(\\vec{a} \\cdot \\vec{b}\\) ≤ \\(|\\vec{a}| |\\vec{b}|\\)", "\\(|\\vec{a} + \\vec{b}|\\) ≥ \\(|\\vec{a}| + |\\vec{b}|\\)", "\\(|\\vec{a} - \\vec{b}| = |\\vec{a}| - |\\vec{b}|\\)", "\\(|\\vec{a} \\times \\vec{b}|\\) ≥ \\(|\\vec{a}| |\\vec{b}|\\)"],
    answer: "\\(\\vec{a} \\cdot \\vec{b}\\) ≤ \\(|\\vec{a}| |\\vec{b}|\\)",
    solutionSteps: ["[1 mark] \\(\\vec{a} \\cdot \\vec{b} = |\\vec{a}||\\vec{b}|\\) cos θ ≤ \\(|\\vec{a}||\\vec{b}|\\) always. The triangle inequality gives \\(|\\vec{a} + \\vec{b}|\\) ≤ \\(|\\vec{a}| + |\\vec{b}|\\), and \\(|\\vec{a} \\times \\vec{b}| = |\\vec{a}||\\vec{b}|\\) sin θ ≤ \\(|\\vec{a}||\\vec{b}|\\), so the other options are not always true. Correct option: (a)."],
    finalAnswer: "(a) \\(\\vec{a} \\cdot \\vec{b}\\) ≤ \\(|\\vec{a}| |\\vec{b}|\\)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If \\((\\vec{a} + \\vec{b}) \\cdot (\\vec{a} - \\vec{b})\\) = 198 and \\(|\\vec{a}| = 10|\\vec{b}|\\), then :",
    options: ["|\\(\\vec{a}\\)| = √2", "|\\(\\vec{b}\\)| = √2", "|\\(\\vec{b}\\)| = 10√2", "|\\(\\vec{a}\\)| = 10/√2"],
    answer: "|\\(\\vec{b}\\)| = √2",
    solutionSteps: ["[1 mark] \\((\\vec{a} + \\vec{b}) \\cdot (\\vec{a} - \\vec{b}) = |\\vec{a}|^{2} - |\\vec{b}|^{2} = 100|\\vec{b}|^{2} - |\\vec{b}|^{2} = 99|\\vec{b}|^{2}\\) = 198, so |\\(\\vec{b}\\)|² = 2 and |\\(\\vec{b}\\)| = √2. Correct option: (b)."],
    finalAnswer: "(b) |\\(\\vec{b}\\)| = √2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-20", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Easy", bloomSkill: "Analysing",
    questionText: "Assertion (A) : The vectors \\(\\vec{a}\\) and (\\(-2\\vec{a}\\)), where \\(\\vec{a}\\) ≠ \\(\\vec{0}\\), are collinear vectors. Reason (R) : \\(\\vec{a} \\cdot (-2\\vec{a})\\) = 0.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is true and Reason (R) is false.",
    solutionSteps: ["[1 mark] (\\(-2\\vec{a}\\)) is a scalar multiple of \\(\\vec{a}\\), so the two are collinear and A is true. \\(\\vec{a} \\cdot (-2\\vec{a}) = -2|\\vec{a}|^{2}\\) ≠ 0 for \\(\\vec{a}\\) ≠ \\(\\vec{0}\\), so R is false. Correct option: (c)."],
    finalAnswer: "(c) Assertion (A) is true and Reason (R) is false.",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If for two unit vectors \\(\\vec{a}\\) and \\(\\vec{b}, |\\vec{a} + 2\\vec{b}| = |2\\vec{a} - \\vec{b}|\\), then find the angle between \\(\\vec{a}\\) and \\(\\vec{b}\\).",
    answer: "π/2",
    solutionSteps: ["[0.5 mark] \\(|\\vec{a}| = |\\vec{b}|\\) = 1.", "[0.5 mark] Square both sides: \\(|\\vec{a}|^{2} + 4|\\vec{b}|^{2} + 4 \\vec{a} \\cdot \\vec{b} = 4|\\vec{a}|^{2} + |\\vec{b}|^{2} - 4 \\vec{a} \\cdot \\vec{b}\\).", "[0.5 mark] This gives 8 \\(\\vec{a} \\cdot \\vec{b}\\) = 0, so \\(\\vec{a} \\cdot \\vec{b}\\) = 0.", "[0.5 mark] The angle between \\(\\vec{a}\\) and \\(\\vec{b}\\) is π/2."],
    finalAnswer: "π/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
