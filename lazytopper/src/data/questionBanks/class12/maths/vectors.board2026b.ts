// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Vector Algebra
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-4-1-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If (3î − 2ĵ + 5k̂) × (4î + pĵ + qk̂) = 0⃗, then the values of p and q are :",
    options: ["p = −2/3, q = 5/3", "p = −8/3, q = 20/3", "p = 20/3, q = −8/3", "p = 0, q = 0"],
    answer: "p = −8/3, q = 20/3",
    solutionSteps: ["[1 mark] The cross product is zero when the vectors are parallel: 3/4 = −2/p = 5/q. So p = −8/3 and q = 20/3. Correct option: (b)."],
    finalAnswer: "(b) p = −8/3, q = 20/3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Three points A(0, 1, 1), B(2, 0, −1) and C(1, 0, 3) form △ABC. The ar(△ABC) is :",
    options: ["√53/2 sq. units", "√53 sq. units", "√11/2 sq. units", "√11 sq. units"],
    answer: "√53/2 sq. units",
    solutionSteps: ["[1 mark] AB = 2î − ĵ − 2k̂ and AC = î − ĵ + 2k̂. AB × AC = −4î − 6ĵ − k̂, with magnitude √(16 + 36 + 1) = √53. Area = (1/2)√53 sq. units. Correct option: (a)."],
    finalAnswer: "(a) √53/2 sq. units",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If the position vectors of three points A, B and C are 3î + ĵ, 5î + 6ĵ − 3k̂ and 4ĵ respectively, then show that they form an isosceles triangle.",
    answer: "Isosceles triangle (AB = BC = √38)",
    solutionSteps: ["[1 mark] AB = 2î + 5ĵ − 3k̂, BC = −5î − 2ĵ + 3k̂, CA = 3î − 3ĵ.", "[0.5 mark] |AB| = |BC| = √38 and |CA| = √18.", "[0.5 mark] Two sides are equal and the sum of two sides exceeds the third, so A, B, C form an isosceles triangle."],
    finalAnswer: "Isosceles triangle (AB = BC = √38)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-25a", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let two rods placed on the ground be represented by vectors 4î − ĵ + 3k̂ and −2î + ĵ − 2k̂. Find a vector representing a flag-post of height 5 m that has to be erected perpendicular to both the rods.",
    answer: "−(5/3)î + (10/3)ĵ + (10/3)k̂ (or the opposite vector)",
    solutionSteps: ["[1 mark] (4î − ĵ + 3k̂) × (−2î + ĵ − 2k̂) = −î + 2ĵ + 2k̂, with magnitude 3.", "[1 mark] Required vector = 5 × (−î + 2ĵ + 2k̂)/3 = −(5/3)î + (10/3)ĵ + (10/3)k̂ (or its negative)."],
    finalAnswer: "−(5/3)î + (10/3)ĵ + (10/3)k̂ (or the opposite vector)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-25b", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A unit vector a⃗ is such that it makes an angle π/4 with x-axis, π/3 with y-axis and an acute angle θ with z-axis. Find θ and the components of a⃗.",
    answer: "θ = π/3; components (1/√2, 1/2, 1/2)",
    solutionSteps: ["[1 mark] cos²(π/4) + cos²(π/3) + cos² θ = 1 gives 1/2 + 1/4 + cos² θ = 1, so cos θ = 1/2 (θ acute), θ = π/3.", "[1 mark] Components of a⃗ = (cos π/4, cos π/3, cos θ) = (1/√2, 1/2, 1/2)."],
    finalAnswer: "θ = π/3; components (1/√2, 1/2, 1/2)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-2-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Addition, scalar multiple, section formula (position vector dividing a segment)", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If (2î + 3ĵ + k̂) and (2î + ĵ − k̂) represent the sides AB⃗ and AC⃗ respectively of △ABC, find the vector representing the median through A.",
    answer: "2î + 2ĵ",
    solutionSteps: ["[1 mark] AB⃗ + AC⃗ = 4î + 4ĵ + 0k̂.", "[1 mark] The median AD⃗ = (AB⃗ + AC⃗)/2 = 2î + 2ĵ + 0k̂."],
    finalAnswer: "2î + 2ĵ",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/2",
  },
];
