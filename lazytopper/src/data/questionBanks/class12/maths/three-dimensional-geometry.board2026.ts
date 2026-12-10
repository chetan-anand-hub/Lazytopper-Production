// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Three Dimensional Geometry
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If l₁, m₁, n₁ and l₂, m₂, n₂ are direction cosines of lines L₁ and L₂ respectively and θ is the acute angle between them, then :",
    options: ["cos θ = l₁l₂ + m₁m₂ + n₁n₂", "sin θ = l₁l₂ + m₁m₂ + n₁n₂", "tan θ = l₁/l₂ + m₁/m₂ + n₁/n₂", "cos θ = |l₁l₂ + m₁m₂ + n₁n₂|"],
    answer: "cos θ = |l₁l₂ + m₁m₂ + n₁n₂|",
    solutionSteps: ["[1 mark] The angle between two lines with direction cosines (l₁, m₁, n₁), (l₂, m₂, n₂) satisfies cos θ = l₁l₂ + m₁m₂ + n₁n₂; for the acute angle the absolute value is taken. Correct option: (d)."],
    finalAnswer: "(d) cos θ = |l₁l₂ + m₁m₂ + n₁n₂|",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Direction ratios of lines l₁ and l₂ are <12, −3, 9> and <4, q, −p> respectively. The values of p and q for which l₁ and l₂ are parallel are respectively :",
    options: ["−1, 3", "3, 1", "−3, −1", "−1, −3"],
    answer: "−3, −1",
    solutionSteps: ["[1 mark] Parallel lines have proportional direction ratios: 12/4 = −3/q = 9/(−p). So 3 = −3/q gives q = −1 and 3 = 9/(−p) gives p = −3. Correct option: (c)."],
    finalAnswer: "(c) −3, −1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-25a", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If the lines (x − 3)/1 = (1 − y)/1 = (z + 2)/p and (2 − x)/3 = (y + 1)/5 = (z + 56)/(2p) are perpendicular to each other, then find the value(s) of p.",
    answer: "p = ±2",
    solutionSteps: ["[0.5 mark] Direction ratios of the first line are <1, −1, p>.", "[0.5 mark] Direction ratios of the second line are <−3, 5, 2p>.", "[0.5 mark] Perpendicular: 1(−3) + (−1)(5) + p(2p) = 0.", "[0.5 mark] 2p² = 8, so p = ±2."],
    finalAnswer: "p = ±2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-25b", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "B", marks: 2, format: "VSA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the vector equation of a line passing through the origin and perpendicular to both the lines r⃗ = 2î − ĵ + 2k̂ + λ(3î + 4ĵ + 2k̂) and r⃗ = μ(î − ĵ + k̂).",
    answer: "r⃗ = δ(6î − ĵ − 7k̂)",
    solutionSteps: ["[1 mark] A vector perpendicular to both lines is (3î + 4ĵ + 2k̂) × (î − ĵ + k̂) = 6î − ĵ − 7k̂.", "[1 mark] The line through the origin is r⃗ = δ(6î − ĵ − 7k̂)."],
    finalAnswer: "r⃗ = δ(6î − ĵ − 7k̂)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-35a", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Represent the equations of lines l₁ and l₂ in vector form and check whether they are intersecting or not. l₁ : (x + 3)/(−3) = (y − 1)/1 = (z − 5)/5 ; l₂ : (x + 1)/(−1) = (2 − y)/(−2) = (z − 5)/5",
    answer: "The lines intersect",
    solutionSteps: ["[1 mark] l₁ : r⃗ = (−3î + ĵ + 5k̂) + λ(−3î + ĵ + 5k̂).", "[1 mark] l₂ : r⃗ = (−î + 2ĵ + 5k̂) + μ(−î + 2ĵ + 5k̂).", "[1 mark] a⃗₂ − a⃗₁ = 2î + ĵ.", "[1 mark] b⃗₁ × b⃗₂ = −5î + 10ĵ − 5k̂.", "[0.5 mark] (a⃗₂ − a⃗₁) · (b⃗₁ × b⃗₂) = −10 + 10 = 0.", "[0.5 mark] The shortest distance is zero, so the lines intersect."],
    finalAnswer: "The lines intersect",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
