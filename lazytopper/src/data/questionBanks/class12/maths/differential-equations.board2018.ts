// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: differential-equations
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-19a", classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "Variables separable; homogeneous first order first degree", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the particular solution of the differential equation \\(e^{x}\\) tan y dx + (2 − \\(e^{x}\\)) sec²y dy = 0, given that y = π/4 when x = 0.",
    answer: "tan y = 2 − \\(e^{x}\\)",
    solutionSteps: ["[1 mark] Separate the variables: ∫ sec²y/tan y dy = ∫ \\(e^{x}\\)/(\\(e^{x}\\) − 2) dx.", "[1 mark] log|tan y| = log|\\(e^{x}\\) − 2| + log C, so tan y = C(\\(e^{x}\\) − 2).", "[1 mark] y = π/4 at x = 0 gives 1 = C(1 − 2), so C = −1 and tan y = 2 − \\(e^{x}\\)."],
    finalAnswer: "tan y = 2 − \\(e^{x}\\)",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
