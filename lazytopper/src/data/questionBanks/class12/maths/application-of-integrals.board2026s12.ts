// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Application of Integrals
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-2-1-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area of a region bounded by a curve and a line (e.g. parabola and line)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Which of the following expressions will give the area of region bounded by the curve y = x² and line y = 16 ?",
    options: ["\\(\\int\\limits_{0}^{4} x^{2}\\,dx\\)", "2 \\(\\int\\limits_{0}^{4} x^{2}\\,dx\\)", "\\(\\int\\limits_{0}^{16} \\sqrt{y}\\,dy\\)", "2 \\(\\int\\limits_{0}^{16} \\sqrt{y}\\,dy\\)"],
    answer: "2 \\(\\int\\limits_{0}^{16} \\sqrt{y}\\,dy\\)",
    solutionSteps: ["[1 mark] The region is symmetric about the Y-axis; in the first quadrant x = √y from y = 0 to y = 16, so the total area is 2 \\(\\int\\limits_{0}^{16} \\sqrt{y}\\,dy\\). Correct option: (d)."],
    finalAnswer: "(d) 2 \\(\\int\\limits_{0}^{16} \\sqrt{y}\\,dy\\)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-37a", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A racing track is build around an elliptical ground whose equation is given by 9x² + 16y² = 144. The width of the track is 3 m as shown in the figure. Based on given information, answer the following questions : (i) Express y as a function of x from the given equation of ellipse. (ii) Integrate the function obtained in (i) with respect to x. (iii)(a) Find the area of the region enclosed within the elliptical ground excluding the track using integration.",
    answer: "(i) y = (3/4)√(16 − x²) (ii) (3/4)[(x/2)√(16 − x²) + 8 sin⁻¹(x/4)] + C (iii) 12π",
    solutionSteps: ["[1 mark] (i) 9x² + 16y² = 144 gives y = (3/4)√(16 − x²).", "[1 mark] (ii) ∫ y dx = (3/4) ∫ √(16 − x²) dx = (3/4)[(x/2)√(16 − x²) + 8 sin⁻¹(x/4)] + C.", "[1 mark] (iii)(a) Required area = 4 \\(\\int\\limits_{0}^{4} (3/4)\\sqrt{16 - x^{2}}\\,dx\\) = \\(3\\Big[ (x/2)\\sqrt{16 - x^{2}} + 8 \\sin ^{-1}(x/4) \\Big]_{0}^{4}\\).", "[1 mark] = 3(8 sin⁻¹ 1 − 0) = 24 · π/2 = 12π square units."],
    finalAnswer: "(i) y = (3/4)√(16 − x²) (ii) (3/4)[(x/2)√(16 − x²) + 8 sin⁻¹(x/4)] + C (iii) 12π",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/2/1",
    requiresDiagram: true, diagramDescription: "A figure of an elliptical ground with a racing track of width 3 m around it: a photograph-style picture on the left and, on the right, two concentric ellipses with the X and Y axes drawn, the inner ellipse crossing the X axis at 4, the track width of 3 m marked on the X axis, the outer ellipse meeting the X axis at P and the Y axis at Q, and the value 3 marked on the Y axis.",
  },
  { id: "C12M-PYQ-2026-65-2-1-37b", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A racing track is build around an elliptical ground whose equation is given by 9x² + 16y² = 144. The width of the track is 3 m as shown in the figure. Based on given information, answer the following questions : (i) Express y as a function of x from the given equation of ellipse. (ii) Integrate the function obtained in (i) with respect to x. (iii)(b) Write the co-ordinates of the points P and Q where the outer edge of the track cuts x axis and y axis in first quadrant and find the area of the triangle formed by points P, O, Q using integration.",
    answer: "(i) y = (3/4)√(16 − x²) (ii) (3/4)[(x/2)√(16 − x²) + 8 sin⁻¹(x/4)] + C (iii) P(7, 0), Q(0, 6); area 21",
    solutionSteps: ["[1 mark] (i) 9x² + 16y² = 144 gives y = (3/4)√(16 − x²).", "[1 mark] (ii) ∫ y dx = (3/4) ∫ √(16 − x²) dx = (3/4)[(x/2)√(16 − x²) + 8 sin⁻¹(x/4)] + C.", "[1 mark] (iii)(b) The track is 3 m wide, so P(7, 0) and Q(0, 6). The line PQ is x/7 + y/6 = 1, i.e. y = (6/7)(7 − x).", "[1 mark] Area of triangle POQ = \\(\\int\\limits_{0}^{7} (6/7)(7 - x)\\,dx\\) = (6/7)\\(\\Big[ -(7 - x)^{2}/2 \\Big]_{0}^{7}\\) = 21 square units."],
    finalAnswer: "(i) y = (3/4)√(16 − x²) (ii) (3/4)[(x/2)√(16 − x²) + 8 sin⁻¹(x/4)] + C (iii) P(7, 0), Q(0, 6); area 21",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/2/1",
    requiresDiagram: true, diagramDescription: "A figure of an elliptical ground with a racing track of width 3 m around it: a photograph-style picture on the left and, on the right, two concentric ellipses with the X and Y axes drawn, the inner ellipse crossing the X axis at 4, the track width of 3 m marked on the X axis, the outer ellipse meeting the X axis at P and the Y axis at Q, and the value 3 marked on the Y axis.",
  },
];
