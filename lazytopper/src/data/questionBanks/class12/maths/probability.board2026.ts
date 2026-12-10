// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Probability
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If E and F are two independent events such that P(E) = 3/10, P(E ∪ F) = 1/2, then P(E|F) − P(F|E) is equal to :",
    options: ["2/7", "3/35", "1/70", "1/7"],
    answer: "1/70",
    solutionSteps: ["[1 mark] For independent events P(E|F) = P(E) and P(F|E) = P(F). From P(E ∪ F) = P(E) + P(F) − P(E)P(F): 1/2 = 3/10 + (7/10)P(F), so P(F) = 2/7. Then P(E|F) − P(F|E) = 3/10 − 2/7 = 1/70. Correct option: (c)."],
    finalAnswer: "(c) 1/70",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A survey was conducted on the patients who have undergone knee replacement surgeries. It was found that robotic knee replacement surgeries have 90% success rate. On a particular day, robotic surgery was performed on three patients A, B and C, one after the other. Assuming that the success and failure of each surgery is independent of each other, find the probability that : (i) exactly one surgery is successful, (ii) at most two surgeries are successful.",
    answer: "(i) 27/1000 (ii) 271/1000",
    solutionSteps: ["[0.5 mark] P(success) = 9/10 and P(failure) = 1/10 for each patient.", "[1 mark] (i) Exactly one successful: 3 × (9/10)(1/10)(1/10) = 27/1000.", "[1 mark] All three successful: (9/10)³ = 729/1000.", "[0.5 mark] (ii) At most two successful = 1 − 729/1000 = 271/1000."],
    finalAnswer: "(i) 27/1000 (ii) 271/1000",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-37a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A survey was conducted to find out the success rate of students who qualified the entrance examination by dropping a year after class XII. As per the data collected, 40% students appearing in the examination were dropouts and the remaining students were regular students of class XII. Of the dropouts, 5% qualify the examination while 10% of the regular students qualify the examination. Based on the above information, answer the following questions : (i) Find the probability that a student selected at random is a regular student. (ii) A student is selected at random from a group of dropout students. What is the probability that the student will not qualify the examination ? (iii)(a) A student selected at random qualified the examination. Find the probability that the student is not a dropout.",
    answer: "(i) 3/5 (ii) 19/20 (iii) 3/4",
    solutionSteps: ["[1 mark] (i) P(regular) = 60/100 = 3/5.", "[1 mark] (ii) P(not qualify | dropout) = 95/100 = 19/20.", "[2 marks] (iii)(a) By Bayes' theorem, P(regular | qualified) = (0.6 × 0.10)/(0.4 × 0.05 + 0.6 × 0.10) = 0.06/0.08 = 3/4."],
    finalAnswer: "(i) 3/5 (ii) 19/20 (iii) 3/4",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-37b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A survey was conducted to find out the success rate of students who qualified the entrance examination by dropping a year after class XII. As per the data collected, 40% students appearing in the examination were dropouts and the remaining students were regular students of class XII. Of the dropouts, 5% qualify the examination while 10% of the regular students qualify the examination. Based on the above information, answer the following questions : (i) Find the probability that a student selected at random is a regular student. (ii) A student is selected at random from a group of dropout students. What is the probability that the student will not qualify the examination ? (iii)(b) A student selected at random did not qualify the examination. Find the probability that the student was a regular student.",
    answer: "(i) 3/5 (ii) 19/20 (iii) 27/46",
    solutionSteps: ["[1 mark] (i) P(regular) = 60/100 = 3/5.", "[1 mark] (ii) P(not qualify | dropout) = 95/100 = 19/20.", "[2 marks] (iii)(b) By Bayes' theorem, P(regular | not qualified) = (0.6 × 0.90)/(0.4 × 0.95 + 0.6 × 0.90) = 0.54/0.92 = 27/46."],
    finalAnswer: "(i) 3/5 (ii) 19/20 (iii) 27/46",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
