// Class 12 Maths — CBSE board-paper PYQs 2024, question-paper series 4 (65/4/1-3) and series 5 (65/5/1-3), chapter: relations-and-functions
// C12-BOARD-2024-S45. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); answers checked against the official marking scheme of the set.
// Deduped against every existing .pyq.ts / .board*.ts row and across sets; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2024S45: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-5-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "A function f : R → R defined as f(x) = x² − 4x + 5 is :",
    options: ["injective but not surjective.", "surjective but not injective.", "both injective and surjective.", "neither injective nor surjective."],
    answer: "neither injective nor surjective.",
    solutionSteps: ["[1 mark] f(x) = (x − 2)² + 1, so f(1) = f(3) = 2 (not injective) and f(x) ≥ 1 for all x, so the range [1, ∞) ≠ R (not surjective). Correct option: (d)."],
    finalAnswer: "(d) neither injective nor surjective.",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-1-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Students of a school are taken to a railway museum to learn about railways heritage and its history. An exhibit in the museum depicted many rail lines on the track near the railway station. Let L be the set of all rail lines on the railway track and R be the relation on L defined by R = {(l₁, l₂) : l₁ is parallel to l₂}. On the basis of the above information, answer the following questions : (i) Find whether the relation R is symmetric or not. (ii) Find whether the relation R is transitive or not. (iii) If one of the rail lines on the railway track is represented by the equation y = 3x + 2, then find the set of rail lines in R related to it.",
    answer: "(i) symmetric (ii) transitive (iii) {l : y = 3x + c, c ∈ R}",
    solutionSteps: ["[1 mark] (i) (l₁, l₂) ∈ R ⟹ l₁ ∥ l₂ ⟹ l₂ ∥ l₁ ⟹ (l₂, l₁) ∈ R, so R is symmetric.", "[1 mark] (ii) l₁ ∥ l₂ and l₂ ∥ l₃ ⟹ l₁ ∥ l₃, so (l₁, l₃) ∈ R and R is transitive.", "[2 marks] (iii) Lines parallel to y = 3x + 2 are exactly y = 3x + c, so the set is {l : l is a line of the type y = 3x + c, c ∈ R}."],
    finalAnswer: "(i) symmetric (ii) transitive (iii) {l : y = 3x + c, c ∈ R}",
    isCompetencyBased: true, requiresDiagram: true, diagramDescription: "Photograph of several parallel rail lines (tracks) in front of a railway museum building with a locomotive.", pyqYear: "2024", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2024-65-5-1-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Students of a school are taken to a railway museum to learn about railways heritage and its history. An exhibit in the museum depicted many rail lines on the track near the railway station. Let L be the set of all rail lines on the railway track and R be the relation on L defined by R = {(l₁, l₂) : l₁ is parallel to l₂}. On the basis of the above information, answer the following question : Let S be the relation defined by S = {(l₁, l₂) : l₁ is perpendicular to l₂}; check whether the relation S is symmetric and transitive.",
    answer: "S is symmetric but not transitive",
    solutionSteps: ["[2 marks] S is symmetric: l₁ ⟂ l₂ ⟹ l₂ ⟂ l₁, so (l₂, l₁) ∈ S.", "[2 marks] S is not transitive: l₁ ⟂ l₂ and l₂ ⟂ l₃ give l₁ ∥ l₃, so (l₁, l₃) ∉ S."],
    finalAnswer: "S is symmetric but not transitive",
    isCompetencyBased: true, requiresDiagram: true, diagramDescription: "Photograph of several parallel rail lines (tracks) in front of a railway museum building with a locomotive.", pyqYear: "2024", pyqSet: "65/5/1",
  },
];
