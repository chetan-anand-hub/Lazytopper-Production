// Class 12 Maths — CBSE board-paper PYQs 2019, 2020 and 2024 compartment, chapter: Linear Programming
// C12-NIGHT-BOARD. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbseacademic.nic.in);
// 2024 compartment papers (65/S/1-3) have no published marking scheme: solved and verified by LazyTopper (rows flagged in the PR).
// Old-pattern mapping: 6-mark long answers -> 5-mark Section D; 4-mark -> 3-mark Section C (steps merged to fit; no marks invented).
// Notation as the existing 65/1/1 rows. ncertRef unset. pyqSet = first set (of those with a question paper) in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2019-65-2-3-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A company produces two types of goods, A and B, that require gold and silver. Each unit of type A requires 3 g of silver and 1 g of gold while that of type B requires 1 g of silver and 2 g of gold. The company can use at the most 9 g of silver and 8 g of gold. If each unit of type A brings a profit of ₹ 40 and that of type B ₹ 50, find the number of units of each type that the company should produce to maximize profit. Formulate the above LPP and solve it graphically and also find the maximum profit.",
    answer: "2 units of A and 3 units of B; maximum profit ₹ 230",
    solutionSteps: ["[1 mark] Let x units of A and y units of B. Maximize Z = 40x + 50y.", "[1 mark] Subject to 3x + y ≤ 9, x + 2y ≤ 8, x ≥ 0, y ≥ 0.", "[1 mark] Graph of the lines and the feasible region; corner points (0, 0), (3, 0), (2, 3), (0, 4).", "[1 mark] Z(0, 0) = 0, Z(3, 0) = 120, Z(2, 3) = 230, Z(0, 4) = 200.", "[1 mark] Maximum profit ₹ 230 when 2 units of A and 3 units of B are produced."],
    finalAnswer: "2 units of A and 3 units of B; maximum profit ₹ 230",
    isCompetencyBased: true, pyqYear: "2019", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2019-65-3-1-29", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "A company manufactures two types of novelty souvenirs made of plywood. Souvenirs of type A require 5 minutes each for cutting and 10 minutes each for assembling. Souvenirs of type B require 8 minutes each for cutting and 8 minutes each for assembling. There are 3 hours and 20 minutes available for cutting and 4 hours available for assembling. The profit is ₹ 50 each for type A and ₹ 60 each for type B souvenirs. How many souvenirs of each type should the company manufacture in order to maximize profit ? Formulate the above LPP and solve it graphically and also find the maximum profit.",
    answer: "8 of type A and 20 of type B; maximum profit ₹ 1600",
    solutionSteps: ["[1 mark] Let x type A and y type B. Maximize Z = 50x + 60y.", "[1 mark] Constraints: 5x + 8y ≤ 200, 10x + 8y ≤ 240, x ≥ 0, y ≥ 0.", "[1 mark] Corner points of the feasible region : O(0, 0), (24, 0), (8, 20), (0, 25).", "[1 mark] Z(0, 0) = 0, Z(24, 0) = 1200, Z(8, 20) = 1600, Z(0, 25) = 1500.", "[1 mark] Maximum profit ₹ 1600 when 8 souvenirs of type A and 20 of type B are made."],
    finalAnswer: "8 of type A and 20 of type B; maximum profit ₹ 1600",
    isCompetencyBased: true, pyqYear: "2019", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2019-65-4-1-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A dietician wishes to mix two types of food in such a way that the vitamin contents of the mixture contains at least 8 units of vitamin A and 10 units of vitamin C. Food I contains 2 units/kg of vitamin A and 1 unit/kg of vitamin C. It costs ₹ 50 per kg to produce food I. Food II contains 1 unit/kg of vitamin A and 2 units/kg of vitamin C and it costs ₹ 70 per kg to produce food II. Formulate this problem as a LPP to minimise the cost of a mixture that will produce the required diet. Also find the minimum cost.",
    answer: "Minimum cost ₹ 380 (2 kg of Food I, 4 kg of Food II)",
    solutionSteps: ["[1 mark] Let x kg of Food I and y kg of Food II. Minimise Z = 50x + 70y.", "[1 mark] Subject to 2x + y ≥ 8, x + 2y ≥ 10, x ≥ 0, y ≥ 0.", "[1 mark] Feasible region (unbounded) with corner points (0, 8), (2, 4), (10, 0).", "[1 mark] Z(0, 8) = 560, Z(2, 4) = 380, Z(10, 0) = 500.", "[1 mark] The open half-plane 50x + 70y < 380 has no point in common with the feasible region, so the minimum cost is ₹ 380 at x = 2 kg, y = 4 kg."],
    finalAnswer: "Minimum cost ₹ 380 (2 kg of Food I, 4 kg of Food II)",
    isCompetencyBased: true, pyqYear: "2019", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2019-65-4-3-29", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A manufacturer produces nuts and bolts. It takes 1 hour of work on machine A and 3 hours on machine B to produce a package of nuts. It takes 3 hours on machine A and 1 hour on machine B to produce a package of bolts. He earns a profit of ₹ 35 per package of nuts and ₹ 14 per package of bolts. How many packages of each should be produced each day so as to maximise his profit, if he operates each machine for atmost 12 hours a day ? Convert it into an LPP and solve graphically.",
    answer: "3 packages of nuts and 3 packages of bolts; maximum profit ₹ 147",
    solutionSteps: ["[1 mark] Let x packages of nuts and y packages of bolts. Maximise Z = 35x + 14y.", "[1 mark] Constraints: x + 3y ≤ 12, 3x + y ≤ 12, x ≥ 0, y ≥ 0.", "[1 mark] Feasible region with corner points (0, 0), (4, 0), (3, 3), (0, 4).", "[1 mark] Z(0, 0) = 0, Z(4, 0) = 140, Z(3, 3) = 147, Z(0, 4) = 56.", "[1 mark] Maximum profit ₹ 147 when 3 packages of nuts and 3 packages of bolts are produced."],
    finalAnswer: "3 packages of nuts and 3 packages of bolts; maximum profit ₹ 147",
    isCompetencyBased: true, pyqYear: "2019", pyqSet: "65/4/3",
  },
  { id: "C12M-PYQ-2019-65-5-1-26", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "A company manufactures two types of novelty souvenirs made of plywood. Souvenirs of type A require 5 minutes each for cutting and 10 minutes each for assembling. Souvenirs of type B require 8 minutes each for cutting and 8 minutes each for assembling. There are 3 hours 20 minutes available for cutting and 4 hours for assembling. The profit for type A souvenirs is ₹ 100 each and for type B souvenirs, profit is ₹ 120 each. How many souvenirs of each type should the company manufacture in order to maximise the profit ? Formulate the problem as a LPP and then solve it graphically.",
    answer: "8 of type A and 20 of type B; maximum profit ₹ 3200",
    solutionSteps: ["[1 mark] Let x type A and y type B. Maximise Z = 100x + 120y.", "[1 mark] Constraints: 5x + 8y ≤ 200, 10x + 8y ≤ 240, x ≥ 0, y ≥ 0.", "[1 mark] Corner points of the feasible region: (0, 0), (24, 0), (8, 20), (0, 25).", "[1 mark] Z(0, 0) = 0, Z(24, 0) = 2400, Z(8, 20) = 3200, Z(0, 25) = 3000.", "[1 mark] Maximum profit ₹ 3200 with 8 souvenirs of type A and 20 of type B."],
    finalAnswer: "8 of type A and 20 of type B; maximum profit ₹ 3200",
    isCompetencyBased: true, pyqYear: "2019", pyqSet: "65/5/1",
  },
];
