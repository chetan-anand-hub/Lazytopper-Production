// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: relations-and-functions
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let f : R₊ → [−5, ∞) be defined as f(x) = 9x² + 6x − 5, where R₊ is the set of all non-negative real numbers. Then, f is :",
    options: ["one-one", "onto", "bijective", "neither one-one nor onto"],
    answer: "bijective",
    solutionSteps: ["[1 mark] f(x) = (3x + 1)² − 6 is strictly increasing on [0, ∞), hence one-one, and its range is [−5, ∞), equal to the codomain, hence onto. So f is bijective. Correct option: (C)."],
    finalAnswer: "bijective",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-32a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Show that a function f : R → R defined by f(x) = 2x/(1 + x²) is neither one-one nor onto. Further, find set A so that the given function f : R → A becomes an onto function.",
    answer: "Not one-one, not onto; A = [−1, 1]",
    solutionSteps: ["[1.5 marks] f(x₁) = f(x₂) gives (x₁ − x₂)(1 − x₁x₂) = 0, so x₁x₂ = 1 with x₁ ≠ x₂ also works (e.g. f(2) = f(1/2) = 4/5): f is not one-one.", "[2 marks] y = 2x/(1 + x²) gives yx² − 2x + y = 0; for real x we need 4 − 4y² ≥ 0, i.e. −1 ≤ y ≤ 1. So the range is [−1, 1] ≠ R and f is not onto.", "[1.5 marks] For f : R → A to be onto, A = range = [−1, 1]."],
    finalAnswer: "Not one-one, not onto; A = [−1, 1]",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-32b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A relation R is defined on N × N (where N is the set of natural numbers) as : (a, b) R (c, d) ⇔ a − c = b − d. Show that R is an equivalence relation.",
    answer: "Proved",
    solutionSteps: ["[1.5 marks] Reflexive: a − a = b − b, so (a, b) R (a, b).", "[1.5 marks] Symmetric: a − c = b − d ⟹ c − a = d − b, so (c, d) R (a, b).", "[2 marks] Transitive: a − c = b − d and c − e = d − f give a − e = b − f, so R is transitive. Hence R is an equivalence relation."],
    finalAnswer: "Proved",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
