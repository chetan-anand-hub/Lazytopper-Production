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
    "questionText": "Vectors \\(\\vec{a}\\), \\(\\vec{b}\\) and \\(\\vec{c}\\) satisfy \\(\\vec{a} + \\vec{b} + \\vec{c} = \\vec{0}\\), with \\(|\\vec{a}| = 2\\) and \\(|\\vec{b}| = 3\\). If the angle between \\(\\vec{a}\\) and \\(\\vec{b}\\) is 2π/3, then \\(|\\vec{c}|\\) is equal to",
    "options": [
      "1",
      "√7",
      "√19",
      "5"
    ],
    "answer": "√7",
    "solutionSteps": [
      "[1 mark] \\(\\vec{c} = -(\\vec{a} + \\vec{b})\\), so \\(|\\vec{c}|^{2} = |\\vec{a}|^{2} + |\\vec{b}|^{2} + 2\\vec{a} \\cdot \\vec{b}\\) = 4 + 9 + 2(2)(3)(−1/2) = 7 and \\(|\\vec{c}|\\) = √7. (√19 comes from using cos(2π/3) = +1/2.) Correct option: (B)."
    ],
    "finalAnswer": "(B) √7",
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
    "questionText": "A survey drone flies a straight leg of 5 km, turns, and flies a second straight leg of 3 km. It is then 7 km from its starting point. Represent the two legs by the vectors \\(\\vec{a}\\) and \\(\\vec{b}\\). (i) Find the angle between \\(\\vec{a}\\) and \\(\\vec{b}\\). (ii) Find how far from its starting point the drone would have been if it had flown the second leg in exactly the opposite direction.",
    "answer": "(i) π/3 (ii) √19 km",
    "solutionSteps": [
      "[1 mark] (i) \\(|\\vec{a} + \\vec{b}|^{2} = |\\vec{a}|^{2} + 2\\vec{a} \\cdot \\vec{b} + |\\vec{b}|^{2}\\), so 49 = 25 + \\(2\\vec{a} \\cdot \\vec{b}\\) + 9 and \\(\\vec{a} \\cdot \\vec{b}\\) = 15/2 km².",
      "[1 mark] cos θ = \\(\\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}||\\vec{b}|}\\) = (15/2)/15 = 1/2, so θ = π/3.",
      "[0.5 mark] (ii) The displacement is now \\(\\vec{a} - \\vec{b}\\), and \\(|\\vec{a} - \\vec{b}|^{2}\\) = 25 − 15 + 9 = 19.",
      "[0.5 mark] The drone would have been √19 km from its starting point."
    ],
    "finalAnswer": "(i) π/3 (ii) √19 km",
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
    "questionText": "Vectors \\(\\vec{a}\\) and \\(\\vec{b}\\) satisfy \\(|\\vec{a}| = 3\\), \\(|\\vec{b}| = 2\\), and the angle between them is 2π/3. Find the real number k for which \\(|\\vec{a} + k\\vec{b}|\\) is least, and find this least value.",
    "answer": "k = 3/4; least value 3√3/2",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} \\cdot \\vec{b}\\) = (3)(2) cos(2π/3) = −3, so \\(|\\vec{a} + k\\vec{b}|^{2} = |\\vec{a}|^{2} + 2k\\vec{a} \\cdot \\vec{b} + k^{2}|\\vec{b}|^{2}\\) = 4k² − 6k + 9.",
      "[1 mark] 4k² − 6k + 9 = 4(k − 3/4)² + 27/4, which is least when k = 3/4.",
      "[0.5 mark] The least value of \\(|\\vec{a} + k\\vec{b}|^{2}\\) is 27/4.",
      "[0.5 mark] The least value of \\(|\\vec{a} + k\\vec{b}|\\) is √(27/4) = 3√3/2."
    ],
    "finalAnswer": "k = 3/4; least value 3√3/2",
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
    "difficulty": "Easy",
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
    "questionText": "A kite is flown from a reel at the origin O. At one moment the kite is at the point K(12, 16, 15), with coordinates in metres and the z-axis vertical. Taking the string as straight, the direction cosines of \\(\\overrightarrow{OK}\\) are",
    "options": [
      "12, 16, 15",
      "−12/25, −16/25, −3/5",
      "12/43, 16/43, 15/43",
      "12/25, 16/25, 3/5"
    ],
    "answer": "12/25, 16/25, 3/5",
    "solutionSteps": [
      "[1 mark] \\(|\\overrightarrow{OK}|\\) = √(144 + 256 + 225) = √625 = 25 m, so the direction cosines are 12/25, 16/25, 15/25 = 3/5. (12, 16, 15 are only direction ratios, and the negatives belong to \\(\\overrightarrow{KO}\\).) Correct option: (D)."
    ],
    "finalAnswer": "(D) 12/25, 16/25, 3/5",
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
    "questionText": "The position vectors of the points P and Q are \\(\\hat{\\imath} + 2\\hat{\\jmath} - \\hat{k}\\) and \\(3\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\) respectively. The position vector of the point that divides PQ externally in the ratio 3 : 1 is",
    "options": [
      "\\(\\frac{5}{2}\\hat{\\imath} - \\frac{1}{4}\\hat{\\jmath} + \\frac{5}{4}\\hat{k}\\)",
      "\\(\\frac{7}{2}\\hat{\\jmath} - \\frac{5}{2}\\hat{k}\\)",
      "\\(8\\hat{\\imath} - 5\\hat{\\jmath} + 7\\hat{k}\\)",
      "\\(4\\hat{\\imath} - \\frac{5}{2}\\hat{\\jmath} + \\frac{7}{2}\\hat{k}\\)"
    ],
    "answer": "\\(4\\hat{\\imath} - \\frac{5}{2}\\hat{\\jmath} + \\frac{7}{2}\\hat{k}\\)",
    "solutionSteps": [
      "[1 mark] For external division in the ratio 3 : 1, the position vector is \\(\\frac{3\\vec{q} - \\vec{p}}{3 - 1} = \\frac{(9 - 1)\\hat{\\imath} + (-3 - 2)\\hat{\\jmath} + (6 + 1)\\hat{k}}{2} = 4\\hat{\\imath} - \\frac{5}{2}\\hat{\\jmath} + \\frac{7}{2}\\hat{k}\\). (The first option is the internal point and the third forgets to divide by 2.) Correct option: (D)."
    ],
    "finalAnswer": "(D) \\(4\\hat{\\imath} - \\frac{5}{2}\\hat{\\jmath} + \\frac{7}{2}\\hat{k}\\)",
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
    "questionText": "A drone is programmed to fly along one straight line through three waypoints with position vectors \\(\\hat{\\imath} - 2\\hat{\\jmath} + 3\\hat{k}\\), \\(3\\hat{\\imath} + m\\hat{\\jmath} - \\hat{k}\\) and \\(7\\hat{\\imath} + 7\\hat{\\jmath} - 9\\hat{k}\\) (in metres). The value of m is",
    "options": [
      "−1",
      "1",
      "3",
      "5"
    ],
    "answer": "1",
    "solutionSteps": [
      "[1 mark] The vectors from the first waypoint are \\(2\\hat{\\imath} + (m + 2)\\hat{\\jmath} - 4\\hat{k}\\) and \\(6\\hat{\\imath} + 9\\hat{\\jmath} - 12\\hat{k} = 3(2\\hat{\\imath} + 3\\hat{\\jmath} - 4\\hat{k})\\). They must be parallel, so m + 2 = 3 and m = 1. (3 is the value of m + 2.) Correct option: (B)."
    ],
    "finalAnswer": "(B) 1",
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
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The base joint of a robotic arm is at the point P(1, 2, 0) and its gripper is at Q(4, −2, 12), with coordinates in cm. The length of the straight arm segment PQ is",
    "options": [
      "11 cm",
      "√164 cm",
      "13 cm",
      "19 cm"
    ],
    "answer": "13 cm",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{PQ} = 3\\hat{\\imath} - 4\\hat{\\jmath} + 12\\hat{k}\\), so PQ = √(9 + 16 + 144) = √169 = 13 cm. (√164 cm is the distance of Q from the origin.) Correct option: (C)."
    ],
    "finalAnswer": "(C) 13 cm",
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
    "subtopic": "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "Two hikers leave a camp at the same time. An hour later, their displacements from the camp are \\(3\\hat{\\imath} + 4\\hat{\\jmath} - \\hat{k}\\) and \\(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\) (in km, with \\(\\hat{k}\\) vertical). Which statement is true?",
    "options": [
      "Their directions from the camp are perpendicular.",
      "Their directions from the camp are parallel.",
      "They are at the same distance from the camp.",
      "The angle between their directions from the camp is π/3."
    ],
    "answer": "Their directions from the camp are perpendicular.",
    "solutionSteps": [
      "[1 mark] \\((3\\hat{\\imath} + 4\\hat{\\jmath} - \\hat{k}) \\cdot (2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k})\\) = 6 − 4 − 2 = 0, so the two directions are perpendicular. Their distances are √26 km and 3 km, so (C) is false. Correct option: (A)."
    ],
    "finalAnswer": "(A) Their directions from the camp are perpendicular.",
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
    "questionText": "A drone flies a first leg along \\(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\) and then a second leg along \\(4\\hat{\\imath} + 4\\hat{\\jmath} + 2\\hat{k}\\) (in metres). The angle between the directions of the two legs is",
    "options": [
      "cos⁻¹(8/9)",
      "π − cos⁻¹(4/9)",
      "cos⁻¹(4/27)",
      "cos⁻¹(4/9)"
    ],
    "answer": "cos⁻¹(4/9)",
    "solutionSteps": [
      "[1 mark] The dot product is 8 − 4 + 4 = 8, and the magnitudes are 3 and 6, so cos θ = 8/18 = 4/9 and θ = cos⁻¹(4/9). Correct option: (D)."
    ],
    "finalAnswer": "(D) cos⁻¹(4/9)",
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
    "questionText": "A bracket must be fixed perpendicular to two straight cables that run along the vectors \\(4\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}\\) and \\(-4\\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k}\\). A unit vector along the bracket is",
    "options": [
      "\\(\\frac{1}{3}(\\hat{\\imath} - 2\\hat{\\jmath} + 2\\hat{k})\\)",
      "\\(\\frac{1}{3}(2\\hat{\\imath} - 2\\hat{\\jmath} + \\hat{k})\\)",
      "\\(4\\hat{\\imath} - 8\\hat{\\jmath} + 8\\hat{k}\\)",
      "\\(\\frac{1}{3}(\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k})\\)"
    ],
    "answer": "\\(\\frac{1}{3}(\\hat{\\imath} - 2\\hat{\\jmath} + 2\\hat{k})\\)",
    "solutionSteps": [
      "[1 mark] \\((4\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}) \\times (-4\\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k}) = 4\\hat{\\imath} - 8\\hat{\\jmath} + 8\\hat{k}\\), of magnitude 12, so a unit vector along the bracket is \\(\\frac{1}{3}(\\hat{\\imath} - 2\\hat{\\jmath} + 2\\hat{k})\\). (The third option is perpendicular to both but is not a unit vector.) Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(\\frac{1}{3}(\\hat{\\imath} - 2\\hat{\\jmath} + 2\\hat{k})\\)",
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
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Three marker flags on a running track stand at K(1, 2, −1), L(5, 4, 1) and M(−1, 1, −2), with coordinates in metres. Which statement is true?",
    "options": [
      "K, L and M are collinear, and K lies between M and L.",
      "K, L and M are collinear, and L lies between K and M.",
      "K, L and M are not collinear, because \\(\\overrightarrow{KL}\\) and \\(\\overrightarrow{LM}\\) point in opposite directions.",
      "K, L and M are not collinear, because \\(\\overrightarrow{KL} \\cdot \\overrightarrow{LM}\\) < 0."
    ],
    "answer": "K, L and M are collinear, and K lies between M and L.",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{KL} = 4\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k}\\) and \\(\\overrightarrow{KM} = -2\\hat{\\imath} - \\hat{\\jmath} - \\hat{k} = -\\frac{1}{2}\\overrightarrow{KL}\\), so the points are collinear, with M and L on opposite sides of K: K lies between M and L. Opposite directions still mean parallel vectors, so (C) and (D) are false. Correct option: (A)."
    ],
    "finalAnswer": "(A) K, L and M are collinear, and K lies between M and L.",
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
    "isCompetencyBased": true,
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
    "isCompetencyBased": true,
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
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The vector \\(\\hat{\\imath} + \\hat{\\jmath} + \\hat{k}\\) makes equal acute angles with the three coordinate axes. Reason (R) : If a vector makes equal angles with the three coordinate axes, then its direction cosines are \\(\\frac{1}{\\sqrt{3}}, \\frac{1}{\\sqrt{3}}, \\frac{1}{\\sqrt{3}}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] The direction cosines of \\(\\hat{\\imath} + \\hat{\\jmath} + \\hat{k}\\) are 1/√3, 1/√3, 1/√3, all positive, so the three angles are equal and acute: Assertion (A) is true. Reason (R) is false: equal angles give l = m = n with 3l² = 1, so l = ±1/√3, and \\(-\\hat{\\imath} - \\hat{\\jmath} - \\hat{k}\\) makes equal obtuse angles with direction cosines −1/√3, −1/√3, −1/√3. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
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
    "isCompetencyBased": true,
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
    "isCompetencyBased": true,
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
    "questionText": "Assertion (A) : The points K(1, −2, 3), L(3, −1, 2) and M(7, 1, 0) are collinear. Reason (R) : For these points, \\(\\overrightarrow{KL} \\cdot \\overrightarrow{LM}\\) > 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{KL} = 2\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}\\) and \\(\\overrightarrow{LM} = 4\\hat{\\imath} + 2\\hat{\\jmath} - 2\\hat{k} = 2\\overrightarrow{KL}\\), so the points are collinear and Assertion (A) is true. \\(\\overrightarrow{KL} \\cdot \\overrightarrow{LM}\\) = 8 + 2 + 2 = 12 > 0, so Reason (R) is true, but a positive dot product only says the angle is acute; it does not show that the vectors are parallel. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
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
    "questionText": "Assertion (A) : The angle between \\(\\vec{a} = \\hat{\\imath} - 2\\hat{\\jmath} + 2\\hat{k}\\) and \\(\\vec{b} = -2\\hat{\\imath} + 4\\hat{\\jmath} - 4\\hat{k}\\) is π. Reason (R) : If \\(\\vec{a} \\cdot \\vec{b}\\) < 0 for two non-zero vectors \\(\\vec{a}\\) and \\(\\vec{b}\\), then the angle between them is obtuse.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] \\(\\vec{b} = -2\\vec{a}\\), so \\(\\vec{b}\\) points exactly opposite to \\(\\vec{a}\\) and the angle is π: Assertion (A) is true. Reason (R) is false: here \\(\\vec{a} \\cdot \\vec{b}\\) = −18 < 0, yet the angle π is not obtuse (obtuse means π/2 < θ < π). Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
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
    "questionText": "Assertion (A) : The vectors \\(3\\hat{\\imath} + 2\\hat{\\jmath} - \\hat{k}\\) and \\(\\hat{\\imath} - \\hat{\\jmath} + \\hat{k}\\) are perpendicular. Reason (R) : If \\(\\vec{a} \\cdot \\vec{b} = 0\\), then \\(\\vec{a} = \\vec{0}\\) or \\(\\vec{b} = \\vec{0}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] The dot product is 3 − 2 − 1 = 0 and both vectors are non-zero, so they are perpendicular: Assertion (A) is true. The same pair shows that Reason (R) is false: a zero dot product does not force either vector to be zero. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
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
    "isCompetencyBased": true,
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
    "questionText": "Assertion (A) : The angle between \\(\\vec{a} = \\hat{\\imath} - \\hat{\\jmath}\\) and \\(\\vec{b} = \\hat{\\jmath} - \\hat{k}\\) is π/3. Reason (R) : The angle θ between two non-zero vectors \\(\\vec{a}\\) and \\(\\vec{b}\\) is given by cos θ = \\(\\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}||\\vec{b}|}\\).",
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
    "isCompetencyBased": true,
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
    "isCompetencyBased": true,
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
    "isCompetencyBased": true,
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
    "difficulty": "Hard",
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
    "isCompetencyBased": true,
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
    "questionText": "Assertion (A) : For \\(\\vec{a} = \\hat{\\imath} + \\hat{\\jmath}\\) and \\(\\vec{b} = \\hat{\\jmath} + \\hat{k}\\), \\(\\vec{a} \\times \\vec{b} = \\vec{b} \\times \\vec{a}\\). Reason (R) : \\(\\vec{a} \\times \\vec{b} = -(\\vec{b} \\times \\vec{a})\\) for all vectors \\(\\vec{a}\\) and \\(\\vec{b}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} \\times \\vec{b} = \\hat{\\imath} - \\hat{\\jmath} + \\hat{k}\\), which is not \\(\\vec{0}\\), so \\(\\vec{b} \\times \\vec{a} = -\\hat{\\imath} + \\hat{\\jmath} - \\hat{k} \\neq \\vec{a} \\times \\vec{b}\\): Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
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
    "isCompetencyBased": true,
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
    "isCompetencyBased": true,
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
    "isCompetencyBased": true,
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
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : For \\(\\vec{a} = \\hat{\\imath} + \\hat{\\jmath}\\), \\(\\vec{b} = 2\\hat{\\imath}\\) and \\(\\vec{c} = \\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k}\\), \\(\\vec{a} \\cdot \\vec{b} = \\vec{a} \\cdot \\vec{c}\\) although \\(\\vec{b} \\neq \\vec{c}\\). Reason (R) : If \\(\\vec{a} \\cdot \\vec{b} = \\vec{a} \\cdot \\vec{c}\\) and \\(\\vec{a} \\neq \\vec{0}\\), then \\(\\vec{b} = \\vec{c}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] \\(\\vec{a} \\cdot \\vec{b}\\) = 2 and \\(\\vec{a} \\cdot \\vec{c}\\) = 1 + 1 + 0 = 2, while \\(\\vec{b} \\neq \\vec{c}\\), so Assertion (A) is true. The same vectors show that Reason (R) is false: \\(\\vec{a} \\cdot \\vec{b} = \\vec{a} \\cdot \\vec{c}\\) only says that \\(\\vec{b} - \\vec{c}\\) is perpendicular to \\(\\vec{a}\\) (here \\(\\vec{b} - \\vec{c} = \\hat{\\imath} - \\hat{\\jmath} - 3\\hat{k}\\)). Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2025-26-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2025-26-20"
  }
];
