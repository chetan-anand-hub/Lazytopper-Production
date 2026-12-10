// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Probability
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-4-1-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A box contains 4 red, 5 blue and 1 green marble. A child randomly takes out a marble from the box, notes down the colour and puts it back in the box. If the activity is repeated 3 times, what is the probability that at least one marble is red ?",
    options: ["27/125", "8/125", "2/125", "98/125"],
    answer: "98/125",
    solutionSteps: ["[1 mark] P(red) = 4/10 = 2/5 each time, with replacement. P(no red in 3 draws) = (3/5)³ = 27/125, so P(at least one red) = 1 − 27/125 = 98/125. Correct option: (d)."],
    finalAnswer: "(d) 98/125",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "In a school, the probability of holding a debate competition is 1/3 and that of a quiz competition is 2/3. In the two participating teams, A has 4 girls and 6 boys and B has 7 girls and 3 boys. If a debate competition is held, the students are selected from team A and for the quiz competition they are selected from team B. If only two students are to be chosen from the teams, then find the probability that one will be a girl and the other a boy.",
    answer: "22/45",
    solutionSteps: ["[2 marks] P(E | debate) = (4 × 6)/C(10, 2) = 24/45 = 8/15 and P(E | quiz) = (7 × 3)/C(10, 2) = 21/45 = 7/15.", "[1 mark] P(E) = (1/3)(8/15) + (2/3)(7/15) = 22/45."],
    finalAnswer: "22/45",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-38", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "An NGO organises a charity event in which they decide to distribute woollen caps to protect children from winter. The caps to be distributed are in three separate boxes, Box I has 30 red caps, Box II has 20 red and 10 green caps, and Box III has 30 green caps. The probability that a Box i is selected and a cap picked out is i/6, where i = 1, 2, 3. Based on the above information, answer the following questions : A person selects a cap. (i) What is the probability that he selects a red cap ? (ii) If he selects a green cap, what is the probability that the cap has come from Box II ?",
    answer: "(i) 7/18 (ii) 2/11",
    solutionSteps: ["[1 mark] P(B₁) = 1/6, P(B₂) = 2/6, P(B₃) = 3/6.", "[1 mark] (i) P(red) = (1/6)(1) + (2/6)(2/3) + (3/6)(0) = 7/18.", "[1 mark] P(green) = 1 − 7/18 = 11/18.", "[1 mark] (ii) P(B₂ | green) = (2/6)(1/3)/(11/18) = 2/11."],
    finalAnswer: "(i) 7/18 (ii) 2/11",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-2-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The probability that it will rain tomorrow in cities A, B and C is 60%, 70% and 80% respectively. The probability that it will rain tomorrow in at least one of the cities is :",
    options: ["3/250", "244/250", "1", "9/10"],
    answer: "244/250",
    solutionSteps: ["[1 mark] Assuming independence, P(no rain anywhere) = 0.4 × 0.3 × 0.2 = 0.024 = 6/250. P(at least one) = 1 − 6/250 = 244/250. Correct option: (b)."],
    finalAnswer: "(b) 244/250",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2026-65-4-3-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The probability that a particular item is available in three shops A, B and C is 4/5, 3/4 and 2/3 respectively. If a person visits all the three shops to buy the item, then what is the probability that it will be available in at least one of the shops ?",
    options: ["59/60", "1", "1/60", "9/60"],
    answer: "59/60",
    solutionSteps: ["[1 mark] P(not available anywhere) = (1/5)(1/4)(1/3) = 1/60. P(available in at least one) = 1 − 1/60 = 59/60. Correct option: (a)."],
    finalAnswer: "(a) 59/60",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/3",
  },
];
