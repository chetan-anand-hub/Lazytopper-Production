// Class 12 Maths — CBSE board-paper PYQs 2025 (all sets other than 65/1/1, which is in three-dimensional-geometry.pyq.ts), chapter: three-dimensional-geometry
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2025: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-1-9", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The equation of a line parallel to the vector 3î + ĵ + 2k̂ and passing through the point (4, −3, 7) is :",
    options: ["x = 4t + 3, y = −3t + 1, z = 7t + 2", "x = 3t + 4, y = t + 3, z = 2t + 7", "x = 3t + 4, y = t − 3, z = 2t + 7", "x = 3t + 4, y = −t + 3, z = 2t + 7"],
    answer: "x = 3t + 4, y = t − 3, z = 2t + 7",
    solutionSteps: ["[1 mark] The line through (4, −3, 7) with direction ratios 3, 1, 2 is (x − 4)/3 = (y + 3)/1 = (z − 7)/2 = t, i.e. x = 3t + 4, y = t − 3, z = 2t + 7. Correct option: (c)."],
    finalAnswer: "(c) x = 3t + 4, y = t − 3, z = 2t + 7",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2025-65-2-1-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The line x = 1 + 5μ, y = −5 + μ, z = −6 − 3μ passes through which of the following point ?",
    options: ["(1, −5, 6)", "(1, 5, 6)", "(1, −5, −6)", "(−1, −5, 6)"],
    answer: "(1, −5, −6)",
    solutionSteps: ["[1 mark] Putting μ = 0 gives (1, −5, −6), which lies on the line. For the other options no single μ satisfies all three equations. Correct option: (c)."],
    finalAnswer: "(c) (1, −5, −6)",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2025-65-2-1-34a", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the shortest distance between the lines : (x + 1)/2 = (y − 1)/1 = (z − 9)/(−3) and (x − 3)/2 = (y + 15)/(−7) = (z − 9)/5.",
    answer: "4√3 units",
    solutionSteps: ["[1 mark] The lines are r⃗ = (−î + ĵ + 9k̂) + λ(2î + ĵ − 3k̂) and r⃗ = (3î − 15ĵ + 9k̂) + μ(2î − 7ĵ + 5k̂); a⃗₁ = −î + ĵ + 9k̂, a⃗₂ = 3î − 15ĵ + 9k̂, b⃗₁ = 2î + ĵ − 3k̂, b⃗₂ = 2î − 7ĵ + 5k̂.", "[1 mark] a⃗₂ − a⃗₁ = 4î − 16ĵ.", "[2 marks] b⃗₁ × b⃗₂ = −16î − 16ĵ − 16k̂, with magnitude 16√3.", "[1 mark] SD = |(a⃗₂ − a⃗₁) · (b⃗₁ × b⃗₂)|/|b⃗₁ × b⃗₂| = |−64 + 256|/(16√3) = 12/√3 = 4√3."],
    finalAnswer: "4√3 units",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2025-65-2-1-34b", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the image A′ of the point A(2, 1, 2) in the line l : r⃗ = 4î + 2ĵ + 2k̂ + λ(î − ĵ − k̂). Also, find the equation of line joining AA′. Find the foot of perpendicular from point A on the line l.",
    answer: "A′ = (16/3, 11/3, 8/3); foot P = (11/3, 7/3, 7/3); line AA′ : (x − 2)/5 = (y − 1)/4 = (z − 2)/1",
    solutionSteps: ["[0.5 mark] A point on l is P(λ + 4, −λ + 2, −λ + 2), the foot of the perpendicular from A.", "[0.5 mark] Direction ratios of AP: ⟨λ + 2, −λ + 1, −λ⟩.", "[1 mark] AP ⟂ l: (λ + 2) − (−λ + 1) − (−λ) = 0 ⟹ 3λ + 1 = 0 ⟹ λ = −1/3.", "[0.5 mark] Foot of the perpendicular P = (11/3, 7/3, 7/3).", "[1.5 marks] P is the mid-point of AA′; with A′ = (α, β, γ): (2 + α)/2 = 11/3, (1 + β)/2 = 7/3, (2 + γ)/2 = 7/3, so A′ = (16/3, 11/3, 8/3).", "[1 mark] Line AA′ : (x − 2)/(10/3) = (y − 1)/(8/3) = (z − 2)/(2/3), i.e. (x − 2)/5 = (y − 1)/4 = (z − 2)/1."],
    finalAnswer: "A′ = (16/3, 11/3, 8/3); foot P = (11/3, 7/3, 7/3); line AA′ : (x − 2)/5 = (y − 1)/4 = (z − 2)/1",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
];
