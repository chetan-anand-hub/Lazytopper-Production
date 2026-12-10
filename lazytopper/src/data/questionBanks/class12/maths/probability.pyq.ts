// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Probability
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A) : In an experiment of throwing an unbiased die, the probability of getting a prime number given that number appearing on the die being odd is 2/3. Reason (R) : For any two events A and B, P(A|B) = P(A ∪ B)/P(B)",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is true and Reason (R) is false.",
    solutionSteps: ["[1 mark] Given that the number is odd, the outcomes are {1, 3, 5}, of which 3 and 5 are prime, so the probability is 2/3 and A is true. The correct formula is P(A|B) = P(A ∩ B)/P(B), not P(A ∪ B)/P(B), so R is false. Correct option: (c)."],
    finalAnswer: "(c) Assertion (A) is true and Reason (R) is false.",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-31a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Out of two bags, bag I contains 3 red and 4 white balls and bag II contains 8 red and 6 white balls. A die is thrown. If it shows a number less than 3 then a ball is drawn at random from bag I, otherwise a ball is drawn at random from bag II. Find the probability that the ball drawn from one of the bags is a red ball.",
    answer: "11/21",
    solutionSteps: ["[0.5 mark] Let E₁: number on the die < 3, E₂: number ≥ 3, A: a red ball is drawn.", "[1 mark] P(E₁) = 2/6, P(A|E₁) = 3/7, P(E₂) = 4/6, P(A|E₂) = 8/14.", "[1 mark] P(A) = P(E₁)P(A|E₁) + P(E₂)P(A|E₂) = (2/6)(3/7) + (4/6)(8/14).", "[0.5 mark] = 11/21."],
    finalAnswer: "11/21",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-31b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "The probability of simultaneous occurrence of atleast one of the two events X and Y is a. If the probability that exactly one of the events X, Y occurs is b, prove that P(X′) + P(Y′) = 2 − 2a + b.",
    answer: "P(X′) + P(Y′) = 2 − 2a + b (proved).",
    solutionSteps: ["[0.5 mark] P(X ∪ Y) = a and P(X ∪ Y) − P(X ∩ Y) = b.", "[1 mark] Hence P(X ∩ Y) = a − b.", "[1 mark] P(X′) + P(Y′) = [1 − P(X)] + [1 − P(Y)] = 2 − [P(X) + P(Y)] = 2 − [P(X ∪ Y) + P(X ∩ Y)] = 2 − [a + (a − b)].", "[0.5 mark] = 2 − 2a + b."],
    finalAnswer: "P(X′) + P(Y′) = 2 − 2a + b (proved).",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-37a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "In an online jackpot, there is one first prize of ₹ 3,00,000, two second prizes of ₹ 2,00,000 each and three third prizes of ₹ 50,000 each. A total of 1,00,000 jackpot tickets each costing ₹ 100 were sold there by raising a fund of ₹ 1,00,00,000. Rohan bought one ticket. Based on given information, answer the following questions : (i) What are the possible amounts, the person can win ? (ii)(a) What is the probability that the person wins atleast ₹ 2,00,000 ? (iii) In another jackpot, Rohan also bought a ticket having a prize money of ₹ 5,00,000. The chances of winning the jackpot are 1 in 1,00,000. Find the probability that on exactly one of tickets he wins the jackpot.",
    answer: "(i) ₹ 3,00,000, ₹ 2,00,000, ₹ 50,000 (ii) 3/100000 (iii) 699988/10¹⁰ (the marking scheme's working)",
    solutionSteps: ["[1 mark] (i) ₹ 3,00,000, ₹ 2,00,000 or ₹ 50,000.", "[2 marks] (ii)(a) Required probability = 3/100000.", "[1 mark] (iii) P(exactly one ticket wins the jackpot) = P(wins first and loses second) + P(loses first and wins second) = (6/100000)(99999/100000) + (99994/100000)(1/100000) = 699988/10¹⁰."],
    finalAnswer: "(i) ₹ 3,00,000, ₹ 2,00,000, ₹ 50,000 (ii) 3/100000 (iii) 699988/10¹⁰ (the marking scheme's working)",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-37b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "In an online jackpot, there is one first prize of ₹ 3,00,000, two second prizes of ₹ 2,00,000 each and three third prizes of ₹ 50,000 each. A total of 1,00,000 jackpot tickets each costing ₹ 100 were sold there by raising a fund of ₹ 1,00,00,000. Rohan bought one ticket. Based on given information, answer the following questions : (i) What are the possible amounts, the person can win ? (ii)(b) What is the probability that the person does not win any amount ? (iii) In another jackpot, Rohan also bought a ticket having a prize money of ₹ 5,00,000. The chances of winning the jackpot are 1 in 1,00,000. Find the probability that on exactly one of tickets he wins the jackpot.",
    answer: "(i) ₹ 3,00,000, ₹ 2,00,000, ₹ 50,000 (ii) 99994/100000 (iii) 699988/10¹⁰ (the marking scheme's working)",
    solutionSteps: ["[1 mark] (i) ₹ 3,00,000, ₹ 2,00,000 or ₹ 50,000.", "[2 marks] (ii)(b) Required probability = 1 − 6/100000 = 99994/100000 (= 49997/50000).", "[1 mark] (iii) P(exactly one ticket wins the jackpot) = P(wins first and loses second) + P(loses first and wins second) = (6/100000)(99999/100000) + (99994/100000)(1/100000) = 699988/10¹⁰."],
    finalAnswer: "(i) ₹ 3,00,000, ₹ 2,00,000, ₹ 50,000 (ii) 99994/100000 (iii) 699988/10¹⁰ (the marking scheme's working)",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
