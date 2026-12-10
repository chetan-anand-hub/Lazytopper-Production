// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Three Dimensional Geometry
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Direction ratios of lines l₁ and l₂ respectively are <1, −2, 3> and <−2, p, −6>. The value of p for which l₁ ∥ l₂, is :",
    options: ["−4", "4", "−10", "10"],
    answer: "4",
    solutionSteps: ["[1 mark] Parallel lines have proportional direction ratios: 1/(−2) = −2/p = 3/(−6). So −2/p = −1/2 and p = 4. Correct option: (b)."],
    finalAnswer: "(b) 4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-3-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Direction ratios of lines l₁ and l₂ are <1, 0, 0> and <0, −1, 0>. The direction ratios of the line perpendicular to both l₁ and l₂ are :",
    options: ["<1, 1, 0>", "<0, 0, −1>", "<1, 1, 1>", "<1, 0, −1>"],
    answer: "<0, 0, −1>",
    solutionSteps: ["[1 mark] A line perpendicular to both has direction ratios along (1, 0, 0) × (0, −1, 0) = (0·0 − 0·(−1), 0·0 − 1·0, 1·(−1) − 0·0) = (0, 0, −1). Correct option: (b)."],
    finalAnswer: "(b) <0, 0, −1>",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
  { id: "C12M-PYQ-2026-65-4-1-30a", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find a point on the line (x − 2)/3 = (1 − y)/2 = (z − 3)/2 at a distance of √2 units from the point (1, 2, 3).",
    answer: "(2, 1, 3) and (4/17, 37/17, 31/17)",
    solutionSteps: ["[1 mark] A general point on the line is P(3k + 2, 1 − 2k, 2k + 3).", "[1 mark] PQ² = (3k + 1)² + (2k + 1)² + (2k)² = 2 gives 17k² + 10k = 0.", "[0.5 mark] k = 0 or k = −10/17.", "[0.5 mark] The points are (2, 1, 3) and (4/17, 37/17, 31/17)."],
    finalAnswer: "(2, 1, 3) and (4/17, 37/17, 31/17)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-30b", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the shortest distance between the lines r⃗ = (4 + λ)î + (2λ − 1)ĵ − 3λk̂ and r⃗ = (1 + 2μ)î + (2 − 5μ)k̂ + (4μ − 1)ĵ.",
    answer: "6/√5 units",
    solutionSteps: ["[1 mark] a⃗₁ = 4î − ĵ, b⃗₁ = î + 2ĵ − 3k̂; a⃗₂ = î − ĵ + 2k̂, b⃗₂ = 2î + 4ĵ − 5k̂.", "[1.5 marks] a⃗₂ − a⃗₁ = −3î + 2k̂, b⃗₁ × b⃗₂ = 2î − ĵ, |b⃗₁ × b⃗₂| = √5.", "[0.5 mark] Shortest distance = |(a⃗₂ − a⃗₁) · (b⃗₁ × b⃗₂)|/|b⃗₁ × b⃗₂| = 6/√5."],
    finalAnswer: "6/√5 units",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the equation of a line (in vector and cartesian form) that passes through the point of intersection of lines (x − 1)/2 = (y − 2)/3 = (z − 3)/4 and (x − 4)/5 = (y − 1)/2 = z and is parallel to the vector 3î + 2ĵ − 8k̂.",
    answer: "r⃗ = −î − ĵ − k̂ + λ(3î + 2ĵ − 8k̂); (x + 1)/3 = (y + 1)/2 = (z + 1)/(−8)",
    solutionSteps: ["[1 mark] General points: P(2a + 1, 3a + 2, 4a + 3) and Q(5b + 4, 2b + 1, b).", "[1 mark] Equating: 2a + 1 = 5b + 4, 3a + 2 = 2b + 1, 4a + 3 = b; solving gives a = b = −1.", "[1 mark] Point of intersection is (−1, −1, −1).", "[1 mark] Cartesian form: (x + 1)/3 = (y + 1)/2 = (z + 1)/(−8).", "[1 mark] Vector form: r⃗ = −î − ĵ − k̂ + λ(3î + 2ĵ − 8k̂)."],
    finalAnswer: "r⃗ = −î − ĵ − k̂ + λ(3î + 2ĵ − 8k̂); (x + 1)/3 = (y + 1)/2 = (z + 1)/(−8)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-2-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the vector and cartesian equations of the line passing through the point of intersection of the lines r⃗ = (î + ĵ − k̂) + λ(3î − ĵ) and r⃗ = (4î − k̂) + μ(2î + 3k̂) and parallel to the line (x − 1)/(−2) = (7 − y)/(−3) = z.",
    answer: "r⃗ = 4î − k̂ + t(−2î + 3ĵ + k̂); (x − 4)/(−2) = y/3 = (z + 1)/1",
    solutionSteps: ["[1 mark] General points: P(3λ + 1, 1 − λ, −1) and Q(2μ + 4, 0, 3μ − 1).", "[1 mark] Equating: 3λ + 1 = 2μ + 4, 1 − λ = 0, −1 = 3μ − 1, giving λ = 1, μ = 0.", "[1 mark] The point of intersection is (4, 0, −1).", "[1 mark] The given line (x − 1)/(−2) = (y − 7)/3 = z/1 has direction ratios <−2, 3, 1>, so the cartesian form is (x − 4)/(−2) = y/3 = (z + 1)/1.", "[1 mark] Vector form: r⃗ = 4î − k̂ + t(−2î + 3ĵ + k̂)."],
    finalAnswer: "r⃗ = 4î − k̂ + t(−2î + 3ĵ + k̂); (x − 4)/(−2) = y/3 = (z + 1)/1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/2",
  },
];
