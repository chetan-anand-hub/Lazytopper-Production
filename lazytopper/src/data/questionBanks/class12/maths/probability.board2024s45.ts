// Class 12 Maths — CBSE board-paper PYQs 2024, question-paper series 4 (65/4/1-3) and series 5 (65/5/1-3), chapter: probability
// C12-BOARD-2024-S45. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); answers checked against the official marking scheme of the set.
// Deduped against every existing .pyq.ts / .board*.ts row and across sets; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2024S45: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-5-1-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A and B are events such that P(A/B) = P(B/A) ≠ 0, then :",
    options: ["A ⊂ B, but A ≠ B", "A = B", "A ∩ B = φ", "P(A) = P(B)"],
    answer: "P(A) = P(B)",
    solutionSteps: ["[1 mark] P(A ∩ B)/P(B) = P(A ∩ B)/P(A) with P(A ∩ B) ≠ 0 gives P(A) = P(B). Correct option: (d)."],
    finalAnswer: "(d) P(A) = P(B)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-1-38a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A departmental store sends bills to charge its customers once a month. Past experience shows that 70% of its customers pay their first month bill in time. The store also found that the customer who pays the bill in time has the probability of 0.8 of paying in time next month and the customer who doesn't pay in time has the probability of 0.4 of paying in time the next month. Based on the above information, answer the following questions : (i) Let E₁ and E₂ respectively denote the event of customer paying or not paying the first month bill in time. Find P(E₁), P(E₂). (ii) Let A denote the event of customer paying second month's bill in time, then find P(A|E₁) and P(A|E₂). (iii) Find the probability of customer paying second month's bill in time.",
    answer: "(i) 0.7, 0.3 (ii) 0.8, 0.4 (iii) 17/25",
    solutionSteps: ["[1 mark] (i) P(E₁) = 0.7 and P(E₂) = 0.3.", "[1 mark] (ii) P(A|E₁) = 0.8 and P(A|E₂) = 0.4.", "[2 marks] (iii) P(A) = P(E₁)P(A|E₁) + P(E₂)P(A|E₂) = 0.7 × 0.8 + 0.3 × 0.4 = 0.68 = 17/25."],
    finalAnswer: "(i) 0.7, 0.3 (ii) 0.8, 0.4 (iii) 17/25",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-1-38b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A departmental store sends bills to charge its customers once a month. Past experience shows that 70% of its customers pay their first month bill in time. The store also found that the customer who pays the bill in time has the probability of 0.8 of paying in time next month and the customer who doesn't pay in time has the probability of 0.4 of paying in time the next month. Based on the above information, answer the following questions : (i) Let E₁ and E₂ respectively denote the event of customer paying or not paying the first month bill in time. Find P(E₁), P(E₂). (ii) Let A denote the event of customer paying second month's bill in time, then find P(A|E₁) and P(A|E₂). (iii) Find the probability of customer paying first month's bill in time if it is found that customer has paid the second month's bill in time.",
    answer: "(i) 0.7, 0.3 (ii) 0.8, 0.4 (iii) 14/17",
    solutionSteps: ["[1 mark] (i) P(E₁) = 0.7 and P(E₂) = 0.3.", "[1 mark] (ii) P(A|E₁) = 0.8 and P(A|E₂) = 0.4.", "[2 marks] (iii) By Bayes' theorem, P(E₁|A) = (0.7 × 0.8)/(0.7 × 0.8 + 0.3 × 0.4) = 0.56/0.68 = 14/17."],
    finalAnswer: "(i) 0.7, 0.3 (ii) 0.8, 0.4 (iii) 14/17",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-2-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Bag I contains 3 red and 4 black balls, Bag II contains 5 red and 2 black balls. Two balls are transferred at random from Bag I to Bag II and then a ball is drawn at random from Bag II. Find the probability that the drawn ball is red in colour.",
    answer: "41/63",
    solutionSteps: ["[1 mark] E₁: both transferred balls red, E₂: both black, E₃: one red one black; P(E₁) = 1/7, P(E₂) = 2/7, P(E₃) = 4/7.", "[1 mark] Bag II then has 9 balls: P(A|E₁) = 7/9, P(A|E₂) = 5/9, P(A|E₃) = 6/9.", "[1 mark] P(A) = (1/7)(7/9) + (2/7)(5/9) + (4/7)(6/9) = 41/63."],
    finalAnswer: "41/63",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/2",
  },
];
