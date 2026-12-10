// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Differential Equations
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-1-2-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The order and degree of the differential equation : d/dx (sin y) = y² respectively are",
    options: ["1, 1", "2, 1", "2, 2", "1, 2"],
    answer: "1, 1",
    solutionSteps: ["[1 mark] d/dx (sin y) = cos y · dy/dx, so the equation is cos y · dy/dx = y². It contains only the first derivative, raised to power 1, so order = 1 and degree = 1. Correct option: (a)."],
    finalAnswer: "(a) 1, 1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-2-27a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation : y² dx + (x² − xy + y²) dy = 0",
    answer: "tan⁻¹(x/y) = −log|y| + C",
    solutionSteps: ["[0.5 mark] dx/dy = −(x/y)² + x/y − 1, a homogeneous equation.", "[0.5 mark] Put x = vy, so dx/dy = v + y dv/dy.", "[0.5 mark] The equation becomes y dv/dy = −1 − v².", "[1 mark] Separating variables, ∫ dv/(1 + v²) = −∫ dy/y, so tan⁻¹ v = −log|y| + C.", "[0.5 mark] Replacing v = x/y: tan⁻¹(x/y) = −log|y| + C."],
    finalAnswer: "tan⁻¹(x/y) = −log|y| + C",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-2-27b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation dy/dx = y tan x, given that y = 2 if x = 0.",
    answer: "y = 2 sec x",
    solutionSteps: ["[1 mark] Separate variables: dy/y = tan x dx.", "[1.5 marks] Integrate: log|y| = log|sec x| + log C, so y = C sec x.", "[0.5 mark] x = 0, y = 2 gives C = 2, so y = 2 sec x."],
    finalAnswer: "y = 2 sec x",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-3-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The order and degree of the differential equation d/dx (y′)³ + (y′)³ = 1 respectively are, where y′ = dy/dx",
    options: ["1, 3", "2, 1", "3, 1", "3, 2"],
    answer: "2, 1",
    solutionSteps: ["[1 mark] d/dx (y′)³ = 3(y′)² y″, so the equation is 3(y′)² y″ + (y′)³ = 1. The highest order derivative is y″, so order = 2, and its power is 1, so degree = 1. Correct option: (b)."],
    finalAnswer: "(b) 2, 1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2026-65-1-3-30a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation (y² − x²) dx = 2xy dy.",
    answer: "x² + y² = Cx",
    solutionSteps: ["[0.5 mark] dy/dx = (1/2)(y/x − x/y), a homogeneous equation.", "[0.5 mark] Put y = vx, so dy/dx = v + x dv/dx.", "[0.5 mark] v + x dv/dx = (1/2)(v − 1/v), so 2v dv/(1 + v²) = −dx/x.", "[1 mark] Integrating, log(1 + v²) = −log|x| + log C.", "[0.5 mark] (1 + v²) x = C, i.e. x² + y² = Cx."],
    finalAnswer: "x² + y² = Cx",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2026-65-1-3-30b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation (1 + e²ˣ) dy + (1 + y²) eˣ dx = 0, given that y(1) = 0.",
    answer: "tan⁻¹ y + tan⁻¹(eˣ) = tan⁻¹ e",
    solutionSteps: ["[1 mark] Separate variables: dy/(1 + y²) = −eˣ dx/(1 + e²ˣ).", "[1 mark] Integrating (put eˣ = t): tan⁻¹ y = −tan⁻¹(eˣ) + C, i.e. tan⁻¹ y + tan⁻¹(eˣ) = C.", "[1 mark] x = 1, y = 0 gives C = tan⁻¹ e, so tan⁻¹ y + tan⁻¹(eˣ) = tan⁻¹ e."],
    finalAnswer: "tan⁻¹ y + tan⁻¹(eˣ) = tan⁻¹ e",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
];
