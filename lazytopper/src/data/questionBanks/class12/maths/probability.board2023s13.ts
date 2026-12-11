// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Probability
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-3-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Ashima can hit a target 2 out of 3 times. She tried to hit the target twice. The probability that she missed the target exactly once is",
    options: ["2/3", "1/3", "4/9", "1/9"],
    answer: "4/9",
    solutionSteps: ["[1 mark] P(hit) = 2/3, P(miss) = 1/3. Missing exactly once in two independent tries: (2/3)(1/3) + (1/3)(2/3) = 4/9. Correct option: (c)."],
    finalAnswer: "(c) 4/9",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2023-65-3-1-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If P(A ∩ B) = 1/8 and P(\\(\\bar{A}\\)) = 3/4, then P(B/A) is equal to :",
    options: ["1/2", "1/3", "1/6", "2/3"],
    answer: "1/2",
    solutionSteps: ["[1 mark] P(A) = 1 − 3/4 = 1/4, so P(B/A) = P(A ∩ B)/P(A) = (1/8)/(1/4) = 1/2. Correct option: (a)."],
    finalAnswer: "(a) 1/2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-1-31b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "There are two coins. One of them is a biased coin such that P(head) : P(tail) is 1 : 3 and the other coin is a fair coin. A coin is selected at random and tossed once. If the coin showed head, then find the probability that it is a biased coin.",
    answer: "1/3",
    solutionSteps: ["[0.5 mark] E₁ = biased coin selected, E₂ = fair coin selected: P(E₁) = P(E₂) = 1/2. A = head appears.", "[1 mark] P(A/E₁) = 1/4, P(A/E₂) = 1/2.", "[1.5 marks] Bayes: P(E₁/A) = (1/2 · 1/4)/(1/2 · 1/4 + 1/2 · 1/2) = (1/8)/(3/8) = 1/3."],
    finalAnswer: "1/3",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-3-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "X and Y are independent events such that P(X ∩ \\(\\bar{Y}\\)) = 2/5 and P(X) = 3/5. Then P(Y) is equal to :",
    options: ["2/3", "2/5", "1/3", "1/5"],
    answer: "1/3",
    solutionSteps: ["[1 mark] For independent events P(X ∩ \\(\\bar{Y}\\)) = P(X)(1 − P(Y)), so (3/5)(1 − P(Y)) = 2/5, giving 1 − P(Y) = 2/3 and P(Y) = 1/3. Correct option: (c)."],
    finalAnswer: "(c) 1/3",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/3",
  },
];
