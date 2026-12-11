// C12-AUTHORED-2C (11 Dec 2026): the owner-approved sample row(s) for integrals, corrected per sample15/EXAMINER_REVIEW.md.
// Kept in this separate `.authored2sample.ts` file so lanes A and B can write `integrals.authored2.ts` at the same time.
// Ids are renumbered 901/902 (not the sample's 031/032) so they cannot clash with the lane that writes this chapter.
// Every number and answer was checked with sympy (authored2/C/sample). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INTEGRALS_AUTHORED2_SAMPLE: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-IN-901",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-integrals",
    "subtopic": "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Evaluate: \\(\\int_{0}^{\\pi} \\frac{x \\sin x}{3 + \\cos^{2} x}\\,dx\\)",
    "answer": "π²/(6√3), i.e. √3π²/18",
    "solutionSteps": [
      "[1 mark] Let I = \\(\\int_{0}^{\\pi} \\frac{x \\sin x}{3 + \\cos^{2} x}\\,dx\\). Using \\(\\int_{0}^{a} f(x)\\,dx = \\int_{0}^{a} f(a - x)\\,dx\\): I = \\(\\int_{0}^{\\pi} \\frac{(\\pi - x) \\sin(\\pi - x)}{3 + \\cos^{2}(\\pi - x)}\\,dx = \\int_{0}^{\\pi} \\frac{(\\pi - x) \\sin x}{3 + \\cos^{2} x}\\,dx\\), since sin(π − x) = sin x and cos²(π − x) = cos²x.",
      "[0.5 mark] Adding the two forms of I: 2I = \\(\\pi \\int_{0}^{\\pi} \\frac{\\sin x}{3 + \\cos^{2} x}\\,dx\\).",
      "[0.5 mark] Put cos x = t, so −sin x dx = dt; x = 0 gives t = 1 and x = π gives t = −1. So 2I = \\(-\\pi \\int_{1}^{-1} \\frac{dt}{3 + t^{2}} = \\pi \\int_{-1}^{1} \\frac{dt}{3 + t^{2}}\\).",
      "[0.5 mark] = \\(\\frac{\\pi}{\\sqrt{3}} \\Big[ \\tan^{-1} \\frac{t}{\\sqrt{3}} \\Big]_{-1}^{1}\\) = (π/√3)(π/6 + π/6) = π²/(3√3).",
      "[0.5 mark] Hence I = π²/(6√3) = √3π²/18."
    ],
    "finalAnswer": "π²/(6√3) (= √3π²/18)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-2-2-31",
    "modelledOn": "C12M-PYQ-2025-65-2-2-31"
  },
];
