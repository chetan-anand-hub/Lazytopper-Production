// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: probability
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-4-2-29a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Consider the experiment of tossing a coin. If the coin shows head, toss it again; but if it shows a tail, then throw a die. Find the conditional probability of the event A : 'the die shows a number greater than 3' given that B : 'there is at least one tail'.",
    answer: "1/3",
    solutionSteps: ["[1 mark] Sample space: HH, HT (each 1/4) and T1, ..., T6 (each 1/12). P(A ∩ B) = P(T4, T5, T6) = 3/12 = 1/4.", "[1 mark] P(B) = P(HT, T1, ..., T6) = 1/4 + 6/12 = 3/4.", "[1 mark] P(A|B) = P(A ∩ B)/P(B) = (1/4)/(3/4) = 1/3."],
    finalAnswer: "1/3",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2025-65-4-3-29b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "In a city, a survey was conducted among residents about their preferred mode of commuting. It was found that 50% people preferred using public transport, 35% preferred using a bicycle and 20% use both public transport and a bicycle. If a person is selected at random, find the probability that : (i) The person uses only public transport. (ii) The person uses a bicycle, given that they also use the public transport. (iii) The person uses neither public transport nor a bicycle.",
    answer: "(i) 3/10 (ii) 2/5 (iii) 7/20",
    solutionSteps: ["[1 mark] Let T: uses public transport, B: uses a bicycle. P(T) = 50/100, P(B) = 35/100, P(T ∩ B) = 20/100. (i) P(only T) = P(T) − P(T ∩ B) = 50/100 − 20/100 = 30/100 = 3/10.", "[1 mark] (ii) P(B|T) = P(T ∩ B)/P(T) = (20/100)/(50/100) = 2/5.", "[1 mark] (iii) P(T′ ∩ B′) = 1 − P(T ∪ B) = 1 − [50/100 + 35/100 − 20/100] = 1 − 65/100 = 35/100 = 7/20."],
    finalAnswer: "(i) 3/10 (ii) 2/5 (iii) 7/20",
    isCompetencyBased: true, pyqYear: "2025", pyqSet: "65/4/3",
  },
];
