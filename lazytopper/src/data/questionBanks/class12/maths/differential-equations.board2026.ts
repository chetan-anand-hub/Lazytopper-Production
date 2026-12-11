// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Differential Equations
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "\\(\\frac{dy}{dx}\\) = F(x, y) will be a homogeneous differential equation for which of the following functions ? (i) F(x, y) = 3x + 2y (ii) F(x, y) = sin(y/x) + log y − log x (iii) F(x, y) = \\(e^{y/x}\\) + 1 (iv) F(x, y) = √(x² + y²) − y",
    options: ["(i) and (ii)", "(i), (ii) and (iii)", "(ii), (iii) and (iv)", "(ii) and (iii)"],
    answer: "(ii) and (iii)",
    solutionSteps: ["[1 mark] \\(\\frac{dy}{dx}\\) = F(x, y) is homogeneous when F(λx, λy) = F(x, y), i.e. F has degree 0. (i) and (iv) have degree 1; (ii) = sin(y/x) + log(y/x) and (iii) = \\(e^{y/x}\\) + 1 are functions of y/x, so (ii) and (iii) only. Correct option: (d)."],
    finalAnswer: "(d) (ii) and (iii)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A) : One of the particular solutions of the differential equation \\(\\frac{dy}{dx}\\) = \\(e^{x+y}\\) can be \\(e^{x}\\) + \\(e^{-y}\\) = −2. Reason (R) : \\(e^{x}\\) + \\(e^{-y}\\) = C is the general solution of the differential equation \\(\\frac{dy}{dx}\\) = \\(e^{x+y}\\).",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is false and Reason (R) is true.",
    solutionSteps: ["[1 mark] Separating variables, \\(e^{-y}\\) dy = \\(e^{x}\\) dx gives \\(e^{x}\\) + \\(e^{-y}\\) = C, so R is true. But \\(e^{x}\\) + \\(e^{-y}\\) > 0 for every x, y, so it can never equal −2 and A is false. Correct option: (d)."],
    finalAnswer: "(d) Assertion (A) is false and Reason (R) is true.",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-29a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation 2x² \\(\\frac{dy}{dx}\\) = y² + 2xy.",
    answer: "−x/y = (1/2) log|x| + c",
    solutionSteps: ["[0.5 mark] \\(\\frac{dy}{dx}\\) = (1/2)(y/x)² + y/x, a homogeneous equation.", "[0.5 mark] Put y = vx, \\(\\frac{dy}{dx}\\) = v + x \\(\\frac{dv}{dx}\\): v + x \\(\\frac{dv}{dx}\\) = v²/2 + v.", "[1 mark] x \\(\\frac{dv}{dx}\\) = v²/2, so ∫ dv/v² = ∫ dx/(2x).", "[1 mark] −1/v = (1/2) log|x| + c, i.e. −x/y = (1/2) log|x| + c."],
    finalAnswer: "−x/y = (1/2) log|x| + c",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-29b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find a particular solution of the differential equation (x + 1) \\(\\frac{dy}{dx}\\) = 2\\(e^{-y}\\) − 1, given that y = 0 when x = 0.",
    answer: "(x + 1)(2 − \\(e^{y}\\)) = 1",
    solutionSteps: ["[1 mark] Separate variables: \\(e^{y}\\) dy/(2 − \\(e^{y}\\)) = dx/(x + 1).", "[0.5 mark] Put 2 − \\(e^{y}\\) = t, \\(e^{y}\\) dy = −dt: −∫ dt/t = log|x + 1| + k.", "[1 mark] −log|2 − \\(e^{y}\\)| = log|x + 1| − log|c|, so (x + 1)(2 − \\(e^{y}\\)) = c.", "[0.5 mark] x = y = 0 gives c = 1, so (x + 1)(2 − \\(e^{y}\\)) = 1."],
    finalAnswer: "(x + 1)(2 − \\(e^{y}\\)) = 1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
