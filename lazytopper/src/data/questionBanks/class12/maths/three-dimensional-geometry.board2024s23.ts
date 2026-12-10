// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: three-dimensional-geometry
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-9", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Direction cosines/ratios of a line joining two points", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The coordinates of the foot of the perpendicular drawn from the point (0, 1, 2) on the x-axis are given by :",
    options: ["(1, 0, 0)", "(2, 0, 0)", "(√5, 0, 0)", "(0, 0, 0)"],
    answer: "(0, 0, 0)",
    solutionSteps: ["[1 mark] The foot of the perpendicular from (0, 1, 2) to the x-axis has the same x-coordinate and zero y and z coordinates, i.e. (0, 0, 0). Correct option: (D)."],
    finalAnswer: "(0, 0, 0)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-16", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Direction ratios of a vector parallel to line (x − 1)/2 = −y = (2z + 1)/6 are :",
    options: ["2, −1, 6", "2, 1, 6", "2, 1, 3", "2, −1, 3"],
    answer: "2, −1, 3",
    solutionSteps: ["[1 mark] Write the line as (x − 1)/2 = y/(−1) = (z + 1/2)/3. Its direction ratios are 2, −1, 3. Correct option: (D)."],
    finalAnswer: "2, −1, 3",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Direction cosines/ratios of a line joining two points", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If a line makes an angle of 30° with the positive direction of x-axis, 120° with the positive direction of y-axis, then the angle which it makes with the positive direction of z-axis is :",
    options: ["90°", "120°", "60°", "0°"],
    answer: "90°",
    solutionSteps: ["[1 mark] cos²30° + cos²120° + cos²γ = 1 gives 3/4 + 1/4 + cos²γ = 1, so cos γ = 0 and γ = 90°. Correct option: (A)."],
    finalAnswer: "90°",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the equation of the line which bisects the line segment joining points A(2, 3, 4) and B(4, 5, 8) and is perpendicular to the lines (x − 8)/3 = (y + 19)/(−16) = (z − 10)/7 and (x − 15)/3 = (y − 29)/8 = (z − 5)/(−5).",
    answer: "(x − 3)/2 = (y − 4)/3 = (z − 6)/6",
    solutionSteps: ["[1 mark] Let the direction ratios be a, b, c. Perpendicular to both lines: 3a − 16b + 7c = 0 and 3a + 8b − 5c = 0.", "[1.5 marks] Solving: a/24 = b/36 = c/72, i.e. a : b : c = 2 : 3 : 6.", "[1 mark] The mid-point of AB is (3, 4, 6).", "[1.5 marks] The required line is (x − 3)/2 = (y − 4)/3 = (z − 6)/6."],
    finalAnswer: "(x − 3)/2 = (y − 4)/3 = (z − 6)/6",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
