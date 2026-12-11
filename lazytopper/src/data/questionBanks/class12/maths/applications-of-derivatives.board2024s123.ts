// Class 12 Maths — CBSE board-paper PYQs 2024, series 1-3 (sets 65/1/2, 65/1/3, 65/2/1-3, 65/3/1-3), chapter: applications-of-derivatives
// C12-BOARD-2024-S123. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2024S123: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-1-2-25", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "B", marks: 2, format: "VSA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the absolute maximum and minimum values of the function f(x) = 12\\(x^{4/3}\\) − 6\\(x^{1/3}\\), x ∈ [0, 1].",
    answer: "Absolute maximum 6 (at x = 1); absolute minimum −9/4 (at x = 1/8)",
    solutionSteps: ["[0.5 mark] f′(x) = 16\\(x^{1/3}\\) − 2\\(x^{-2/3}\\).", "[0.5 mark] f′(x) = 0 gives 16x = 2, so x = 1/8, a critical point in [0, 1].", "[0.5 mark] f(0) = 0, f(1/8) = 12/16 − 6/2 = −9/4, f(1) = 12 − 6 = 6.", "[0.5 mark] Absolute maximum = 6 at x = 1; absolute minimum = −9/4 at x = 1/8."],
    finalAnswer: "Absolute maximum 6 (at x = 1); absolute minimum −9/4 (at x = 1/8)",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2024-65-1-3-23", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find local maximum value and local minimum value (whichever exists) for the function f(x) = 4x² + 1/x (x ≠ 0).",
    answer: "Local minimum value 3 (at x = 1/2); no local maximum",
    solutionSteps: ["[0.5 mark] f′(x) = 8x − 1/x² = 0.", "[0.5 mark] x³ = 1/8, so x = 1/2.", "[0.5 mark] f″(x) = 8 + 2/x³ > 0 at x = 1/2, so x = 1/2 is a point of local minimum.", "[0.5 mark] Local minimum value = f(1/2) = 4(1/4) + 2 = 3; there is no local maximum."],
    finalAnswer: "Local minimum value 3 (at x = 1/2); no local maximum",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/3",
  },
];
