// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Probability
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-2-1-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For two events A and B such that P(A) ≠ 0 and P(B) ≠ 1, P(A′/B′) =",
    options: ["1 − P(A/B)", "1 − P(A′/B)", "(1 − P(A ∩ B))/P(B′)", "(1 − P(A ∪ B))/P(B′)"],
    answer: "(1 − P(A ∪ B))/P(B′)",
    solutionSteps: ["[1 mark] P(A′/B′) = P(A′ ∩ B′)/P(B′) and P(A′ ∩ B′) = P((A ∪ B)′) = 1 − P(A ∪ B), so P(A′/B′) = (1 − P(A ∪ B))/P(B′). Correct option: (d)."],
    finalAnswer: "(d) (1 − P(A ∪ B))/P(B′)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-31a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The probability of hitting the target by a trained sniper is three times the probability of not hitting the target on a stormy day due to high wind speed. The sniper fired two shots on the target on a stormy day when wind speed was very high. Find the probability that (i) target is hit (ii) atleast one shot misses the target.",
    answer: "(i) 15/16 (ii) 7/16",
    solutionSteps: ["[1 mark] Let P(not hit) = p, so P(hit) = 3p and p + 3p = 1, giving P(hit) = 3/4, P(not hit) = 1/4.", "[1 mark] (i) P(target is hit) = 1 − P(both miss) = 1 − (1/4)(1/4) = 15/16.", "[1 mark] (ii) P(at least one shot misses) = 1 − P(both hit) = 1 − (3/4)(3/4) = 7/16."],
    finalAnswer: "(i) 15/16 (ii) 7/16",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-31b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Mother, Father and Son line up at random for a family picture. Let events E : Son on one end and F : Father in the middle. Find P(E/F).",
    answer: "1",
    solutionSteps: ["[1 mark] Sample space {MFS, MSF, FMS, FSM, SMF, SFM}, so there are 6 equally likely arrangements.", "[1 mark] P(E ∩ F) = 2/6 (MFS, SFM) and P(F) = 2/6.", "[1 mark] P(E/F) = P(E ∩ F)/P(F) = 1."],
    finalAnswer: "1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Smoking increases the risk of lung problems. A study revealed that 170 in 1000 males who smoke develop lung complications, while 120 out of 1000 females who smoke develop lung related problems. In a colony, 50 people were found to be smokers of which 30 are males. A person is selected at random from these 50 people and tested for lung related problems. Based on the given information, answer the following questions : (i) What is the probability that selected person is a female ? (ii) If a male person is selected, what is the probability that he will not be suffering from lung problems ? (iii)(a) A person selected at random is detected with lung complications. Find the probability that selected person is a female.",
    answer: "(i) 2/5 (ii) 83/100 (iii) 8/25",
    solutionSteps: ["[1 mark] (i) 30 males and 20 females among the 50 smokers, so P(F) = 20/50 = 2/5.", "[1 mark] (ii) P(L′/M) = 1 − P(L/M) = 1 − 170/1000 = 83/100.", "[1.5 marks] (iii)(a) P(M) = 3/5, P(F) = 2/5, P(L/M) = 17/100, P(L/F) = 12/100. By Bayes' theorem P(F/L) = (2/5 · 12/100)/((3/5 · 17/100) + (2/5 · 12/100)).", "[0.5 mark] = 24/75 = 8/25."],
    finalAnswer: "(i) 2/5 (ii) 83/100 (iii) 8/25",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Smoking increases the risk of lung problems. A study revealed that 170 in 1000 males who smoke develop lung complications, while 120 out of 1000 females who smoke develop lung related problems. In a colony, 50 people were found to be smokers of which 30 are males. A person is selected at random from these 50 people and tested for lung related problems. Based on the given information, answer the following questions : (i) What is the probability that selected person is a female ? (ii) If a male person is selected, what is the probability that he will not be suffering from lung problems ? (iii)(b) A person selected at random is not having lung problems, find the probability that the person is a male.",
    answer: "(i) 2/5 (ii) 83/100 (iii) 249/425",
    solutionSteps: ["[1 mark] (i) 30 males and 20 females among the 50 smokers, so P(F) = 20/50 = 2/5.", "[1 mark] (ii) P(L′/M) = 1 − P(L/M) = 1 − 170/1000 = 83/100.", "[1.5 marks] (iii)(b) P(L′/M) = 83/100, P(L′/F) = 88/100. By Bayes' theorem P(M/L′) = (3/5 · 83/100)/((3/5 · 83/100) + (2/5 · 88/100)).", "[0.5 mark] = 249/425."],
    finalAnswer: "(i) 2/5 (ii) 83/100 (iii) 249/425",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/2/1",
  },
];
