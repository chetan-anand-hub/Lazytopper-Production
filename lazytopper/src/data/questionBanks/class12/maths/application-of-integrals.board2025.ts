// Class 12 Maths — CBSE board-paper PYQs 2025 (all sets other than 65/1/1, which is in application-of-integrals.pyq.ts), chapter: application-of-integrals
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD2025: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-1-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region bounded by the line y = 5x + 2, the x-axis and the ordinates x = −2 and x = 2.",
    answer: "104/5 square units",
    solutionSteps: ["[2 marks] Sketch the line y = 5x + 2 (it cuts the x-axis at x = −2/5) and shade the region between x = −2 and x = 2: part below the axis for −2 ≤ x ≤ −2/5, part above for −2/5 ≤ x ≤ 2.", "[1 mark] Area = |∫_{−2}^{−2/5} (5x + 2) dx| + ∫_{−2/5}^{2} (5x + 2) dx.", "[1 mark] = |[(5x + 2)²/10]_{−2}^{−2/5}| + [(5x + 2)²/10]_{−2/5}^{2} = 64/10 + 144/10.", "[1 mark] = 208/10 = 104/5 square units."],
    finalAnswer: "104/5 square units",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
];
