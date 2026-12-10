// Class 12 Maths — CBSE board-paper PYQs, 2023 series 4 (65/4/1-3) and compartment (65/C/1-3), chapter: continuity-and-differentiability
// C12-BOARD-2023-S4C. Source: CBSE Class XII Mathematics (041) 2023 official question papers; series-4 answers checked against the official marking schemes.
// Compartment 65/C/1-3 has no published marking scheme: those rows are solved and verified by LazyTopper (flagged in the PR).
// Notation as the existing 65/1/1 rows. ncertRef unset. One row per distinct question (set-by-set, and against the existing bank).

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_BOARD2023S4C: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-4-1-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "The function f(x) = |x| is",
    options: ["continuous and differentiable everywhere.", "continuous and differentiable nowhere.", "continuous everywhere, but differentiable everywhere except at x = 0.", "continuous everywhere, but differentiable nowhere."],
    answer: "continuous everywhere, but differentiable everywhere except at x = 0.",
    solutionSteps: ["[1 mark] |x| is continuous on R; its left derivative at 0 is −1 and right derivative is 1, so it is not differentiable at x = 0 only. Correct option: (c)."],
    finalAnswer: "(c) continuous everywhere, but differentiable everywhere except at x = 0.",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If y = sin²(x³), then dy/dx is equal to :",
    options: ["2 sin x³ cos x³", "3x³ sin x³ cos x³", "6x² sin x³ cos x³", "2x² sin²(x³)"],
    answer: "6x² sin x³ cos x³",
    solutionSteps: ["[1 mark] dy/dx = 2 sin x³ · cos x³ · 3x² = 6x² sin x³ cos x³. Correct option: (c)."],
    finalAnswer: "(c) 6x² sin x³ cos x³",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-22", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If (x² + y²)² = xy, then find dy/dx.",
    answer: "dy/dx = (y − 4x(x² + y²)) / (4y(x² + y²) − x)",
    solutionSteps: ["[1 mark] Differentiating: 2(x² + y²)(2x + 2y dy/dx) = x dy/dx + y.", "[0.5 mark] [4y(x² + y²) − x] dy/dx = y − 4x(x² + y²).", "[0.5 mark] dy/dx = (y − 4x(x² + y²)) / (4y(x² + y²) − x)."],
    finalAnswer: "dy/dx = (y − 4x(x² + y²)) / (4y(x² + y²) − x)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let f(x) be a real valued function. Then its Left Hand Derivative (L.H.D.) : Lf′(a) = lim_{h→0} (f(a − h) − f(a))/(−h) and Right Hand Derivative (R.H.D.) : Rf′(a) = lim_{h→0} (f(a + h) − f(a))/h. Also, a function f(x) is said to be differentiable at x = a if its L.H.D. and R.H.D. at x = a exist and both are equal. For the function f(x) = |x − 3| for x ≥ 1 and f(x) = x²/4 − 3x/2 + 13/4 for x < 1, answer the following questions : (i) What is R.H.D. of f(x) at x = 1 ? (ii) What is L.H.D. of f(x) at x = 1 ? (iii)(a) Check if the function f(x) is differentiable at x = 1.",
    answer: "(i) −1 (ii) −1 (iii)(a) differentiable at x = 1",
    solutionSteps: ["[1 mark] (i) R.H.D. = lim_{h→0} (|1 + h − 3| − 2)/h = lim (2 − h − 2)/h = −1.", "[1 mark] (ii) L.H.D. = lim_{h→0} (f(1 − h) − f(1))/(−h) = lim (h² + 4h)/(−4h) = −1, using f(1) = 2.", "[2 marks] (iii)(a) L.H.D. = R.H.D. = −1 at x = 1, so f(x) is differentiable at x = 1."],
    finalAnswer: "(i) −1 (ii) −1 (iii)(a) differentiable at x = 1",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2023-65-4-1-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let f(x) be a real valued function. Then its Left Hand Derivative (L.H.D.) : Lf′(a) = lim_{h→0} (f(a − h) − f(a))/(−h) and Right Hand Derivative (R.H.D.) : Rf′(a) = lim_{h→0} (f(a + h) − f(a))/h. Also, a function f(x) is said to be differentiable at x = a if its L.H.D. and R.H.D. at x = a exist and both are equal. For the function f(x) = |x − 3| for x ≥ 1 and f(x) = x²/4 − 3x/2 + 13/4 for x < 1, answer the following questions : (i) What is R.H.D. of f(x) at x = 1 ? (ii) What is L.H.D. of f(x) at x = 1 ? (iii)(b) Find f′(2) and f′(−1).",
    answer: "(i) −1 (ii) −1 (iii)(b) f′(2) = −1 and f′(−1) = −2",
    solutionSteps: ["[1 mark] (i) R.H.D. = lim_{h→0} (|1 + h − 3| − 2)/h = lim (2 − h − 2)/h = −1.", "[1 mark] (ii) L.H.D. = lim_{h→0} (f(1 − h) − f(1))/(−h) = lim (h² + 4h)/(−4h) = −1, using f(1) = 2.", "[1 mark] (iii)(b) For 1 ≤ x < 3, f(x) = 3 − x, so f′(2) = −1.", "[1 mark] For x < 1, f′(x) = x/2 − 3/2, so f′(−1) = −1/2 − 3/2 = −2."],
    finalAnswer: "(i) −1 (ii) −1 (iii)(b) f′(2) = −1 and f′(−1) = −2",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/4/1",
  },
];
