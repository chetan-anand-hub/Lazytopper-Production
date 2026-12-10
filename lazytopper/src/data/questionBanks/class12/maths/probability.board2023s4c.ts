// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: probability
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The probability that A speaks the truth is 4/5 and that of B speaking the truth is 3/4. The probability that they contradict each other in stating the same fact is :",
    options: ["7/20", "1/5", "3/20", "4/5"],
    answer: "7/20",
    solutionSteps: ["[1 mark] P = (4/5)(1/4) + (1/5)(3/4) = 4/20 + 3/20 = 7/20. Correct option: (a)."],
    finalAnswer: "(a) 7/20",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-37a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A building contractor undertakes a job to construct 4 flats on a plot along with parking area. Due to strike the probability of many construction workers not being present for the job is 0·65. The probability that many are not present and still the work gets completed on time is 0·35. The probability that work will be completed on time when all workers are present is 0·80. Let E₁ : represent the event when many workers were not present for the job; E₂ : represent the event when all workers were present; and E : represent completing the construction work on time. Based on the above information, answer the following questions : (i) What is the probability that all the workers are present for the job ? (ii) What is the probability that construction will be completed on time ? (iii)(a) What is the probability that many workers are not present given that the construction work is completed on time ?",
    answer: "(i) 0·35 (ii) ≈ 0·51 (exactly 0·5075) (iii)(a) ≈ 0·45 (exactly 13/29)",
    solutionSteps: ["[1 mark] (i) P(E₂) = 1 − P(E₁) = 1 − 0·65 = 0·35.", "[1 mark] (ii) P(E) = P(E₁)P(E/E₁) + P(E₂)P(E/E₂) = 0·65 × 0·35 + 0·35 × 0·80 = 0·5075 ≈ 0·51.", "[2 marks] (iii)(a) P(E₁/E) = P(E₁)P(E/E₁)/P(E) = (0·65 × 0·35)/0·5075 = 13/29 ≈ 0·45."],
    finalAnswer: "(i) 0·35 (ii) ≈ 0·51 (exactly 0·5075) (iii)(a) ≈ 0·45 (exactly 13/29)",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-37b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A building contractor undertakes a job to construct 4 flats on a plot along with parking area. Due to strike the probability of many construction workers not being present for the job is 0·65. The probability that many are not present and still the work gets completed on time is 0·35. The probability that work will be completed on time when all workers are present is 0·80. Let E₁ : represent the event when many workers were not present for the job; E₂ : represent the event when all workers were present; and E : represent completing the construction work on time. Based on the above information, answer the following questions : (i) What is the probability that all the workers are present for the job ? (ii) What is the probability that construction will be completed on time ? (iii)(b) What is the probability that all workers were present given that the construction job was completed on time ?",
    answer: "(i) 0·35 (ii) ≈ 0·51 (exactly 0·5075) (iii)(b) ≈ 0·55 (exactly 16/29)",
    solutionSteps: ["[1 mark] (i) P(E₂) = 1 − P(E₁) = 1 − 0·65 = 0·35.", "[1 mark] (ii) P(E) = P(E₁)P(E/E₁) + P(E₂)P(E/E₂) = 0·65 × 0·35 + 0·35 × 0·80 = 0·5075 ≈ 0·51.", "[2 marks] (iii)(b) P(E₂/E) = P(E₂)P(E/E₂)/P(E) = (0·35 × 0·80)/0·5075 = 16/29 ≈ 0·55."],
    finalAnswer: "(i) 0·35 (ii) ≈ 0·51 (exactly 0·5075) (iii)(b) ≈ 0·55 (exactly 16/29)",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-2-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For two events A and B, if P(A) = 0·4, P(B) = 0·8 and P(B/A) = 0·6, then P(A ∪ B) is :",
    options: ["0·24", "0·3", "0·48", "0·96"],
    answer: "0·96",
    solutionSteps: ["[1 mark] P(A ∩ B) = P(A)P(B/A) = 0·4 × 0·6 = 0·24, so P(A ∪ B) = 0·4 + 0·8 − 0·24 = 0·96. Correct option: (d)."],
    finalAnswer: "(d) 0·96",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2023-65-4-3-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The events E and F are independent. If P(E) = 0·3 and P(E ∪ F) = 0·5, then P(E/F) − P(F/E) equals :",
    options: ["1/7", "2/7", "3/35", "1/70"],
    answer: "1/70",
    solutionSteps: ["[1 mark] By independence, 0·5 = 0·3 + P(F) − 0·3 P(F), so P(F) = 2/7. Then P(E/F) = P(E) = 3/10 and P(F/E) = P(F) = 2/7, and 3/10 − 2/7 = 1/70. Correct option: (d)."],
    finalAnswer: "(d) 1/70",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/3",
  },
];
