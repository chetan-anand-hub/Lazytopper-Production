// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: linear-programming
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-29", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "A factory manufactures two types of screws A and B, each type requiring the use of two machines, an automatic and a hand-operated. It takes 4 minutes on the automatic and 6 minutes on the hand-operated machine to manufacture a packet of screws 'A', while it takes 6 minutes on the automatic and 3 minutes on the hand-operated machine to manufacture a packet of screws 'B'. Each machine is available for at most 4 hours on any day. The manufacturer can sell a packet of screws 'A' at a profit of 70 paise and screws 'B' at a profit of ₹ 1. Assuming that he can sell all the screws he manufactures, how many packets of each type should the factory owner produce in a day in order to maximize his profit? Formulate the above LPP and solve it graphically and find the maximum profit.",
    answer: "30 packets of A and 20 packets of B; maximum profit ₹ 41",
    solutionSteps: ["[1 mark] Let x packets of A and y packets of B be made daily. Maximise Z = 0·7x + y.", "[1 mark] Subject to 4x + 6y ≤ 240 (i.e. 2x + 3y ≤ 120), 6x + 3y ≤ 240 (i.e. 2x + y ≤ 80), x ≥ 0, y ≥ 0.", "[2 marks] Draw the graph: the feasible region has corner points O(0, 0), A(0, 40), B(30, 20) and C(40, 0).", "[1 mark] Z(0, 0) = 0, Z(0, 40) = 40, Z(40, 0) = 28, Z(30, 20) = 41; the maximum profit is ₹ 41 at x = 30, y = 20."],
    finalAnswer: "30 packets of A and 20 packets of B; maximum profit ₹ 41",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
