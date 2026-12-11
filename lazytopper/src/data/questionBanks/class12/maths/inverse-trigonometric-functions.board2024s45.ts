// Class 12 Maths — CBSE board-paper PYQs 2024, question-paper series 4 (65/4/1-3) and series 5 (65/5/1-3), chapter: inverse-trigonometric-functions
// C12-BOARD-2024-S45. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); answers checked against the official marking scheme of the set.
// Deduped against every existing .pyq.ts / .board*.ts row and across sets; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2024S45: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-4-1-21b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the principal value of tan⁻¹(1) + cos⁻¹(−1/2) + sin⁻¹(−1/√2).",
    answer: "2π/3",
    solutionSteps: ["[1 mark] tan⁻¹(1) = π/4, cos⁻¹(−1/2) = 2π/3 and sin⁻¹(−1/√2) = −π/4 (principal values).", "[1 mark] Sum = π/4 + 2π/3 − π/4 = 2π/3."],
    finalAnswer: "2π/3",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2024-65-5-1-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "Assertion (A) : Domain of y = cos⁻¹(x) is [−1, 1]. Reason (R) : The range of the principal value branch of y = cos⁻¹(x) is [0, π] − {π/2}.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is true and Reason (R) is false.",
    solutionSteps: ["[1 mark] A is true: cos⁻¹ x is defined for x ∈ [−1, 1]. R is false: the range of the principal value branch of cos⁻¹ is [0, π] (π/2 is not excluded; that is for sec⁻¹). Correct option: (c)."],
    finalAnswer: "(c) Assertion (A) is true and Reason (R) is false.",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-1-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find value of k if sin⁻¹[k tan(2cos⁻¹(√3/2))] = π/3.",
    answer: "k = 1/2",
    solutionSteps: ["[1 mark] cos⁻¹(√3/2) = π/6, so 2cos⁻¹(√3/2) = π/3 and tan(π/3) = √3, giving sin⁻¹(k√3) = π/3.", "[1 mark] So k√3 = sin(π/3) = √3/2, hence k = 1/2."],
    finalAnswer: "k = 1/2",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-2-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If a = sin⁻¹(√2/2) + cos⁻¹(−1/2) and b = tan⁻¹(√3) − cot⁻¹(−1/√3), then find the value of a + b.",
    answer: "a + b = 7π/12",
    solutionSteps: ["[1 mark] a = π/4 + 2π/3 = 11π/12 and b = π/3 − 2π/3 = −π/3 (principal values).", "[1 mark] a + b = 11π/12 − π/3 = 7π/12."],
    finalAnswer: "a + b = 7π/12",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/2",
  },
];
