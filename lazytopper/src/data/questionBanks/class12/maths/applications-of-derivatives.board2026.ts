// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Application of Derivatives
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-9", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Rate of change of quantities", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The rate of change of volume of a sphere with respect to its diameter, when its radius is 5 cm, is :",
    options: ["400π cm³/cm", "100π cm³/cm", "50π cm³/cm", "25π cm³/cm"],
    answer: "50π cm³/cm",
    solutionSteps: ["[1 mark] With diameter d = 2r, V = (4/3)π(d/2)³ = πd³/6, so \\(\\frac{dV}{dd}\\) = πd²/2. At r = 5 cm, d = 10 cm and \\(\\frac{dV}{dd}\\) = π(100)/2 = 50π cm³/cm. Correct option: (c)."],
    finalAnswer: "(c) 50π cm³/cm",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-22", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the sub-interval(s) of (0, π/2) in which f(x) = tan x − 4x is increasing.",
    answer: "(π/3, π/2)",
    solutionSteps: ["[1 mark] f′(x) = sec² x − 4.", "[0.5 mark] f′(x) = 0 gives sec² x = 4, i.e. x = π/3.", "[0.5 mark] f′(x) > 0 for x ∈ (π/3, π/2), so f is increasing in (π/3, π/2)."],
    finalAnswer: "(π/3, π/2)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Two vertical light poles of height 22 m and 16 m stand on the opposite sides of a 20 m wide road as shown in the figure. Two ladders of length l₁ and l₂ are placed from a common point R on the road at a distance of x m from the smaller pole. Based on the above information, answer the following questions : (i) Express p(x) = l₁ + l₂ in terms of x. (ii) Find p′(x). (iii)(a) Find the value of x for which l₁² + l₂² is minimum.",
    answer: "(i) p(x) = √(x² − 40x + 884) + √(x² + 256) (ii) p′(x) = (x − 20)/√(x² − 40x + 884) + x/√(x² + 256) (iii) x = 10",
    solutionSteps: ["[1 mark] (i) p(x) = √(22² + (20 − x)²) + √(16² + x²) = √(x² − 40x + 884) + √(x² + 256).", "[1 mark] (ii) p′(x) = (x − 20)/√(x² − 40x + 884) + x/√(x² + 256).", "[2 marks] (iii)(a) q(x) = l₁² + l₂² = 2x² − 40x + 1140; q′(x) = 4x − 40 = 0 gives x = 10, and q″(10) = 4 > 0, so q is minimum at x = 10."],
    finalAnswer: "(i) p(x) = √(x² − 40x + 884) + √(x² + 256) (ii) p′(x) = (x − 20)/√(x² − 40x + 884) + x/√(x² + 256) (iii) x = 10",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
    requiresDiagram: true, diagramDescription: "A figure of a road between two vertical light poles: the 22 m pole AB on the left and the 16 m pole CD on the right, 20 m apart. A point R on the road is x m from D (the foot of the smaller pole); ladders l₁ = AR and l₂ = CR run from R to the tops of the poles.",
  },
  { id: "C12M-PYQ-2026-65-3-1-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Two vertical light poles of height 22 m and 16 m stand on the opposite sides of a 20 m wide road as shown in the figure. Two ladders of length l₁ and l₂ are placed from a common point R on the road at a distance of x m from the smaller pole. Based on the above information, answer the following questions : (i) Express p(x) = l₁ + l₂ in terms of x. (ii) Find p′(x). (iii)(b) If the 22 m long pole is also replaced by a 16 m long pole, at what distance from either pole should the ladders be kept so that the sum of squares of lengths of ladders needed to reach the top of the pole is minimum ?",
    answer: "(i) p(x) = √(x² − 40x + 884) + √(x² + 256) (ii) p′(x) = (x − 20)/√(x² − 40x + 884) + x/√(x² + 256) (iii) 10 m from either pole",
    solutionSteps: ["[1 mark] (i) p(x) = √(22² + (20 − x)²) + √(16² + x²) = √(x² − 40x + 884) + √(x² + 256).", "[1 mark] (ii) p′(x) = (x − 20)/√(x² − 40x + 884) + x/√(x² + 256).", "[2 marks] (iii)(b) With both poles 16 m and the ladder y m from one pole: r(y) = 16² + y² + 16² + (20 − y)² = 2y² − 40y + 912; r′(y) = 4y − 40 = 0 gives y = 10, and r″ = 4 > 0, so the distance is 10 m from either pole."],
    finalAnswer: "(i) p(x) = √(x² − 40x + 884) + √(x² + 256) (ii) p′(x) = (x − 20)/√(x² − 40x + 884) + x/√(x² + 256) (iii) 10 m from either pole",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
    requiresDiagram: true, diagramDescription: "A figure of a road between two vertical light poles: the 22 m pole AB on the left and the 16 m pole CD on the right, 20 m apart. A point R on the road is x m from D (the foot of the smaller pole); ladders l₁ = AR and l₂ = CR run from R to the tops of the poles.",
  },
];
