// Class 12 Maths — LazyTopper-authored questions, round 2 (C12-AUTHORED-3, lane VEC3D), chapter: vectors.
// Original questions written to the shapes in SHAPE_PLAN_2.md (Parts A, E and G), each modelled on the official bank row in
// `shapedFrom`; reference books were used for question TYPES only, never their text, numbers or figures.
// Every number was checked with sympy (authoring scripts kept outside the repo). Provenance fields (origin, questionProvenance,
// shapedFrom, modelledOn) are internal only and never shown to students.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_AUTHORED3: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-VEC-072",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If \\(|\\vec{a}| = 2\\), \\(|\\vec{b}| = 5\\) and the angle between \\(\\vec{a}\\) and \\(\\vec{b}\\) is 2π/3, then \\((2\\vec{a} + \\vec{b}) \\cdot (\\vec{a} - \\vec{b})\\) is equal to",
    "options": [
      "−22",
      "−17",
      "−12",
      "3"
    ],
    "answer": "−12",
    "solutionSteps": [
      "[1 mark] \\((2\\vec{a} + \\vec{b}) \\cdot (\\vec{a} - \\vec{b}) = 2|\\vec{a}|^{2} - \\vec{a} \\cdot \\vec{b} - |\\vec{b}|^{2}\\), and \\(\\vec{a} \\cdot \\vec{b}\\) = (2)(5) cos(2π/3) = −5, so the value is 8 + 5 − 25 = −12. (−22 comes from taking \\(\\vec{a} \\cdot \\vec{b}\\) = 5, and −17 from dropping it.) Correct option: (C)."
    ],
    "finalAnswer": "(C) −12",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-30b",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-5-1-30b"
  },
  {
    "id": "C12M-LT-VEC-073",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If \\(|\\vec{a}| = 2\\), \\(|\\vec{b}| = 3\\) and the angle between \\(\\vec{a}\\) and \\(\\vec{b}\\) is 2π/3, then the projection of \\(\\vec{a}\\) on \\(\\vec{b}\\) is",
    "options": [
      "−3",
      "1",
      "−1",
      "−3/2"
    ],
    "answer": "−1",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} \\cdot \\vec{b}\\) = (2)(3) cos(2π/3) = −3, so the projection of \\(\\vec{a}\\) on \\(\\vec{b}\\) is \\(\\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{b}|}\\) = −3/3 = −1. (−3 forgets to divide by \\(|\\vec{b}|\\), and −3/2 divides by \\(|\\vec{a}|\\).) Correct option: (C)."
    ],
    "finalAnswer": "(C) −1",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-30b",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-5-1-30b"
  },
  {
    "id": "C12M-LT-VEC-074",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Vectors \\(\\vec{a}\\) and \\(\\vec{b}\\) are such that \\(|\\vec{a}| = 3\\), \\(|\\vec{b}| = 2\\) and \\(|\\vec{a} + 2\\vec{b}| = \\sqrt{13}\\). Find the angle between \\(\\vec{a}\\) and \\(\\vec{b}\\), and hence find \\(|2\\vec{a} - 3\\vec{b}|\\).",
    "answer": "Angle 2π/3; \\(|2\\vec{a} - 3\\vec{b}| = 6\\sqrt{3}\\)",
    "solutionSteps": [
      "[1 mark] \\(|\\vec{a} + 2\\vec{b}|^{2} = |\\vec{a}|^{2} + 4\\vec{a} \\cdot \\vec{b} + 4|\\vec{b}|^{2}\\), so 13 = 9 + \\(4\\vec{a} \\cdot \\vec{b}\\) + 16 and \\(\\vec{a} \\cdot \\vec{b}\\) = −3.",
      "[1 mark] cos θ = \\(\\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}||\\vec{b}|}\\) = −3/6 = −1/2, so the angle between \\(\\vec{a}\\) and \\(\\vec{b}\\) is θ = 2π/3.",
      "[0.5 mark] \\(|2\\vec{a} - 3\\vec{b}|^{2} = 4|\\vec{a}|^{2} - 12\\vec{a} \\cdot \\vec{b} + 9|\\vec{b}|^{2}\\) = 36 + 36 + 36 = 108.",
      "[0.5 mark] \\(|2\\vec{a} - 3\\vec{b}|\\) = √108 = 6√3."
    ],
    "finalAnswer": "Angle 2π/3; \\(|2\\vec{a} - 3\\vec{b}| = 6\\sqrt{3}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-30b",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-5-1-30b"
  },
  {
    "id": "C12M-LT-VEC-075",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A ferry leaves its dock, sails three straight legs and comes back to the dock. The three legs are represented by the vectors \\(\\vec{a}\\), \\(\\vec{b}\\) and \\(\\vec{c}\\) (in km), so that \\(\\vec{a} + \\vec{b} + \\vec{c} = \\vec{0}\\). The first leg is 6 km long, the second leg is 10 km long and the third leg is perpendicular to the first. Find the length of the third leg and the angle between the directions of the first and second legs.",
    "answer": "Third leg 8 km; angle π − cos⁻¹(3/5)",
    "solutionSteps": [
      "[1 mark] \\(\\vec{c} = -(\\vec{a} + \\vec{b})\\) and \\(\\vec{c} \\cdot \\vec{a} = 0\\), so \\(|\\vec{a}|^{2} + \\vec{a} \\cdot \\vec{b} = 0\\) and \\(\\vec{a} \\cdot \\vec{b}\\) = −36 km².",
      "[1 mark] \\(|\\vec{c}|^{2} = |\\vec{a}|^{2} + |\\vec{b}|^{2} + 2\\vec{a} \\cdot \\vec{b}\\) = 36 + 100 − 72 = 64, so the third leg is 8 km long.",
      "[0.5 mark] cos θ = \\(\\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}||\\vec{b}|}\\) = −36/60 = −3/5.",
      "[0.5 mark] θ = cos⁻¹(−3/5) = π − cos⁻¹(3/5)."
    ],
    "finalAnswer": "Third leg 8 km; angle π − cos⁻¹(3/5)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-30b",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-5-1-30b"
  },
  {
    "id": "C12M-LT-VEC-076",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A survey drone flies the displacement \\(4\\hat{\\imath} + 3\\hat{\\jmath}\\) and then the displacement \\(5\\hat{\\jmath}\\), where \\(\\hat{\\imath}\\) points east, \\(\\hat{\\jmath}\\) points north and distances are in km. (i) Find the angle between the directions of the two legs. (ii) Find the component (projection) of the drone’s total displacement along the direction of its first leg.",
    "answer": "(i) cos⁻¹(3/5) (ii) 8 km",
    "solutionSteps": [
      "[0.5 mark] (i) Let \\(\\vec{a} = 4\\hat{\\imath} + 3\\hat{\\jmath}\\) and \\(\\vec{b} = 5\\hat{\\jmath}\\). Then \\(\\vec{a} \\cdot \\vec{b}\\) = (4)(0) + (3)(5) = 15.",
      "[0.5 mark] \\(|\\vec{a}|\\) = √(16 + 9) = 5 and \\(|\\vec{b}|\\) = 5.",
      "[0.5 mark] cos θ = 15/25 = 3/5, so the angle between the directions of the two legs is θ = cos⁻¹(3/5).",
      "[1 mark] (ii) The total displacement is \\(\\vec{a} + \\vec{b} = 4\\hat{\\imath} + 8\\hat{\\jmath}\\), and its projection on the original direction is \\(\\frac{(\\vec{a} + \\vec{b}) \\cdot \\vec{a}}{|\\vec{a}|} = \\frac{(4)(4) + (8)(3)}{5}\\) = 40/5.",
      "[0.5 mark] The component of the total displacement along the first leg is 8 km."
    ],
    "finalAnswer": "(i) cos⁻¹(3/5) (ii) 8 km",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-30b",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-5-1-30b"
  },
  {
    "id": "C12M-LT-VEC-077",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Vectors \\(\\vec{a}\\) and \\(\\vec{b}\\) satisfy \\(|\\vec{a}| = 4\\), \\(|\\vec{b}| = 3\\), and the angle between them is 2π/3. Find the real number k for which \\(|\\vec{a} + k\\vec{b}|\\) is least, and find this least value.",
    "answer": "k = 2/3; least value 2√3",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} \\cdot \\vec{b}\\) = (4)(3) cos(2π/3) = −6, so \\(|\\vec{a} + k\\vec{b}|^{2} = |\\vec{a}|^{2} + 2k\\vec{a} \\cdot \\vec{b} + k^{2}|\\vec{b}|^{2}\\) = 9k² − 12k + 16.",
      "[1 mark] 9k² − 12k + 16 = 9(k − 2/3)² + 12, which is least when k = 2/3.",
      "[1 mark] The least value of \\(|\\vec{a} + k\\vec{b}|\\) is √12 = 2√3."
    ],
    "finalAnswer": "k = 2/3; least value 2√3",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-30b",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-5-1-30b"
  },
  {
    "id": "C12M-LT-VEC-078",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The unit vector in the direction of \\(\\overrightarrow{PQ}\\), where P and Q are the points (1, −2, 3) and (3, 1, −3) respectively, is",
    "options": [
      "\\(-\\frac{2}{7}\\hat{\\imath} - \\frac{3}{7}\\hat{\\jmath} + \\frac{6}{7}\\hat{k}\\)",
      "\\(\\frac{2}{7}\\hat{\\imath} + \\frac{3}{7}\\hat{\\jmath} - \\frac{6}{7}\\hat{k}\\)",
      "\\(2\\hat{\\imath} + 3\\hat{\\jmath} - 6\\hat{k}\\)",
      "\\(\\frac{1}{\\sqrt{17}}(4\\hat{\\imath} - \\hat{\\jmath})\\)"
    ],
    "answer": "\\(\\frac{2}{7}\\hat{\\imath} + \\frac{3}{7}\\hat{\\jmath} - \\frac{6}{7}\\hat{k}\\)",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{PQ}\\) = (3 − 1)\\(\\hat{\\imath}\\) + (1 + 2)\\(\\hat{\\jmath}\\) + (−3 − 3)\\(\\hat{k}\\) = \\(2\\hat{\\imath} + 3\\hat{\\jmath} - 6\\hat{k}\\), and \\(|\\overrightarrow{PQ}|\\) = √(4 + 9 + 36) = 7, so the unit vector is \\(\\frac{2}{7}\\hat{\\imath} + \\frac{3}{7}\\hat{\\jmath} - \\frac{6}{7}\\hat{k}\\). (The first option points from Q to P.) Correct option: (B)."
    ],
    "finalAnswer": "(B) \\(\\frac{2}{7}\\hat{\\imath} + \\frac{3}{7}\\hat{\\jmath} - \\frac{6}{7}\\hat{k}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-24",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-24"
  },
  {
    "id": "C12M-LT-VEC-079",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A vector \\(\\vec{r}\\) makes equal acute angles with the three coordinate axes, and its projection on the vector \\(\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k}\\) is 10. Then \\(\\vec{r}\\) is",
    "options": [
      "\\(-6\\hat{\\imath} - 6\\hat{\\jmath} - 6\\hat{k}\\)",
      "\\(\\frac{10}{\\sqrt{3}}(\\hat{\\imath} + \\hat{\\jmath} + \\hat{k})\\)",
      "\\(6\\hat{\\imath} + 6\\hat{\\jmath} + 6\\hat{k}\\)",
      "\\(2\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k}\\)"
    ],
    "answer": "\\(6\\hat{\\imath} + 6\\hat{\\jmath} + 6\\hat{k}\\)",
    "solutionSteps": [
      "[1 mark] Equal acute angles give \\(\\vec{r} = c(\\hat{\\imath} + \\hat{\\jmath} + \\hat{k})\\) with c > 0. Its projection on \\(\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k}\\) is \\(\\frac{c(1 + 2 + 2)}{3}\\) = 5c/3 = 10, so c = 6 and \\(\\vec{r} = 6\\hat{\\imath} + 6\\hat{\\jmath} + 6\\hat{k}\\). (\\(-6\\hat{\\imath} - 6\\hat{\\jmath} - 6\\hat{k}\\) makes equal obtuse angles, and \\(2\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k}\\) forgets to divide by the magnitude 3.) Correct option: (C)."
    ],
    "finalAnswer": "(C) \\(6\\hat{\\imath} + 6\\hat{\\jmath} + 6\\hat{k}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-24",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-24"
  },
  {
    "id": "C12M-LT-VEC-080",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "Find a vector of magnitude 12 in the direction opposite to that of \\(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\), and write its direction cosines.",
    "answer": "\\(-8\\hat{\\imath} + 4\\hat{\\jmath} - 8\\hat{k}\\); direction cosines −2/3, 1/3, −2/3",
    "solutionSteps": [
      "[0.5 mark] \\(|2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}|\\) = √(4 + 1 + 4) = 3.",
      "[1 mark] The required vector is \\(-12 \\cdot \\frac{1}{3}(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}) = -8\\hat{\\imath} + 4\\hat{\\jmath} - 8\\hat{k}\\).",
      "[0.5 mark] Its direction cosines are −8/12, 4/12, −8/12, that is, −2/3, 1/3, −2/3."
    ],
    "finalAnswer": "\\(-8\\hat{\\imath} + 4\\hat{\\jmath} - 8\\hat{k}\\); direction cosines −2/3, 1/3, −2/3",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-24",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-24"
  },
  {
    "id": "C12M-LT-VEC-081",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A vector \\(\\vec{r}\\) has direction ratios 2, −3, 6 and magnitude 21, and it makes an acute angle with the x-axis. Find \\(\\vec{r}\\) and its direction cosines.",
    "answer": "\\(\\vec{r} = 6\\hat{\\imath} - 9\\hat{\\jmath} + 18\\hat{k}\\); direction cosines 2/7, −3/7, 6/7",
    "solutionSteps": [
      "[0.5 mark] \\(\\vec{r} = \\lambda(2\\hat{\\imath} - 3\\hat{\\jmath} + 6\\hat{k})\\), and \\(|2\\hat{\\imath} - 3\\hat{\\jmath} + 6\\hat{k}|\\) = √(4 + 9 + 36) = 7.",
      "[0.5 mark] 7|λ| = 21, so λ = 3 or λ = −3.",
      "[0.5 mark] The angle with the x-axis is acute, so the x-component is positive: λ = 3 and \\(\\vec{r} = 6\\hat{\\imath} - 9\\hat{\\jmath} + 18\\hat{k}\\).",
      "[0.5 mark] Direction cosines: 6/21, −9/21, 18/21, that is, 2/7, −3/7, 6/7."
    ],
    "finalAnswer": "\\(\\vec{r} = 6\\hat{\\imath} - 9\\hat{\\jmath} + 18\\hat{k}\\); direction cosines 2/7, −3/7, 6/7",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-24",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-24"
  },
  {
    "id": "C12M-LT-VEC-082",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A kite is flown from a reel at the origin O on level ground. At one moment the kite is at the point K(12, 16, 15), with coordinates in metres and the z-axis vertical. Taking the string as straight, the angle of elevation of the kite from the reel (the angle that \\(\\overrightarrow{OK}\\) makes with the level ground) is",
    "options": [
      "cos⁻¹(3/5)",
      "cos⁻¹(16/25)",
      "cos⁻¹(12/25)",
      "sin⁻¹(3/5)"
    ],
    "answer": "sin⁻¹(3/5)",
    "solutionSteps": [
      "[1 mark] \\(|\\overrightarrow{OK}|\\) = √(144 + 256 + 225) = 25 m, so the direction cosine of \\(\\overrightarrow{OK}\\) with the vertical z-axis is 15/25 = 3/5 and \\(\\overrightarrow{OK}\\) makes the angle cos⁻¹(3/5) with the vertical. The angle with the level ground is the complement of this, so its sine is 3/5: the angle of elevation is sin⁻¹(3/5). (cos⁻¹(3/5) is the angle with the vertical, and cos⁻¹(12/25) and cos⁻¹(16/25) are the angles with the x- and y-axes.) Correct option: (D)."
    ],
    "finalAnswer": "(D) sin⁻¹(3/5)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-24",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-24"
  },
  {
    "id": "C12M-LT-VEC-083",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A ship leaves a port O. Taking O as the origin, \\(\\hat{\\imath}\\) due east and \\(\\hat{\\jmath}\\) due north, with distances in km, its position vector after two hours is \\(24\\hat{\\imath} + 7\\hat{\\jmath}\\). It keeps sailing in the same straight line. (i) Find the unit vector along its course. (ii) Find its position vector when it is 75 km from the port.",
    "answer": "(i) \\(\\frac{24}{25}\\hat{\\imath} + \\frac{7}{25}\\hat{\\jmath}\\) (ii) \\(72\\hat{\\imath} + 21\\hat{\\jmath}\\)",
    "solutionSteps": [
      "[0.5 mark] (i) \\(|24\\hat{\\imath} + 7\\hat{\\jmath}|\\) = √(576 + 49) = 25 km.",
      "[0.5 mark] The unit vector along the course is \\(\\frac{1}{25}(24\\hat{\\imath} + 7\\hat{\\jmath}) = \\frac{24}{25}\\hat{\\imath} + \\frac{7}{25}\\hat{\\jmath}\\).",
      "[1 mark] (ii) Position vector = \\(75\\left(\\frac{24}{25}\\hat{\\imath} + \\frac{7}{25}\\hat{\\jmath}\\right) = 72\\hat{\\imath} + 21\\hat{\\jmath}\\) (in km)."
    ],
    "finalAnswer": "(i) \\(\\frac{24}{25}\\hat{\\imath} + \\frac{7}{25}\\hat{\\jmath}\\) (ii) \\(72\\hat{\\imath} + 21\\hat{\\jmath}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-24",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-24"
  },
  {
    "id": "C12M-LT-VEC-084",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The position vectors of the points P and Q are \\(2\\hat{\\imath} - \\hat{\\jmath} + 3\\hat{k}\\) and \\(4\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}\\) respectively. The position vector of the point that divides PQ externally in the ratio 3 : 1 is",
    "options": [
      "\\(\\frac{7}{2}\\hat{\\imath} + \\frac{1}{2}\\hat{\\jmath}\\)",
      "\\(\\hat{\\imath} - 2\\hat{\\jmath} + 5\\hat{k}\\)",
      "\\(10\\hat{\\imath} + 4\\hat{\\jmath} - 6\\hat{k}\\)",
      "\\(5\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k}\\)"
    ],
    "answer": "\\(5\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k}\\)",
    "solutionSteps": [
      "[1 mark] For external division in the ratio 3 : 1, the position vector is \\(\\frac{3\\vec{q} - \\vec{p}}{3 - 1} = \\frac{(12 - 2)\\hat{\\imath} + (3 + 1)\\hat{\\jmath} + (-3 - 3)\\hat{k}}{2} = 5\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k}\\). (The first option is the internal point, the second uses \\(\\frac{3\\vec{p} - \\vec{q}}{2}\\), and the third forgets to divide by 2.) Correct option: (D)."
    ],
    "finalAnswer": "(D) \\(5\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-14",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-14"
  },
  {
    "id": "C12M-LT-VEC-085",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The points P and Q have position vectors \\(2\\hat{\\imath} - \\hat{\\jmath} + 4\\hat{k}\\) and \\(-\\hat{\\imath} + 5\\hat{\\jmath} + \\hat{k}\\) respectively. Find the position vector of the point C on the segment PQ such that PC : CQ = 1 : 2, and find the length of PC.",
    "answer": "\\(\\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k}\\); PC = √6 units",
    "solutionSteps": [
      "[1 mark] C divides PQ internally in the ratio 1 : 2, so \\(\\vec{c} = \\frac{1 \\cdot \\vec{q} + 2\\vec{p}}{1 + 2} = \\frac{(-1 + 4)\\hat{\\imath} + (5 - 2)\\hat{\\jmath} + (1 + 8)\\hat{k}}{3} = \\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k}\\).",
      "[0.5 mark] \\(\\overrightarrow{PC} = \\vec{c} - \\vec{p} = -\\hat{\\imath} + 2\\hat{\\jmath} - \\hat{k}\\).",
      "[0.5 mark] PC = √(1 + 4 + 1) = √6 units."
    ],
    "finalAnswer": "\\(\\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k}\\); PC = √6 units",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-24",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-24"
  },
  {
    "id": "C12M-LT-VEC-086",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A drone flies in a straight line at a constant speed from the waypoint with position vector \\(\\hat{\\imath} - 2\\hat{\\jmath} + 3\\hat{k}\\) to the waypoint with position vector \\(7\\hat{\\imath} + 7\\hat{\\jmath} - 9\\hat{k}\\) (in metres), taking 60 seconds. Its position vector 20 seconds after it leaves the first waypoint is",
    "options": [
      "\\(5\\hat{\\imath} + 4\\hat{\\jmath} - 5\\hat{k}\\)",
      "\\(4\\hat{\\imath} + \\frac{5}{2}\\hat{\\jmath} - 3\\hat{k}\\)",
      "\\(\\frac{7}{3}\\hat{\\imath} + \\frac{7}{3}\\hat{\\jmath} - 3\\hat{k}\\)",
      "\\(3\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}\\)"
    ],
    "answer": "\\(3\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}\\)",
    "solutionSteps": [
      "[1 mark] At constant speed, after 20 s of the 60 s the drone has covered one-third of the way, so its position divides the segment in the ratio 1 : 2: \\(\\frac{2(\\hat{\\imath} - 2\\hat{\\jmath} + 3\\hat{k}) + (7\\hat{\\imath} + 7\\hat{\\jmath} - 9\\hat{k})}{3} = \\frac{9\\hat{\\imath} + 3\\hat{\\jmath} - 3\\hat{k}}{3} = 3\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}\\). (\\(5\\hat{\\imath} + 4\\hat{\\jmath} - 5\\hat{k}\\) uses the ratio 2 : 1, the second option is the mid-point, and the third is one-third of the second position vector alone.) Correct option: (D)."
    ],
    "finalAnswer": "(D) \\(3\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-14",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-14"
  },
  {
    "id": "C12M-LT-VEC-087",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A straight zip-line runs from the top of a tower at A(0, 0, 12) to a post at B(20, 10, 6), with coordinates in metres and the z-axis vertical. The cable is continued in the same straight line beyond B to an anchor C so that AC : BC = 2 : 1. Find the position vector of C and the length of the extension BC.",
    "answer": "\\(40\\hat{\\imath} + 20\\hat{\\jmath}\\) (the anchor is at ground level); BC = 2√134 m",
    "solutionSteps": [
      "[1 mark] C divides AB externally in the ratio 2 : 1, so \\(\\vec{c} = \\frac{2\\vec{b} - \\vec{a}}{2 - 1} = (40 - 0)\\hat{\\imath} + (20 - 0)\\hat{\\jmath} + (12 - 12)\\hat{k} = 40\\hat{\\imath} + 20\\hat{\\jmath}\\); the anchor is at ground level.",
      "[0.5 mark] \\(\\overrightarrow{BC} = \\vec{c} - \\vec{b} = 20\\hat{\\imath} + 10\\hat{\\jmath} - 6\\hat{k}\\).",
      "[0.5 mark] BC = √(400 + 100 + 36) = √536 = 2√134 m."
    ],
    "finalAnswer": "\\(40\\hat{\\imath} + 20\\hat{\\jmath}\\) (the anchor is at ground level); BC = 2√134 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-14",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-14"
  },
  {
    "id": "C12M-LT-VEC-088",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A delivery drone flies from its base along the displacement \\(4\\hat{\\imath} + 3\\hat{\\jmath}\\) and then along the displacement \\(2\\hat{\\imath} - 11\\hat{\\jmath}\\), where \\(\\hat{\\imath}\\) points east, \\(\\hat{\\jmath}\\) points north and distances are in km. How far is the drone from its base at the end?",
    "options": [
      "10 km",
      "14 km",
      "5 + 5√5 km",
      "2√13 km"
    ],
    "answer": "10 km",
    "solutionSteps": [
      "[1 mark] The total displacement is \\((4 + 2)\\hat{\\imath} + (3 - 11)\\hat{\\jmath} = 6\\hat{\\imath} - 8\\hat{\\jmath}\\), whose magnitude is √(36 + 64) = 10 km. (5 + 5√5 km is the length of the path flown, not the distance from the base.) Correct option: (A)."
    ],
    "finalAnswer": "(A) 10 km",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-089",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The base joint of a telescopic robotic arm is at P(1, 2, 0) and its gripper is at Q(7, −1, 6), with coordinates in cm. The arm is shortened by 3 cm, so that the gripper moves 3 cm along the straight arm towards P. The new position of the gripper is",
    "options": [
      "(5, 0, 4)",
      "(9, −2, 8)",
      "(3, 1, 2)",
      "(4, 1/2, 3)"
    ],
    "answer": "(5, 0, 4)",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{QP} = -6\\hat{\\imath} + 3\\hat{\\jmath} - 6\\hat{k}\\), of length √(36 + 9 + 36) = 9 cm, so the unit vector from Q towards P is \\(\\frac{1}{3}(-2\\hat{\\imath} + \\hat{\\jmath} - 2\\hat{k})\\). Moving 3 cm along it takes the gripper from (7, −1, 6) to (7 − 2, −1 + 1, 6 − 2) = (5, 0, 4). ((9, −2, 8) moves away from P, (3, 1, 2) is 3 cm from P, and (4, 1/2, 3) is the mid-point of PQ.) Correct option: (A)."
    ],
    "finalAnswer": "(A) (5, 0, 4)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-090",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A triangular flower bed has corners O, A and B. Taking O as the origin, with distances in metres, \\(\\overrightarrow{OA} = 6\\hat{\\imath} + 2\\hat{\\jmath}\\) and \\(\\overrightarrow{OB} = 2\\hat{\\imath} + 5\\hat{\\jmath}\\). The area of the flower bed is",
    "options": [
      "11 m²",
      "13 m²",
      "22 m²",
      "26 m²"
    ],
    "answer": "13 m²",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{OA} \\times \\overrightarrow{OB} = (6 \\times 5 - 2 \\times 2)\\hat{k} = 26\\hat{k}\\), so the area is \\(\\frac{1}{2}|\\overrightarrow{OA} \\times \\overrightarrow{OB}|\\) = 13 m². (26 m² forgets the half; 22 is the dot product.) Correct option: (B)."
    ],
    "finalAnswer": "(B) 13 m²",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-091",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "Two drones take off from the same pad. One minute later their displacements from the pad are \\(20\\hat{\\imath} - 10\\hat{\\jmath} + 20\\hat{k}\\) and \\(10\\hat{\\imath} + 20\\hat{\\jmath} + 20\\hat{k}\\) (in metres, with \\(\\hat{k}\\) vertical). How far apart are the two drones at that moment?",
    "options": [
      "10√10 m",
      "10√26 m",
      "60 m",
      "30 m"
    ],
    "answer": "10√10 m",
    "solutionSteps": [
      "[1 mark] The vector from the first drone to the second is \\((10 - 20)\\hat{\\imath} + (20 + 10)\\hat{\\jmath} + (20 - 20)\\hat{k} = -10\\hat{\\imath} + 30\\hat{\\jmath}\\), so the drones are √(100 + 900) = 10√10 m apart. (10√26 m is the magnitude of the sum of the two displacements, 60 m adds their distances from the pad, and 30 m is each drone's distance from the pad.) Correct option: (A)."
    ],
    "finalAnswer": "(A) 10√10 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-092",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A straight road runs from a junction O in the direction of \\(3\\hat{\\imath} + 4\\hat{\\jmath}\\). A cyclist's displacement from O is \\(7\\hat{\\imath} + \\hat{\\jmath}\\) (in km). The projection of the cyclist's displacement on the direction of the road is",
    "options": [
      "5/√2 km",
      "25 km",
      "√50 km",
      "5 km"
    ],
    "answer": "5 km",
    "solutionSteps": [
      "[1 mark] Projection = \\(\\frac{(7\\hat{\\imath} + \\hat{\\jmath}) \\cdot (3\\hat{\\imath} + 4\\hat{\\jmath})}{|3\\hat{\\imath} + 4\\hat{\\jmath}|}\\) = (21 + 4)/5 = 5 km. (5/√2 km is the projection the other way round, on the cyclist's displacement.) Correct option: (D)."
    ],
    "finalAnswer": "(D) 5 km",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-093",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A drone flies from A to B and then from B to C, where \\(\\overrightarrow{AB} = 2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\) and \\(\\overrightarrow{BC} = 4\\hat{\\imath} + 4\\hat{\\jmath} + 2\\hat{k}\\) (in metres). The angle ABC between the two legs, measured at the turning point B, is",
    "options": [
      "cos⁻¹(8/9)",
      "π − cos⁻¹(4/9)",
      "cos⁻¹(4/27)",
      "cos⁻¹(4/9)"
    ],
    "answer": "π − cos⁻¹(4/9)",
    "solutionSteps": [
      "[1 mark] The angle ABC is the angle between \\(\\overrightarrow{BA}\\) and \\(\\overrightarrow{BC}\\), and \\(\\overrightarrow{BA} = -\\overrightarrow{AB} = -2\\hat{\\imath} + \\hat{\\jmath} - 2\\hat{k}\\). \\(\\overrightarrow{BA} \\cdot \\overrightarrow{BC}\\) = −8 + 4 − 4 = −8, with \\(|\\overrightarrow{BA}|\\) = 3 and \\(|\\overrightarrow{BC}|\\) = 6, so cos(∠ABC) = −8/18 = −4/9 and ∠ABC = π − cos⁻¹(4/9). (cos⁻¹(4/9) is the angle between the directions of the two legs, the angle the drone turns through, not the angle ABC.) Correct option: (B)."
    ],
    "finalAnswer": "(B) π − cos⁻¹(4/9)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-094",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A triangular sail has corners at O(0, 0, 0), A(2, 0, 6) and B(0, 3, 6), with coordinates in metres. The area of the sail is",
    "options": [
      "18 m²",
      "6√14 m²",
      "3√14 m²",
      "√47 m²"
    ],
    "answer": "3√14 m²",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{OA} \\times \\overrightarrow{OB} = \\begin{vmatrix} \\hat{\\imath} & \\hat{\\jmath} & \\hat{k} \\\\ 2 & 0 & 6 \\\\ 0 & 3 & 6 \\end{vmatrix} = -18\\hat{\\imath} - 12\\hat{\\jmath} + 6\\hat{k}\\), of magnitude √504 = 6√14, so the area is \\(\\frac{1}{2}\\)(6√14) = 3√14 m². Correct option: (C)."
    ],
    "finalAnswer": "(C) 3√14 m²",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-095",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "An airport runway points along the vector \\(3\\hat{\\imath} + 4\\hat{\\jmath}\\), where \\(\\hat{\\imath}\\) points east and \\(\\hat{\\jmath}\\) points north. The wind blows with velocity \\(10\\hat{\\imath} + 5\\hat{\\jmath}\\) km/h. The crosswind, that is, the component of the wind's velocity perpendicular to the runway, has magnitude",
    "options": [
      "10 km/h",
      "5√5 km/h",
      "25 km/h",
      "5 km/h"
    ],
    "answer": "5 km/h",
    "solutionSteps": [
      "[1 mark] The crosswind is \\(|\\vec{w}|\\) sin θ = \\(\\frac{|\\vec{w} \\times \\vec{r}|}{|\\vec{r}|}\\), where \\(\\vec{w} = 10\\hat{\\imath} + 5\\hat{\\jmath}\\) and \\(\\vec{r} = 3\\hat{\\imath} + 4\\hat{\\jmath}\\). \\(\\vec{w} \\times \\vec{r} = (40 - 15)\\hat{k} = 25\\hat{k}\\) and \\(|\\vec{r}|\\) = 5, so the crosswind is 25/5 = 5 km/h. (10 km/h is the component along the runway, 5√5 km/h is the full wind speed, and 25 km/h forgets to divide by \\(|\\vec{r}|\\).) Correct option: (D)."
    ],
    "finalAnswer": "(D) 5 km/h",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-91",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-91"
  },
  {
    "id": "C12M-LT-VEC-096",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A straight wire is stretched between two pole tops with position vectors \\(\\hat{\\imath} + 2\\hat{\\jmath} + 6\\hat{k}\\) and \\(7\\hat{\\imath} + 5\\hat{\\jmath} + 3\\hat{k}\\) (in metres). A bird sits on the wire at a point twice as far from the first pole top as from the second. The position vector of the bird is",
    "options": [
      "\\(3\\hat{\\imath} + 3\\hat{\\jmath} + 5\\hat{k}\\)",
      "\\(5\\hat{\\imath} + 4\\hat{\\jmath} + 4\\hat{k}\\)",
      "\\(4\\hat{\\imath} + \\frac{7}{2}\\hat{\\jmath} + \\frac{9}{2}\\hat{k}\\)",
      "\\(13\\hat{\\imath} + 8\\hat{\\jmath}\\)"
    ],
    "answer": "\\(5\\hat{\\imath} + 4\\hat{\\jmath} + 4\\hat{k}\\)",
    "solutionSteps": [
      "[1 mark] The bird divides the wire internally in the ratio 2 : 1 from the first pole top, so its position vector is \\(\\frac{2(7\\hat{\\imath} + 5\\hat{\\jmath} + 3\\hat{k}) + (\\hat{\\imath} + 2\\hat{\\jmath} + 6\\hat{k})}{3} = 5\\hat{\\imath} + 4\\hat{\\jmath} + 4\\hat{k}\\). (The first option uses the ratio 1 : 2 and the third is the mid-point.) Correct option: (B)."
    ],
    "finalAnswer": "(B) \\(5\\hat{\\imath} + 4\\hat{\\jmath} + 4\\hat{k}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-097",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A camera is fixed at C(2, −1, 1) and a drone hovers at D(6, 1, 5), with coordinates in metres. The unit vector pointing from the drone towards the camera is",
    "options": [
      "\\(\\frac{2}{3}\\hat{\\imath} + \\frac{1}{3}\\hat{\\jmath} + \\frac{2}{3}\\hat{k}\\)",
      "\\(-4\\hat{\\imath} - 2\\hat{\\jmath} - 4\\hat{k}\\)",
      "\\(-\\frac{2}{3}\\hat{\\imath} - \\frac{1}{3}\\hat{\\jmath} - \\frac{2}{3}\\hat{k}\\)",
      "\\(\\frac{1}{\\sqrt{62}}(6\\hat{\\imath} + \\hat{\\jmath} + 5\\hat{k})\\)"
    ],
    "answer": "\\(-\\frac{2}{3}\\hat{\\imath} - \\frac{1}{3}\\hat{\\jmath} - \\frac{2}{3}\\hat{k}\\)",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{DC} = (2 - 6)\\hat{\\imath} + (-1 - 1)\\hat{\\jmath} + (1 - 5)\\hat{k} = -4\\hat{\\imath} - 2\\hat{\\jmath} - 4\\hat{k}\\), of magnitude 6, so the unit vector is \\(-\\frac{2}{3}\\hat{\\imath} - \\frac{1}{3}\\hat{\\jmath} - \\frac{2}{3}\\hat{k}\\). (The first option points from the camera to the drone.) Correct option: (C)."
    ],
    "finalAnswer": "(C) \\(-\\frac{2}{3}\\hat{\\imath} - \\frac{1}{3}\\hat{\\jmath} - \\frac{2}{3}\\hat{k}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-098",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Two guy ropes run straight from the top T of a tent pole to pegs P and Q, with TP = 5 m and TQ = 8 m. The triangle TPQ has area 10 m². The angle between \\(\\overrightarrow{TP}\\) and \\(\\overrightarrow{TQ}\\) is",
    "options": [
      "π/6 only",
      "5π/6 only",
      "π/6 or 5π/6",
      "π/3"
    ],
    "answer": "π/6 or 5π/6",
    "solutionSteps": [
      "[1 mark] Area = \\(\\frac{1}{2}|\\overrightarrow{TP} \\times \\overrightarrow{TQ}|\\) = \\(\\frac{1}{2}\\)(5)(8) sin θ = 20 sin θ = 10, so sin θ = 1/2. With 0 ≤ θ ≤ π, both θ = π/6 and θ = 5π/6 give this area, and the data do not decide between them. Correct option: (C)."
    ],
    "finalAnswer": "(C) π/6 or 5π/6",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-099",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Three survey pegs are at K(1, 2, −1), L(5, 4, 1) and M(−1, 1, −2), with coordinates in metres measured from a fixed reference point and the z-axis vertical. A surveyor walks in a straight line from M to L. Which statement is true?",
    "options": [
      "She passes K after covering one-third of the distance from M to L.",
      "She passes K after covering two-thirds of the distance from M to L.",
      "She does not pass K, because K lies beyond L.",
      "She does not pass K, because K is not on the line ML."
    ],
    "answer": "She passes K after covering one-third of the distance from M to L.",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{MK} = 2\\hat{\\imath} + \\hat{\\jmath} + \\hat{k}\\) and \\(\\overrightarrow{ML} = 6\\hat{\\imath} + 3\\hat{\\jmath} + 3\\hat{k} = 3\\overrightarrow{MK}\\), so K lies on the segment ML with MK = \\(\\frac{1}{3}\\)ML: the surveyor passes K after one-third of the distance. Correct option: (A)."
    ],
    "finalAnswer": "(A) She passes K after covering one-third of the distance from M to L.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-92",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-92"
  },
  {
    "id": "C12M-LT-VEC-100",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The vector \\(\\frac{1}{3}(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k})\\) is a unit vector. Reason (R) : The magnitude of the vector \\(x\\hat{\\imath} + y\\hat{\\jmath} + z\\hat{k}\\) is \\(\\sqrt{x^{2} + y^{2} + z^{2}}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By the formula in Reason (R), the magnitude is \\(\\frac{1}{3}\\)√(4 + 1 + 4) = 1, so Assertion (A) is true, and Reason (R), which is true, is exactly what shows it. Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-3-1-20"
  },
  {
    "id": "C12M-LT-VEC-101",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The direction cosines of the vector \\(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\) are 2, −1, 2. Reason (R) : The direction cosines of a non-zero vector are its components divided by its magnitude.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] The magnitude is 3, so the direction cosines are 2/3, −1/3, 2/3; the numbers 2, −1, 2 are only direction ratios (their squares add up to 9, not 1). So Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-3-1-20"
  },
  {
    "id": "C12M-LT-VEC-102",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The vector \\(\\hat{\\imath} + \\hat{\\jmath} + \\hat{k}\\) makes equal acute angles with the three coordinate axes. Reason (R) : If a vector makes equal angles with the three coordinate axes, then each of these angles is acute.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] The direction cosines of \\(\\hat{\\imath} + \\hat{\\jmath} + \\hat{k}\\) are 1/√3, 1/√3, 1/√3, all positive, so the three angles are equal and acute: Assertion (A) is true. Reason (R) is false: \\(-\\hat{\\imath} - \\hat{\\jmath} - \\hat{k}\\) also makes equal angles with the three axes, but its direction cosines are −1/√3, −1/√3, −1/√3, so each of its angles is obtuse. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-103",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The zero vector has direction cosines 0, 0, 0. Reason (R) : The zero vector has zero magnitude, so it cannot be assigned a definite direction.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Direction cosines l, m, n always satisfy l² + m² + n² = 1, and 0² + 0² + 0² = 0, so 0, 0, 0 cannot be direction cosines: Assertion (A) is false. Reason (R) is true: the zero vector has no definite direction (it may be regarded as having any direction). Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-3-1-20"
  },
  {
    "id": "C12M-LT-VEC-104",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The mid-point of the segment joining the points with position vectors \\(3\\hat{\\imath} - \\hat{\\jmath} + 4\\hat{k}\\) and \\(-\\hat{\\imath} + 5\\hat{\\jmath} + 2\\hat{k}\\) has position vector \\(\\hat{\\imath} + 2\\hat{\\jmath} + 3\\hat{k}\\). Reason (R) : The point dividing the segment joining the points with position vectors \\(\\vec{a}\\) and \\(\\vec{b}\\) internally in the ratio m : n has position vector \\(\\frac{m\\vec{b} + n\\vec{a}}{m + n}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] With m = n = 1, Reason (R) gives \\(\\frac{1}{2}\\left((3 - 1)\\hat{\\imath} + (-1 + 5)\\hat{\\jmath} + (4 + 2)\\hat{k}\\right) = \\hat{\\imath} + 2\\hat{\\jmath} + 3\\hat{k}\\). Both statements are true and Reason (R) gives Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-3-1-20"
  },
  {
    "id": "C12M-LT-VEC-105",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Addition, scalar multiple, section formula (position vector dividing a segment)",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The points K(2, −1, 1), L(4, 0, −1) and M(8, 2, −5) are collinear. Reason (R) : For these points, \\(\\overrightarrow{KL} \\cdot \\overrightarrow{LM}\\) > 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{KL} = 2\\hat{\\imath} + \\hat{\\jmath} - 2\\hat{k}\\) and \\(\\overrightarrow{LM} = 4\\hat{\\imath} + 2\\hat{\\jmath} - 4\\hat{k} = 2\\overrightarrow{KL}\\), so the points are collinear and Assertion (A) is true. \\(\\overrightarrow{KL} \\cdot \\overrightarrow{LM}\\) = 8 + 2 + 8 = 18 > 0, so Reason (R) is true, but a positive dot product only says the angle is acute; it does not show that the vectors are parallel. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-3-1-20"
  },
  {
    "id": "C12M-LT-VEC-106",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The angle between \\(\\vec{a} = \\hat{\\imath} - 2\\hat{\\jmath} + 2\\hat{k}\\) and \\(\\vec{b} = -2\\hat{\\imath} + 4\\hat{\\jmath} - 4\\hat{k}\\) is π. Reason (R) : If \\(\\vec{a} \\cdot \\vec{b}\\) < 0 for two non-zero vectors \\(\\vec{a}\\) and \\(\\vec{b}\\), then the angle θ between them satisfies π/2 < θ < π.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] \\(\\vec{b} = -2\\vec{a}\\), so \\(\\vec{b}\\) points exactly opposite to \\(\\vec{a}\\) and the angle is π: Assertion (A) is true. Reason (R) is false: here \\(\\vec{a} \\cdot \\vec{b}\\) = −18 < 0, yet θ = π, which does not satisfy θ < π. (\\(\\vec{a} \\cdot \\vec{b}\\) < 0 gives only π/2 < θ ≤ π.) Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-107",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The vectors \\(2\\hat{\\imath} - \\hat{\\jmath} + 3\\hat{k}\\) and \\(\\hat{\\imath} + 5\\hat{\\jmath} + \\hat{k}\\) are perpendicular. Reason (R) : If \\(\\vec{a} \\cdot \\vec{b} = 0\\), then \\(\\vec{a} = \\vec{0}\\) or \\(\\vec{b} = \\vec{0}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] The dot product is 2 − 5 + 3 = 0 and both vectors are non-zero, so they are perpendicular: Assertion (A) is true. The same pair shows that Reason (R) is false: a zero dot product does not force either vector to be zero. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-108",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : For \\(\\vec{a} = 2\\hat{\\imath} + \\hat{\\jmath} - 2\\hat{k}\\) and \\(\\vec{b} = \\hat{\\imath} - 2\\hat{\\jmath}\\), \\(|\\vec{a} + \\vec{b}|^{2} = |\\vec{a}|^{2} + |\\vec{b}|^{2}\\). Reason (R) : For any two vectors \\(\\vec{a}\\) and \\(\\vec{b}\\), \\(|\\vec{a} + \\vec{b}| \\leq |\\vec{a}| + |\\vec{b}|\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} + \\vec{b} = 3\\hat{\\imath} - \\hat{\\jmath} - 2\\hat{k}\\), so \\(|\\vec{a} + \\vec{b}|^{2}\\) = 14 = 9 + 5: Assertion (A) is true, because \\(\\vec{a} \\cdot \\vec{b}\\) = 2 − 2 + 0 = 0. Reason (R), the triangle inequality, is true for all vectors, but it is an inequality and does not explain the equality in Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-109",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The angle between \\(\\vec{a} = \\hat{\\imath} - \\hat{k}\\) and \\(\\vec{b} = -\\hat{\\imath} + \\hat{\\jmath}\\) is π/3. Reason (R) : The angle θ between two non-zero vectors \\(\\vec{a}\\) and \\(\\vec{b}\\) is given by cos θ = \\(\\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}||\\vec{b}|}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} \\cdot \\vec{b}\\) = −1 and \\(|\\vec{a}| = |\\vec{b}|\\) = √2, so by Reason (R), cos θ = −1/2 and θ = 2π/3, not π/3. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-110",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : \\(\\hat{\\jmath} \\times \\hat{\\imath} = -\\hat{k}\\). Reason (R) : \\(\\hat{\\imath} \\cdot \\hat{\\jmath} = 0\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] \\(\\hat{\\imath} \\times \\hat{\\jmath} = \\hat{k}\\), so \\(\\hat{\\jmath} \\times \\hat{\\imath} = -(\\hat{\\imath} \\times \\hat{\\jmath}) = -\\hat{k}\\): Assertion (A) is true. Reason (R) is true too, but it is a fact about the scalar product and does not explain a vector product. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-111",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The area of the parallelogram whose adjacent sides are \\(\\hat{\\imath} + 2\\hat{\\jmath}\\) and \\(3\\hat{\\jmath} - \\hat{k}\\) is √14 sq. units. Reason (R) : The area of a parallelogram with adjacent sides \\(\\vec{a}\\) and \\(\\vec{b}\\) is \\(|\\vec{a} \\times \\vec{b}|\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] \\((\\hat{\\imath} + 2\\hat{\\jmath}) \\times (3\\hat{\\jmath} - \\hat{k}) = -2\\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k}\\), of magnitude √(4 + 1 + 9) = √14. Both statements are true and Reason (R) is the rule used. Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-112",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : For \\(\\vec{a} = 2\\hat{\\imath} - 4\\hat{\\jmath} + 6\\hat{k}\\) and \\(\\vec{b} = -\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k}\\), \\(\\vec{a} \\times \\vec{b} = \\vec{0}\\). Reason (R) : For two non-zero vectors \\(\\vec{a}\\) and \\(\\vec{b}\\), \\(\\vec{a} \\times \\vec{b} = \\vec{0}\\) only when \\(\\vec{a}\\) and \\(\\vec{b}\\) have the same direction.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} = -2\\vec{b}\\), so the vectors are parallel and \\(\\vec{a} \\times \\vec{b} = \\vec{0}\\): Assertion (A) is true. The same pair shows that Reason (R) is false: the cross product of non-zero vectors is zero when they are parallel in the same OR in opposite directions (θ = 0 or θ = π). Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-113",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : For \\(\\vec{a} = \\hat{\\imath} + 2\\hat{\\jmath}\\) and \\(\\vec{b} = \\hat{\\jmath} - \\hat{k}\\), \\(\\vec{a} \\times \\vec{b} = \\vec{b} \\times \\vec{a}\\). Reason (R) : \\(\\vec{a} \\times \\vec{b} = -(\\vec{b} \\times \\vec{a})\\) for all vectors \\(\\vec{a}\\) and \\(\\vec{b}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} \\times \\vec{b} = -2\\hat{\\imath} + \\hat{\\jmath} + \\hat{k}\\), which is not \\(\\vec{0}\\), so \\(\\vec{b} \\times \\vec{a} = 2\\hat{\\imath} - \\hat{\\jmath} - \\hat{k} \\neq \\vec{a} \\times \\vec{b}\\): Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-114",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If \\(|\\vec{a}| = 3\\), \\(|\\vec{b}| = 4\\) and \\(\\vec{a} \\cdot \\vec{b} = 6\\), then \\(|\\vec{a} \\times \\vec{b}| = 6\\sqrt{3}\\). Reason (R) : \\(|\\vec{a} \\times \\vec{b}|^{2} + (\\vec{a} \\cdot \\vec{b})^{2} = |\\vec{a}|^{2}|\\vec{b}|^{2}\\) for all vectors \\(\\vec{a}\\) and \\(\\vec{b}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By Reason (R), \\(|\\vec{a} \\times \\vec{b}|^{2}\\) = 9 × 16 − 36 = 108, so \\(|\\vec{a} \\times \\vec{b}|\\) = 6√3. Reason (R) is true (it is sin²θ + cos²θ = 1 multiplied by \\(|\\vec{a}|^{2}|\\vec{b}|^{2}\\)) and gives Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-115",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If \\(\\vec{a}\\) and \\(\\vec{b}\\) are unit vectors inclined at an angle π/6, then \\(\\vec{a} \\times \\vec{b}\\) is not a unit vector. Reason (R) : \\(|\\vec{a} \\cdot \\vec{b}| \\leq |\\vec{a}||\\vec{b}|\\) for all vectors \\(\\vec{a}\\) and \\(\\vec{b}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] \\(|\\vec{a} \\times \\vec{b}| = |\\vec{a}||\\vec{b}|\\) sin(π/6) = 1/2 ≠ 1, so Assertion (A) is true. Reason (R) is true (|cos θ| ≤ 1), but it is about the scalar product and does not explain the length of the vector product. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-116",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The area of the triangle with vertices K(1, 0, 0), L(0, 2, 0) and M(0, 0, 2) is 3 sq. units. Reason (R) : The area of the triangle KLM is \\(\\frac{1}{2}|\\overrightarrow{KL} \\times \\overrightarrow{KM}|\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{KL} \\times \\overrightarrow{KM} = (-\\hat{\\imath} + 2\\hat{\\jmath}) \\times (-\\hat{\\imath} + 2\\hat{k}) = 4\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k}\\), of magnitude √24 = 2√6, so the area is √6 sq. units, not 3: Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  },
  {
    "id": "C12M-LT-VEC-117",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-vectors",
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : For \\(\\vec{a} = \\hat{\\imath} + \\hat{\\jmath}\\), \\(\\vec{b} = 2\\hat{\\imath}\\) and \\(\\vec{c} = \\hat{\\imath} + \\hat{\\jmath} + 4\\hat{k}\\), \\(\\vec{a} \\cdot \\vec{b} = \\vec{a} \\cdot \\vec{c}\\) although \\(\\vec{b} \\neq \\vec{c}\\). Reason (R) : If \\(\\vec{a} \\cdot \\vec{b} = \\vec{a} \\cdot \\vec{c}\\) and \\(\\vec{a} \\neq \\vec{0}\\), then \\(\\vec{b} = \\vec{c}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} \\cdot \\vec{b}\\) = 2 and \\(\\vec{a} \\cdot \\vec{c}\\) = 1 + 1 + 0 = 2, while \\(\\vec{b} \\neq \\vec{c}\\), so Assertion (A) is true. The same vectors show that Reason (R) is false: \\(\\vec{a} \\cdot \\vec{b} = \\vec{a} \\cdot \\vec{c}\\) only says that \\(\\vec{b} - \\vec{c}\\) is perpendicular to \\(\\vec{a}\\) (here \\(\\vec{b} - \\vec{c} = \\hat{\\imath} - \\hat{\\jmath} - 4\\hat{k}\\)). Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  }
];
