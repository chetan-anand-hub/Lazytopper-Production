// Class 12 Maths — CBSE board-paper PYQs 2024 (main sets 65/1/1-65/5/3 and compartment 65/S/1-3), chapter: three-dimensional-geometry
// C12-BOARD-2024. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); answers checked against the official marking scheme of the set.
// Deduped against the existing .pyq.ts / .board.ts rows; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2024: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-S-1-34b", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the point of intersection of the lines \\(\\vec{r} = \\hat{\\imath} - \\hat{\\jmath} + 6\\hat{k} + \\lambda (3\\hat{\\imath} - \\hat{k})\\) and \\(\\vec{r} = -3\\hat{\\jmath} + 3\\hat{k} + \\mu (\\hat{\\imath} + 2\\hat{\\jmath} - \\hat{k})\\). Also, find the vector equation of the line passing through the point of intersection of the given lines and perpendicular to both the lines.",
    answer: "The lines do not intersect (they are skew), so there is no point of intersection",
    solutionSteps: ["[1 mark] If the lines intersect, \\(\\hat{\\imath} - \\hat{\\jmath} + 6\\hat{k} + \\lambda (3\\hat{\\imath} - \\hat{k}) = -3\\hat{\\jmath} + 3\\hat{k} + \\mu (\\hat{\\imath} + 2\\hat{\\jmath} - \\hat{k})\\) for some λ, μ.", "[2 marks] Equating the \\(\\hat{\\imath}\\) and \\(\\hat{\\jmath}\\) components: 1 + 3λ = μ and −1 = −3 + 2μ, so μ = 1 and λ = 0.", "[1 mark] The \\(\\hat{k}\\) components require 6 − λ = 3 − μ, i.e. 6 = 2, which is false.", "[1 mark] So the lines do not intersect: there is no point of intersection (and so no line through it can be found)."],
    finalAnswer: "The lines do not intersect (they are skew), so there is no point of intersection",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/S/1",
  },
];
