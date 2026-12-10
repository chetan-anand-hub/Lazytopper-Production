// Class 12 Maths — CBSE board-paper PYQs 2019, 2020 and 2024 compartment, chapter: Three Dimensional Geometry
// C12-NIGHT-BOARD. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbseacademic.nic.in);
// 2024 compartment papers (65/S/1-3) have no published marking scheme: solved and verified by LazyTopper (rows flagged in the PR).
// Old-pattern mapping: 6-mark long answers -> 5-mark Section D; 4-mark -> 3-mark Section C (steps merged to fit; no marks invented).
// Notation as the existing 65/1/1 rows. ncertRef unset. pyqSet = first set (of those with a question paper) in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2019-65-2-3-22", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "If the lines (x − 1)/(−3) = (y − 2)/(2λ) = (z − 3)/2 and (x − 1)/(3λ) = (y − 1)/2 = (z − 6)/(−5) are perpendicular, find the value of λ. Hence find whether the lines are intersecting or not.",
    answer: "λ = −2; the lines do not intersect",
    solutionSteps: ["[1 mark] Perpendicular: (−3)(3λ) + (2λ)(2) + (2)(−5) = 0, i.e. −5λ − 10 = 0.", "[1 mark] λ = −2. The lines pass through (1, 2, 3) and (1, 1, 6) with direction ratios (−3, −4, 2) and (−6, 2, −5).", "[1 mark] det[[0, −1, 3], [−3, −4, 2], [−6, 2, −5]] = −63 ≠ 0, so the lines are not coplanar and do not intersect."],
    finalAnswer: "λ = −2; the lines do not intersect",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2019-65-3-1-23", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "Find the value of λ for which the following lines are perpendicular to each other : (x − 5)/(5λ + 2) = (2 − y)/5 = (1 − z)/(−1) ; x/1 = (y + 1/2)/(2λ) = (z − 1)/3. Hence, find whether the lines intersect or not.",
    answer: "λ = 1; the lines do not intersect",
    solutionSteps: ["[1 mark] Direction ratios: (5λ + 2, −5, 1) and (1, 2λ, 3). Perpendicular: (5λ + 2) − 10λ + 3 = 0, so λ = 1.", "[1 mark] For λ = 1 the lines pass through (5, 2, 1) and (0, −1/2, 1) with b₁ = (7, −5, 1), b₂ = (1, 2, 3); b₁ × b₂ = (−17, −20, 19).", "[1 mark] (a₂ − a₁)·(b₁ × b₂) = (−5, −5/2, 0)·(−17, −20, 19) = 135 ≠ 0, so the shortest distance is not zero and the lines do not intersect."],
    finalAnswer: "λ = 1; the lines do not intersect",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/3/1",
  },
];
