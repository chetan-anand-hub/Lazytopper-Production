// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Linear Programming
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2025, 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The corner points of the feasible region in graphical representation of a L.P.P. are (2, 72), (15, 20) and (40, 15). If Z = 18x + 9y be the objective function, then",
    options: ["Z is maximum at (2, 72), minimum at (15, 20)", "Z is maximum at (15, 20) minimum at (40, 15)", "Z is maximum at (40, 15), minimum at (15, 20)", "Z is maximum at (40, 15), minimum at (2, 72)"],
    answer: "Z is maximum at (40, 15), minimum at (15, 20)",
    solutionSteps: ["[1 mark] Z(2, 72) = 36 + 648 = 684; Z(15, 20) = 270 + 180 = 450; Z(40, 15) = 720 + 135 = 855. So Z is maximum at (40, 15) and minimum at (15, 20). Correct option: (c)."],
    finalAnswer: "(c) Z is maximum at (40, 15), minimum at (15, 20)",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2025-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Remembering",
    questionText: "If the feasible region of a linear programming problem with objective function Z = ax + by, is bounded, then which of the following is correct ?",
    options: ["It will only have a maximum value.", "It will only have a minimum value.", "It will have both maximum and minimum values.", "It will have neither maximum nor minimum value."],
    answer: "It will have both maximum and minimum values.",
    solutionSteps: ["[1 mark] By the corner point theorem, if the feasible region is bounded, the objective function has both a maximum and a minimum value, attained at corner points. Correct option: (c)."],
    finalAnswer: "(c) It will have both maximum and minimum values.",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2025-27", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "Solve the following linear programming problem graphically : Maximise Z = x + 2y subject to the constraints : x − y ≥ 0, x − 2y ≥ −2, x ≥ 0, y ≥ 0",
    answer: "Z has no maximum value (the feasible region is unbounded and x + 2y > 6 meets it).",
    solutionSteps: ["[1.5 marks] Draw x − y = 0 and x − 2y = −2 with x, y ≥ 0 and shade the feasible region. It is unbounded, with corner points O(0, 0) and A(2, 2).", "[1 mark] Z(0, 0) = 0 and Z(2, 2) = 6.", "[0.5 mark] The feasible region is unbounded; the half-plane x + 2y > 6 has points in common with the feasible region, so Z has no maximum value."],
    finalAnswer: "Z has no maximum value (the feasible region is unbounded and x + 2y > 6 meets it).",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The feasible region of a linear programming problem with objective function Z = 5x + 7y is shown below : [figure] The maximum value of Z − minimum value of Z is",
    options: ["8", "29", "35", "43"],
    answer: "43",
    solutionSteps: ["[1 mark] The corner points of the feasible region are (0, 0), (0, 2), (3, 4) and (7, 0). Z = 0, 14, 43 and 35 respectively. Maximum Z = 43 and minimum Z = 0, so the required value is 43 − 0 = 43. Correct option: (d)."],
    finalAnswer: "(d) 43",
    requiresDiagram: true, diagramDescription: "Graph of a shaded feasible region in the first quadrant, a quadrilateral with corner points (0, 0), (0, 2), (3, 4) and (7, 0). x-axis marked 1 to 7, y-axis marked 1 and 2; the corner (3, 4) is labelled. Objective function Z = 5x + 7y.",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Remembering",
    questionText: "The degree of an objective function of a linear programming problem is",
    options: ["0", "1", "2", "Any natural number"],
    answer: "1",
    solutionSteps: ["[1 mark] The objective function of an LPP is a linear function of the decision variables, so its degree is 1. Correct option: (b)."],
    finalAnswer: "(b) 1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-30", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Minimize Z = 13x − 15y subject to the constraints x + y ≤ 7, 2x − 3y + 6 ≥ 0, x ≥ 0, y ≥ 0.",
    answer: "Minimum Z = −30 at (0, 2)",
    solutionSteps: ["[1.5 marks] Draw the lines x + y = 7 and 2x − 3y + 6 = 0 with x, y ≥ 0 and shade the feasible region, which has corner points (0, 0), (7, 0), (3, 4) and (0, 2).", "[1 mark] Z at (0, 0) = 0; (7, 0) = 91; (3, 4) = −21; (0, 2) = −30.", "[0.5 mark] The minimum value of Z is −30 at x = 0, y = 2."],
    finalAnswer: "Minimum Z = −30 at (0, 2)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
