// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Differential Equations
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-27a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation (x² + y²) dy = xy dx.",
    answer: "log|y| = x²/(2y²) + c",
    solutionSteps: ["[0.5 mark] dy/dx = xy/(x² + y²), a homogeneous equation.", "[0.5 mark] Put y = vx, dy/dx = v + x dv/dx: v + x dv/dx = v/(1 + v²).", "[1 mark] x dv/dx = −v³/(1 + v²), so ∫ (v² + 1)/v³ dv = −∫ dx/x.", "[1 mark] log|v| − 1/(2v²) = −log|x| + c, i.e. log|y| = x²/(2y²) + c."],
    finalAnswer: "log|y| = x²/(2y²) + c",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-2-27b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation dy/dx − 3y cot x = sin 2x, given that y = 2 when x = π/2.",
    answer: "y cosec³ x = −2 cosec x + 4, i.e. y = −2 sin² x + 4 sin³ x",
    solutionSteps: ["[1 mark] Linear equation with P = −3 cot x: I.F. = e^(−3∫cot x dx) = 1/sin³ x = cosec³ x.", "[0.5 mark] y/sin³ x = ∫ sin 2x/sin³ x dx = ∫ 2cos x/sin² x dx.", "[1 mark] y cosec³ x = −2 cosec x + c.", "[0.5 mark] x = π/2, y = 2 gives c = 4, so y = −2 sin² x + 4 sin³ x."],
    finalAnswer: "y cosec³ x = −2 cosec x + 4, i.e. y = −2 sin² x + 4 sin³ x",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-3-30b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the differential equation sin x cos y dx + cos x sin y dy = 0, given that y = π/4 when x = 0.",
    answer: "sec x sec y = √2",
    solutionSteps: ["[1 mark] Separate variables: tan y dy = −tan x dx.", "[0.5 mark] Integrate: log|sec y| = −log|sec x| + log|c|.", "[1 mark] sec x sec y = c.", "[0.5 mark] x = 0, y = π/4 gives c = √2, so sec x sec y = √2."],
    finalAnswer: "sec x sec y = √2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
];
