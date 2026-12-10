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
  { id: "C12M-PYQ-2026-65-4-1-20", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A) : A function f : N → N given by f(x) = x³ + 2, ∀ x ∈ N is one-one but not onto. Reason (R) : Since ∀ y ∈ N (Codomain), there does not exist x = (y − 2)^(1/3) in N (Domain) such that f(x) = x³ + 2 = y.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    solutionSteps: ["[1 mark] x₁³ + 2 = x₂³ + 2 gives x₁ = x₂, so f is one-one. For y = 3, x = 1 works but for y = 4, x = 2^(1/3) ∉ N, so f is not onto, and this is exactly the reason R states. Both are true and R explains A. Correct option: (a)."],
    finalAnswer: "(a) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-26a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let A = R − {3} and B = R − {1}. A function f : A → B is defined by f(x) = (x − 2)/(x − 3). Find whether f is one-one and onto.",
    answer: "f is one-one and onto",
    solutionSteps: ["[1 mark] f(a) = f(b) gives (a − 2)/(a − 3) = (b − 2)/(b − 3), so ab − 2b − 3a + 6 = ab − 3b − 2a + 6.", "[0.5 mark] Hence a = b, so f is one-one.", "[1 mark] Let y = (x − 2)/(x − 3), y ∈ B. Then x = (3y − 2)/(y − 1), which exists for every y ≠ 1.", "[0.5 mark] Range = R − {1} = codomain, so f is onto."],
    finalAnswer: "f is one-one and onto",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2026-65-4-1-26b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let n be a fixed positive integer. A relation R is defined in the set Z such that R = {(x, y) : (x − y) is divisible by n, x, y ∈ Z}. Determine if R is an equivalence relation.",
    answer: "R is an equivalence relation",
    solutionSteps: ["[0.5 mark] Reflexive: x − x = 0 is divisible by n, so (x, x) ∈ R.", "[1 mark] Symmetric: if x − y = np then y − x = n(−p) is divisible by n, so (y, x) ∈ R.", "[1 mark] Transitive: if x − y = np and y − z = nr then x − z = n(p + r) is divisible by n, so (x, z) ∈ R.", "[0.5 mark] R is reflexive, symmetric and transitive, hence an equivalence relation."],
    finalAnswer: "R is an equivalence relation",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
];
