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
];
