// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: relations-and-functions
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-34b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Let f : ℝ − {−4/3} → ℝ be a function defined as f(x) = 4x/(3x + 4). Show that f is a one-one function. Also, check whether f is an onto function or not.",
    answer: "f is one-one but not onto (range is ℝ − {4/3})",
    solutionSteps: ["[2 marks] One-one: f(x₁) = f(x₂) ⟹ 4x₁(3x₂ + 4) = 4x₂(3x₁ + 4) ⟹ 12x₁x₂ + 16x₁ = 12x₁x₂ + 16x₂ ⟹ x₁ = x₂.", "[1 mark] Onto: let y = 4x/(3x + 4); then 3xy + 4y = 4x, so x(3y − 4) = −4y and x = −4y/(3y − 4).", "[2 marks] x is real only if y ≠ 4/3, so the range is ℝ − {4/3} ≠ ℝ (the codomain); hence f is not onto."],
    finalAnswer: "f is one-one but not onto (range is ℝ − {4/3})",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
];
