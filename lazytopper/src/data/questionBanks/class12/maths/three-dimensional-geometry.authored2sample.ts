// C12-AUTHORED-2C (11 Dec 2026): the owner-approved sample row(s) for three-dimensional-geometry, corrected per sample15/EXAMINER_REVIEW.md.
// Kept in this separate `.authored2sample.ts` file so lanes A and B can write `three-dimensional-geometry.authored2.ts` at the same time.
// Ids are renumbered 901/902 (not the sample's 031/032) so they cannot clash with the lane that writes this chapter.
// Every number and answer was checked with sympy (authored2/C/sample). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_AUTHORED2_SAMPLE: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-3D-901",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Hard",
    "bloomSkill": "Applying",
    "questionText": "Find the coordinates of the foot of the perpendicular drawn from the point P(2, 6, 4) to the line \\(\\frac{x + 1}{2} = \\frac{6 - 2y}{2} = \\frac{2z - 2}{4}\\). Hence find the image of P in the line and the length of the perpendicular from P to the line.",
    "answer": "Foot (1, 2, 3); image (0, −2, 2); length 3√2 units",
    "solutionSteps": [
      "[1 mark] In standard form the line is \\(\\frac{x + 1}{2} = \\frac{y - 3}{-1} = \\frac{z - 1}{2}\\) = λ, so it passes through (−1, 3, 1) with direction ratios 2, −1, 2.",
      "[0.5 mark] Any point on the line is Q(2λ − 1, 3 − λ, 2λ + 1).",
      "[0.5 mark] The direction ratios of PQ are 2λ − 3, −λ − 3, 2λ − 3.",
      "[1 mark] PQ is perpendicular to the line: 2(2λ − 3) − 1(−λ − 3) + 2(2λ − 3) = 0 ⇒ 9λ − 9 = 0 ⇒ λ = 1.",
      "[0.5 mark] So the foot of the perpendicular is Q(1, 2, 3).",
      "[1 mark] Q is the mid-point of P and its image P′(α, β, γ): (2 + α)/2 = 1, (6 + β)/2 = 2, (4 + γ)/2 = 3, so P′ = (0, −2, 2).",
      "[0.5 mark] Length of the perpendicular PQ = √((2 − 1)² + (6 − 2)² + (4 − 3)²) = √18 = 3√2 units."
    ],
    "finalAnswer": "Foot (1, 2, 3); image (0, −2, 2); length 3√2 units",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-35a",
    "modelledOn": "C12M-PYQ-2026-65-5-1-35a"
  },
  {
    "id": "C12M-LT-3D-902",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "During a drone light show over a lake in Udaipur, two drones fly along straight paths. Taking a fixed point on the shore as the origin and distances in metres, drone A moves along the line \\(\\vec{r} = (\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}) + \\lambda(\\hat{\\imath} + 2\\hat{\\jmath})\\) and drone B moves along the line \\(\\vec{r} = (2\\hat{\\imath} - 3\\hat{\\jmath} + 3\\hat{k}) + \\mu(2\\hat{\\jmath} + \\hat{k})\\). Based on the above information, answer the following questions: (i) Write the direction ratios of the two paths and show that the paths are not parallel. (ii) Find the angle between the two paths. (iii) Find the shortest distance between the two paths. Do the two paths ever meet? Justify your answer.",
    "answer": "(i) 1, 2, 0 and 0, 2, 1; not proportional, so not parallel (ii) cos⁻¹(4/5) (iii) 2 m; no, the paths are skew lines and never meet",
    "solutionSteps": [
      "[1 mark] (i) Direction ratios of path A: 1, 2, 0; of path B: 0, 2, 1. They are not proportional (the first is 1 for A but 0 for B, while the third is 0 for A but 1 for B), so the paths are not parallel.",
      "[1 mark] (ii) \\(\\cos\\theta = \\frac{|\\vec{b}_1 \\cdot \\vec{b}_2|}{|\\vec{b}_1|\\,|\\vec{b}_2|} = \\frac{|0 + 4 + 0|}{\\sqrt{5}\\,\\sqrt{5}}\\) = 4/5, so the angle is θ = cos⁻¹(4/5).",
      "[1 mark] (iii) \\(\\vec{a}_2 - \\vec{a}_1 = \\hat{\\imath} - 2\\hat{\\jmath} + \\hat{k}\\) and \\(\\vec{b}_1 \\times \\vec{b}_2 = \\begin{vmatrix} \\hat{\\imath} & \\hat{\\jmath} & \\hat{k} \\\\ 1 & 2 & 0 \\\\ 0 & 2 & 1 \\end{vmatrix} = 2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\), with \\(|\\vec{b}_1 \\times \\vec{b}_2|\\) = 3.",
      "[0.5 mark] Shortest distance \\(= \\frac{|(\\vec{a}_2 - \\vec{a}_1) \\cdot (\\vec{b}_1 \\times \\vec{b}_2)|}{|\\vec{b}_1 \\times \\vec{b}_2|} = \\frac{|2 + 2 + 2|}{3}\\) = 2 m.",
      "[0.5 mark] SD ≠ 0 and the lines are not parallel, so the lines are skew: the two paths never meet."
    ],
    "finalAnswer": "(i) 1, 2, 0 and 0, 2, 1; not proportional, so not parallel (ii) cos⁻¹(4/5) (iii) 2 m; no, the paths are skew lines and never meet",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-4-1-37b",
    "modelledOn": "C12M-PYQ-2025-65-4-1-37b"
  },
];
