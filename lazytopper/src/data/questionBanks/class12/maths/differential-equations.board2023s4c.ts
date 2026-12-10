// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: differential-equations
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The integrating factor for solving the differential equation x dy/dx − y = 2x² is :",
    options: ["e^{−y}", "e^{−x}", "x", "1/x"],
    answer: "1/x",
    solutionSteps: ["[1 mark] Dividing by x: dy/dx − y/x = 2x, so IF = e^{∫(−1/x)dx} = e^{−log x} = 1/x. Correct option: (d)."],
    finalAnswer: "(d) 1/x",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "The order and degree (if defined) of the differential equation (d²y/dx²)² + (dy/dx)³ = x sin(dy/dx) respectively are :",
    options: ["2, 2", "1, 3", "2, 3", "2, degree not defined"],
    answer: "2, degree not defined",
    solutionSteps: ["[1 mark] The highest derivative is d²y/dx², so the order is 2; the equation is not a polynomial in the derivatives (sin of dy/dx), so the degree is not defined. Correct option: (d)."],
    finalAnswer: "(d) 2, degree not defined",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-29a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation dy/dx = (x + y)/x, y(1) = 0.",
    answer: "y = x log|x|",
    solutionSteps: ["[1 mark] dy/dx = 1 + y/x (homogeneous). Put y = vx: x dv/dx + v = 1 + v, so x dv/dx = 1.", "[1 mark] dv = dx/x gives v = log|x| + c, i.e. y = x log|x| + cx.", "[1 mark] y(1) = 0 gives c = 0, so y = x log|x|."],
    finalAnswer: "y = x log|x|",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-29b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation eˣ tan y dx + (1 − eˣ) sec²y dy = 0.",
    answer: "tan y = C(1 − eˣ)",
    solutionSteps: ["[1 mark] Separate the variables: (sec²y/tan y) dy = −(eˣ/(1 − eˣ)) dx.", "[1 mark] Integrate: log|tan y| = log|1 − eˣ| + log C.", "[1 mark] tan y = C(1 − eˣ)."],
    finalAnswer: "tan y = C(1 − eˣ)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
];
