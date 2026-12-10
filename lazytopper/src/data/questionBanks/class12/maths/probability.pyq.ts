// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Probability
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A) : In an experiment of throwing an unbiased die, the probability of getting a prime number given that number appearing on the die being odd is 2/3. Reason (R) : For any two events A and B, P(A|B) = P(A ∪ B)/P(B)",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is true and Reason (R) is false.",
    solutionSteps: ["[1 mark] Given that the number is odd, the outcomes are {1, 3, 5}, of which 3 and 5 are prime, so the probability is 2/3 and A is true. The correct formula is P(A|B) = P(A ∩ B)/P(B), not P(A ∪ B)/P(B), so R is false. Correct option: (c)."],
    finalAnswer: "(c) Assertion (A) is true and Reason (R) is false.",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
