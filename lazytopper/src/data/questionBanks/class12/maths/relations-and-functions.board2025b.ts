// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: relations-and-functions
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-2-27", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "Prove that f : N → N defined as f(x) = ax + b (a, b ∈ N) is one-one but not onto.",
    answer: "f is one-one but not onto",
    solutionSteps: ["[1.5 marks] One-one: let x₁, x₂ ∈ N with f(x₁) = f(x₂). Then ax₁ + b = ax₂ + b, so x₁ = x₂ (a ≠ 0). Hence f is one-one.", "[1.5 marks] Onto: for y ∈ N (codomain), f(x) = y needs ax + b = y, i.e. x = (y − b)/a, which may not belong to N (e.g. y = b gives x = 0 ∉ N). Hence f is not onto."],
    finalAnswer: "f is one-one but not onto",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/2",
  },
  { id: "C12M-PYQ-2025-65-2-3-27", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let R be a relation on the set of real numbers ℝ defined as {(x, y) : x − y + √3 is an irrational number, x, y ∈ ℝ}. Verify R for reflexivity, symmetry and transitivity.",
    answer: "R is reflexive but neither symmetric nor transitive",
    solutionSteps: ["[1 mark] Reflexive: for x ∈ ℝ, x − x + √3 = √3 is irrational, so (x, x) ∈ R. R is reflexive.", "[1 mark] Symmetric: (√3, 2) ∈ R since √3 − 2 + √3 = 2(√3 − 1) is irrational; but 2 − √3 + √3 = 2 is rational, so (2, √3) ∉ R. R is not symmetric.", "[1 mark] Transitive: (−√3, √3) ∈ R (−√3 − √3 + √3 = −√3 is irrational) and (√3, 2) ∈ R, but (−√3, 2) ∉ R since −√3 − 2 + √3 = −2 is rational. R is not transitive."],
    finalAnswer: "R is reflexive but neither symmetric nor transitive",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/3",
  },
];
