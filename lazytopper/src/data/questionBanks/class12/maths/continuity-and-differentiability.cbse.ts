// Class 12 Maths — CBSE practice papers / question bank / competency booklet (C12-NIGHT-SQP). Ids C12M-CBSEPP-/CBSEQB-/CBSECB-.
// Transcribed from the page IMAGES. NOTE: CBSE publishes NO answer key for the 'Additional Practice Questions' papers, so those answers and step marks are lane-derived (solved and re-checked), not copied from a marking scheme. ncertRef deliberately unset.
// Chapter: Continuity and Differentiability
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_CBSE: CanonicalQuestion[] = [
  { id: "C12M-CBSEPP-2023-24-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If f(x) = cos⁻¹(√x), 0 < x < 1, which of the following is equal to f′(x)?",
    options: ["−1/√(1 − x)", "1/√(1 − x)", "1/(2√(x(1 − x)))", "−1/(2√(x(1 − x)))"],
    answer: "−1/(2√(x(1 − x)))",
    solutionSteps: ["[1 mark] f′(x) = −1/√(1 − (√x)²) · d(√x)/dx = −1/√(1 − x) · 1/(2√x) = −1/(2√(x(1 − x)))."],
    finalAnswer: "(D) −1/(2√(x(1 − x)))",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "A", marks: 1, format: "MCQ", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "A function f : R → R is defined by f(x) = e^(−2x) for x < ln(1/2); f(x) = 4 for ln(1/2) ≤ x ≤ 0; f(x) = e^(−2x) for x > 0. Which of the following statements is true about the function at the point x = ln(1/2)?",
    options: ["f(x) is not continuous but differentiable.", "f(x) is continuous but not differentiable.", "f(x) is neither continuous nor differentiable.", "f(x) is both continuous as well as differentiable."],
    answer: "f(x) is continuous but not differentiable.",
    solutionSteps: ["[1 mark] At x = ln(1/2): left limit = e^(−2 ln(1/2)) = e^(ln 4) = 4 = f(ln(1/2)) = right limit, so f is continuous. Left derivative = −2e^(−2x) = −8 while right derivative = 0 (constant piece), so f is not differentiable."],
    finalAnswer: "(B) f(x) is continuous but not differentiable.",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-23", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If x = cot t and y = cosec² t, find: (i) dy/dx (ii) d²y/dx². Show your steps.",
    answer: "(i) dy/dx = 2 cot t = 2x (ii) d²y/dx² = 2",
    solutionSteps: ["[1 mark] dx/dt = −cosec² t and dy/dt = −2 cosec² t cot t, so dy/dx = (−2 cosec² t cot t)/(−cosec² t) = 2 cot t.", "[1 mark] d²y/dx² = d/dt(2 cot t) · dt/dx = (−2 cosec² t)/(−cosec² t) = 2."],
    finalAnswer: "(i) dy/dx = 2 cot t = 2x (ii) d²y/dx² = 2",
    isCompetencyBased: false,
  },
];
