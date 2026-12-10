// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Application of Derivatives
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-25", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the sub-interval of (0, ∞) in which f(x) = x² e⁻ˣ is increasing.",
    answer: "(0, 2)",
    solutionSteps: ["[1 mark] f′(x) = x(2 − x) e⁻ˣ.", "[0.5 mark] f′(x) = 0 gives x = 0, 2.", "[0.5 mark] f′(x) > 0 for x ∈ (0, 2), so f is increasing in (0, 2)."],
    finalAnswer: "(0, 2)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-3-23", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Increasing/decreasing functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the sub-interval of (0, ∞) in which f(x) = x log x is increasing.",
    answer: "(1/e, ∞)",
    solutionSteps: ["[1 mark] f′(x) = 1 + log x.", "[0.5 mark] f′(x) = 0 gives x = 1/e.", "[0.5 mark] f′(x) > 0 for x > 1/e, so f is increasing in (1/e, ∞)."],
    finalAnswer: "(1/e, ∞)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
];
