// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: probability
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If the sum of numbers obtained on throwing a pair of dice is 9, then the probability that number obtained on one of the dice is 4, is :",
    options: ["1/9", "4/9", "1/18", "1/2"],
    answer: "1/2",
    solutionSteps: ["[1 mark] Sum 9 gives the outcomes (3, 6), (4, 5), (5, 4), (6, 3); two of these four contain a 4. Required probability = 2/4 = 1/2. Correct option: (d)."],
    finalAnswer: "(d) 1/2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-30a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "C", marks: 3, format: "SA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Two balls are drawn at random one by one with replacement from an urn containing equal number of red balls and green balls. Find the probability distribution of number of red balls. Also, find the mean of the random variable.",
    answer: "X: 0, 1, 2 with P = 1/4, 1/2, 1/4; mean = 1",
    solutionSteps: ["[1 mark] X = number of red balls in two draws; each draw is red with probability 1/2.", "[1 mark] P(X = 0) = 1/4, P(X = 1) = 1/2, P(X = 2) = 1/4.", "[1 mark] Mean = 0(1/4) + 1(1/2) + 2(1/4) = 1."],
    finalAnswer: "X: 0, 1, 2 with P = 1/4, 1/2, 1/4; mean = 1",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-30b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "C", marks: 3, format: "SA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A and B throw a die alternately till one of them gets a '6' and wins the game. Find their respective probabilities of winning, if A starts the game first.",
    answer: "P(A wins) = 6/11, P(B wins) = 5/11",
    solutionSteps: ["[1 mark] P(six) = 1/6, P(not six) = 5/6.", "[1 mark] P(A wins) = 1/6 + (5/6)²(1/6) + (5/6)⁴(1/6) + … = (1/6)/(1 − 25/36) = 6/11.", "[1 mark] P(B wins) = 1 − 6/11 = 5/11."],
    finalAnswer: "P(A wins) = 6/11, P(B wins) = 5/11",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-37a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Modern studies suggest that around 12% of the world's population is left handed. Depending upon the parents, the chances of having a left handed child are as follows : A : when both father and mother are left handed, chances of left handed child is 24%. B : when father is right handed and mother is left handed, 22%. C : when father is left handed and mother is right handed, 17%. D : when both father and mother are right handed, 9%. Assuming that P(A) = P(B) = P(C) = P(D) = 1/4 and L denotes the event that child is left handed, answer the following : (i) Find P(L/C). (ii) Find P(L̄/A). (iii)(a) Find P(A/L).",
    answer: "(i) 17/100 (ii) 19/25 (iii) 1/3",
    solutionSteps: ["[1 mark] (i) P(L/C) = 17/100.", "[1 mark] (ii) P(L̄/A) = 1 − P(L/A) = 1 − 24/100 = 19/25.", "[2 marks] (iii)(a) P(A/L) = P(A)P(L/A)/Σ P(E)P(L/E) = (1/4)(24/100)/((1/4)(24 + 22 + 17 + 9)/100) = 24/72 = 1/3."],
    finalAnswer: "(i) 17/100 (ii) 19/25 (iii) 1/3",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/2/1",
  },
];
