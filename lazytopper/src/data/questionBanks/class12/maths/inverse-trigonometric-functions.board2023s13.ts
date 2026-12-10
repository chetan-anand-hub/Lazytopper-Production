// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Inverse Trig
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-3-1-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A) : Range of [sin⁻¹ x + 2 cos⁻¹ x] is [0, π]. Reason (R) : Principal value branch of sin⁻¹ x has range [−π/2, π/2].",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is false and Reason (R) is true.",
    solutionSteps: ["[1 mark] sin⁻¹ x + 2 cos⁻¹ x = π − sin⁻¹ x, whose range for x ∈ [−1, 1] is [π/2, 3π/2], not [0, π], so A is false. The principal value range of sin⁻¹ x is [−π/2, π/2], so R is true. Correct option: (d)."],
    finalAnswer: "(d) Assertion (A) is false and Reason (R) is true.",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-1-24a", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Evaluate : 3 sin⁻¹(1/√2) + 2 cos⁻¹(√3/2) + cos⁻¹(0)",
    answer: "19π/12",
    solutionSteps: ["[1.5 marks] Principal values: sin⁻¹(1/√2) = π/4, cos⁻¹(√3/2) = π/6, cos⁻¹(0) = π/2, so the expression = 3π/4 + 2π/6 + π/2.", "[0.5 mark] = (9π + 4π + 6π)/12 = 19π/12."],
    finalAnswer: "19π/12",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
];
