// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: continuity-and-differentiability
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-2-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "If A denotes the set of continuous functions and B denotes the set of differentiable functions, then which of the following depicts the correct relation between set A and B ? [figure]",
    options: ["Set A drawn inside set B (A ⊂ B)", "Set B drawn inside set A (B ⊂ A)", "A and B drawn overlapping partly", "A and B drawn as two disjoint sets"],
    answer: "Set B drawn inside set A (B ⊂ A)",
    solutionSteps: ["[1 mark] Every differentiable function is continuous, but a continuous function need not be differentiable (e.g. |x|). So B ⊂ A: B is the inner set drawn inside A. Correct option: (b). Correct option: (b)."],
    finalAnswer: "(b) Set B drawn inside set A (B ⊂ A)",
    requiresDiagram: true, diagramDescription: "Four small Venn diagrams (A)-(D) shown as options: (A) circle A drawn inside circle B, (B) circle B drawn inside circle A, (C) two partly overlapping circles A and B, (D) two separate circles A and B.",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/2",
  },
  { id: "C12M-PYQ-2025-65-4-2-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If f(x) = (1 − sin³x)/(3cos²x) for x ≠ π/2 and f(x) = k for x = π/2 is continuous at x = π/2, then the value of k is :",
    options: ["3/2", "1/6", "1/2", "1"],
    answer: "1/2",
    solutionSteps: ["[1 mark] Continuity needs k = lim(x→π/2) f(x). With t = sin x, (1 − t³)/(3(1 − t²)) = (1 + t + t²)/(3(1 + t)), which tends to 3/6 = 1/2 as t → 1. Correct option: (c)."],
    finalAnswer: "(c) 1/2",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2025-65-4-3-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If y = log_{2x}(√(2x)), then dy/dx is equal to :",
    options: ["0", "1", "1/x", "1/√(2x)"],
    answer: "0",
    solutionSteps: ["[1 mark] y = log_{2x}((2x)^(1/2)) = 1/2, a constant, so dy/dx = 0. Correct option: (a)."],
    finalAnswer: "(a) 0",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/3",
  },
];
