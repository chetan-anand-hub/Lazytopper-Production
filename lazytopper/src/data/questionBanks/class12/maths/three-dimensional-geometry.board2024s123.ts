// Class 12 Maths — CBSE board-paper PYQs 2024, series 1-3 (sets 65/1/2, 65/1/3, 65/2/1-3, 65/3/1-3), chapter: three-dimensional-geometry
// C12-BOARD-2024-S123. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2024S123: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-1-2-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Equations of sides of a parallelogram ABCD are as follows : AB : \\(\\frac{x + 1}{1} = \\frac{y - 2}{-2} = \\frac{z - 1}{2}\\), BC : \\(\\frac{x - 1}{3} = \\frac{y + 2}{-5} = \\frac{z - 5}{3}\\), CD : \\(\\frac{x - 4}{1} = \\frac{y + 7}{-2} = \\frac{z - 8}{2}\\), DA : \\(\\frac{x - 2}{3} = \\frac{y + 3}{-5} = \\frac{z - 4}{3}\\). Find the equation of diagonal BD.",
    answer: "\\(\\frac{x - 1}{1} = \\frac{y + 2}{-1} = \\frac{z - 5}{-1}\\)",
    solutionSteps: ["[1 mark] A general point of AB is (λ − 1, 2 − 2λ, 2λ + 1) and of BC is (3μ + 1, −5μ − 2, 3μ + 5).", "[1 mark] Equating gives λ = 2, μ = 0, so B = (1, −2, 5).", "[1 mark] Similarly, the intersection of CD and DA gives D = (2, −3, 4).", "[1 mark] Direction ratios of BD: 2 − 1, −3 + 2, 4 − 5, i.e. 1, −1, −1.", "[1 mark] Equation of BD: \\(\\frac{x - 1}{1} = \\frac{y + 2}{-1} = \\frac{z - 5}{-1}\\)."],
    finalAnswer: "\\(\\frac{x - 1}{1} = \\frac{y + 2}{-1} = \\frac{z - 5}{-1}\\)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2024-65-1-3-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the equation of a line l₂ which is the mirror image of the line l₁ with respect to line l : \\(\\frac{x}{1} = \\frac{y - 1}{2} = \\frac{z - 2}{3}\\), given that line l₁ passes through the point P(1, 6, 3) and parallel to line l.",
    answer: "\\(\\frac{x - 1}{1} = \\frac{y}{2} = \\frac{z - 7}{3}\\)",
    solutionSteps: ["[1 mark] Direction ratios of l are 1, 2, 3; l₁ is parallel to l and passes through P(1, 6, 3).", "[1 mark] Let M(λ, 2λ + 1, 3λ + 2) be the foot of the perpendicular from P to l. Direction ratios of PM: λ − 1, 2λ − 5, 3λ − 1.", "[1 mark] PM ⊥ l: 1(λ − 1) + 2(2λ − 5) + 3(3λ − 1) = 0, so λ = 1 and M = (1, 3, 5).", "[1 mark] M is the midpoint of PQ, so Q = (1, 0, 7).", "[1 mark] l₂ passes through Q(1, 0, 7) parallel to l: \\(\\frac{x - 1}{1} = \\frac{y}{2} = \\frac{z - 7}{3}\\)."],
    finalAnswer: "\\(\\frac{x - 1}{1} = \\frac{y}{2} = \\frac{z - 7}{3}\\)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/3",
  },
];
