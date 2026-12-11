// C12-AUTHORED-2C (11 Dec 2026): the owner-approved sample row(s) for probability, corrected per sample15/EXAMINER_REVIEW.md.
// Kept in this separate `.authored2sample.ts` file so lanes A and B can write `probability.authored2.ts` at the same time.
// Ids are renumbered 901/902 (not the sample's 031/032) so they cannot clash with the lane that writes this chapter.
// Every number and answer was checked with sympy (authored2/C/sample). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_AUTHORED2_SAMPLE: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-PRB-901",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Meera works in an office in Pune. On any working day she travels to work by metro, by bus or by auto-rickshaw with probabilities 1/2, 3/10 and 1/5 respectively. The probabilities that she reaches late when she travels by metro, by bus and by auto-rickshaw are 1/20, 1/5 and 1/10 respectively. Based on the above information, answer the following questions: (i) Find the probability that on a given day she travels by bus and reaches late. (ii) Find the probability that she reaches late on a given day. (iii) On a particular day she reached late. Find the probability that she travelled by metro that day.",
    "answer": "(i) 3/50 (ii) 21/200 (iii) 5/21",
    "solutionSteps": [
      "[1 mark] (i) Let E₁, E₂, E₃ be the events that she travels by metro, bus and auto-rickshaw, and L the event that she reaches late. P(E₂ ∩ L) = P(E₂) P(L|E₂) = (3/10)(1/5) = 3/50.",
      "[1 mark] (ii) By the theorem of total probability, P(L) = (1/2)(1/20) + (3/10)(1/5) + (1/5)(1/10) = 1/40 + 3/50 + 1/50 = 21/200.",
      "[1 mark] (iii) By Bayes' theorem, \\(P(E_1 \\mid L) = \\frac{P(E_1)\\,P(L \\mid E_1)}{P(L)} = \\frac{1/40}{21/200}\\).",
      "[1 mark] = (1/40) × (200/21) = 5/21."
    ],
    "finalAnswer": "(i) 3/50 (ii) 21/200 (iii) 5/21",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-38",
    "modelledOn": "C12M-PYQ-2026-65-7-1-38"
  },
];
