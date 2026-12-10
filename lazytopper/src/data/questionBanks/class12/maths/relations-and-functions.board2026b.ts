// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Relations and Functions
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Show that f : R₊ → [−5, ∞) given by f(x) = 4x² + 4x − 5 is both one-one and onto, where R₊ = [0, ∞). Also, find p ∈ R₊ such that f(p) = 3.",
    answer: "f is one-one and onto; p = 1",
    solutionSteps: ["[1 mark] One-one: for x₁, x₂ ∈ R₊, f(x₁) = f(x₂) gives 4x₁² + 4x₁ − 5 = 4x₂² + 4x₂ − 5.", "[1 mark] (x₁ − x₂)(x₁ + x₂ + 1) = 0 and x₁ + x₂ + 1 ≠ 0 as x₁, x₂ ≥ 0, so x₁ = x₂. Hence f is one-one.", "[1 mark] Onto: y = 4x² + 4x − 5 gives (2x + 1)² = y + 6, so x = (√(y + 6) − 1)/2.", "[0.5 mark] x ≥ 0 requires √(y + 6) ≥ 1, i.e. y ≥ −5, so the range is [−5, ∞).", "[0.5 mark] Range = codomain, so f is onto.", "[1 mark] f(p) = 3 gives 4p² + 4p − 8 = 0, i.e. p² + p − 2 = 0, so p = 1 (p ≠ −2 as p ≥ 0)."],
    finalAnswer: "f is one-one and onto; p = 1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
];
