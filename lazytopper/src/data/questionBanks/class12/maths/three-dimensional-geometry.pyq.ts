// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Three Dimensional Geometry
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2025, 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-29a", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Verify that lines given by r⃗ = (1 − λ)î + (λ − 2)ĵ + (3 − 2λ)k̂ and r⃗ = (μ + 1)î + (2μ − 1)ĵ − (2μ + 1)k̂ are skew lines. Hence, find shortest distance between the lines.",
    answer: "Skew lines; shortest distance = 8/√29",
    solutionSteps: ["[0.5 mark] The lines are r⃗ = (î − 2ĵ + 3k̂) + λ(−î + ĵ − 2k̂) and r⃗ = (î − ĵ − k̂) + μ(î + 2ĵ − 2k̂), so a₁ = î − 2ĵ + 3k̂, a₂ = î − ĵ − k̂, b₁ = −î + ĵ − 2k̂, b₂ = î + 2ĵ − 2k̂. Their direction ratios are not proportional, so the lines are not parallel.", "[1 mark] a₂ − a₁ = ĵ − 4k̂ and b₁ × b₂ = 2î − 4ĵ − 3k̂.", "[0.5 mark] (a₂ − a₁) · (b₁ × b₂) = 0 + (1)(−4) + (−4)(−3) = 8 ≠ 0, so the lines do not intersect; hence they are skew.", "[1 mark] Shortest distance = |(a₂ − a₁) · (b₁ × b₂)|/|b₁ × b₂| = 8/√(4 + 16 + 9) = 8/√29."],
    finalAnswer: "Skew lines; shortest distance = 8/√29",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2025-34a", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the image A′ of the point A(1, 6, 3) in the line x/1 = (y − 1)/2 = (z − 2)/3. Also, find the equation of the line joining A and A′.",
    answer: "A′ = (1, 0, 7); line AA′ : (x − 1)/0 = (y − 6)/(−3) = (z − 3)/2",
    solutionSteps: ["[1 mark] Any point on the line is M(λ, 2λ + 1, 3λ + 2). Direction ratios of AM are <λ − 1, 2λ − 5, 3λ − 1>.", "[1 mark] AM ⟂ line: 1(λ − 1) + 2(2λ − 5) + 3(3λ − 1) = 0 ⟹ 14λ = 14 ⟹ λ = 1.", "[0.5 mark] So M(1, 3, 5) is the foot of the perpendicular from A.", "[0.5 mark] M is the mid-point of AA′: if A′ = (α, β, γ), then ((1 + α)/2, (6 + β)/2, (3 + γ)/2) = (1, 3, 5).", "[1 mark] A′ = (1, 0, 7).", "[1 mark] Line AA′: (x − 1)/0 = (y − 6)/(−3) = (z − 3)/2."],
    finalAnswer: "A′ = (1, 0, 7); line AA′ : (x − 1)/0 = (y − 6)/(−3) = (z − 3)/2",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2025-34b", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find a point P on the line (x + 5)/1 = (y + 3)/4 = (z − 6)/(−9) such that its distance from point Q(2, 4, −1) is 7 units. Also, find the equation of line joining P and Q.",
    answer: "P = (−4, 1, −3); line PQ : (x + 4)/6 = (y − 1)/3 = (z + 3)/2",
    solutionSteps: ["[1 mark] Any point on the line is P(λ − 5, 4λ − 3, −9λ + 6).", "[1 mark] PQ = 7 ⟹ √((λ − 7)² + (4λ − 7)² + (−9λ + 7)²) = 7.", "[1 mark] 98(λ² − 2λ + 1) = 0 ⟹ λ = 1.", "[1 mark] The required point is P(−4, 1, −3).", "[1 mark] Line PQ: (x + 4)/6 = (y − 1)/3 = (z + 3)/2 (equivalently (x − 2)/6 = (y − 4)/3 = (z + 1)/2)."],
    finalAnswer: "P = (−4, 1, −3); line PQ : (x + 4)/6 = (y − 1)/3 = (z + 3)/2",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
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
  { id: "C12M-PYQ-2026-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Check whether the lines given by (x − 1)/2 = (y − 2)/3 = (z − 3)/4 and (x − 4)/5 = (y − 1)/2 = z are parallel or not. If parallel, find the distance between them, otherwise find their point of intersection, if the lines are intersecting.",
    answer: "The lines are not parallel; they intersect at (−1, −1, −1).",
    solutionSteps: ["[1 mark] Direction ratios of the first line are <2, 3, 4> and of the second line are <5, 2, 1>.", "[1 mark] They are not proportional, so the lines are not parallel.", "[1 mark] Any point on the first line is (2λ + 1, 3λ + 2, 4λ + 3); any point on the second is (5μ + 4, 2μ + 1, μ).", "[1 mark] For intersection: 2λ + 1 = 5μ + 4, 3λ + 2 = 2μ + 1, 4λ + 3 = μ. The first two give λ = −1, μ = −1, which satisfy the third equation, so the lines intersect.", "[1 mark] The point of intersection is (−1, −1, −1)."],
    finalAnswer: "The lines are not parallel; they intersect at (−1, −1, −1).",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
