// C12-AUTHORED-3 ALG (11 Dec 2026): LazyTopper-authored Class 12 Maths questions, round 2 (SHAPE_PLAN_2.md Parts A, E, G), probability.
// Each row is written from scratch (own context, numbers and wording) and modelled on the official bank row in `shapedFrom` / `modelledOn`.
// Reference books (RD Sharma, Arihant and others) were used only for question TYPES; no text, numbers, story or figure is taken from them.
// Every number and answer was checked with sympy (authored3/ALG/verify). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_AUTHORED3: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-PRB-074",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A solar-panel installer in Jodhpur fits inverters of three brands, A, B and C. Brand A is used in 15% of its installations, brand B in 60% and brand C in 25%. Within the warranty period, 9% of brand A inverters fail, 4% of brand B inverters fail and 6% of brand C inverters fail. An installation is chosen at random. (i) Find the probability that its inverter fails within the warranty period. (ii) If the inverter of the chosen installation has failed within the warranty period, find the probability that it is of brand C.",
    "answer": "(i) 21/400 (ii) 2/7",
    "solutionSteps": [
      "[1 mark] Let E₁, E₂, E₃ be the events that the inverter is of brand A, B, C, and F the event that it fails within the warranty period. P(E₁) = 0.15, P(E₂) = 0.6, P(E₃) = 0.25.",
      "[1 mark] P(F|E₁) = 0.09, P(F|E₂) = 0.04, P(F|E₃) = 0.06.",
      "[1.5 marks] (i) By the theorem of total probability, P(F) = (0.15)(0.09) + (0.6)(0.04) + (0.25)(0.06) = 0.0135 + 0.024 + 0.015 = 0.0525 = 21/400.",
      "[1 mark] (ii) By Bayes' theorem, \\(P(E_3 \\mid F) = \\frac{P(E_3)\\,P(F \\mid E_3)}{P(F)} = \\frac{0.015}{0.0525}\\).",
      "[0.5 mark] P(E₃|F) = 2/7."
    ],
    "finalAnswer": "(i) 21/400 (ii) 2/7",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-5-1-35a",
    "modelledOn": "C12M-PYQ-2023-65-5-1-35a"
  },
  {
    "id": "C12M-LT-PRB-075",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A call centre has three teams, T₁, T₂ and T₃, which handle 10%, 55% and 35% of the complaints it receives. Of the complaints handled by T₁, T₂ and T₃, 3%, 6% and 9% respectively remain unresolved after a week. (i) Find the probability that a complaint chosen at random remains unresolved after a week. (ii) A complaint chosen at random is found to be unresolved after a week. Find the probability that it was handled by team T₂.",
    "answer": "(i) 27/400 (ii) 22/45",
    "solutionSteps": [
      "[1 mark] Let E₁, E₂, E₃ be the events that the complaint is handled by T₁, T₂, T₃, and U the event that it remains unresolved. P(E₁) = 0.1, P(E₂) = 0.55, P(E₃) = 0.35.",
      "[1 mark] P(U|E₁) = 0.03, P(U|E₂) = 0.06, P(U|E₃) = 0.09.",
      "[1.5 marks] (i) P(U) = (0.1)(0.03) + (0.55)(0.06) + (0.35)(0.09) = 0.003 + 0.033 + 0.0315 = 0.0675 = 27/400.",
      "[1 mark] (ii) By Bayes' theorem, \\(P(E_2 \\mid U) = \\frac{P(E_2)\\,P(U \\mid E_2)}{P(U)} = \\frac{0.033}{0.0675}\\).",
      "[0.5 mark] P(E₂|U) = 22/45."
    ],
    "finalAnswer": "(i) 27/400 (ii) 22/45",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-5-1-35a",
    "modelledOn": "C12M-PYQ-2023-65-5-1-35a"
  },
  {
    "id": "C12M-LT-PRB-076",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A dairy cooperative in Anand collects milk from three villages, P, Q and R, in the ratio 60% : 25% : 15%. A sample of milk from village P fails the quality test with probability 0.07, from village Q with probability 0.08 and from village R with probability 0.12. A sample is chosen at random from the day's collection. (i) Find the probability that it fails the quality test. (ii) If the sample fails the test, find the probability that it came from village R.",
    "answer": "(i) 0.08 (ii) 9/40",
    "solutionSteps": [
      "[1 mark] Let E₁, E₂, E₃ be the events that the sample is from P, Q, R, and F the event that it fails the test. P(E₁) = 0.6, P(E₂) = 0.25, P(E₃) = 0.15.",
      "[1 mark] P(F|E₁) = 0.07, P(F|E₂) = 0.08, P(F|E₃) = 0.12.",
      "[1.5 marks] (i) P(F) = (0.6)(0.07) + (0.25)(0.08) + (0.15)(0.12) = 0.042 + 0.020 + 0.018 = 0.08.",
      "[1 mark] (ii) By Bayes' theorem, \\(P(E_3 \\mid F) = \\frac{P(E_3)\\,P(F \\mid E_3)}{P(F)} = \\frac{0.018}{0.08}\\).",
      "[0.5 mark] P(E₃|F) = 9/40."
    ],
    "finalAnswer": "(i) 0.08 (ii) 9/40",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-5-1-35a",
    "modelledOn": "C12M-PYQ-2023-65-5-1-35a"
  },
  {
    "id": "C12M-LT-PRB-077",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Hard",
    "bloomSkill": "Applying",
    "questionText": "In a district, 10% of the people screened for a certain infection have it. A screening test gives a positive result for 90% of the people who have the infection and, wrongly, for 20% of the people who do not. When the test is done twice on the same person, the two results are independent of each other given whether the person has the infection or not. (i) A person is tested once, and the result is positive. Find the probability that the person has the infection. (ii) A person is tested twice, and both results are positive. Find the probability that the person has the infection.",
    "answer": "(i) 1/3 (ii) 9/13",
    "solutionSteps": [
      "[1 mark] Let E₁: the person has the infection, E₂: the person does not, T: a test is positive. P(E₁) = 0.1, P(E₂) = 0.9, P(T|E₁) = 0.9, P(T|E₂) = 0.2.",
      "[1.5 marks] (i) P(T) = (0.1)(0.9) + (0.9)(0.2) = 0.09 + 0.18 = 0.27, so \\(P(E_1 \\mid T) = \\frac{0.09}{0.27} = \\frac{1}{3}\\).",
      "[1 mark] (ii) Let W: both tests positive. By independence given the status, P(W|E₁) = (0.9)² = 0.81 and P(W|E₂) = (0.2)² = 0.04.",
      "[1 mark] P(W) = (0.1)(0.81) + (0.9)(0.04) = 0.081 + 0.036 = 0.117.",
      "[0.5 mark] \\(P(E_1 \\mid W) = \\frac{0.081}{0.117} = \\frac{9}{13}\\)."
    ],
    "finalAnswer": "(i) 1/3 (ii) 9/13",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-5-1-35a",
    "modelledOn": "C12M-PYQ-2023-65-5-1-35a"
  },
  {
    "id": "C12M-LT-PRB-078",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Box I contains 3 red and 2 white balls, and box II contains 2 red and 4 white balls. A die is thrown: if it shows 1 or 2, box I is chosen; otherwise box II is chosen. Two balls are then drawn one after the other, without replacement, from the chosen box. (i) Find the probability that both balls drawn are red. (ii) Given that both balls drawn are red, find the probability that they came from box I.",
    "answer": "(i) 13/90 (ii) 9/13",
    "solutionSteps": [
      "[1 mark] Let E₁: box I is chosen, E₂: box II is chosen, and W: both balls are red. P(E₁) = 2/6 = 1/3, P(E₂) = 4/6 = 2/3.",
      "[1.5 marks] P(W|E₁) = (3/5)(2/4) = 3/10 and P(W|E₂) = (2/6)(1/5) = 1/15.",
      "[1 mark] (i) P(W) = (1/3)(3/10) + (2/3)(1/15) = 1/10 + 2/45 = 13/90.",
      "[1 mark] (ii) By Bayes' theorem, \\(P(E_1 \\mid W) = \\frac{P(E_1)\\,P(W \\mid E_1)}{P(W)} = \\frac{1/10}{13/90}\\).",
      "[0.5 mark] P(E₁|W) = 9/13."
    ],
    "finalAnswer": "(i) 13/90 (ii) 9/13",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-5-1-35a",
    "modelledOn": "C12M-PYQ-2023-65-5-1-35a"
  },
  {
    "id": "C12M-LT-PRB-079",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Riya and Sameer play a board game in which they take turns to throw a pair of dice, Riya throwing first. The first player to throw a total of 9 wins the game. Find the probability that Riya wins and the probability that Sameer wins.",
    "answer": "Riya 9/17, Sameer 8/17",
    "solutionSteps": [
      "[1 mark] A total of 9 comes from (3, 6), (4, 5), (5, 4), (6, 3), so for each throw P(total 9) = 4/36 = 1/9 and P(not 9) = 8/9.",
      "[1 mark] Riya wins on throw 1, 3, 5, …: P(Riya wins) = 1/9 + (8/9)²(1/9) + (8/9)⁴(1/9) + …, an infinite G.P. with first term 1/9 and common ratio 64/81.",
      "[1 mark] P(Riya wins) = (1/9)/(1 − 64/81) = (1/9)(81/17) = 9/17, and P(Sameer wins) = 1 − 9/17 = 8/17."
    ],
    "finalAnswer": "Riya 9/17, Sameer 8/17",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-2-1-30b",
    "modelledOn": "C12M-PYQ-2023-65-2-1-30b"
  },
  {
    "id": "C12M-LT-PRB-080",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "In an archery contest, Arjun and Bhim shoot at a target alternately, Arjun shooting first. Each arrow of Arjun hits the target with probability 1/3, and each arrow of Bhim with probability 1/4, independently of all other arrows. The first to hit the target wins. Find the probability that Arjun wins and the probability that Bhim wins.",
    "answer": "Arjun 2/3, Bhim 1/3",
    "solutionSteps": [
      "[1 mark] Arjun wins on his first shot, or after both miss once, or after both miss twice, and so on. Both missing in one round has probability (2/3)(3/4) = 1/2.",
      "[1 mark] P(Arjun wins) = 1/3 + (1/2)(1/3) + (1/2)²(1/3) + …, an infinite G.P. with first term 1/3 and common ratio 1/2.",
      "[1 mark] P(Arjun wins) = (1/3)/(1 − 1/2) = 2/3, and P(Bhim wins) = 1 − 2/3 = 1/3."
    ],
    "finalAnswer": "Arjun 2/3, Bhim 1/3",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-2-1-30b",
    "modelledOn": "C12M-PYQ-2023-65-2-1-30b"
  },
  {
    "id": "C12M-LT-PRB-081",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Nisha and Meera take turns at a basketball free throw, Nisha going first. Each throw of Nisha scores with probability 1/2 and each throw of Meera with probability 2/5, independently. The first to score wins. Find the probability that Meera wins, and the probability that the game is over within the first three throws.",
    "answer": "P(Meera wins) = 2/7; P(game over within three throws) = 17/20",
    "solutionSteps": [
      "[1 mark] One full round with no score has probability (1/2)(3/5) = 3/10. Meera wins in round k with probability \\(\\left(\\frac{3}{10}\\right)^{k-1} \\cdot \\frac{1}{2} \\cdot \\frac{2}{5} = \\left(\\frac{3}{10}\\right)^{k-1} \\cdot \\frac{1}{5}\\).",
      "[1 mark] P(Meera wins) = (1/5)/(1 − 3/10) = (1/5)(10/7) = 2/7.",
      "[1 mark] The game lasts beyond three throws only if Nisha, Meera and Nisha all miss: (1/2)(3/5)(1/2) = 3/20. So P(over within three throws) = 1 − 3/20 = 17/20."
    ],
    "finalAnswer": "P(Meera wins) = 2/7; P(game over within three throws) = 17/20",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-2-1-30b",
    "modelledOn": "C12M-PYQ-2023-65-2-1-30b"
  },
  {
    "id": "C12M-LT-PRB-082",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If E and F are mutually exclusive events with P(E) = 0.35 and P(F) = 0.2, then E and F are not independent.\nReason (R): Two events with non-zero probabilities cannot be both mutually exclusive and independent.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] P(E ∩ F) = 0 while P(E)P(F) = 0.07 ≠ 0, so E and F are not independent: Assertion (A) is true. Reason (R) is true (independence would force P(E)P(F) = 0), and it is exactly the reason. Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-3-18",
    "modelledOn": "C12M-PYQ-2026-65-7-3-18"
  },
  {
    "id": "C12M-LT-PRB-083",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If E and F are independent events with P(E) = 0.5 and P(F) = 0.4, then P(E ∪ F) = 0.9.\nReason (R): For independent events E and F, P(E ∩ F) = P(E) P(F).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] P(E ∩ F) = 0.5 × 0.4 = 0.2, so P(E ∪ F) = 0.5 + 0.4 − 0.2 = 0.7, not 0.9. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-3-18",
    "modelledOn": "C12M-PYQ-2026-65-7-3-18"
  },
  {
    "id": "C12M-LT-PRB-084",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If P(E) = 0 for an event E, then E and any event F are independent.\nReason (R): Two mutually exclusive events are never independent.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] If P(E) = 0 then P(E ∩ F) = 0 = P(E)P(F), so Assertion (A) is true. Reason (R) fails at this edge case: such an E is mutually exclusive with F = E′ and also independent of it. Reason (R) holds only when both probabilities are non-zero, so as stated it is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-3-18",
    "modelledOn": "C12M-PYQ-2026-65-7-3-18"
  },
  {
    "id": "C12M-LT-PRB-085",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "In a quiz app, 70% of the players clear round 1. Of the players who clear round 1, 40% also clear round 2. What is the probability that a player chosen at random clears both rounds?",
    "options": [
      "0.28",
      "0.3",
      "0.4",
      "0.42"
    ],
    "answer": "0.28",
    "solutionSteps": [
      "[1 mark] P(clears both) = P(clears round 1) × P(clears round 2 | cleared round 1) = 0.7 × 0.4 = 0.28. Option (D), 0.42 = 0.7 × 0.6, is the probability of clearing round 1 but not round 2. Correct option: (A)."
    ],
    "finalAnswer": "(A) 0.28",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-086",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "In a survey of 200 students of a school, 120 like cricket, and 45 of these 120 also like chess. A student chosen at random from the 200 is found to like cricket. The probability that the student also likes chess is",
    "options": [
      "5/8",
      "3/8",
      "9/40",
      "3/5"
    ],
    "answer": "3/8",
    "solutionSteps": [
      "[1 mark] Given that the student likes cricket, the sample space shrinks to the 120 cricket fans, of whom 45 like chess: 45/120 = 3/8. Option (C) is P(cricket and chess) = 45/200, and option (A) is P(not chess | cricket) = 75/120. Correct option: (B)."
    ],
    "finalAnswer": "(B) 3/8",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-087",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "On a day, the probability of rain is 0.3. A school bus is late with probability 0.6 on a rainy day and 0.1 on a day without rain. The probability that the bus is late on that day is",
    "options": [
      "0.7",
      "0.18",
      "0.21",
      "0.25"
    ],
    "answer": "0.25",
    "solutionSteps": [
      "[1 mark] By the theorem of total probability, P(late) = (0.3)(0.6) + (0.7)(0.1) = 0.18 + 0.07 = 0.25. Correct option: (D)."
    ],
    "finalAnswer": "(D) 0.25",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-088",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A bank app sends a two-digit one-time password in which each digit is chosen at random from 0 to 9, independently of the other. The probability that both digits are even is",
    "options": [
      "1/2",
      "1/4",
      "1/5",
      "4/25"
    ],
    "answer": "1/4",
    "solutionSteps": [
      "[1 mark] Five of the ten digits (0, 2, 4, 6, 8) are even, so each digit is even with probability 1/2; by independence, P(both even) = 1/2 × 1/2 = 1/4. Correct option: (B)."
    ],
    "finalAnswer": "(B) 1/4",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-089",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "In a town, 5% of the people have a certain condition. A screening test is positive for 90% of the people with the condition and for 8% of the people without it. The probability that a person chosen at random tests positive is",
    "options": [
      "0.076",
      "0.98",
      "0.045",
      "0.121"
    ],
    "answer": "0.121",
    "solutionSteps": [
      "[1 mark] P(positive) = (0.05)(0.9) + (0.95)(0.08) = 0.045 + 0.076 = 0.121. Correct option: (D)."
    ],
    "finalAnswer": "(D) 0.121",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-090",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "During a fever season, 2% of the patients visiting a clinic have dengue. A rapid test is positive for 95% of the patients who have dengue and for 10% of those who do not. A patient's test is positive. The probability that the patient has dengue is",
    "options": [
      "1/50",
      "98/117",
      "19/117",
      "19/20"
    ],
    "answer": "19/117",
    "solutionSteps": [
      "[1 mark] P(positive) = (0.02)(0.95) + (0.98)(0.1) = 0.019 + 0.098 = 0.117, so by Bayes' theorem P(dengue | positive) = 0.019/0.117 = 19/117. Correct option: (C)."
    ],
    "finalAnswer": "(C) 19/117",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-091",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Of the e-mails reaching an inbox, 30% are spam. A filter flags 90% of the spam e-mails and also flags 5% of the genuine e-mails. An e-mail is flagged. The probability that it is spam is",
    "options": [
      "9/10",
      "7/61",
      "54/61",
      "27/100"
    ],
    "answer": "54/61",
    "solutionSteps": [
      "[1 mark] P(flagged) = (0.3)(0.9) + (0.7)(0.05) = 0.27 + 0.035 = 0.305, so P(spam | flagged) = 0.27/0.305 = 54/61. Correct option: (C)."
    ],
    "finalAnswer": "(C) 54/61",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-092",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "In a penalty shoot-out, two players take one penalty each. They score with probabilities 0.8 and 0.7 respectively, independently of each other. The probability that exactly one of the two penalties is scored is",
    "options": [
      "0.38",
      "0.94",
      "0.56",
      "0.06"
    ],
    "answer": "0.38",
    "solutionSteps": [
      "[1 mark] P(exactly one) = (0.8)(0.3) + (0.2)(0.7) = 0.24 + 0.14 = 0.38. Correct option: (A)."
    ],
    "finalAnswer": "(A) 0.38",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-093",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A survey of 150 commuters records their mode of travel and whether they reached late on a given day: by bus, 20 late and 40 on time; by metro, 9 late and 81 on time. A commuter chosen at random travelled by bus. The probability that this commuter reached late is",
    "options": [
      "2/15",
      "29/150",
      "20/29",
      "1/3"
    ],
    "answer": "1/3",
    "solutionSteps": [
      "[1 mark] Given that the commuter travelled by bus, the sample space is the 60 bus commuters, of whom 20 were late: 20/60 = 1/3. Option (C) is P(bus | late). Correct option: (D)."
    ],
    "finalAnswer": "(D) 1/3",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-094",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "In a lucky draw, 3 of the 10 tickets in a box carry prizes. Two tickets are drawn one after the other without replacement. The probability that both tickets drawn carry prizes is",
    "options": [
      "2/9",
      "3/10",
      "1/15",
      "9/100"
    ],
    "answer": "1/15",
    "solutionSteps": [
      "[1 mark] By the multiplication theorem, P(both win) = (3/10)(2/9) = 6/90 = 1/15. Option (D) treats the draws as made with replacement. Correct option: (C)."
    ],
    "finalAnswer": "(C) 1/15",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-095",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A smart lock opens only if both of its two sensors work. The sensors work independently with probabilities 0.95 and 0.9. The probability that the lock opens is",
    "options": [
      "0.855",
      "0.925",
      "0.995",
      "0.145"
    ],
    "answer": "0.855",
    "solutionSteps": [
      "[1 mark] Both sensors must work: P = 0.95 × 0.9 = 0.855. Option (C) is the probability that at least one works. Correct option: (A)."
    ],
    "finalAnswer": "(A) 0.855",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-096",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A lift has two alarm systems that work independently. The first works with probability 0.9. The probability that at least one of the two works is 0.98. The probability that the second system works is",
    "options": [
      "0.2",
      "0.88",
      "0.98",
      "0.8"
    ],
    "answer": "0.8",
    "solutionSteps": [
      "[1 mark] P(at least one works) = 1 − P(both fail) = 1 − (0.1)(1 − p) = 0.98, so (0.1)(1 − p) = 0.02, 1 − p = 0.2 and p = 0.8. Correct option: (D)."
    ],
    "finalAnswer": "(D) 0.8",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-097",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A food-delivery app sends 60% of its orders through restaurant X and 40% through restaurant Y. Orders from X are late with probability 0.1 and orders from Y with probability 0.25. An order arrived on time. The probability that it came from restaurant Y is",
    "options": [
      "5/8",
      "5/14",
      "2/5",
      "9/14"
    ],
    "answer": "5/14",
    "solutionSteps": [
      "[1 mark] P(on time) = (0.6)(0.9) + (0.4)(0.75) = 0.54 + 0.30 = 0.84, so P(Y | on time) = 0.30/0.84 = 5/14. Option (A) is P(Y | late). Correct option: (B)."
    ],
    "finalAnswer": "(B) 5/14",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-115",
    "modelledOn": "C12M-CBSEQB-115"
  },
  {
    "id": "C12M-LT-PRB-098",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): A fair die is thrown. The probability that the number shown is greater than 4, given that it is even, is 1/3.\nReason (R): For events E and F with P(F) ≠ 0, P(E|F) = P(E ∩ F)/P(F).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] With F = {2, 4, 6} and E ∩ F = {6}, Reason (R) gives P(E|F) = (1/6)/(3/6) = 1/3. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-099",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): A fair die is thrown. The probability that the number shown is odd, given that it is prime, is 2/3.\nReason (R): For any two events E and F with non-zero probabilities, P(E|F) = P(F|E).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] Of the primes 2, 3, 5, two are odd, so the probability is 2/3 and Assertion (A) is true. Reason (R) is false: here P(prime | odd) = 2/3 too, but with E = {6} and F = {2, 4, 6}, P(E|F) = 1/3 while P(F|E) = 1. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-100",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For any events E and F with P(F) > 0, P(E|F) ≤ P(E).\nReason (R): For any events E and F with P(F) > 0, 0 ≤ P(E|F) ≤ 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Assertion (A) is false: for a die, E = {6} and F = {2, 4, 6} give P(E|F) = 1/3 > 1/6 = P(E). Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-101",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If P(F) > 0, then P(E|F) + P(E′|F) = 1.\nReason (R): If P(F) > 0, then P(E|F) ≥ P(E ∩ F).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] E ∩ F and E′ ∩ F are disjoint with union F, so P(E|F) + P(E′|F) = P(F)/P(F) = 1: Assertion (A) is true. Reason (R) is true, because P(E|F) = P(E ∩ F)/P(F) and 0 < P(F) ≤ 1; but it is an inequality about E alone and does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-102",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Two fair coins are tossed. If E is the event that the first coin shows a head and F the event that the second coin shows a head, then E and F are independent.\nReason (R): Events E and F are independent if and only if P(E ∩ F) = P(E) P(F).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] P(E) = P(F) = 1/2 and P(E ∩ F) = P(HH) = 1/4 = P(E)P(F), so by Reason (R) the events are independent. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-103",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): A fair die is thrown. If E is the event that the number shown is at least 3 and F the event that it is odd, then E and F are not independent.\nReason (R): For events E and F with P(F) > 0, E and F are independent if and only if P(E|F) = P(E).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] E = {3, 4, 5, 6}, F = {1, 3, 5} and E ∩ F = {3, 5}, so P(E|F) = 2/3 = P(E): E and F are independent, and Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-104",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If E and F are independent events, then E and F′ are also independent.\nReason (R): If E and F are independent and P(F) > 0, then P(E|F) = P(E).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] P(E ∩ F′) = P(E) − P(E ∩ F) = P(E) − P(E)P(F) = P(E)P(F′), so Assertion (A) is true. Reason (R) is true, but it is about conditioning on F, while Assertion (A) needs the product rule for E and F′, so Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-105",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If E and F are independent events with P(E) = 0.7 and P(F) = 0.4, then the probability that neither E nor F occurs is 0.18.\nReason (R): If E and F are independent events, then E′ and F′ are also independent.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By Reason (R), P(E′ ∩ F′) = P(E′)P(F′) = (0.3)(0.6) = 0.18. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-106",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If P(E) = 0.4, P(F) = 0.5 and P(E ∪ F) = 0.7, then E and F are independent.\nReason (R): If P(E ∩ F) = 0, then E and F are independent.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] P(E ∩ F) = 0.4 + 0.5 − 0.7 = 0.2 = (0.4)(0.5), so Assertion (A) is true. Reason (R) is false: for a die, E = {1} and F = {2} have P(E ∩ F) = 0 but P(E)P(F) = 1/36 ≠ 0. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-107",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Two events E and F with P(E) = 0.6 and P(F) = 0.5 can be mutually exclusive.\nReason (R): For any two events E and F, P(E ∪ F) ≤ 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] If E and F were mutually exclusive, the addition rule would give P(E ∪ F) = 0.6 + 0.5 = 1.1, which breaks Reason (R). So Assertion (A) is false, and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-108",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): A bag contains 3 red and 2 blue balls. Two balls are drawn one after the other without replacement. The probability that both are red is 3/10.\nReason (R): When balls are drawn one after the other with replacement, the results of the draws are independent.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] P(both red) = (3/5)(2/4) = 3/10, so Assertion (A) is true. Reason (R) is true, but the draws in Assertion (A) are without replacement, so Reason (R) does not explain it. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-109",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): A box contains 5 good and 3 defective fuses. Two fuses are taken out one after the other without replacement. The probability that both are defective is 3/28.\nReason (R): If the first fuse were put back before the second draw, the probability that both are defective would be 9/64.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By the multiplication theorem, P(both defective) = (3/8)(2/7) = 6/56 = 3/28, so Assertion (A) is true. With replacement the probability would be (3/8)(3/8) = 9/64, so Reason (R) is true; but it describes a different experiment and does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-110",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Two cards are drawn one after the other without replacement from a well-shuffled pack of 52 cards. The probability that both are aces is 1/221.\nReason (R): Draws made one after the other without replacement are independent of each other.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] P(both aces) = (4/52)(3/51) = 12/2652 = 1/221, so Assertion (A) is true. Reason (R) is false: after one ace is removed, the second draw has probability 3/51, not 4/52, so the draws are dependent. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-111",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Bag I contains 2 red and 3 black balls and bag II contains 4 red and 1 black ball. A bag is chosen at random and a ball is drawn from it. The probability that the ball is red is 3/5.\nReason (R): If E₁ and E₂ form a partition of the sample space with P(E₁), P(E₂) > 0, then for any event H, P(H) = P(E₁)P(H|E₁) + P(E₂)P(H|E₂).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By the theorem of total probability in Reason (R), P(red) = (1/2)(2/5) + (1/2)(4/5) = 3/5. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-112",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Total probability and Bayes' theorem",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Of two bags, the first holds 1 red and 3 black balls and the second holds 3 red and 1 black ball. One bag is picked at random and a ball taken from it is red. Then the probability that the first bag was picked is 1/2.\nReason (R): If E₁, E₂ form a partition of the sample space and P(H) > 0, then P(E₁|H) = P(E₁)P(H|E₁)/[P(E₁)P(H|E₁) + P(E₂)P(H|E₂)].",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] By Bayes' theorem in Reason (R), P(first | red) = (1/2)(1/4)/[(1/2)(1/4) + (1/2)(3/4)] = 1/4, not 1/2. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-113",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If P(E) = 0.3, P(F) = 0.8 and P(E ∩ F) = 0.24, then P(E|F) = P(E).\nReason (R): P(E|F) is defined only when P(F) ≠ 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] P(E|F) = 0.24/0.8 = 0.3 = P(E), so Assertion (A) is true. Reason (R) is true, but it only says when P(E|F) exists; the equality comes from P(E ∩ F) = P(E)P(F). Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-114",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If E ⊂ F and P(F) > 0, then P(E|F) = P(E)/P(F).\nReason (R): If E ⊂ F and P(E) > 0, then P(F|E) = P(F).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] E ⊂ F gives E ∩ F = E, so P(E|F) = P(E)/P(F): Assertion (A) is true. Also E ∩ F = E gives P(F|E) = P(E)/P(E) = 1, which differs from P(F) whenever P(F) < 1. Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-115",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If E and F are independent events with P(E) = 0.2 and P(F) = 0.75, then the probability that exactly one of them occurs is 0.65.\nReason (R): If E and F are independent, then E and F′ are independent, and so are E′ and F.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By Reason (R), P(E ∩ F′) = (0.2)(0.25) = 0.05 and P(E′ ∩ F) = (0.8)(0.75) = 0.6, so P(exactly one) = 0.05 + 0.6 = 0.65. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-116",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): A fair coin is tossed three times. The probability of getting at least one head is 1/8.\nReason (R): The probability of getting at least one head equals 1 − P(no head).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] By Reason (R), P(at least one head) = 1 − (1/2)³ = 7/8, not 1/8. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-117",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): A fair coin is tossed three times. The probability of getting three heads, given that at least two heads appear, is 1/4.\nReason (R): Given that at least two heads appear, the reduced sample space has three equally likely outcomes.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] Given at least two heads, the outcomes are HHT, HTH, THH and HHH, so the probability of HHH is 1/4: Assertion (A) is true. The reduced sample space has four outcomes, not three, so Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
  {
    "id": "C12M-LT-PRB-118",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-probability",
    "subtopic": "Conditional probability, multiplication theorem, independent events",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Three students try a puzzle independently, and solve it with probabilities 1/3, 1/4 and 1/5. The probability that the puzzle is solved is 3/5.\nReason (R): For any two events E and F, P(E ∪ F) ≤ P(E) + P(F).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] P(not solved) = (2/3)(3/4)(4/5) = 2/5, so P(solved) = 1 − 2/5 = 3/5: Assertion (A) is true. Reason (R) is true, but an inequality cannot give the exact value, so Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-19",
    "modelledOn": "C12M-PYQ-2026-19"
  },
];
