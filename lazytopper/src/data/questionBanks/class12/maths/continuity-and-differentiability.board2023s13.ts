// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Continuity And Differentiability
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-2-9", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For what value of k may the function f(x) = k(3x² − 5x) for x ≤ 0, and f(x) = cos x for x > 0, become continuous ?",
    options: ["0", "1", "−1/2", "No value"],
    answer: "No value",
    solutionSteps: ["[1 mark] At x = 0: left limit = f(0) = k(0) = 0, right limit = cos 0 = 1. Since 0 ≠ 1 for every k, no value of k makes f continuous. Correct option: (d)."],
    finalAnswer: "(d) No value",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-3-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The function f(x) = |x| − x is :",
    options: ["continuous but not differentiable at x = 0.", "continuous and differentiable at x = 0.", "neither continuous nor differentiable at x = 0.", "differentiable but not continuous at x = 0."],
    answer: "continuous but not differentiable at x = 0.",
    solutionSteps: ["[1 mark] f(x) = 0 for x ≥ 0 and f(x) = −2x for x < 0. It is continuous at 0 (both one-sided limits and f(0) equal 0). Right derivative at 0 = 0 while left derivative = −2, so it is not differentiable at x = 0. Correct option: (a)."],
    finalAnswer: "(a) continuous but not differentiable at x = 0.",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2023-65-1-3-25", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "B", marks: 2, format: "VSA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If x = √(a^(tan⁻¹ t)), y = √(a^(cot⁻¹ t)), then show that x dy/dx + y = 0.",
    answer: "Shown: dy/dx = −y/x",
    solutionSteps: ["[1 mark] x = a^((tan⁻¹ t)/2), so dx/dt = x · log a/(2(1 + t²)).", "[1 mark] y = a^((cot⁻¹ t)/2), so dy/dt = −y · log a/(2(1 + t²)). Hence dy/dx = (dy/dt)/(dx/dt) = −y/x, i.e. x dy/dx + y = 0."],
    finalAnswer: "Shown: dy/dx = −y/x",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
];
