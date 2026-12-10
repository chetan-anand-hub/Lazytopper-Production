// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: inverse-trigonometric-functions
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Assertion (A) : Maximum value of (cos⁻¹ x)² is π². Reason (R) : Range of the principal value branch of cos⁻¹ x is [−π/2, π/2].",
    options: ["Both (A) and (R) are true and (R) is the correct explanation of (A).", "Both (A) and (R) are true, but (R) is not the correct explanation of (A).", "(A) is true, but (R) is false.", "(A) is false, but (R) is true."],
    answer: "(A) is true, but (R) is false.",
    solutionSteps: ["[1 mark] Range of cos⁻¹x is [0, π], so (cos⁻¹x)² has maximum π² (at x = −1): (A) is true. (R) is false since the range of the principal branch of cos⁻¹x is [0, π]. Correct option: (c)."],
    finalAnswer: "(c) (A) is true, but (R) is false.",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-21a", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Evaluate sin⁻¹(sin 3π/4) + cos⁻¹(cos π) + tan⁻¹(1).",
    answer: "3π/2",
    solutionSteps: ["[1 mark] sin⁻¹(sin 3π/4) = sin⁻¹(sin π/4) = π/4 (principal value), cos⁻¹(cos π) = π, tan⁻¹(1) = π/4.", "[1 mark] Sum = π/4 + π + π/4 = 3π/2."],
    finalAnswer: "3π/2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-21b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Graphs of inverse trigonometric functions", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "Draw the graph of cos⁻¹ x, where x ∈ [−1, 0]. Also, write its range.",
    answer: "Range = [π/2, π]",
    solutionSteps: ["[1 mark] Graph: the decreasing curve of y = cos⁻¹x from the point (−1, π) to the point (0, π/2) (the left half of the principal-branch graph).", "[1 mark] Range: [π/2, π]."],
    finalAnswer: "Range = [π/2, π]",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
];
