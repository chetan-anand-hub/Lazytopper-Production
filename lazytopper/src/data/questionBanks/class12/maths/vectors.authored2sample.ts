// C12-AUTHORED-2C (11 Dec 2026): the owner-approved sample row(s) for vectors, corrected per sample15/EXAMINER_REVIEW.md.
// Kept in this separate `.authored2sample.ts` file so lanes A and B can write `vectors.authored2.ts` at the same time.
// Ids are renumbered 901/902 (not the sample's 031/032) so they cannot clash with the lane that writes this chapter.
// Every number and answer was checked with sympy (authored2/C/sample). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_AUTHORED2_SAMPLE: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-VEC-901",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "At a kite festival in Ahmedabad, two kites A and B are flown from the same point O on a terrace. At one instant both strings are taut and straight. Taking O as the origin and distances in metres, the position vectors of the kites are \\(\\overrightarrow{OA} = 20\\hat{\\imath} + 10\\hat{\\jmath} + 20\\hat{k}\\) and \\(\\overrightarrow{OB} = 60\\hat{\\imath} + 20\\hat{\\jmath} + 30\\hat{k}\\). Based on the above information, answer the following questions: (i) Find the length of each string. (ii) Find the cosine of the angle between the two strings. (iii) Find the area of the triangle OAB formed by the two strings and the line joining the two kites.",
    "answer": "(i) OA = 30 m, OB = 70 m (ii) 20/21 (iii) 50√41 m²",
    "solutionSteps": [
      "[1 mark] (i) \\(|\\overrightarrow{OA}|\\) = √(400 + 100 + 400) = 30 m and \\(|\\overrightarrow{OB}|\\) = √(3600 + 400 + 900) = 70 m.",
      "[1 mark] (ii) \\(\\overrightarrow{OA} \\cdot \\overrightarrow{OB}\\) = 1200 + 200 + 600 = 2000, so cos θ = 2000/(30 × 70) = 20/21.",
      "[1 mark] (iii) \\(\\overrightarrow{OA} \\times \\overrightarrow{OB} = \\begin{vmatrix} \\hat{\\imath} & \\hat{\\jmath} & \\hat{k} \\\\ 20 & 10 & 20 \\\\ 60 & 20 & 30 \\end{vmatrix} = -100\\hat{\\imath} + 600\\hat{\\jmath} - 200\\hat{k}\\).",
      "[1 mark] Area of triangle OAB = (1/2)\\(|\\overrightarrow{OA} \\times \\overrightarrow{OB}|\\) = (1/2) × 100√(1 + 36 + 4) = 50√41 m². (Alternative accepted: area = ½·|OA|·|OB|·sin θ = ½ × 30 × 70 × √41/21 = 50√41 m², using cos θ = 20/21 from (ii). Award full marks.)"
    ],
    "finalAnswer": "(i) OA = 30 m, OB = 70 m (ii) 20/21 (iii) 50√41 m²",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-7-1-36a",
    "modelledOn": "C12M-PYQ-2025-65-7-1-36a"
  },
];
