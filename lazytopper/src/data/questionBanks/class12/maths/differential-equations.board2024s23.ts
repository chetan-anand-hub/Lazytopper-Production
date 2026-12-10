// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: differential-equations
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The differential equation dy/dx = F(x, y) will not be a homogeneous differential equation, if F(x, y) is :",
    options: ["cos x − sin(y/x)", "y/x", "(x² + y²)/(xy)", "cos²(x/y)"],
    answer: "cos x − sin(y/x)",
    solutionSteps: ["[1 mark] A first-order equation is homogeneous if F(λx, λy) = F(x, y). Options (B), (C), (D) are functions of y/x (or x/y), so they are homogeneous, but cos x − sin(y/x) changes when x, y are scaled (cos λx ≠ cos x). Correct option: (A)."],
    finalAnswer: "cos x − sin(y/x)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "The degree of the differential equation (y″)² + (y′)³ = x sin(y′) is :",
    options: ["1", "2", "3", "not defined"],
    answer: "not defined",
    solutionSteps: ["[1 mark] The equation contains sin(y′), which is not a polynomial in y′, so its degree is not defined. Correct option: (D)."],
    finalAnswer: "not defined",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-28a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation given by 2xy + y² − 2x² dy/dx = 0; y = 2, when x = 1.",
    answer: "y = 2x/(1 − log|x|)",
    solutionSteps: ["[1 mark] dy/dx = (2xy + y²)/(2x²) = y/x + y²/(2x²), a homogeneous equation; put y = vx.", "[1 mark] x dv/dx = v²/2, so dv/v² = dx/(2x), giving −1/v = (1/2) log|x| + C, i.e. −x/y = (1/2) log|x| + C.", "[1 mark] y = 2 at x = 1 gives C = −1/2, so x/y = 1/2 − (1/2) log|x|, i.e. y = 2x/(1 − log|x|)."],
    finalAnswer: "y = 2x/(1 − log|x|)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-28b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation : y dx = (x + 2y²) dy",
    answer: "x = 2y² + Cy",
    solutionSteps: ["[1 mark] y dx = (x + 2y²) dy gives dx/dy − x/y = 2y, a linear equation in x.", "[1 mark] I.F. = e^(∫(−1/y) dy) = 1/y.", "[1 mark] x(1/y) = ∫ 2 dy = 2y + C, so x = 2y² + Cy."],
    finalAnswer: "x = 2y² + Cy",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
