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
];
