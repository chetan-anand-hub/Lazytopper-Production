// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: differential-equations
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Degree of the differential equation sin x + cos(dy/dx) = y² is",
    options: ["2", "1", "not defined", "0"],
    answer: "not defined",
    solutionSteps: ["[1 mark] The equation is not a polynomial in dy/dx (it involves cos(dy/dx)), so its degree is not defined. Correct option: (c)."],
    finalAnswer: "(c) not defined",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The integrating factor of the differential equation (1 − y²) dx/dy + yx = ay, (−1 < y < 1) is",
    options: ["1/(y² − 1)", "1/√(y² − 1)", "1/(1 − y²)", "1/√(1 − y²)"],
    answer: "1/√(1 − y²)",
    solutionSteps: ["[1 mark] Rewrite as dx/dy + (y/(1 − y²))x = ay/(1 − y²). IF = e^(∫ y/(1 − y²) dy) = e^(−½ log(1 − y²)) = 1/√(1 − y²). Correct option: (d)."],
    finalAnswer: "(d) 1/√(1 − y²)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-29a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "SA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation : (xy − x²) dy = y² dx.",
    answer: "y/x = log|y| + c",
    solutionSteps: ["[1 mark] dy/dx = y²/(xy − x²); put y = ux, dy/dx = u + x du/dx: u + x du/dx = u²/(u − 1).", "[1 mark] x du/dx = u/(u − 1) ⟹ ((u − 1)/u) du = dx/x.", "[1 mark] Integrating: u − log|u| = log|x| + c, i.e. y/x − log|y/x| = log|x| + c, so y/x = log|y| + c."],
    finalAnswer: "y/x = log|y| + c",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-29b", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "C", marks: 3, format: "SA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the general solution of the differential equation : (x² + 1) dy/dx + 2xy = √(x² + 4).",
    answer: "y(1 + x²) = (x/2)√(x² + 4) + 2 log|x + √(x² + 4)| + c",
    solutionSteps: ["[1 mark] dy/dx + (2x/(1 + x²))y = √(x² + 4)/(1 + x²).", "[1 mark] IF = e^(∫ 2x/(1 + x²) dx) = 1 + x², so y(1 + x²) = ∫ √(x² + 4) dx + c.", "[1 mark] y(1 + x²) = (x/2)√(x² + 4) + 2 log|x + √(x² + 4)| + c."],
    finalAnswer: "y(1 + x²) = (x/2)√(x² + 4) + 2 log|x + √(x² + 4)| + c",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
];
