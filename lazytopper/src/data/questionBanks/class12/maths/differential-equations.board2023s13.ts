// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Differential Equations
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-2-26a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation : dx/dy = e^(x/y)(x/y − 1)/(1 + e^(x/y)).",
    answer: "y e^(x/y) + x = C",
    solutionSteps: ["[1 mark] Put x = vy, so dx/dy = v + y dv/dy. Then v + y dv/dy = e^v(v − 1)/(e^v + 1), giving y dv/dy = −(e^v + v)/(e^v + 1).", "[1.5 marks] Separate: (e^v + 1)/(e^v + v) dv = −dy/y. Integrating: log|e^v + v| = −log|y| + log C.", "[0.5 mark] Back-substitute v = x/y: e^(x/y) + x/y = C/y, i.e. y e^(x/y) + x = C."],
    finalAnswer: "y e^(x/y) + x = C",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-2-26b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation dy/dx + cot x · y = cos² x, given that when x = π/2, y = 0.",
    answer: "y sin x = −cos³x/3 (i.e. y = −(cos³x/3) cosec x)",
    solutionSteps: ["[1 mark] Integrating factor = e^(∫cot x dx) = e^(log sin x) = sin x.", "[1.5 marks] Solution: y sin x = ∫cos² x sin x dx + C = −cos³x/3 + C.", "[0.5 mark] x = π/2, y = 0 gives C = 0, so y sin x = −cos³x/3, i.e. y = −(cos³x/3) cosec x."],
    finalAnswer: "y sin x = −cos³x/3 (i.e. y = −(cos³x/3) cosec x)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-3-29a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation : dy/dx − 2y/x = sin(1/x)/x².",
    answer: "y = x² cos(1/x) + C x²",
    solutionSteps: ["[1 mark] Linear equation with P = −2/x: integrating factor = e^(−∫2/x dx) = e^(−2 log x) = 1/x².", "[1 mark] Solution: y · (1/x²) = ∫ (1/x²) sin(1/x) dx + C.", "[1 mark] Put 1/x = t, so −dx/x² = dt: ∫ (1/x²) sin(1/x) dx = −∫ sin t dt = cos(1/x). Hence y/x² = cos(1/x) + C, i.e. y = x² cos(1/x) + C x²."],
    finalAnswer: "y = x² cos(1/x) + C x²",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2023-65-1-3-29b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation : dy/dx = sin(x + y) + sin(x − y), given that when x = π/4, y = 0.",
    answer: "log|sec y + tan y| = −2 cos x + √2",
    solutionSteps: ["[1 mark] sin(x + y) + sin(x − y) = 2 sin x cos y, so dy/dx = 2 sin x cos y and sec y dy = 2 sin x dx.", "[1 mark] Integrating: log|sec y + tan y| = −2 cos x + C.", "[1 mark] x = π/4, y = 0: 0 = −2(1/√2) + C = −√2 + C, so C = √2. Particular solution: log|sec y + tan y| = −2 cos x + √2."],
    finalAnswer: "log|sec y + tan y| = −2 cos x + √2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
];
