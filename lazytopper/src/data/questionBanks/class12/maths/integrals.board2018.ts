// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: integrals
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INTEGRALS_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-9", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Evaluate : ∫ (cos 2x + 2 sin²x)/cos²x dx",
    answer: "tan x + C",
    solutionSteps: ["[1 mark] cos 2x + 2 sin²x = 1 − 2sin²x + 2sin²x = 1, so the integrand is 1/cos²x = sec²x.", "[1 mark] ∫ sec²x dx = tan x + C."],
    finalAnswer: "tan x + C",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find : ∫ 2cos x / ((1 − sin x)(1 + sin²x)) dx",
    answer: "−log|1 − sin x| + (1/2) log(1 + sin²x) + tan⁻¹(sin x) + C",
    solutionSteps: ["[1 mark] Put sin x = t, so cos x dx = dt: I = ∫ 2 dt/((1 − t)(1 + t²)).", "[1 mark] 2/((1 − t)(1 + t²)) = A/(1 − t) + (Bt + C)/(1 + t²) gives A = 1, B = 1, C = 1, so I = ∫ dt/(1 − t) + (1/2)∫ 2t/(1 + t²) dt + ∫ dt/(1 + t²).", "[1 mark] I = −log|1 − t| + (1/2) log(1 + t²) + tan⁻¹t + C = −log|1 − sin x| + (1/2) log(1 + sin²x) + tan⁻¹(sin x) + C."],
    finalAnswer: "−log|1 − sin x| + (1/2) log(1 + sin²x) + tan⁻¹(sin x) + C",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-27a", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Evaluate : \\(\\int\\limits_{0}^{\\pi /4} (\\sin x + \\cos x)/(16 + 9 \\sin 2x)\\,dx\\)",
    answer: "(1/15) log 2",
    solutionSteps: ["[1 mark] Put sin x − cos x = t, so (cos x + sin x)dx = dt and 1 − sin 2x = t², i.e. sin 2x = 1 − t².", "[1 mark] When x = 0, t = −1; when x = π/4, t = 0.", "[1 mark] I = \\(\\int\\limits_{-1}^{0} \\frac{dt}{16 + 9(1 - t^{2})}\\) = \\(\\int\\limits_{-1}^{0} \\frac{dt}{25 - 9t^{2}}\\).", "[1 mark] I = (1/30)\\(\\Big[ \\log |(5 + 3t)/(5 - 3t)| \\Big]_{-1}^{0}\\).", "[1 mark] I = (1/30)[0 − log(2/8)] = (1/30) log 4 = (1/15) log 2."],
    finalAnswer: "(1/15) log 2",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
