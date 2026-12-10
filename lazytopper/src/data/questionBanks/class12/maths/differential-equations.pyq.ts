// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Differential Equations
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2025, 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "Which of the following is not a homogeneous function of x and y ?",
    options: ["y² − xy", "x − 3y", "sin²(y/x) + y/x", "tan x − sec y"],
    answer: "tan x − sec y",
    solutionSteps: ["[1 mark] Replacing (x, y) by (λx, λy) multiplies y² − xy by λ², x − 3y by λ, and leaves sin²(y/x) + y/x unchanged (degree 0). tan x − sec y does not reduce to λⁿ times itself, so it is not homogeneous. Correct option: (d)."],
    finalAnswer: "(d) tan x − sec y",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2025-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The integrating factor of differential equation (x + 2y³) dy/dx = 2y is",
    options: ["e^(y²/2)", "1/√y", "1/y²", "e^(−1/y²)"],
    answer: "1/√y",
    solutionSteps: ["[1 mark] Rewrite as dx/dy − x/(2y) = y². The integrating factor is e^(∫ −1/(2y) dy) = e^(−(1/2) log y) = 1/√y. Correct option: (b)."],
    finalAnswer: "(b) 1/√y",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Remembering",
    questionText: "The integrating factor of differential equation R (dx/dy) + Px = Q where P, Q, R are functions of y is",
    options: ["e^(∫ (P/Q) dy)", "e^(∫ P dy)", "e^(∫ (P/R) dy)", "e^(∫ (P/R) dx)"],
    answer: "e^(∫ (P/R) dy)",
    solutionSteps: ["[1 mark] Dividing by R: dx/dy + (P/R)x = Q/R, a linear equation in x with coefficient P/R, so the integrating factor is e^(∫ (P/R) dy). Correct option: (c)."],
    finalAnswer: "(c) e^(∫ (P/R) dy)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "The order and degree of the differential equation d/dx(e^y) = 0 respectively are",
    options: ["0, 1", "1, 1", "2, 1", "1, not defined"],
    answer: "1, 1",
    solutionSteps: ["[1 mark] d/dx(e^y) = 0 means e^y (dy/dx) = 0. The highest order derivative is dy/dx, so the order is 1, and its power is 1, so the degree is 1. Correct option: (b)."],
    finalAnswer: "(b) 1, 1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-29a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the following differential equation : x² dy/dx = x² + xy + y²",
    answer: "tan⁻¹(y/x) = log|x| + C",
    solutionSteps: ["[0.5 mark] dy/dx = 1 + y/x + (y/x)², a homogeneous equation.", "[0.5 mark] Put y = vx, dy/dx = v + x dv/dx.", "[0.5 mark] x dv/dx = 1 + v², so dv/(1 + v²) = dx/x.", "[1 mark] Integrating: tan⁻¹v = log|x| + C.", "[0.5 mark] tan⁻¹(y/x) = log|x| + C."],
    finalAnswer: "tan⁻¹(y/x) = log|x| + C",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-29b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation xy dy/dx = (x + 2)(y + 2), given that y(1) = −1.",
    answer: "y − 2 log|y + 2| = x + 2 log|x| − 2",
    solutionSteps: ["[1 mark] Separate variables: (y/(y + 2)) dy = ((x + 2)/x) dx.", "[1.5 marks] ∫(1 − 2/(y + 2)) dy = ∫(1 + 2/x) dx ⟹ y − 2 log|y + 2| = x + 2 log|x| + C.", "[0.5 mark] y(1) = −1 gives C = −2, so y − 2 log|y + 2| = x + 2 log|x| − 2."],
    finalAnswer: "y − 2 log|y + 2| = x + 2 log|x| − 2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
