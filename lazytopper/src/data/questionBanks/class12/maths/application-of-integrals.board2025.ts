// Class 12 Maths — CBSE board-paper PYQs 2025 (all sets other than 65/1/1, which is in application-of-integrals.pyq.ts), chapter: application-of-integrals
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2025: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-1-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by the line y = 5x + 2, the x-axis and the ordinates x = −2 and x = 2.",
    answer: "104/5 square units",
    solutionSteps: ["[2 marks] Sketch the line y = 5x + 2 (it cuts the x-axis at x = −2/5) and shade the region between x = −2 and x = 2: part below the axis for −2 ≤ x ≤ −2/5, part above for −2/5 ≤ x ≤ 2.", "[1 mark] Area = |\\(\\int\\limits_{-2}^{-2/5} (5x + 2)\\,dx\\)| + \\(\\int\\limits_{-2/5}^{2} (5x + 2)\\,dx\\).", "[1 mark] = |\\(\\Big[ (5x + 2)^{2}/10 \\Big]_{-2}^{-2/5}\\)| + \\(\\Big[ (5x + 2)^{2}/10 \\Big]_{-2/5}^{2}\\) = 64/10 + 144/10.", "[1 mark] = 208/10 = 104/5 square units."],
    finalAnswer: "104/5 square units",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2025-65-4-1-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The area of the region enclosed by the curve y = √x and the lines x = 0 and x = 4 and x-axis is :",
    options: ["16/9 sq. units", "32/9 sq. units", "16/3 sq. units", "32/3 sq. units"],
    answer: "16/3 sq. units",
    solutionSteps: ["[1 mark] Area = \\(\\int\\limits_{0}^{4} \\sqrt{x}\\,dx\\) = (2/3)\\(\\Big[ x^{3/2} \\Big]_{0}^{4}\\) = (2/3)(8) = 16/3 sq. units. Correct option: (c)."],
    finalAnswer: "(c) 16/3 sq. units",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2025-65-4-1-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Calculate the area of the region bounded by the curve x²/9 + y²/4 = 1 and the x-axis using integration.",
    answer: "3π sq. units",
    solutionSteps: ["[0.5 mark] Sketch the upper half of the ellipse above the x-axis.", "[0.5 mark] Area = 2 × (2/3) \\(\\int\\limits_{0}^{3} \\sqrt{9 - x^{2}}\\,dx\\).", "[0.5 mark] = (4/3)\\(\\Big[ (x/2)\\sqrt{9 - x^{2}} + (9/2) \\sin ^{-1}(x/3) \\Big]_{0}^{3}\\) = (4/3)(0 + (9/2)(π/2)).", "[0.5 mark] = 3π sq. units."],
    finalAnswer: "3π sq. units",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/1",
  },
];
