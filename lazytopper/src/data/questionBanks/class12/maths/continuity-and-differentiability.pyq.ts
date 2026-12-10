// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Continuity and Differentiability
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-21a", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Check whether function f(x) defined as f(x) = |x − 3|/(2(x − 3)) for x < 3, and f(x) = (x − 6)/6 for x ≥ 3, is continuous at x = 3 or not ?",
    answer: "Continuous at x = 3 (LHL = RHL = f(3) = −1/2).",
    solutionSteps: ["[1 mark] For x < 3, |x − 3| = −(x − 3), so f(x) = −1/2. f(3) = (3 − 6)/6 = −1/2. LHL = lim(x→3⁻) f(x) = −1/2.", "[0.5 mark] RHL = lim(x→3⁺) (x − 6)/6 = −1/2.", "[0.5 mark] LHL = RHL = f(3), hence f(x) is continuous at x = 3."],
    finalAnswer: "Continuous at x = 3 (LHL = RHL = f(3) = −1/2).",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-21b", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If √3(x² + y²) = 4xy, then find dy/dx at (1/2, √3/2).",
    answer: "dy/dx = √3",
    solutionSteps: ["[1 mark] Differentiating both sides w.r.t. x: √3(2x + 2y dy/dx) = 4(x dy/dx + y).", "[0.5 mark] dy/dx = (2y − √3x)/(√3y − 2x).", "[0.5 mark] At (1/2, √3/2): dy/dx = (√3 − √3/2)/(3/2 − 1) = √3."],
    finalAnswer: "dy/dx = √3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "If x = cos t, y = cos mt, prove that (1 − x²) d²y/dx² − x dy/dx + m²y = 0.",
    answer: "(1 − x²) d²y/dx² − x dy/dx + m²y = 0 (proved).",
    solutionSteps: ["[1 mark] dx/dt = −sin t and dy/dt = −m sin(mt).", "[1 mark] dy/dx = m sin(mt)/sin t, i.e. sin t · dy/dx = m sin(mt).", "[2 marks] Differentiating again w.r.t. x: sin t · d²y/dx² + (dy/dx) cos t · dt/dx = m² cos(mt) · dt/dx, with dt/dx = −1/sin t. Multiply by sin t: sin²t · d²y/dx² − cos t · dy/dx = −m² cos(mt).", "[1 mark] Using x = cos t, sin²t = 1 − x² and y = cos(mt): (1 − x²) d²y/dx² − x dy/dx + m²y = 0."],
    finalAnswer: "(1 − x²) d²y/dx² − x dy/dx + m²y = 0 (proved).",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
