// Class 12 Maths — CBSE board-paper PYQs 2019, 2020 and 2024 compartment, chapter: Application of Integrals
// C12-NIGHT-BOARD. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbseacademic.nic.in);
// 2024 compartment papers (65/S/1-3) have no published marking scheme: solved and verified by LazyTopper (rows flagged in the PR).
// Old-pattern mapping: 6-mark long answers -> 5-mark Section D; 4-mark -> 3-mark Section C (steps merged to fit; no marks invented).
// Notation as the existing 65/1/1 rows. ncertRef unset. pyqSet = first set (of those with a question paper) in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2019-65-4-2-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by the line y = 3x + 2, the x-axis and the ordinates x = −2 and x = 1.",
    answer: "41/6 square units",
    solutionSteps: ["[1 mark] The line meets the x-axis at x = −2/3, so the region lies below the axis on [−2, −2/3] and above it on [−2/3, 1].", "[1 mark] Required area = |∫_{−2}^{−2/3} (3x + 2) dx| + ∫_{−2/3}^{1} (3x + 2) dx.", "[1 mark] ∫ (3x + 2) dx = (3x + 2)²/6.", "[1 mark] First part: |0 − 16/6| = 8/3.", "[1 mark] Second part: 25/6 − 0 = 25/6; total area = 8/3 + 25/6 = 41/6 square units."],
    finalAnswer: "41/6 square units",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2020-65-3-3-35a", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by the parabola y² = 4ax and its latus rectum.",
    answer: "8a²/3 square units",
    solutionSteps: ["[1 mark] The latus rectum is x = a; the parabola is symmetric about the x-axis.", "[1 mark] Required area = 2 ∫_{0}^{a} y dx = 2 ∫_{0}^{a} 2√(a) √x dx.", "[1 mark] ∫ √x dx = (2/3) x^(3/2).", "[1 mark] Area = 4√a · (2/3) a^(3/2) = (8/3) a².", "[1 mark] Hence the area is 8a²/3 square units."],
    finalAnswer: "8a²/3 square units",
    isCompetencyBased: false, pyqYear: "2020", pyqSet: "65/3/3",
    requiresDiagram: true,
  },
  { id: "C12M-PYQ-2020-65-4-1-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the area of the region lying in the first quadrant and enclosed by the x-axis, the line y = x and the circle x² + y² = 32.",
    answer: "4π square units",
    solutionSteps: ["[1 mark] The line y = x meets the circle x² + y² = 32 in the first quadrant at (4, 4), and the circle meets the x-axis at (4√2, 0). Sketch the region.", "[1 mark] Area = ∫_{0}^{4} x dx + ∫_{4}^{4√2} √(32 − x²) dx.", "[1 mark] ∫_{0}^{4} x dx = 8.", "[1 mark] ∫ √(32 − x²) dx = (x/2)√(32 − x²) + 16 sin⁻¹(x/(4√2)). At 4√2 it is 0 + 16(π/2) = 8π; at 4 it is 2 · 4 + 16(π/4) = 8 + 4π.", "[1 mark] The second integral is 8π − 8 − 4π = 4π − 8, so the area is 8 + 4π − 8 = 4π square units."],
    finalAnswer: "4π square units",
    isCompetencyBased: false, pyqYear: "2020", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2020-65-4-2-36", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration find the area of the region {(x, y) : 0 ≤ y ≤ x², 0 ≤ y ≤ x, 0 ≤ x ≤ 2}.",
    answer: "11/6 square units",
    solutionSteps: ["[1 mark] The curves y = x² and y = x meet at (0, 0) and (1, 1). The region lies above the x-axis and below the smaller of x² and x: for 0 ≤ x ≤ 1, x² ≤ x so the upper boundary is y = x²; for 1 ≤ x ≤ 2, x ≤ x² so the upper boundary is y = x.", "[1 mark] Area = ∫_{0}^{1} x² dx + ∫_{1}^{2} x dx.", "[1 mark] ∫_{0}^{1} x² dx = 1/3 and ∫_{1}^{2} x dx = (4 − 1)/2 = 3/2, so the area is 1/3 + 3/2 = 11/6 square units."],
    finalAnswer: "11/6 square units",
    isCompetencyBased: false, pyqYear: "2020", pyqSet: "65/4/2",
  },
];
