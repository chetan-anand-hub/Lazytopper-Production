// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Linear Programming
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_PYQ: CanonicalQuestion[] = [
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
