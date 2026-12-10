// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: inverse-trigonometric-functions
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A) : All trigonometric functions have their inverses over their respective domains. Reason (R) : The inverse of tan⁻¹ x exists for some x ∈ ℝ.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is false and Reason (R) is true.",
    solutionSteps: ["[1 mark] Trigonometric functions are not one-one over their whole domains, so inverses exist only on restricted domains: A is false. tan⁻¹ x is defined for every x ∈ ℝ, so R is true. Correct option: (d)."],
    finalAnswer: "(d) Assertion (A) is false and Reason (R) is true.",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-21a", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the domain of y = sin⁻¹(x² − 4).",
    answer: "[−√5, −√3] ∪ [√3, √5]",
    solutionSteps: ["[0.5 mark] sin⁻¹ t is defined for −1 ≤ t ≤ 1, so −1 ≤ x² − 4 ≤ 1.", "[0.5 mark] 3 ≤ x² ≤ 5.", "[1 mark] x² ≥ 3 gives |x| ≥ √3 and x² ≤ 5 gives |x| ≤ √5, so the domain is [−√5, −√3] ∪ [√3, √5]."],
    finalAnswer: "[−√5, −√3] ∪ [√3, √5]",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-21b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : cos⁻¹[cos(−7π/3)]",
    answer: "π/3",
    solutionSteps: ["[1 mark] cos(−7π/3) = cos(7π/3).", "[0.5 mark] 7π/3 = 2π + π/3, so cos(7π/3) = cos(π/3).", "[0.5 mark] cos⁻¹[cos(π/3)] = π/3, since π/3 ∈ [0, π]."],
    finalAnswer: "π/3",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
];
