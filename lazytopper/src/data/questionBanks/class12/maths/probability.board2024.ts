// Class 12 Maths — CBSE board-paper PYQs 2024 (main sets 65/1/1-65/5/3 and compartment 65/S/1-3), chapter: probability
// C12-BOARD-2024. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); answers checked against the official marking scheme of the set.
// Deduped against the existing .pyq.ts / .board.ts rows; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2024: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-S-1-20", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A) : If R and S are two events such that P(R | S) = 1 and P(S) > 0, then S ⊂ R. Reason (R) : If two events A and B are such that P(A ∩ B) = P(B), then A ⊂ B.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is true and Reason (R) is false.",
    solutionSteps: ["[1 mark] P(R | S) = 1 gives P(R ∩ S) = P(S), so S ⊂ R: A is true. But P(A ∩ B) = P(B) gives B ⊂ A, not A ⊂ B: R is false. Correct option: (c)."],
    finalAnswer: "(c) Assertion (A) is true and Reason (R) is false.",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/S/1",
  },
];
