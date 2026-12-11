// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Vector Algebra
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-1-2-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A vector \\(\\vec{a}\\) of magnitude 14 has direction ratios <2, 3, −6>. Find the projection of the vector \\(\\vec{a}\\) on \\(\\hat{\\imath}\\).",
    answer: "4",
    solutionSteps: ["[1 mark] √(2² + 3² + (−6)²) = 7, so \\(\\vec{a} = (14/7)(2\\hat{\\imath} + 3\\hat{\\jmath} - 6\\hat{k}) = 4\\hat{\\imath} + 6\\hat{\\jmath} - 12\\hat{k}\\).", "[1 mark] Projection of \\(\\vec{a}\\) on \\(\\hat{\\imath} = \\vec{a} \\cdot \\hat{\\imath} / |\\hat{\\imath}|\\) = 4."],
    finalAnswer: "4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-2-1-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If |a| = 5 and −2 ≤ λ ≤ 1, then the sum of greatest and the smallest value of |λa| is",
    options: ["−5", "5", "10", "15"],
    answer: "10",
    solutionSteps: ["[1 mark] |λa| = 5|λ|. For λ ∈ [−2, 1], |λ| is greatest at λ = −2 (value 2) and smallest at λ = 0 (value 0), so the sum is 10 + 0 = 10. Correct option: (c)."],
    finalAnswer: "(c) 10",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Vector of magnitude 3 making equal angles with x and y axes and perpendicular to z axis is",
    options: ["\\(\\hat{\\imath}\\) + 2√2 \\(\\hat{\\jmath}\\)", "\\(3\\hat{k}\\)", "(3√2/2) \\(\\hat{\\imath}\\) + (3√2/2) \\(\\hat{\\jmath}\\)", "√3 \\(\\hat{\\imath}\\) + √3 \\(\\hat{\\jmath}\\) + √3 \\(\\hat{k}\\)"],
    answer: "(3√2/2) \\(\\hat{\\imath}\\) + (3√2/2) \\(\\hat{\\jmath}\\)",
    solutionSteps: ["[1 mark] Perpendicular to the z-axis means the \\(\\hat{k}\\) component is 0, and equal angles with x and y axes means equal components a \\(\\hat{\\imath} + a \\hat{\\jmath}\\). Magnitude 3 gives a√2 = 3, so a = 3√2/2. Correct option: (c)."],
    finalAnswer: "(c) (3√2/2) \\(\\hat{\\imath}\\) + (3√2/2) \\(\\hat{\\jmath}\\)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "For two vectors a and b, Assertion (A) : |a × b|² + (a · b)² = |a|²|b|². Reason (R) : |a × b| = (a · b) tan θ, θ ≠ π/2.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    solutionSteps: ["[1 mark] |a × b|² + (a · b)² = |a|²|b|² (sin²θ + cos²θ) = |a|²|b|², so (A) is true. (R) is also true, since |a × b| = |a||b| sin θ = (a · b) tan θ, but it does not lead to the identity in (A), so (R) is not the correct explanation. Correct option: (b)."],
    finalAnswer: "(b) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Addition, scalar multiple, section formula (position vector dividing a segment)", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If AB = \\(\\hat{\\jmath} + \\hat{k}\\) and AC = \\(3\\hat{\\imath} - \\hat{\\jmath} + 4\\hat{k}\\) represent the two vectors along the sides AB and AC of ΔABC, prove that the median AD = (AB + AC)/2, where D is midpoint of BC. Hence, find the length of median AD.",
    answer: "√34/2",
    solutionSteps: ["[1 mark] Taking A as the origin, AB and AC are the position vectors of B and C, so the position vector of the midpoint D of BC is (AB + AC)/2, i.e. AD = (AB + AC)/2.", "[0.5 mark] AD = ((\\(\\hat{\\jmath}\\) + \\(\\hat{k}\\)) + (\\(3\\hat{\\imath}\\) − \\(\\hat{\\jmath}\\) + \\(4\\hat{k}\\)))/2 = (\\(3\\hat{\\imath}\\) + \\(5\\hat{k}\\))/2.", "[0.5 mark] |AD| = (1/2)√(9 + 25) = √34/2."],
    finalAnswer: "√34/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
];
