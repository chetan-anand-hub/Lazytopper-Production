// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Application of Integrals
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The area of the shaded region of the circle given below is equal to :",
    options: ["\\(\\int\\limits_{1}^{3} \\sqrt{9 - y^{2}}\\,dy\\)", "2 \\(\\int\\limits_{1}^{3} \\sqrt{9 - y^{2}}\\,dy\\)", "\\(\\int\\limits_{0}^{3} \\sqrt{9 - x^{2}}\\,dx\\)", "2 \\(\\int\\limits_{0}^{3} \\sqrt{9 - x^{2}}\\,dx\\)"],
    answer: "2 \\(\\int\\limits_{1}^{3} \\sqrt{9 - y^{2}}\\,dy\\)",
    solutionSteps: ["[1 mark] The shaded region lies in the circle x² + y² = 9 above the line y = 1, symmetric about the y-axis. Integrating along y from 1 to 3 with x = ±√(9 − y²): area = 2 \\(\\int\\limits_{1}^{3} \\sqrt{9 - y^{2}}\\,dy\\). Correct option: (b)."],
    finalAnswer: "(b) 2 \\(\\int\\limits_{1}^{3} \\sqrt{9 - y^{2}}\\,dy\\)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
    requiresDiagram: true, diagramDescription: "A circle x² + y² = 9 centred at the origin O with the X and Y axes drawn. A horizontal line y = 1 cuts the circle; the segment of the circle above this line (a cap, symmetric about the Y-axis) is shaded.",
  },
  { id: "C12M-PYQ-2026-65-3-1-38a", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "There is a triangular park in the society. The park is divided into two sections as shown in the figure. In the region OAC, children are allowed to play games like cricket, football, while in the region AOB, activities which involve running are not allowed. The vertices of the triangular park ABC are A(0, 4), B(−2, 0) and C(3, 0). Based on the above information, answer the following questions : (i) Write the equation of the boundary line AB of the park. (ii) Write the equation of the boundary line AC of the park. (iii)(a) Using integration, find the area of region OAC, in which children are allowed to play cricket, football.",
    answer: "(i) 2x − y + 4 = 0 (ii) 4x + 3y = 12 (iii) 6 square units",
    solutionSteps: ["[1 mark] (i) AB passes through (−2, 0) and (0, 4): 2x − y + 4 = 0.", "[1 mark] (ii) AC passes through (0, 4) and (3, 0): 4x + 3y = 12.", "[2 marks] (iii)(a) Area of OAC = \\(\\int\\limits_{0}^{3} (12 - 4x)/3\\,dx\\) = (1/3)\\(\\Big[ 12x - 2x^{2} \\Big]_{0}^{3}\\) = (1/3)(36 − 18) = 6 square units."],
    finalAnswer: "(i) 2x − y + 4 = 0 (ii) 4x + 3y = 12 (iii) 6 square units",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
    requiresDiagram: true, diagramDescription: "A triangle ABC on coordinate axes with A(0, 4) on the Y-axis, B(−2, 0) and C(3, 0) on the X-axis; O is the origin. The Y-axis divides the triangle into regions AOB (left) and OAC (right).",
  },
  { id: "C12M-PYQ-2026-65-3-1-38b", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "There is a triangular park in the society. The park is divided into two sections as shown in the figure. In the region OAC, children are allowed to play games like cricket, football, while in the region AOB, activities which involve running are not allowed. The vertices of the triangular park ABC are A(0, 4), B(−2, 0) and C(3, 0). Based on the above information, answer the following questions : (i) Write the equation of the boundary line AB of the park. (ii) Write the equation of the boundary line AC of the park. (iii)(b) Using integration, find the area of region AOB.",
    answer: "(i) 2x − y + 4 = 0 (ii) 4x + 3y = 12 (iii) 4 square units",
    solutionSteps: ["[1 mark] (i) AB passes through (−2, 0) and (0, 4): 2x − y + 4 = 0.", "[1 mark] (ii) AC passes through (0, 4) and (3, 0): 4x + 3y = 12.", "[2 marks] (iii)(b) Area of AOB = \\(\\int\\limits_{-2}^{0} (2x + 4)\\,dx\\) = \\(\\Big[ x^{2} + 4x \\Big]_{-2}^{0}\\) = 0 − (4 − 8) = 4 square units."],
    finalAnswer: "(i) 2x − y + 4 = 0 (ii) 4x + 3y = 12 (iii) 4 square units",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/3/1",
    requiresDiagram: true, diagramDescription: "A triangle ABC on coordinate axes with A(0, 4) on the Y-axis, B(−2, 0) and C(3, 0) on the X-axis; O is the origin. The Y-axis divides the triangle into regions AOB (left) and OAC (right).",
  },
];
