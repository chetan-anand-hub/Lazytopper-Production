// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Inverse Trigonometric Functions
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The domain of sin⁻¹ (1 − 2x) is :",
    options: ["[−1, 1]", "[−1, 3]", "[−2, 2]", "[0, 1]"],
    answer: "[0, 1]",
    solutionSteps: ["[1 mark] sin⁻¹ is defined for −1 ≤ 1 − 2x ≤ 1, i.e. −2 ≤ −2x ≤ 0, so 0 ≤ x ≤ 1. The domain is [0, 1]. Correct option: (d)."],
    finalAnswer: "(d) [0, 1]",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-3-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The domain of cos⁻¹ (4x + 1) is :",
    options: ["[−1, 1]", "[−3, 5]", "[−4, 4]", "[−1/2, 0]"],
    answer: "[−1/2, 0]",
    solutionSteps: ["[1 mark] cos⁻¹ is defined for −1 ≤ 4x + 1 ≤ 1, i.e. −2 ≤ 4x ≤ 0, so −1/2 ≤ x ≤ 0. The domain is [−1/2, 0]. Correct option: (d)."],
    finalAnswer: "(d) [−1/2, 0]",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
  { id: "C12M-PYQ-2026-65-4-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Graphs of inverse trigonometric functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The following graph represents :",
    options: ["y = cos⁻¹ x", "y = sec⁻¹ x", "y = tan⁻¹ x", "y = cosec⁻¹ x"],
    answer: "y = cosec⁻¹ x",
    solutionSteps: ["[1 mark] The graph exists only for |x| ≥ 1 with range [−π/2, π/2] − {0}. It starts at (1, π/2) and decreases to 0 as x → ∞, and for x ≤ −1 runs from 0 down to (−1, −π/2): this is y = cosec⁻¹ x. Correct option: (d)."],
    finalAnswer: "(d) y = cosec⁻¹ x",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
    requiresDiagram: true, diagramDescription: "Graph with two branches: for x ≥ 1 a curve starting at (1, π/2) and falling towards the positive x-axis; for x ≤ −1 a curve from the negative x-axis falling to (−1, −π/2). Dashed guides at y = π/2 and y = −π/2.",
  },
  { id: "C12M-PYQ-2026-65-4-1-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The principal value of sec⁻¹(√2) + 2 cosec⁻¹(−√2) is :",
    options: ["−π/2", "−π/4", "π/4", "π/2"],
    answer: "−π/4",
    solutionSteps: ["[1 mark] sec⁻¹(√2) = π/4 and cosec⁻¹(−√2) = −π/4, so the value is π/4 + 2(−π/4) = −π/4. Correct option: (b)."],
    finalAnswer: "(b) −π/4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : tan⁻¹(−1/√3) + cot⁻¹(1/√3) + tan⁻¹(sin(−π/2)) + tan⁻¹(tan(2π/3))",
    answer: "−5π/12",
    solutionSteps: ["[1.5 marks] tan⁻¹(−1/√3) = −π/6, cot⁻¹(1/√3) = π/3, tan⁻¹(sin(−π/2)) = tan⁻¹(−1) = −π/4 and tan⁻¹(tan(2π/3)) = tan⁻¹(−√3) = −π/3.", "[0.5 mark] Sum = −π/6 + π/3 − π/4 − π/3 = −5π/12."],
    finalAnswer: "−5π/12",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
];
