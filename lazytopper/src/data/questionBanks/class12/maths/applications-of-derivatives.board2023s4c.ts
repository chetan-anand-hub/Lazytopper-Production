// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: applications-of-derivatives
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-23", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Find the maximum and minimum values of the function given by f(x) = 5 + sin 2x.",
    answer: "Maximum value 6 and minimum value 4",
    solutionSteps: ["[1 mark] −1 ≤ sin 2x ≤ 1 for every x.", "[0.5 mark] Adding 5: 4 ≤ 5 + sin 2x ≤ 6.", "[0.5 mark] Maximum value is 6 and minimum value is 4."],
    finalAnswer: "Maximum value 6 and minimum value 4",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-38", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Sooraj’s father wants to construct a rectangular garden using a brick wall on one side of the garden and wire fencing for the other three sides. He has 200 metres of fencing wire. Based on the above information, answer the following questions : (i) Let ‘x’ metres denote the length of the side of the garden perpendicular to the brick wall and ‘y’ metres denote the length of the side parallel to the brick wall. Determine the relation representing the total length of fencing wire and also write A(x), the area of the garden. (ii) Determine the maximum value of A(x).",
    answer: "(i) 2x + y = 200 and A(x) = x(200 − 2x) = 200x − 2x² (ii) maximum area 5000 m² at x = 50",
    solutionSteps: ["[1 mark] (i) Fencing covers two sides of length x and one of length y: 2x + y = 200.", "[1 mark] A(x) = xy = x(200 − 2x) = 200x − 2x².", "[1 mark] (ii) A′(x) = 200 − 4x = 0 gives x = 50, and A″(x) = −4 < 0, so the area is maximum at x = 50.", "[1 mark] Maximum A = 200(50) − 2(50)² = 10000 − 5000 = 5000 m²."],
    finalAnswer: "(i) 2x + y = 200 and A(x) = x(200 − 2x) = 200x − 2x² (ii) maximum area 5000 m² at x = 50",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-2-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Increasing/decreasing functions", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Find the interval in which the function f(x) = 2x³ − 3x is strictly increasing.",
    answer: "(−∞, −1/√2) ∪ (1/√2, ∞)",
    solutionSteps: ["[0.5 mark] f′(x) = 6x² − 3 = 3(2x² − 1).", "[0.5 mark] f′(x) = 0 gives x = ±1/√2.", "[1 mark] f′(x) > 0 for x < −1/√2 and for x > 1/√2, so f is strictly increasing in (−∞, −1/√2) ∪ (1/√2, ∞)."],
    finalAnswer: "(−∞, −1/√2) ∪ (1/√2, ∞)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2023-65-4-3-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Rate of change of quantities", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the point on the curve y² = 8x for which the abscissa and ordinate change at the same rate.",
    answer: "(2, 4)",
    solutionSteps: ["[1 mark] Differentiating y² = 8x with respect to t: 2y dy/dt = 8 dx/dt.", "[1 mark] dx/dt = dy/dt gives 2y = 8, so y = 4 and x = y²/8 = 2; the point is (2, 4)."],
    finalAnswer: "(2, 4)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/3",
  },
];
