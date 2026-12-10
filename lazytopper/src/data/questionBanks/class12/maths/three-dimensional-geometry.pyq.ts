// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Three Dimensional Geometry
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The length of perpendicular drawn from point (2, 5, 7) on line x/1 = y/0 = z/0 is",
    options: ["2", "5", "√74", "√78"],
    answer: "√74",
    solutionSteps: ["[1 mark] The line x/1 = y/0 = z/0 is the x-axis, so the foot of the perpendicular from (2, 5, 7) is (2, 0, 0). The length = √(5² + 7²) = √74. Correct option: (c)."],
    finalAnswer: "(c) √74",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-20", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A) : Lines given by x = py + q, z = ry + s and x = p′y + q′, z = r′y + s′ are perpendicular to each other when pp′ + rr′ = 1. Reason (R) : Two lines r⃗ = a⃗₁ + λb⃗₁ and r⃗ = a⃗₂ + μb⃗₂ are perpendicular to each other if b⃗₁ · b⃗₂ = 0.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is false and Reason (R) is true.",
    solutionSteps: ["[1 mark] The lines have direction ratios (p, 1, r) and (p′, 1, r′). They are perpendicular when pp′ + 1 + rr′ = 0, not pp′ + rr′ = 1, so A is false. R is the standard perpendicularity condition b₁ · b₂ = 0, so R is true. Correct option: (d)."],
    finalAnswer: "(d) Assertion (A) is false and Reason (R) is true.",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
