// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Relations and Functions
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-23b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A relation R on A = {1, 2, 3} is defined as R = {(1, 1), (3, 3), (1, 2)}. Is R a symmetric relation ? Justify. Write the smallest relation set R₁ such that R ∪ R₁ becomes an equivalence relation on the set {1, 2, 3}.",
    answer: "R is not symmetric; R₁ = {(2, 2), (2, 1)}",
    solutionSteps: ["[1 mark] (1, 2) ∈ R but (2, 1) ∉ R, so R is not symmetric.", "[1 mark] The smallest R₁ = {(2, 2), (2, 1)}; then R ∪ R₁ is reflexive, symmetric and transitive."],
    finalAnswer: "R is not symmetric; R₁ = {(2, 2), (2, 1)}",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Show that f : R → R defined by f(x) = x/√(1 + x²) is one-one but not onto.",
    answer: "f is one-one but not onto",
    solutionSteps: ["[1 mark] One-one: let f(x₁) = f(x₂), i.e. x₁/√(1 + x₁²) = x₂/√(1 + x₂²); then x₁ and x₂ have the same sign.", "[1.5 marks] Squaring, x₁²(1 + x₂²) = x₂²(1 + x₁²), so x₁² = x₂² and x₁ = x₂ (rejecting x₁ = −x₂). Hence f is one-one.", "[1 mark] Onto: let y = x/√(1 + x²); then x² = y²/(1 − y²), so x = ±y/√(1 − y²).", "[1 mark] x is defined only for y ∈ (−1, 1), so the range of f is (−1, 1).", "[0.5 mark] Range ≠ codomain R, so f is not onto."],
    finalAnswer: "f is one-one but not onto",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
