// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: relations-and-functions
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-34b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Let f : \\(\\mathbb{R}\\) − {−4/3} → \\(\\mathbb{R}\\) be a function defined as f(x) = 4x/(3x + 4). Show that f is a one-one function. Also, check whether f is an onto function or not.",
    answer: "f is one-one but not onto (range is \\(\\mathbb{R}\\) − {4/3})",
    solutionSteps: ["[2 marks] One-one: f(x₁) = f(x₂) \\(\\Longrightarrow\\) 4x₁(3x₂ + 4) = 4x₂(3x₁ + 4) \\(\\Longrightarrow\\) 12x₁x₂ + 16x₁ = 12x₁x₂ + 16x₂ \\(\\Longrightarrow\\) x₁ = x₂.", "[1 mark] Onto: let y = 4x/(3x + 4); then 3xy + 4y = 4x, so x(3y − 4) = −4y and x = −4y/(3y − 4).", "[2 marks] x is real only if y ≠ 4/3, so the range is \\(\\mathbb{R}\\) − {4/3} ≠ \\(\\mathbb{R}\\) (the codomain); hence f is not onto."],
    finalAnswer: "f is one-one but not onto (range is \\(\\mathbb{R}\\) − {4/3})",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-C-1-22b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Prove that the greatest integer function f : \\(\\mathbb{R}\\) → \\(\\mathbb{R}\\), given by f(x) = [x], is neither one-one nor onto.",
    answer: "f is neither one-one nor onto (proved)",
    solutionSteps: ["[1 mark] f(1) = 1 = f(1·5) with 1 ≠ 1·5, so f is not one-one.", "[1 mark] The range of f is the set of integers \\(\\mathbb{Z}\\) ≠ \\(\\mathbb{R}\\) (for example, 0·5 has no pre-image), so f is not onto."],
    finalAnswer: "f is neither one-one nor onto (proved)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/C/1",
  },
  { id: "C12M-PYQ-2023-65-C-1-35b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Let R be the relation defined in the set A = {1, 2, 3, 4, 5, 6, 7} by R = {(a, b) : both a and b are either odd or even}. Show that R is an equivalence relation. Hence, find the elements of equivalence class [1].",
    answer: "R is an equivalence relation; [1] = {1, 3, 5, 7}",
    solutionSteps: ["[1 mark] Reflexive: a and a have the same parity, so (a, a) ∈ R for every a ∈ A.", "[1 mark] Symmetric: if a and b are both odd or both even, then so are b and a, so (a, b) ∈ R implies (b, a) ∈ R.", "[1.5 marks] Transitive: if (a, b) and (b, c) ∈ R, then a, b, c all have the same parity, so (a, c) ∈ R; hence R is an equivalence relation.", "[1.5 marks] [1] = all elements related to 1 = the odd elements of A = {1, 3, 5, 7}."],
    finalAnswer: "R is an equivalence relation; [1] = {1, 3, 5, 7}",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/C/1",
  },
];
