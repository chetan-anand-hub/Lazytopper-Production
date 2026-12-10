// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: differential-equations
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-4-2-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The integrating factor of the differential equation dy/dx + y tan x − sec x = 0 is :",
    options: ["−cos x", "sec x", "log sec x", "e^(sec x)"],
    answer: "sec x",
    solutionSteps: ["[1 mark] The equation is dy/dx + (tan x)y = sec x, so I.F. = e^(∫ tan x dx) = e^(log sec x) = sec x. Correct option: (b)."],
    finalAnswer: "(b) sec x",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2025-65-4-3-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The solution of the differential equation dy/dx = −x/y represents family of :",
    options: ["parabolas", "circles", "ellipses", "hyperbolas"],
    answer: "circles",
    solutionSteps: ["[1 mark] Separating variables, y dy = −x dx, so y²/2 = −x²/2 + c, i.e. x² + y² = 2c, a family of circles. Correct option: (b)."],
    finalAnswer: "(b) circles",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/3",
  },
  { id: "C12M-PYQ-2025-65-5-1-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Linear DEs dy/dx + py = q and dx/dy + px = q", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The integrating factor of the differential equation ( e^(−2√x)/√x − y/√x ) dx/dy = 1 is :",
    options: ["e^(−1/√x)", "e^(2/√x)", "e^(2√x)", "e^(−2√x)"],
    answer: "e^(2√x)",
    solutionSteps: ["[1 mark] The equation gives dy/dx + y/√x = e^(−2√x)/√x, so I.F. = e^(∫ x^(−1/2) dx) = e^(2√x). Correct option: (c)."],
    finalAnswer: "(c) e^(2√x)",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2025-65-5-1-15", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Definition, order and degree, general and particular solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The sum of the order and degree of the differential equation [1 + (dy/dx)²]³ = d²y/dx² is :",
    options: ["2", "5/2", "3", "4"],
    answer: "3",
    solutionSteps: ["[1 mark] The highest order derivative is d²y/dx², so the order is 2. It appears to the power 1 in a polynomial equation in the derivatives, so the degree is 1. Sum = 3. Correct option: (c)."],
    finalAnswer: "(c) 3",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/5/1",
  },
];
