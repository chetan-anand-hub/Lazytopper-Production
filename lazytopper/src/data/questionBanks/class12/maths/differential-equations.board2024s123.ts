// Class 12 Maths — CBSE board-paper PYQs 2024, series 1-3 (sets 65/1/2, 65/1/3, 65/2/1-3, 65/3/1-3), chapter: differential-equations
// C12-BOARD-2024-S123. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2024S123: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-1-2-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The integrating factor of the differential equation x \\(\\frac{dy}{dx}\\) − y = x⁴ − 3x is :",
    options: ["x", "− x", "x⁻¹", "log (x⁻¹)"],
    answer: "x⁻¹",
    solutionSteps: ["[1 mark] Write \\(\\frac{dy}{dx}\\) − y/x = x³ − 3, so P = −1/x and IF = \\(e^{\\int -1/x dx}\\) = \\(e^{-\\log x}\\) = x⁻¹. Correct option: (C)."],
    finalAnswer: "x⁻¹",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2024-65-1-2-27", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation \\(\\frac{dy}{dx}\\) = (x² + y²)/(2xy).",
    answer: "x² − y² = Cx",
    solutionSteps: ["[1 mark] The equation is homogeneous: put y = vx, so \\(\\frac{dy}{dx}\\) = v + x \\(\\frac{dv}{dx}\\) and v + x \\(\\frac{dv}{dx}\\) = (1 + v²)/(2v).", "[0.5 mark] x \\(\\frac{dv}{dx}\\) = (1 − v²)/(2v).", "[0.5 mark] Separate variables: 2v/(1 − v²) dv = dx/x.", "[0.5 mark] Integrate: −log|1 − v²| = log|x| + log C, i.e. x(1 − v²) = C.", "[0.5 mark] Replace v = y/x: x(1 − y²/x²) = C, i.e. x² − y² = Cx."],
    finalAnswer: "x² − y² = Cx",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2024-65-1-3-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The solution of the differential equation \\(\\frac{dy}{dx}\\) = 1/(log y) is :",
    options: ["log y = x + c", "y log y − y = x + c", "log y − y = x + c", "y log y + y = x + c"],
    answer: "y log y − y = x + c",
    solutionSteps: ["[1 mark] Separate variables: log y dy = dx. Integrating, y log y − y = x + c. Correct option: (B)."],
    finalAnswer: "y log y − y = x + c",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2024-65-1-3-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Solve the following differential equation : (tan⁻¹ y − x) dy = (1 + y²) dx",
    answer: "x = tan⁻¹ y − 1 + C \\(e^{-\\tan ^{-1} y}\\)",
    solutionSteps: ["[1 mark] Rewrite as \\(\\frac{dx}{dy}\\) + x/(1 + y²) = (tan⁻¹ y)/(1 + y²), linear in x.", "[0.5 mark] IF = \\(e^{\\int dy/(1 + y^{2})}\\) = \\(e^{\\tan ^{-1} y}\\).", "[1 mark] x \\(e^{\\tan ^{-1} y}\\) = ∫ (tan⁻¹ y) \\(e^{\\tan ^{-1} y}\\)/(1 + y²) dy.", "[0.5 mark] = (tan⁻¹ y) \\(e^{\\tan ^{-1} y}\\) − \\(e^{\\tan ^{-1} y}\\) + C, i.e. x = tan⁻¹ y − 1 + C \\(e^{-\\tan ^{-1} y}\\)."],
    finalAnswer: "x = tan⁻¹ y − 1 + C \\(e^{-\\tan ^{-1} y}\\)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/3",
  },
];
