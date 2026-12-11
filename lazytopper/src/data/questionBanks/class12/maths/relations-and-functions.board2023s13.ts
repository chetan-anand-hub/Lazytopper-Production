// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Relations And Functions
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-2-20", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A) : The number of onto functions from a set P containing 5 elements to a set Q containing 2 elements is 30. Reason (R) : Number of onto functions from a set containing m elements to a set containing n elements is \\(n^{m}\\).",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is true and Reason (R) is false.",
    solutionSteps: ["[1 mark] Onto functions from a 5-element set to a 2-element set = 2⁵ − 2 = 30 (all functions minus the two constant ones), so A is true. \\(n^{m}\\) is the number of all functions from an m-element set to an n-element set, not of onto functions, so R is false. Correct option: (c)."],
    finalAnswer: "(c) Assertion (A) is true and Reason (R) is false.",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-3-1-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Show that a function f : \\(\\mathbb{R}\\) → \\(\\mathbb{R}\\) defined as f(x) = (5x − 3)/4 is both one-one and onto.",
    answer: "f is one-one and onto",
    solutionSteps: ["[1 mark] One-one: let f(x₁) = f(x₂).", "[1 mark] (5x₁ − 3)/4 = (5x₂ − 3)/4, so 5x₁ = 5x₂.", "[1 mark] Hence x₁ = x₂, so f is one-one.", "[1 mark] Onto: let y ∈ \\(\\mathbb{R}\\) (co-domain); y = (5x − 3)/4 gives x = (4y + 3)/5 ∈ \\(\\mathbb{R}\\).", "[1 mark] f((4y + 3)/5) = y, so every y has a pre-image; the range is \\(\\mathbb{R}\\) and f is onto."],
    finalAnswer: "f is one-one and onto",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2023-65-3-2-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Prove that a function f : [0, ∞) → [−5, ∞) defined as f(x) = 4x² + 4x − 5 is both one-one and onto.",
    answer: "f is one-one and onto",
    solutionSteps: ["[1 mark] One-one: let x₁, x₂ ∈ [0, ∞) with f(x₁) = f(x₂), so 4x₁² + 4x₁ − 5 = 4x₂² + 4x₂ − 5.", "[1.5 marks] 4(x₁ − x₂)(x₁ + x₂) + 4(x₁ − x₂) = 0, so (x₁ − x₂)(x₁ + x₂ + 1) = 0. Since x₁, x₂ ≥ 0, x₁ + x₂ + 1 > 0, hence x₁ = x₂ and f is one-one.", "[1 mark] Onto: let y ∈ [−5, ∞) and y = 4x² + 4x − 5, i.e. 4x² + 4x − (5 + y) = 0.", "[1.5 marks] x = (−1 + √(6 + y))/2 (the root that is ≥ 0). For y ≥ −5, 6 + y ≥ 1, so x ≥ 0 and f(x) = y. Every y in the codomain has a pre-image, so f is onto."],
    finalAnswer: "f is one-one and onto",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2023-65-3-3-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Check whether a function f : \\(\\mathbb{R}\\) → [−1/2, 1/2] defined as f(x) = x/(1 + x²) is one-one and onto or not.",
    answer: "Not one-one; onto",
    solutionSteps: ["[1 mark] One-one test: let f(x₁) = f(x₂), so x₁/(1 + x₁²) = x₂/(1 + x₂²).", "[1.5 marks] This gives (x₁ − x₂)(1 − x₁x₂) = 0. For x₁ = 2 and x₂ = 1/2 we get f(2) = f(1/2) = 2/5 with x₁ ≠ x₂, so f is not one-one.", "[1 mark] Onto test: let f(x) = y = x/(1 + x²), so yx² − x + y = 0 and x = (1 ± √(1 − 4y²))/(2y) for y ≠ 0.", "[1.5 marks] A real x exists iff 1 − 4y² ≥ 0, i.e. y ∈ [−1/2, 1/2] − {0}; and y = 0 comes from x = 0. So the range is [−1/2, 1/2] = the codomain and f is onto."],
    finalAnswer: "Not one-one; onto",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/3/3",
  },
];
