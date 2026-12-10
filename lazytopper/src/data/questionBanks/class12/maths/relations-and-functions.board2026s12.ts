// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Relations and Functions
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-2-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "A relation R on set A = {1, 2, 3} defined as R = {(1, 1), (2, 2), (1, 2)} is",
    options: ["Reflexive only", "Reflexive and Transitive", "Symmetric and Transitive", "Transitive only"],
    answer: "Transitive only",
    solutionSteps: ["[1 mark] (3, 3) is not in R, so R is not reflexive; (1, 2) is in R but (2, 1) is not, so R is not symmetric; the pairs (1, 2), (2, 2) give (1, 2) and (1, 1), (1, 2) give (1, 2), so R is transitive. Correct option: (d)."],
    finalAnswer: "(d) Transitive only",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-21a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Check whether f : R − {3} → R defined as f(x) = (x − 2)/(x − 3) is onto or not.",
    answer: "f is not onto",
    solutionSteps: ["[1 mark] Let y = (x − 2)/(x − 3), so x = (3y − 2)/(y − 1), which needs y ≠ 1; hence the range is R − {1}.", "[1 mark] The range R − {1} is not equal to the codomain R (1 has no pre-image), so f is not onto."],
    finalAnswer: "f is not onto",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-21b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Check whether f : Z × Z → Z × Z (where Z is the set of integers) defined as f(x, y) = (2y, 3x) is injective or not.",
    answer: "f is injective",
    solutionSteps: ["[1 mark] Let (x₁, y₁), (x₂, y₂) ∈ Z × Z with f(x₁, y₁) = f(x₂, y₂), so (2y₁, 3x₁) = (2y₂, 3x₂).", "[1 mark] Then y₁ = y₂ and x₁ = x₂, so (x₁, y₁) = (x₂, y₂) and f is injective."],
    finalAnswer: "f is injective",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-2-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "A relation R on set A = {1, 2, 3} defined as R = {(1, 2), (2, 1), (2, 2)} is",
    options: ["Reflexive only", "Reflexive and Transitive", "Symmetric and Transitive", "Symmetric only"],
    answer: "Symmetric only",
    solutionSteps: ["[1 mark] (1, 1) is not in R, so R is not reflexive. (1, 2) and (2, 1) are both in R and (2, 2) is symmetric, so R is symmetric. (1, 2), (2, 1) are in R but (1, 1) is not, so R is not transitive. Hence R is symmetric only. Correct option: (d)."],
    finalAnswer: "(d) Symmetric only",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/2",
  },
  { id: "C12M-PYQ-2026-65-2-3-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A relation R on set A = {1, 2, 3} is defined as R = {(1, 3), (3, 3), (1, 1), (2, 2), (3, 1)}. Then R is",
    options: ["only reflexive and symmetric", "reflexive only", "only reflexive and transitive", "reflexive, symmetric and transitive"],
    answer: "reflexive, symmetric and transitive",
    solutionSteps: ["[1 mark] (1, 1), (2, 2), (3, 3) are in R, so R is reflexive. (1, 3) and (3, 1) are both in R, so R is symmetric. (1, 3), (3, 1) give (1, 1) and (3, 1), (1, 3) give (3, 3), both in R, and the other pairs check easily, so R is transitive. Correct option: (d)."],
    finalAnswer: "(d) reflexive, symmetric and transitive",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/3",
  },
];
