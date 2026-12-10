// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Continuity and Differentiability
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-1-2-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If x = 3 sin t − sin 3t, y = 3 cos t − cos 3t, find dy/dx and prove that d²y/dx² = −cosec³ 2t · cosec t / 3.",
    answer: "dy/dx = cot 2t; d²y/dx² = −cosec³ 2t · cosec t / 3",
    solutionSteps: ["[1 mark] dx/dt = 3 cos t − 3 cos 3t.", "[1 mark] dy/dt = −3 sin t + 3 sin 3t.", "[0.5 mark] dy/dx = 3(sin 3t − sin t)/(3(cos t − cos 3t)).", "[0.5 mark] = 2 cos 2t sin t/(2 sin 2t sin t) = cot 2t.", "[1 mark] d²y/dx² = −2 cosec² 2t · dt/dx.", "[1 mark] = −2 cosec² 2t/(3(cos t − cos 3t)) = −2 cosec² 2t/(6 sin 2t sin t) = −cosec³ 2t · cosec t/3."],
    finalAnswer: "dy/dx = cot 2t; d²y/dx² = −cosec³ 2t · cosec t / 3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-3-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "If x = a(sin t − t cos t) and y = b(cos t + t sin t), then find dy/dx and d²y/dx².",
    answer: "dy/dx = (b/a) cot t; d²y/dx² = −b cosec³ t/(a² t)",
    solutionSteps: ["[1 mark] dx/dt = a(cos t + t sin t − cos t) = at sin t.", "[1 mark] dy/dt = b(−sin t + t cos t + sin t) = bt cos t.", "[1 mark] dy/dx = bt cos t/(at sin t) = (b/a) cot t.", "[1 mark] d²y/dx² = −(b/a) cosec² t · dt/dx.", "[1 mark] = −(b/a) cosec² t · 1/(at sin t) = −b cosec³ t/(a² t)."],
    finalAnswer: "dy/dx = (b/a) cot t; d²y/dx² = −b cosec³ t/(a² t)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2026-65-2-1-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If e⁻ˣ + e⁻ʸ = 2, then dy/dx is",
    options: ["e^(x − y)", "e^(y − x)", "−e^(x − y)", "−e^(y − x)"],
    answer: "−e^(y − x)",
    solutionSteps: ["[1 mark] Differentiating, −e⁻ˣ − e⁻ʸ (dy/dx) = 0, so dy/dx = −e⁻ˣ/e⁻ʸ = −e^(y − x). Correct option: (d)."],
    finalAnswer: "(d) −e^(y − x)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-22", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If x = a sin³ t, y = b cos³ t, then find dy/dx at t = π/4.",
    answer: "−b/a",
    solutionSteps: ["[1 mark] dx/dt = 3a sin²t cos t, dy/dt = −3b cos²t sin t.", "[0.5 mark] dy/dx = −(b/a) cot t.", "[0.5 mark] At t = π/4, dy/dx = −b/a."],
    finalAnswer: "−b/a",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-38a", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Sports car racing is a form of motorsport which uses sports car prototypes. The competition is held on special tracks designed in various shapes. The equation of one such track is given as follows : f(x) = x⁴ − 4x² + 4 for 0 ≤ x < 3 and f(x) = x² + 40 for x ≥ 3. Based on given information, answer the following questions : (i) Find f′(x) for 0 < x < 3. (ii) Find f′(4). (iii)(a) Test for continuity of f(x) at x = 3.",
    answer: "(i) 4x³ − 8x (ii) 8 (iii) continuous at x = 3",
    solutionSteps: ["[1 mark] (i) For 0 < x < 3, f(x) = x⁴ − 4x² + 4, so f′(x) = 4x³ − 8x.", "[1 mark] (ii) For x ≥ 3, f(x) = x² + 40, so f′(x) = 2x and f′(4) = 8.", "[1.5 marks] (iii)(a) f(3) = 49; LHL = lim(x→3⁻) (x⁴ − 4x² + 4) = 49; RHL = lim(x→3⁺) (x² + 40) = 49.", "[0.5 mark] LHL = RHL = f(3), so f is continuous at x = 3."],
    finalAnswer: "(i) 4x³ − 8x (ii) 8 (iii) continuous at x = 3",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-1-38b", classLevel: "12", subject: "Maths", topicKey: "c12-math-continuity-and-differentiability", subtopic: "Continuity, differentiability, chain rule, composite functions", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Sports car racing is a form of motorsport which uses sports car prototypes. The competition is held on special tracks designed in various shapes. The equation of one such track is given as follows : f(x) = x⁴ − 4x² + 4 for 0 ≤ x < 3 and f(x) = x² + 40 for x ≥ 3. Based on given information, answer the following questions : (i) Find f′(x) for 0 < x < 3. (ii) Find f′(4). (iii)(b) Test for differentiability of f(x) at x = 3.",
    answer: "(i) 4x³ − 8x (ii) 8 (iii) not differentiable at x = 3",
    solutionSteps: ["[1 mark] (i) For 0 < x < 3, f′(x) = 4x³ − 8x.", "[1 mark] (ii) For x ≥ 3, f′(x) = 2x, so f′(4) = 8.", "[1.5 marks] (iii)(b) f(3) = 49; LHD = 4(27) − 8(3) = 84 and RHD = 2(3) = 6.", "[0.5 mark] LHD ≠ RHD, so f is not differentiable at x = 3."],
    finalAnswer: "(i) 4x³ − 8x (ii) 8 (iii) not differentiable at x = 3",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/2/1",
  },
];
