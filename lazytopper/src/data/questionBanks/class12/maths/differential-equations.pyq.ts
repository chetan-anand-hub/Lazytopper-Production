// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Differential Equations
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_PYQ: CanonicalQuestion[] = [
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
];
