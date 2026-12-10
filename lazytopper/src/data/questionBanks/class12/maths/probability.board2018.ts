// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: probability
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "A black and a red die are rolled together. Find the conditional probability of obtaining the sum 8, given that the red die resulted in a number less than 4.",
    answer: "1/9",
    solutionSteps: ["[1 mark] A: sum is 8; B: red die shows a number less than 4. P(A/B) = P(A ∩ B)/P(B).", "[1 mark] A ∩ B = {(6, 2), (5, 3)} gives P(A ∩ B) = 2/36 and P(B) = 18/36, so P(A/B) = 2/18 = 1/9."],
    finalAnswer: "1/9",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-22", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Suppose a girl throws a die. If she gets 1 or 2, she tosses a coin three times and notes the number of tails. If she gets 3, 4, 5 or 6, she tosses a coin once and notes whether a 'head' or 'tail' is obtained. If she obtained exactly one 'tail', what is the probability that she threw 3, 4, 5 or 6 with the die?",
    answer: "8/11",
    solutionSteps: ["[1 mark] E₁: she gets 1 or 2; E₂: she gets 3, 4, 5 or 6; A: exactly one tail. P(E₁) = 1/3 and P(E₂) = 2/3.", "[1 mark] P(A/E₁) = 3/8 (three tosses) and P(A/E₂) = 1/2 (one toss).", "[1 mark] P(E₂/A) = P(E₂)P(A/E₂)/[P(E₁)P(A/E₁) + P(E₂)P(A/E₂)] = (1/3)/(1/8 + 1/3) = 8/11."],
    finalAnswer: "8/11",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
