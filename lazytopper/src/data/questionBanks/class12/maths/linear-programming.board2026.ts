// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Linear Programming
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following Linear Programming Problem graphically : Maximise Z = 600x + 400y subject to the constraints x + 2y ≤ 12, 4x + 5y ≥ 20, 2x + y ≤ 12, x, y ≥ 0.",
    answer: "Maximum Z = 4000 at (4, 4)",
    solutionSteps: ["[3 marks] Diagram: on labelled x- and y-axes with a suitable scale, the lines x + 2y = 12 (through (12, 0) and (0, 6)), 4x + 5y = 20 (through (5, 0) and (0, 4)), 2x + y = 12 (through (6, 0) and (0, 12)) are drawn; the bounded feasible region (x, y ≥ 0) is shaded, with corner points A(4, 4), B(6, 0), C(5, 0), D(0, 4) and E(0, 6) marked.", "[1.5 marks] Z at A(4, 4) = 4000; B(6, 0) = 3600; C(5, 0) = 3000; D(0, 4) = 1600; E(0, 6) = 2400.", "[0.5 mark] The maximum value of Z is 4000 at the point (4, 4)."],
    finalAnswer: "Maximum Z = 4000 at (4, 4)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
