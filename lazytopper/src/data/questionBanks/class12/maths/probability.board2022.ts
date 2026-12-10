// Class 12 Maths — CBSE board-paper PYQs 2022 (Term-2 papers 65/1/1-65/5/3) and 2022 compartment (65/6/1-65/6/3), chapter: probability
// C12-BOARD-2022. Source: CBSE Class XII Mathematics (041) Term-II 2022 official question papers + marking schemes (cbse.gov.in). Rows were transcribed from page images; every answer checked against the marking scheme and recomputed.
// Term-2 mapping: 2-mark -> Section B; 3-mark -> Section C; 4-mark case study -> Section E; 4-mark long answer -> 3-mark Section C (steps merged to fit; no marks invented). OR parts are separate a/b rows. pyqSet = first set in which the question appears.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2022: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2022-65-1-1-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Let A and B be two events such that P(A) = 5/8, P(B) = 1/2 and P(A/B) = 3/4. Find the value of P(B/A).",
    answer: "3/5",
    solutionSteps: ["[1 mark] P(A ∩ B) = P(A/B) · P(B) = 3/4 × 1/2 = 3/8.", "[1 mark] P(B/A) = P(A ∩ B)/P(A) = (3/8)/(5/8) = 3/5."],
    finalAnswer: "3/5",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2022-65-1-1-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "A card from a pack of 52 playing cards is lost. From the remaining cards, 2 cards are drawn at random without replacement, and are found to be both aces. Find the probability that the lost card being an ace.",
    answer: "1/25",
    solutionSteps: ["[1 mark] E₁: lost card is an ace, P(E₁) = 1/13; E₂: not an ace, P(E₂) = 12/13. A: two aces drawn.", "[1 mark] P(A/E₁) = ³C₂/⁵¹C₂ = 3/⁵¹C₂ and P(A/E₂) = ⁴C₂/⁵¹C₂ = 6/⁵¹C₂.", "[1 mark] P(E₁/A) = (1/13 · 3)/(1/13 · 3 + 12/13 · 6) = 3/75 = 1/25."],
    finalAnswer: "1/25",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2022-65-1-2-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "A man is known to speak truth 7 out of 10 times. He threw a pair of dice and reports that doublet appeared. Find the probability that it was actually a doublet.",
    answer: "7/22",
    solutionSteps: ["[1 mark] E₁: doublet occurred, P(E₁) = 1/6; E₂: not a doublet, P(E₂) = 5/6. A: he reports a doublet.", "[1 mark] P(A/E₁) = 7/10, P(A/E₂) = 3/10.", "[1 mark] P(E₁/A) = (1/6 · 7/10)/(1/6 · 7/10 + 5/6 · 3/10) = 7/22."],
    finalAnswer: "7/22",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/2",
  },
];
