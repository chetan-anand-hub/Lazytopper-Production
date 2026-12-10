// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: inverse-trigonometric-functions
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-21a", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Find the value of tan⁻¹(−1/√3) + cot⁻¹(1/√3) + tan⁻¹[sin(−π/2)].",
    answer: "−π/12",
    solutionSteps: ["[1 mark] tan⁻¹(−1/√3) = −π/6, cot⁻¹(1/√3) = π/3 and tan⁻¹[sin(−π/2)] = tan⁻¹(−1) = −π/4.", "[1 mark] Sum = −π/6 + π/3 − π/4 = −π/12."],
    finalAnswer: "−π/12",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-21b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the domain of the function f(x) = sin⁻¹(x² − 4). Also, find its range.",
    answer: "Domain [−√5, −√3] ∪ [√3, √5]; range [−π/2, π/2]",
    solutionSteps: ["[1 mark] −1 ≤ x² − 4 ≤ 1 gives 3 ≤ x² ≤ 5, so the domain is [−√5, −√3] ∪ [√3, √5].", "[1 mark] As x² − 4 takes every value in [−1, 1], sin⁻¹(x² − 4) takes every value in [−π/2, π/2]; the range is [−π/2, π/2]."],
    finalAnswer: "Domain [−√5, −√3] ∪ [√3, √5]; range [−π/2, π/2]",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-3-22a", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the value of sin⁻¹(−1/2) + cos⁻¹(−√3/2) + cot⁻¹(tan 4π/3).",
    answer: "5π/6",
    solutionSteps: ["[1 mark] sin⁻¹(−1/2) = −π/6, cos⁻¹(−√3/2) = π − π/6 = 5π/6, and cot⁻¹(tan 4π/3) = cot⁻¹(√3) = π/6.", "[1 mark] Sum = −π/6 + 5π/6 + π/6 = 5π/6."],
    finalAnswer: "5π/6",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2024-65-2-3-22b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the domain of f(x) = cos⁻¹(1 − x²). Also, find its range.",
    answer: "Domain [−√2, √2]; range [0, π]",
    solutionSteps: ["[1 mark] −1 ≤ 1 − x² ≤ 1 gives 0 ≤ x² ≤ 2, so the domain is [−√2, √2].", "[1 mark] As 1 − x² takes every value in [−1, 1], cos⁻¹(1 − x²) takes every value in [0, π]; the range is [0, π]."],
    finalAnswer: "Domain [−√2, √2]; range [0, π]",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2024-65-3-1-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : sec²(tan⁻¹ 1/2) + cosec²(cot⁻¹ 1/3)",
    answer: "85/36",
    solutionSteps: ["[1 mark] sec²θ = 1 + tan²θ and cosec²θ = 1 + cot²θ, so the expression = [1 + tan²(tan⁻¹ 1/2)] + [1 + cot²(cot⁻¹ 1/3)].", "[0.5 marks] = [1 + (1/2)²] + [1 + (1/3)²].", "[0.5 marks] = 5/4 + 10/9 = 85/36."],
    finalAnswer: "85/36",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/3/1",
  },
];
