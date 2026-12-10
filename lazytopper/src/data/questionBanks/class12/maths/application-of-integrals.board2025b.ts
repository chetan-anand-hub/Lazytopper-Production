// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: application-of-integrals
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-2-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The area of the shaded region (figure) represented by the curves y = x², 0 ≤ x ≤ 2 and y-axis is given by [figure]",
    options: ["∫₀² x² dx", "∫₀² √y dy", "∫₀⁴ x² dx", "∫₀⁴ √y dy"],
    answer: "∫₀⁴ √y dy",
    solutionSteps: ["[1 mark] The shaded region lies between the y-axis and the parabola y = x² (x = √y) for y from 0 to 4, so area = ∫₀⁴ √y dy. Correct option: (d). Correct option: (d)."],
    finalAnswer: "(d) ∫₀⁴ √y dy",
    requiresDiagram: true, diagramDescription: "Graph of the parabola y = x² (x ≥ 0) with the vertical line x = 2 meeting it at the point a = (2, 4); the region between the y-axis, the parabola and the horizontal line y = 4 is hatched. y-axis marked 2 and 4, the line x = 2 is labelled.",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/2",
  },
  { id: "C12M-PYQ-2025-65-5-1-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The area of the region enclosed between the curve y = x|x|, x-axis, x = −2 and x = 2 is :",
    options: ["8/3", "16/3", "0", "8"],
    answer: "16/3",
    solutionSteps: ["[1 mark] The curve is symmetric in magnitude about the origin (odd function), so the area is 2∫₀² x² dx = 2 · 8/3 = 16/3. Correct option: (b)."],
    finalAnswer: "(b) 16/3",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2025-65-5-1-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Sketch a graph of y = x². Using integration, find the area of the region bounded by y = 9, x = 0 and y = x².",
    answer: "18 square units",
    solutionSteps: ["[1.5 marks] Sketch the parabola y = x² (vertex at the origin, opening upwards) and mark the line y = 9 and the y-axis x = 0; the region is the part of the parabola's right branch between x = 0 and y = 9, meeting the parabola at (3, 9).", "[1.5 marks] Area = ∫₀⁹ x dy = ∫₀⁹ √y dy (strips parallel to the x-axis).", "[1 mark] = (2/3)[y^(3/2)]₀⁹ = (2/3)(27).", "[1 mark] = 18 square units."],
    finalAnswer: "18 square units",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/5/1",
  },
];
