// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Inverse Trigonometric Functions
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2024, 2025, 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-38a", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Graphs of inverse trigonometric functions", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If a function f : X → Y defined as f(x) = y is one-one and onto, then we can define a unique function g : Y → X such that g(y) = x, where x ∈ X and y = f(x), y ∈ Y. Function g is called the inverse of function f. The domain of sine function is R and function sine : R → R is neither one-one nor onto. The following graph shows the sine function (graph of y = sin x with x marked at −5π/2, −2π, −π, −π/2, π/2, π, 3π/2, 2π, 5π/2 and y marked at 1 and −1). Let sine function be defined from set A to [−1, 1] such that inverse of sine function exists, i.e., sin⁻¹ x is defined from [−1, 1] to A. On the basis of the above information, answer the following questions : (i) If A is the interval other than principal value branch, give an example of one such interval. (ii) If sin⁻¹(x) is defined from [−1, 1] to its principal value branch, find the value of sin⁻¹(−1/2) − sin⁻¹(1). (iii)(a) Draw the graph of sin⁻¹ x from [−1, 1] to its principal value branch.",
    answer: "(i) [π/2, 3π/2] (ii) −2π/3 (iii) graph of y = sin⁻¹ x from (−1, −π/2) through (0, 0) to (1, π/2)",
    solutionSteps: ["[1 mark] (i) For example [π/2, 3π/2] (any interval on which sine is one-one and onto [−1, 1] other than [−π/2, π/2]).", "[1 mark] (ii) sin⁻¹(−1/2) − sin⁻¹(1) = −π/6 − π/2 = −2π/3.", "[2 marks] (iii)(a) Graph of y = sin⁻¹ x: an increasing curve through the origin from (−1, −π/2) to (1, π/2), lying in the principal value range [−π/2, π/2]."],
    finalAnswer: "(i) [π/2, 3π/2] (ii) −2π/3 (iii) graph of y = sin⁻¹ x from (−1, −π/2) through (0, 0) to (1, π/2)",
    requiresDiagram: true, diagramDescription: "Graph of y = sin x, a wave through the origin O with x-axis marked at −5π/2, −2π, −π, −π/2, π/2, π, 3π/2, 2π, 5π/2 and y-axis marked at 1 and −1; dotted verticals at the maxima and minima. Labelled y = sin x.",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2024-38b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If a function f : X → Y defined as f(x) = y is one-one and onto, then we can define a unique function g : Y → X such that g(y) = x, where x ∈ X and y = f(x), y ∈ Y. Function g is called the inverse of function f. The domain of sine function is R and function sine : R → R is neither one-one nor onto. The following graph shows the sine function (graph of y = sin x with x marked at −5π/2, −2π, −π, −π/2, π/2, π, 3π/2, 2π, 5π/2 and y marked at 1 and −1). Let sine function be defined from set A to [−1, 1] such that inverse of sine function exists, i.e., sin⁻¹ x is defined from [−1, 1] to A. On the basis of the above information, answer the following questions : (i) If A is the interval other than principal value branch, give an example of one such interval. (ii) If sin⁻¹(x) is defined from [−1, 1] to its principal value branch, find the value of sin⁻¹(−1/2) − sin⁻¹(1). (iii)(b) Find the domain and range of f(x) = 2 sin⁻¹(1 − x).",
    answer: "(i) [π/2, 3π/2] (ii) −2π/3 (iii) domain [0, 2], range [−π, π]",
    solutionSteps: ["[1 mark] (i) For example [π/2, 3π/2] (any interval on which sine is one-one and onto [−1, 1] other than [−π/2, π/2]).", "[1 mark] (ii) sin⁻¹(−1/2) − sin⁻¹(1) = −π/6 − π/2 = −2π/3.", "[2 marks] (iii)(b) −1 ≤ 1 − x ≤ 1 ⟹ 0 ≤ x ≤ 2, so the domain is [0, 2]. −π/2 ≤ sin⁻¹(1 − x) ≤ π/2 ⟹ −π ≤ 2 sin⁻¹(1 − x) ≤ π, so the range is [−π, π]."],
    finalAnswer: "(i) [π/2, 3π/2] (ii) −2π/3 (iii) domain [0, 2], range [−π, π]",
    requiresDiagram: true, diagramDescription: "Graph of y = sin x, a wave through the origin O with x-axis marked at −5π/2, −2π, −π, −π/2, π/2, π, 3π/2, 2π, 5π/2 and y-axis marked at 1 and −1; dotted verticals at the maxima and minima. Labelled y = sin x.",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2025-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Graphs of inverse trigonometric functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "The graph of a trigonometric function is as shown. Which of the following will represent graph of its inverse ? [figure: the given graph and the four graphs (A), (B), (C), (D)]",
    options: ["Graph (A) in the figure", "Graph (B) in the figure", "Graph (C) in the figure", "Graph (D) in the figure"],
    answer: "Graph (C) in the figure",
    solutionSteps: ["[1 mark] The given graph is that of y = cos x (value 1 at 0, zero at ±π/2, minimum at π). Its inverse on the principal branch [0, π] is y = cos⁻¹x, with domain [−1, 1], range [0, π], decreasing from π at x = −1 to 0 at x = 1 and passing through (0, π/2); this is graph (C). Correct option: (c)."],
    finalAnswer: "(c) Graph (C) in the figure",
    requiresDiagram: true, diagramDescription: "Top: the graph of a cosine-type curve on the x-axis with marks −π/2, π/2 and π, maximum at x = 0, minimum at x = π. Below: four candidate graphs. (A) and (B) are S-shaped increasing curves on x from −π/2 to π/2 with y from −1 to 1 (A steeper at the ends, B flatter at the ends); (C) is a decreasing curve from (−1, π) to (1, 0) through (0, π/2); (D) is a decreasing curve with y between 0 and π on the horizontal axis. All four are labelled (A) to (D).",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2025-22", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : tan⁻¹[2 sin(2 cos⁻¹(√3/2))]",
    answer: "π/3",
    solutionSteps: ["[1 mark] cos⁻¹(√3/2) = π/6, so the expression = tan⁻¹[2 sin(2 × π/6)] = tan⁻¹[2 sin(π/3)].", "[1 mark] = tan⁻¹[2 × √3/2] = tan⁻¹√3 = π/3."],
    finalAnswer: "π/3",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Remembering",
    questionText: "If 2 cos⁻¹x = y, then",
    options: ["0 ≤ y ≤ π", "−π ≤ y ≤ π", "0 ≤ y ≤ 2π", "−π ≤ y ≤ 0"],
    answer: "0 ≤ y ≤ 2π",
    solutionSteps: ["[1 mark] The principal value branch of cos⁻¹x is [0, π], so 0 ≤ cos⁻¹x ≤ π; multiplying by 2 gives 0 ≤ y ≤ 2π. Correct option: (c)."],
    finalAnswer: "(c) 0 ≤ y ≤ 2π",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-25b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : tan(sin⁻¹ 1 − cos⁻¹(−1/2))",
    answer: "−1/√3",
    solutionSteps: ["[1 mark] sin⁻¹ 1 = π/2 and cos⁻¹(−1/2) = 2π/3, so the expression = tan(π/2 − 2π/3).", "[1 mark] = tan(−π/6) = −1/√3."],
    finalAnswer: "−1/√3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
