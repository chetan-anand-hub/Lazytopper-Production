// C12-AUTHORED-2C (11 Dec 2026): the owner-approved sample row(s) for inverse-trigonometric-functions, corrected per sample15/EXAMINER_REVIEW.md.
// Kept in this separate `.authored2sample.ts` file so lanes A and B can write `inverse-trigonometric-functions.authored2.ts` at the same time.
// Ids are renumbered 901/902 (not the sample's 031/032) so they cannot clash with the lane that writes this chapter.
// Every number and answer was checked with sympy (authored2/C/sample). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_AUTHORED2_SAMPLE: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-ITF-901",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-inverse-trigonometric-functions",
    "subtopic": "Simplifying an inverse trigonometric expression by one substitution (e.g. tan⁻¹(cos x/(1 − sin x)) in simplest form)",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "Write sin⁻¹(x/√(x² + 4)), x ∈ \\(\\mathbf{R}\\), in the simplest form.",
    "answer": "tan⁻¹(x/2)",
    "solutionSteps": [
      "[0.5 mark] Put x = 2 tan θ, where θ = tan⁻¹(x/2) ∈ (−π/2, π/2).",
      "[0.5 mark] Then √(x² + 4) = √(4 tan²θ + 4) = 2 sec θ (sec θ > 0 here), so x/√(x² + 4) = 2 tan θ/(2 sec θ) = sin θ.",
      "[0.5 mark] Since θ ∈ (−π/2, π/2) lies in the principal value branch [−π/2, π/2] of sin⁻¹, sin⁻¹(sin θ) = θ.",
      "[0.5 mark] So the expression = tan⁻¹(x/2). Alternative: a right triangle with opposite side x and adjacent side 2 gives the same result for x > 0; both sides are odd functions of x, so the result also holds for x < 0 (and both are 0 at x = 0)."
    ],
    "finalAnswer": "tan⁻¹(x/2)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-25a",
    "modelledOn": "C12M-PYQ-2026-25a"
  },
];
