// Class 12 Maths — LazyTopper-authored questions, round 2 (C12-AUTHORED-3, lane VEC3D), chapter: three-dimensional-geometry.
// Original questions written to the shapes in SHAPE_PLAN_2.md (Parts A, E and G), each modelled on the official bank row in
// `shapedFrom`; reference books were used for question TYPES only, never their text, numbers or figures.
// Every number was checked with sympy (authoring scripts kept outside the repo). Provenance fields (origin, questionProvenance,
// shapedFrom, modelledOn) are internal only and never shown to students.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_AUTHORED3: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-3D-086",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "Which of the following points lies on the line \\(\\frac{x - 2}{3} = \\frac{y + 1}{-2} = \\frac{z - 4}{1}\\)?",
    "options": [
      "(3, −2, 1)",
      "(−2, 1, −4)",
      "(5, 1, 5)",
      "(5, −3, 5)"
    ],
    "answer": "(5, −3, 5)",
    "solutionSteps": [
      "[1 mark] A general point of the line is (3λ + 2, −2λ − 1, λ + 4). λ = 1 gives (5, −3, 5). (3, −2, 1) are the direction ratios, not a point of the line. Correct option: (D)."
    ],
    "finalAnswer": "(D) (5, −3, 5)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-7-1-20"
  },
  {
    "id": "C12M-LT-3D-087",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A straight vertical pole stands on level ground with its foot at the point (4, −1, 0), with coordinates in metres and the z-axis vertical. The Cartesian equations of the line along the pole are",
    "options": [
      "\\(\\frac{x - 4}{4} = \\frac{y + 1}{-1} = \\frac{z}{0}\\)",
      "\\(\\frac{x - 4}{1} = \\frac{y + 1}{1} = \\frac{z}{0}\\)",
      "\\(\\frac{x + 4}{0} = \\frac{y - 1}{0} = \\frac{z}{1}\\)",
      "\\(\\frac{x - 4}{0} = \\frac{y + 1}{0} = \\frac{z}{1}\\)"
    ],
    "answer": "\\(\\frac{x - 4}{0} = \\frac{y + 1}{0} = \\frac{z}{1}\\)",
    "solutionSteps": [
      "[1 mark] A vertical line is parallel to the z-axis, so its direction ratios are 0, 0, 1. Through (4, −1, 0) the line is \\(\\frac{x - 4}{0} = \\frac{y + 1}{0} = \\frac{z}{1}\\). (The first option uses the coordinates of the foot as direction ratios, the second is a horizontal line, and the third reverses the signs of the point.) Correct option: (D)."
    ],
    "finalAnswer": "(D) \\(\\frac{x - 4}{0} = \\frac{y + 1}{0} = \\frac{z}{1}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-7-1-20"
  },
  {
    "id": "C12M-LT-3D-088",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If the point (k, 5, −1) lies on the line through the points (1, −1, 3) and (3, 2, 1), then k is equal to",
    "options": [
      "3",
      "7",
      "5",
      "−1"
    ],
    "answer": "5",
    "solutionSteps": [
      "[1 mark] The line has direction ratios 2, 3, −2, so a general point is (1 + 2λ, −1 + 3λ, 3 − 2λ). y = 5 gives λ = 2, and then z = −1 agrees, so k = 1 + 4 = 5. Correct option: (C)."
    ],
    "finalAnswer": "(C) 5",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-7-1-20"
  },
  {
    "id": "C12M-LT-3D-089",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The point on the line \\(\\vec{r} = 2\\hat{\\imath} - \\hat{\\jmath} + \\lambda(\\hat{\\imath} + 3\\hat{\\jmath} - 2\\hat{k})\\) whose x-coordinate is 5 is",
    "options": [
      "(5, 2, −2)",
      "(5, 9, −6)",
      "(5, 8, −6)",
      "(3, 9, −6)"
    ],
    "answer": "(5, 8, −6)",
    "solutionSteps": [
      "[1 mark] A general point is (2 + λ, −1 + 3λ, −2λ). x = 5 gives λ = 3, so the point is (5, 8, −6). (5, 9, −6) forgets the −1 in the y-coordinate, and (3, 9, −6) is 3 times the direction vector only. Correct option: (C)."
    ],
    "finalAnswer": "(C) (5, 8, −6)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-7-1-20"
  },
  {
    "id": "C12M-LT-3D-090",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The points on the line \\(\\frac{x + 2}{1} = \\frac{y - 3}{0} = \\frac{z - 8}{-1}\\) whose distance from the z-axis is 5 units are",
    "options": [
      "(4, 3, 2) only",
      "(4, 3, 2) and (−4, 3, 10)",
      "(2, 3, 4) and (10, 3, −4)",
      "There is no such point on the line."
    ],
    "answer": "(4, 3, 2) and (−4, 3, 10)",
    "solutionSteps": [
      "[1 mark] A general point is (λ − 2, 3, 8 − λ), and its distance from the z-axis is √((λ − 2)² + 3²). Putting this equal to 5 gives (λ − 2)² = 16, so λ = 6 or λ = −2, that is, (4, 3, 2) and (−4, 3, 10). ((2, 3, 4) and (10, 3, −4) are the points at distance 5 from the x-axis.) Correct option: (B)."
    ],
    "finalAnswer": "(B) (4, 3, 2) and (−4, 3, 10)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-7-1-20"
  },
  {
    "id": "C12M-LT-3D-091",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The point (4, −1, 7) lies on the line through the points (2, 1, 3) and (3, 0, 5). Reason (R) : A point P lies on the line through the points K and L if \\(\\overrightarrow{KP}\\) is a scalar multiple of \\(\\overrightarrow{KL}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] With K(2, 1, 3), L(3, 0, 5) and P(4, −1, 7): \\(\\overrightarrow{KL} = \\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\) and \\(\\overrightarrow{KP} = 2\\hat{\\imath} - 2\\hat{\\jmath} + 4\\hat{k} = 2\\overrightarrow{KL}\\), so P lies on the line. Both statements are true and Reason (R) is the test used. Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-7-1-20"
  },
  {
    "id": "C12M-LT-3D-092",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : 2/7, 6/7, −3/7 are direction cosines of the line joining the points (0, 1, 4) and (2, 7, 1). Reason (R) : If l, m, n are direction cosines of a line, then l + m + n = 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] The direction ratios of the line are 2, 6, −3 and √(4 + 36 + 9) = 7, so 2/7, 6/7, −3/7 are direction cosines of the line: Assertion (A) is true. Reason (R) is false: direction cosines satisfy l² + m² + n² = 1, not l + m + n = 1; here 2/7 + 6/7 − 3/7 = 5/7. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-20",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-7-1-20"
  },
  {
    "id": "C12M-LT-3D-093",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The direction cosines of the line \\(\\frac{5 - x}{6} = \\frac{y - 2}{2} = \\frac{2 - z}{3}\\) are",
    "options": [
      "6/7, 2/7, 3/7",
      "−6/7, 2/7, −3/7",
      "−6, 2, −3",
      "6/7, 2/7, −3/7"
    ],
    "answer": "−6/7, 2/7, −3/7",
    "solutionSteps": [
      "[1 mark] In standard form the line is \\(\\frac{x - 5}{-6} = \\frac{y - 2}{2} = \\frac{z - 2}{-3}\\), so its direction ratios are −6, 2, −3, with √(36 + 4 + 9) = 7. The direction cosines are −6/7, 2/7, −3/7 (or all three with the opposite sign). (6/7, 2/7, 3/7 reads the denominators without rewriting 5 − x and 2 − z.) Correct option: (B)."
    ],
    "finalAnswer": "(B) −6/7, 2/7, −3/7",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-3-1",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-2-3-1"
  },
  {
    "id": "C12M-LT-3D-094",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The direction cosines of the line \\(\\frac{1 - 2x}{4} = \\frac{y + 2}{0} = \\frac{3z - 1}{6}\\) are",
    "options": [
      "−1/√2, 0, 1/√2",
      "2/√13, 0, 3/√13",
      "1/√2, 0, 1/√2",
      "−2/√13, 0, 3/√13"
    ],
    "answer": "−1/√2, 0, 1/√2",
    "solutionSteps": [
      "[1 mark] Rewrite each term with x, y, z having coefficient 1: \\(\\frac{1 - 2x}{4} = \\frac{x - \\frac{1}{2}}{-2}\\) and \\(\\frac{3z - 1}{6} = \\frac{z - \\frac{1}{3}}{2}\\), so the line is \\(\\frac{x - \\frac{1}{2}}{-2} = \\frac{y + 2}{0} = \\frac{z - \\frac{1}{3}}{2}\\), with direction ratios −2, 0, 2. Dividing by √8 = 2√2 gives the direction cosines −1/√2, 0, 1/√2. Correct option: (A)."
    ],
    "finalAnswer": "(A) −1/√2, 0, 1/√2",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-3-1",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-2-3-1"
  },
  {
    "id": "C12M-LT-3D-095",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "In a factory, a straight conduit must pass through the point P(1, −2, 3) and be perpendicular to each of two straight pipes that lie along the lines \\(\\frac{x - 2}{3} = \\frac{y + 1}{2} = \\frac{z - 3}{-2}\\) and \\(\\frac{x + 1}{3} = \\frac{y - 2}{-4} = \\frac{z}{1}\\), with coordinates in metres. (i) Find the vector and the Cartesian equations of the line of the conduit. (ii) A junction box at Q(6, −1, 9) is to be joined to the conduit by the shortest possible straight cable. Find the point where this cable meets the conduit, and the length of the cable.",
    "answer": "\\(\\vec{r} = \\hat{\\imath} - 2\\hat{\\jmath} + 3\\hat{k} + \\lambda(2\\hat{\\imath} + 3\\hat{\\jmath} + 6\\hat{k})\\); \\(\\frac{x - 1}{2} = \\frac{y + 2}{3} = \\frac{z - 3}{6}\\); the cable meets the conduit at (3, 1, 9) and is √13 m long",
    "solutionSteps": [
      "[1 mark] The pipes have direction vectors \\(\\vec{b}_{1} = 3\\hat{\\imath} + 2\\hat{\\jmath} - 2\\hat{k}\\) and \\(\\vec{b}_{2} = 3\\hat{\\imath} - 4\\hat{\\jmath} + \\hat{k}\\).",
      "[1.5 mark] \\(\\vec{b}_{1} \\times \\vec{b}_{2} = \\begin{vmatrix} \\hat{\\imath} & \\hat{\\jmath} & \\hat{k} \\\\ 3 & 2 & -2 \\\\ 3 & -4 & 1 \\end{vmatrix} = (2 - 8)\\hat{\\imath} - (3 + 6)\\hat{\\jmath} + (-12 - 6)\\hat{k} = -6\\hat{\\imath} - 9\\hat{\\jmath} - 18\\hat{k}\\), so the conduit is parallel to \\(2\\hat{\\imath} + 3\\hat{\\jmath} + 6\\hat{k}\\).",
      "[0.5 mark] Vector equation of the conduit: \\(\\vec{r} = \\hat{\\imath} - 2\\hat{\\jmath} + 3\\hat{k} + \\lambda(2\\hat{\\imath} + 3\\hat{\\jmath} + 6\\hat{k})\\).",
      "[0.5 mark] Cartesian equations: \\(\\frac{x - 1}{2} = \\frac{y + 2}{3} = \\frac{z - 3}{6}\\).",
      "[1 mark] (ii) The shortest cable is perpendicular to the conduit. A general point of the conduit is F(1 + 2λ, −2 + 3λ, 3 + 6λ), so \\(\\overrightarrow{QF}\\) has direction ratios 2λ − 5, 3λ − 1, 6λ − 6, and 2(2λ − 5) + 3(3λ − 1) + 6(6λ − 6) = 49λ − 49 = 0 gives λ = 1.",
      "[0.5 mark] The cable meets the conduit at F(3, 1, 9), and its length is QF = √(9 + 4 + 0) = √13 m."
    ],
    "finalAnswer": "\\(\\vec{r} = \\hat{\\imath} - 2\\hat{\\jmath} + 3\\hat{k} + \\lambda(2\\hat{\\imath} + 3\\hat{\\jmath} + 6\\hat{k})\\); \\(\\frac{x - 1}{2} = \\frac{y + 2}{3} = \\frac{z - 3}{6}\\); the cable meets the conduit at (3, 1, 9) and is √13 m long",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-35",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-35"
  },
  {
    "id": "C12M-LT-3D-096",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A straight support beam in a warehouse roof must pass through a bracket at the point P(2, 1, 4) and be perpendicular to two straight steel cables that lie along the lines \\(\\frac{x - 1}{-1} = \\frac{y + 2}{2} = \\frac{z - 3}{2}\\) and \\(\\frac{x}{-3} = \\frac{y - 1}{-4} = \\frac{z + 2}{1}\\), with coordinates in metres. (i) Find the vector and the Cartesian equations of the line of the beam. (ii) The beam runs from the bracket to a third cable, which lies along \\(\\vec{r} = 3\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k} + \\mu(\\hat{\\imath} + \\hat{\\jmath} + 4\\hat{k})\\), and is bolted to it where they meet. Find the point where the beam meets the third cable and the length of the beam from the bracket to this point.",
    "answer": "\\(\\vec{r} = 2\\hat{\\imath} + \\hat{\\jmath} + 4\\hat{k} + \\lambda(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k})\\); \\(\\frac{x - 2}{2} = \\frac{y - 1}{-1} = \\frac{z - 4}{2}\\); the beam meets the third cable at (4, 0, 6), and its length is 3 m",
    "solutionSteps": [
      "[1 mark] The cables have direction vectors \\(\\vec{b}_{1} = -\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k}\\) and \\(\\vec{b}_{2} = -3\\hat{\\imath} - 4\\hat{\\jmath} + \\hat{k}\\).",
      "[1.5 mark] \\(\\vec{b}_{1} \\times \\vec{b}_{2} = \\begin{vmatrix} \\hat{\\imath} & \\hat{\\jmath} & \\hat{k} \\\\ -1 & 2 & 2 \\\\ -3 & -4 & 1 \\end{vmatrix} = (2 + 8)\\hat{\\imath} - (-1 + 6)\\hat{\\jmath} + (4 + 6)\\hat{k} = 10\\hat{\\imath} - 5\\hat{\\jmath} + 10\\hat{k}\\), so the beam is parallel to \\(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\).",
      "[0.5 mark] Vector equation of the beam: \\(\\vec{r} = 2\\hat{\\imath} + \\hat{\\jmath} + 4\\hat{k} + \\lambda(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k})\\).",
      "[0.5 mark] Cartesian equations: \\(\\frac{x - 2}{2} = \\frac{y - 1}{-1} = \\frac{z - 4}{2}\\).",
      "[1 mark] (ii) A point of the beam is (2 + 2λ, 1 − λ, 4 + 2λ) and a point of the third cable is (3 + μ, −1 + μ, 2 + 4μ). From the x- and y-coordinates, 2λ − μ = 1 and λ + μ = 2, so λ = 1 and μ = 1; the z-coordinates then agree (6 = 6).",
      "[0.5 mark] The beam meets the third cable at (4, 0, 6), and the length of the beam from the bracket is \\(|2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}|\\) = √(4 + 1 + 4) = 3 m."
    ],
    "finalAnswer": "\\(\\vec{r} = 2\\hat{\\imath} + \\hat{\\jmath} + 4\\hat{k} + \\lambda(2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k})\\); \\(\\frac{x - 2}{2} = \\frac{y - 1}{-1} = \\frac{z - 4}{2}\\); the beam meets the third cable at (4, 0, 6), and its length is 3 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-35",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-35"
  },
  {
    "id": "C12M-LT-3D-097",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Find the vector and the Cartesian equations of the line through the point (3, 0, −2) which is perpendicular to both the line \\(\\frac{2 - x}{2} = \\frac{y + 1}{-3} = \\frac{2z - 1}{4}\\) and the line \\(\\vec{r} = \\hat{\\imath} + 2\\hat{k} + \\mu(-3\\hat{\\imath} - 3\\hat{\\jmath} + 4\\hat{k})\\). Hence find the shortest distance between this line and the line \\(\\frac{x}{3} = \\frac{y + 1}{-2} = \\frac{z - 1}{2}\\).",
    "answer": "\\(\\vec{r} = 3\\hat{\\imath} - 2\\hat{k} + \\lambda(-6\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k})\\); \\(\\frac{x - 3}{-6} = \\frac{y}{2} = \\frac{z + 2}{-3}\\); shortest distance 3 units",
    "solutionSteps": [
      "[1 mark] In standard form the first line is \\(\\frac{x - 2}{-2} = \\frac{y + 1}{-3} = \\frac{z - \\frac{1}{2}}{2}\\), so \\(\\vec{b}_{1} = -2\\hat{\\imath} - 3\\hat{\\jmath} + 2\\hat{k}\\); the second line gives \\(\\vec{b}_{2} = -3\\hat{\\imath} - 3\\hat{\\jmath} + 4\\hat{k}\\).",
      "[1.5 mark] \\(\\vec{b}_{1} \\times \\vec{b}_{2} = \\begin{vmatrix} \\hat{\\imath} & \\hat{\\jmath} & \\hat{k} \\\\ -2 & -3 & 2 \\\\ -3 & -3 & 4 \\end{vmatrix} = (-12 + 6)\\hat{\\imath} - (-8 + 6)\\hat{\\jmath} + (6 - 9)\\hat{k} = -6\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k}\\).",
      "[0.5 mark] Vector equation: \\(\\vec{r} = 3\\hat{\\imath} - 2\\hat{k} + \\lambda(-6\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k})\\).",
      "[0.5 mark] Cartesian equations: \\(\\frac{x - 3}{-6} = \\frac{y}{2} = \\frac{z + 2}{-3}\\).",
      "[1 mark] For the last line, \\(\\vec{a}_{2} = -\\hat{\\jmath} + \\hat{k}\\) and \\(\\vec{b}_{3} = 3\\hat{\\imath} - 2\\hat{\\jmath} + 2\\hat{k}\\). \\((-6\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k}) \\times (3\\hat{\\imath} - 2\\hat{\\jmath} + 2\\hat{k}) = (4 - 6)\\hat{\\imath} - (-12 + 9)\\hat{\\jmath} + (12 - 6)\\hat{k} = -2\\hat{\\imath} + 3\\hat{\\jmath} + 6\\hat{k}\\), of magnitude √(4 + 9 + 36) = 7.",
      "[0.5 mark] \\(\\vec{a}_{2} - (3\\hat{\\imath} - 2\\hat{k}) = -3\\hat{\\imath} - \\hat{\\jmath} + 3\\hat{k}\\), so the shortest distance is \\(\\frac{|(-3)(-2) + (-1)(3) + (3)(6)|}{7}\\) = |21|/7 = 3 units."
    ],
    "finalAnswer": "\\(\\vec{r} = 3\\hat{\\imath} - 2\\hat{k} + \\lambda(-6\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k})\\); \\(\\frac{x - 3}{-6} = \\frac{y}{2} = \\frac{z + 2}{-3}\\); shortest distance 3 units",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-35",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-35"
  },
  {
    "id": "C12M-LT-3D-098",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "In a stage-lighting rig, two laser beams travel along the lines x = 2y = −3z and \\(\\frac{x - 1}{3} = \\frac{y + 2}{2} = \\frac{1 - z}{2}\\), with coordinates in metres and the z-axis vertical. A thin rod is to be fixed through the point P(2, 1, 3) so that it is perpendicular to both beams. Find the vector and the Cartesian equations of the line of the rod, and find the acute angle that the rod makes with the vertical (the z-axis).",
    "answer": "\\(\\vec{r} = 2\\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k} + \\lambda(-2\\hat{\\imath} + 6\\hat{\\jmath} + 3\\hat{k})\\); \\(\\frac{x - 2}{-2} = \\frac{y - 1}{6} = \\frac{z - 3}{3}\\); acute angle cos⁻¹(3/7)",
    "solutionSteps": [
      "[1 mark] x = 2y = −3z is \\(\\frac{x}{1} = \\frac{y}{\\frac{1}{2}} = \\frac{z}{-\\frac{1}{3}}\\), so \\(\\vec{b}_{1} = 6\\hat{\\imath} + 3\\hat{\\jmath} - 2\\hat{k}\\); the second beam is \\(\\frac{x - 1}{3} = \\frac{y + 2}{2} = \\frac{z - 1}{-2}\\), so \\(\\vec{b}_{2} = 3\\hat{\\imath} + 2\\hat{\\jmath} - 2\\hat{k}\\).",
      "[1.5 mark] \\(\\vec{b}_{1} \\times \\vec{b}_{2} = \\begin{vmatrix} \\hat{\\imath} & \\hat{\\jmath} & \\hat{k} \\\\ 6 & 3 & -2 \\\\ 3 & 2 & -2 \\end{vmatrix} = (-6 + 4)\\hat{\\imath} - (-12 + 6)\\hat{\\jmath} + (12 - 9)\\hat{k} = -2\\hat{\\imath} + 6\\hat{\\jmath} + 3\\hat{k}\\).",
      "[0.5 mark] Vector equation of the rod: \\(\\vec{r} = 2\\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k} + \\lambda(-2\\hat{\\imath} + 6\\hat{\\jmath} + 3\\hat{k})\\).",
      "[0.5 mark] Cartesian equations: \\(\\frac{x - 2}{-2} = \\frac{y - 1}{6} = \\frac{z - 3}{3}\\).",
      "[1 mark] The z-axis has direction ratios 0, 0, 1, so cos θ = \\(\\frac{|(-2)(0) + (6)(0) + (3)(1)|}{\\sqrt{4 + 36 + 9} \\times 1}\\) = 3/7.",
      "[0.5 mark] The acute angle between the rod and the vertical is cos⁻¹(3/7)."
    ],
    "finalAnswer": "\\(\\vec{r} = 2\\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k} + \\lambda(-2\\hat{\\imath} + 6\\hat{\\jmath} + 3\\hat{k})\\); \\(\\frac{x - 2}{-2} = \\frac{y - 1}{6} = \\frac{z - 3}{3}\\); acute angle cos⁻¹(3/7)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-35",
    "modelledOn": "Class 12 Maths official bank row C12M-PYQ-2026-65-4-1-35"
  },
  {
    "id": "C12M-LT-3D-099",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A drone takes off from the origin and moves along the straight path x = 2t, y = −t, z = 2t, where t is the time in seconds and distances are in metres. At what time is the drone 45 m from its take-off point?",
    "options": [
      "9 s",
      "22.5 s",
      "45 s",
      "15 s"
    ],
    "answer": "15 s",
    "solutionSteps": [
      "[1 mark] At time t the drone is at (2t, −t, 2t), at a distance √(4t² + t² + 4t²) = 3t from the origin. 3t = 45 gives t = 15 s. (9 s divides 45 by 2 + 1 + 2.) Correct option: (D)."
    ],
    "finalAnswer": "(D) 15 s",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-98",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-98"
  },
  {
    "id": "C12M-LT-3D-100",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A straight zip-line runs from the point A(0, 0, 20) on a tower to the point B(30, 10, 5) on the ground slope, with coordinates in metres. The direction cosines of the zip-line, directed from A to B, are",
    "options": [
      "6/7, 2/7, −3/7",
      "−6/7, −2/7, 3/7",
      "6, 2, −3",
      "6/7, 2/7, 1/7"
    ],
    "answer": "6/7, 2/7, −3/7",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{AB} = 30\\hat{\\imath} + 10\\hat{\\jmath} - 15\\hat{k} = 5(6\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k})\\) and AB = 35 m, so the direction cosines from A to B are 6/7, 2/7, −3/7. (The second option is directed from B to A; 6, 2, −3 are only direction ratios.) Correct option: (A)."
    ],
    "finalAnswer": "(A) 6/7, 2/7, −3/7",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-101",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A guy cable runs straight from the top T(0, 0, 24) of a mast down to a peg on level ground (z = 0), along the line through T with direction ratios 3, 4, −12, with coordinates in metres and the z-axis vertical. The length of the cable is",
    "options": [
      "24 m",
      "10 m",
      "13 m",
      "26 m"
    ],
    "answer": "26 m",
    "solutionSteps": [
      "[1 mark] A point of the cable is (3λ, 4λ, 24 − 12λ). It reaches the ground when 24 − 12λ = 0, that is, λ = 2, at the peg (6, 8, 0). The length of the cable is √(36 + 64 + 576) = √676 = 26 m. (24 m is the height of the mast, 10 m is the distance of the peg from the foot of the mast, and 13 m is the length for λ = 1.) Correct option: (D)."
    ],
    "finalAnswer": "(D) 26 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-102",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A straight drainage pipe runs from P(2, −1, 0) to Q(8, 5, −3), with coordinates in metres and the z-axis vertical. For every metre of pipe, the pipe drops by",
    "options": [
      "3 m",
      "1/(2√2) m",
      "1/3 m",
      "1/2 m"
    ],
    "answer": "1/3 m",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{PQ} = 6\\hat{\\imath} + 6\\hat{\\jmath} - 3\\hat{k}\\) and PQ = √(36 + 36 + 9) = 9 m. The direction cosine of \\(\\overrightarrow{PQ}\\) with the z-axis is −3/9 = −1/3, so the pipe drops 1/3 m for every metre of its length. (3 m is the total drop, 1/(2√2) m is the drop per metre measured horizontally, and 1/2 m compares the drop with the 6 m change in x only.) Correct option: (C)."
    ],
    "finalAnswer": "(C) 1/3 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-98",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-98"
  },
  {
    "id": "C12M-LT-3D-103",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A straight rod 6 m long has its lower end on a level floor, with the z-axis vertical. Directed from its lower end to its upper end, the rod has direction cosines 1/3 with the x-axis and 2/3 with the y-axis. The height of the upper end of the rod above the floor is",
    "options": [
      "8/3 m",
      "2 m",
      "4 m",
      "6 m"
    ],
    "answer": "4 m",
    "solutionSteps": [
      "[1 mark] l² + m² + n² = 1 gives n² = 1 − 1/9 − 4/9 = 4/9. The rod is directed upwards, so n = 2/3 (not −2/3), and the height of the upper end is 6 × 2/3 = 4 m. (8/3 m uses n² in place of n, and 2 m uses the direction cosine with the x-axis.) Correct option: (C)."
    ],
    "finalAnswer": "(C) 4 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-104",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A small drone moves along the straight path x = 1 + 2t, y = 3 − t, z = 4t, where t is the time in seconds and distances are in metres. At what time does it pass through the point (7, 0, 12)?",
    "options": [
      "2 s",
      "4 s",
      "3 s",
      "It never passes through this point."
    ],
    "answer": "3 s",
    "solutionSteps": [
      "[1 mark] x = 7 gives t = 3; then y = 3 − 3 = 0 and z = 12 also agree, so the drone is at (7, 0, 12) when t = 3 s. Correct option: (C)."
    ],
    "finalAnswer": "(C) 3 s",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-98",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-98"
  },
  {
    "id": "C12M-LT-3D-105",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Two drones are programmed to fly along the straight paths \\(\\frac{x - 1}{2} = \\frac{y}{-1} = \\frac{z - 2}{3}\\) and \\(\\frac{x - 5}{-4} = \\frac{y + 2}{2} = \\frac{z - 8}{-6}\\). Which statement about the two paths is true?",
    "options": [
      "They are parallel and distinct.",
      "They are the same line.",
      "They are perpendicular.",
      "They are skew."
    ],
    "answer": "They are the same line.",
    "solutionSteps": [
      "[1 mark] The direction ratios −4, 2, −6 are −2 times 2, −1, 3, so the paths are parallel or the same line. The point (5, −2, 8) of the second path satisfies (5 − 1)/2 = (−2)/(−1) = (8 − 2)/3 = 2, so it lies on the first path too: the two paths are the same line. Correct option: (B)."
    ],
    "finalAnswer": "(B) They are the same line.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-106",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Two straight pipes in a plant room run along the lines \\(\\vec{r} = \\hat{\\imath} - \\hat{k} + \\lambda(\\hat{\\imath} - 4\\hat{\\jmath} + 3\\hat{k})\\) and \\(\\vec{r} = 2\\hat{\\imath} - 3\\hat{k} + \\mu(3\\hat{\\imath} + 4\\hat{\\jmath} + \\hat{k})\\), with distances in metres. The shortest distance between the two pipes is",
    "options": [
      "2/3 m",
      "8/3 m",
      "48 m",
      "2 m"
    ],
    "answer": "2 m",
    "solutionSteps": [
      "[1 mark] \\(\\vec{b}_{1} \\times \\vec{b}_{2} = -16\\hat{\\imath} + 8\\hat{\\jmath} + 16\\hat{k}\\), with \\(|\\vec{b}_{1} \\times \\vec{b}_{2}|\\) = 24, and \\(\\vec{a}_{2} - \\vec{a}_{1} = \\hat{\\imath} - 2\\hat{k}\\). Then \\(d = \\frac{|(\\vec{a}_{2} - \\vec{a}_{1}) \\cdot (\\vec{b}_{1} \\times \\vec{b}_{2})|}{|\\vec{b}_{1} \\times \\vec{b}_{2}|}\\) = |−16 + 0 − 32|/24 = |−48|/24 = 2 m. Correct option: (D)."
    ],
    "finalAnswer": "(D) 2 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-107",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Two straight water pipes run along the lines \\(\\frac{x - 1}{2} = \\frac{y + 1}{1} = \\frac{z - 3}{-1}\\) and \\(\\frac{x - 2}{1} = \\frac{y - 4}{-1} = \\frac{z + 2}{1}\\). At which point do the two pipes meet?",
    "options": [
      "(3, 0, 2)",
      "(5, 1, 1)",
      "(3, 3, −1)",
      "The pipes do not meet."
    ],
    "answer": "(5, 1, 1)",
    "solutionSteps": [
      "[1 mark] General points: (2λ + 1, λ − 1, 3 − λ) and (μ + 2, 4 − μ, μ − 2). From the x- and y-coordinates, 2λ − μ = 1 and λ + μ = 5, so λ = 2, μ = 3; the z-coordinates then agree (1 = 1). The pipes meet at (5, 1, 1). Correct option: (B)."
    ],
    "finalAnswer": "(B) (5, 1, 1)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-108",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The angle between the lines \\(\\frac{x - 1}{1} = \\frac{2 - y}{4} = \\frac{z}{8}\\) and \\(\\frac{x}{4} = \\frac{y + 1}{-7} = \\frac{1 - z}{4}\\) is",
    "options": [
      "π/2",
      "cos⁻¹(8/81)",
      "cos⁻¹(56/81)",
      "π/3"
    ],
    "answer": "π/2",
    "solutionSteps": [
      "[1 mark] In standard form the lines are \\(\\frac{x - 1}{1} = \\frac{y - 2}{-4} = \\frac{z}{8}\\) and \\(\\frac{x}{4} = \\frac{y + 1}{-7} = \\frac{z - 1}{-4}\\), with direction ratios 1, −4, 8 and 4, −7, −4. Then (1)(4) + (−4)(−7) + (8)(−4) = 0, so the lines are perpendicular. (cos⁻¹(8/81) comes from reading the denominators without rewriting 2 − y and 1 − z, and cos⁻¹(56/81) from rewriting only 1 − z.) Correct option: (A)."
    ],
    "finalAnswer": "(A) π/2",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-109",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A cable car's cable runs straight from the lower station L(0, 0, 10) to the upper station U(80, 60, 70), with coordinates in metres and the z-axis vertical. When the car is at the point of the cable whose x-coordinate is 40, its height (z-coordinate) is",
    "options": [
      "35 m",
      "45 m",
      "50 m",
      "40 m"
    ],
    "answer": "40 m",
    "solutionSteps": [
      "[1 mark] A general point of the cable is (80λ, 60λ, 10 + 60λ). x = 40 gives λ = 1/2, so z = 10 + 30 = 40 m. (35 m halves 70 and forgets the starting height of 10 m.) Correct option: (D)."
    ],
    "finalAnswer": "(D) 40 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-98",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-98"
  },
  {
    "id": "C12M-LT-3D-110",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A hot-air balloon drifts from the origin along the straight path x = 2t, y = 3t, z = 6t, with the z-axis vertical. The acute angle that its path makes with the vertical is",
    "options": [
      "cos⁻¹(2/7)",
      "cos⁻¹(3/7)",
      "cos⁻¹(6/7)",
      "sin⁻¹(6/7)"
    ],
    "answer": "cos⁻¹(6/7)",
    "solutionSteps": [
      "[1 mark] The path has direction ratios 2, 3, 6 with √(4 + 9 + 36) = 7, so its direction cosine with the z-axis is 6/7, which is positive. The acute angle with the vertical is cos⁻¹(6/7). Correct option: (C)."
    ],
    "finalAnswer": "(C) cos⁻¹(6/7)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-111",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The tip of a robotic arm moves in a straight line at a constant velocity from A(1, 2, 0) to B(7, −7, 12), with coordinates in cm, taking 3 seconds. Its position vector t seconds after leaving A (0 ≤ t ≤ 3) is",
    "options": [
      "\\(\\vec{r} = \\hat{\\imath} + 2\\hat{\\jmath} + t(6\\hat{\\imath} - 9\\hat{\\jmath} + 12\\hat{k})\\)",
      "\\(\\vec{r} = 7\\hat{\\imath} - 7\\hat{\\jmath} + 12\\hat{k} + t(2\\hat{\\imath} - 3\\hat{\\jmath} + 4\\hat{k})\\)",
      "\\(\\vec{r} = \\hat{\\imath} + 2\\hat{\\jmath} + t(8\\hat{\\imath} - 5\\hat{\\jmath} + 12\\hat{k})\\)",
      "\\(\\vec{r} = \\hat{\\imath} + 2\\hat{\\jmath} + t(2\\hat{\\imath} - 3\\hat{\\jmath} + 4\\hat{k})\\)"
    ],
    "answer": "\\(\\vec{r} = \\hat{\\imath} + 2\\hat{\\jmath} + t(2\\hat{\\imath} - 3\\hat{\\jmath} + 4\\hat{k})\\)",
    "solutionSteps": [
      "[1 mark] \\(\\overrightarrow{AB} = 6\\hat{\\imath} - 9\\hat{\\jmath} + 12\\hat{k}\\) is covered in 3 s, so the velocity is \\(\\frac{1}{3}\\overrightarrow{AB} = 2\\hat{\\imath} - 3\\hat{\\jmath} + 4\\hat{k}\\) cm/s and \\(\\vec{r} = \\hat{\\imath} + 2\\hat{\\jmath} + t(2\\hat{\\imath} - 3\\hat{\\jmath} + 4\\hat{k})\\). (With \\(6\\hat{\\imath} - 9\\hat{\\jmath} + 12\\hat{k}\\) the tip would reach B at t = 1, not t = 3; the second option starts at B, and the third adds the two position vectors.) Correct option: (D)."
    ],
    "finalAnswer": "(D) \\(\\vec{r} = \\hat{\\imath} + 2\\hat{\\jmath} + t(2\\hat{\\imath} - 3\\hat{\\jmath} + 4\\hat{k})\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-98",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-98"
  },
  {
    "id": "C12M-LT-3D-112",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A sloping roof rafter lies along a line with direction ratios 3, 4, 5, with the z-axis vertical. A horizontal brace is to be fixed perpendicular to the rafter. Which of these can be the direction ratios of the brace?",
    "options": [
      "3, 4, 0",
      "4, −3, 0",
      "5, 0, −3",
      "0, 5, −4"
    ],
    "answer": "4, −3, 0",
    "solutionSteps": [
      "[1 mark] A horizontal line has direction ratios a, b, 0, and perpendicularity to the rafter needs 3a + 4b + 5(0) = 0. a = 4, b = −3 works, so 4, −3, 0 can be the direction ratios of the brace. (5, 0, −3 and 0, 5, −4 are perpendicular to the rafter but not horizontal, and 3, 4, 0 is horizontal but not perpendicular.) Correct option: (B)."
    ],
    "finalAnswer": "(B) 4, −3, 0",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-113",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A drone flies along the line \\(\\vec{r} = 2\\hat{\\imath} + 2\\hat{\\jmath} + 9\\hat{k} + t(2\\hat{\\imath} + 3\\hat{\\jmath} - 2\\hat{k})\\), where t is the time in seconds and distances are in metres. A vertical flagpole stands along the z-axis. How far is the drone from the flagpole at t = 2?",
    "options": [
      "10 m",
      "√61 m",
      "√89 m",
      "5√5 m"
    ],
    "answer": "10 m",
    "solutionSteps": [
      "[1 mark] At t = 2 the drone is at (6, 8, 5). The nearest point of the z-axis is (0, 0, 5), so the distance is √(6² + 8²) = 10 m. (5√5 m is the distance from the origin.) Correct option: (A)."
    ],
    "finalAnswer": "(A) 10 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-114",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A laser is to be mounted so that its beam is perpendicular to two straight guide rails whose direction ratios are 4, 1, 3 and 4, −2, −3, and so that the beam points upwards (the z-axis is vertical). The direction cosines of the beam are",
    "options": [
      "1/9, 8/9, −4/9",
      "−1, −8, 4",
      "−1/9, −8/9, 4/9",
      "8/9, 1/9, 4/9"
    ],
    "answer": "−1/9, −8/9, 4/9",
    "solutionSteps": [
      "[1 mark] \\((4\\hat{\\imath} + \\hat{\\jmath} + 3\\hat{k}) \\times (4\\hat{\\imath} - 2\\hat{\\jmath} - 3\\hat{k}) = 3\\hat{\\imath} + 24\\hat{\\jmath} - 12\\hat{k} = 3(\\hat{\\imath} + 8\\hat{\\jmath} - 4\\hat{k})\\), and √(1 + 64 + 16) = 9, so the beam has direction cosines ±(1/9, 8/9, −4/9). Pointing upwards needs a positive z-component, so the direction cosines are −1/9, −8/9, 4/9. (1/9, 8/9, −4/9 points downwards, and −1, −8, 4 are only direction ratios.) Correct option: (C)."
    ],
    "finalAnswer": "(C) −1/9, −8/9, 4/9",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-115",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The Cartesian equations of the line \\(\\vec{r} = 2\\hat{\\imath} - \\hat{\\jmath} + 3\\hat{k} + \\lambda(3\\hat{\\imath} + 2\\hat{\\jmath} - \\hat{k})\\) are",
    "options": [
      "\\(\\frac{x - 2}{3} = \\frac{y + 1}{2} = \\frac{z - 3}{-1}\\)",
      "\\(\\frac{x - 3}{2} = \\frac{y - 2}{-1} = \\frac{z + 1}{3}\\)",
      "\\(\\frac{x + 2}{3} = \\frac{y - 1}{2} = \\frac{z + 3}{-1}\\)",
      "\\(\\frac{x - 2}{3} = \\frac{y - 1}{2} = \\frac{z - 3}{1}\\)"
    ],
    "answer": "\\(\\frac{x - 2}{3} = \\frac{y + 1}{2} = \\frac{z - 3}{-1}\\)",
    "solutionSteps": [
      "[1 mark] The line passes through (2, −1, 3) and has direction ratios 3, 2, −1, so its Cartesian equations are \\(\\frac{x - 2}{3} = \\frac{y + 1}{2} = \\frac{z - 3}{-1}\\). Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(\\frac{x - 2}{3} = \\frac{y + 1}{2} = \\frac{z - 3}{-1}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-98",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-98"
  },
  {
    "id": "C12M-LT-3D-116",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A straight fence wire runs along the line \\(\\frac{x}{2} = \\frac{y - 1}{1} = \\frac{z + 2}{2}\\), with coordinates in metres. A post stands at P(4, 2, −2). The shortest piece of wire from P to the fence meets the fence at",
    "options": [
      "(2, 2, 0)",
      "(4, 3, 2)",
      "(0, 1, −2)",
      "(3, 2, 1)"
    ],
    "answer": "(2, 2, 0)",
    "solutionSteps": [
      "[1 mark] A general point of the fence is Q(2λ, λ + 1, 2λ − 2), so \\(\\overrightarrow{PQ}\\) has direction ratios 2λ − 4, λ − 1, 2λ. The shortest piece is perpendicular to the fence: 2(2λ − 4) + (λ − 1) + 2(2λ) = 9λ − 9 = 0, so λ = 1 and Q is (2, 2, 0). ((4, 3, 2) and (0, 1, −2) are the points λ = 2 and λ = 0 of the fence, and (3, 2, 1) is not on the fence.) Correct option: (A)."
    ],
    "finalAnswer": "(A) (2, 2, 0)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-117",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Two drones start at the same moment. t seconds later their positions are \\(\\vec{r} = 2\\hat{\\imath} + 2\\hat{\\jmath} + 5\\hat{k} + t(2\\hat{\\imath} + \\hat{\\jmath} - \\hat{k})\\) and \\(\\vec{r} = 9\\hat{\\imath} + \\hat{\\jmath} + t(-\\hat{\\imath} + \\hat{\\jmath} + \\hat{k})\\), with distances in metres. Which statement is true?",
    "options": [
      "The drones collide at the point (6, 4, 3).",
      "Their paths cross at the point (6, 4, 3), but the drones are there at different times, so they do not collide.",
      "Their paths are skew lines, so the drones cannot collide.",
      "Their paths are parallel, so the drones cannot collide."
    ],
    "answer": "Their paths cross at the point (6, 4, 3), but the drones are there at different times, so they do not collide.",
    "solutionSteps": [
      "[1 mark] Writing the second path with its own parameter s, the paths meet where 2 + 2t = 9 − s, 2 + t = 1 + s and 5 − t = s. The first two give 2t + s = 7 and t − s = −1, so t = 2 and s = 3, and the third then agrees (3 = 3): the paths cross at (6, 4, 3). The first drone is there at t = 2 s and the second at t = 3 s, so the drones do not collide. Correct option: (B)."
    ],
    "finalAnswer": "(B) Their paths cross at the point (6, 4, 3), but the drones are there at different times, so they do not collide.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-118",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A straight water slide starts at the point T(1, 2, 9) and runs down along the line through T with direction ratios 2, 1, −2, with coordinates in metres and the z-axis vertical. The water surface of the pool is at height z = 1. A rider slides down at a steady 3 m/s. The time the rider takes to reach the water surface is",
    "options": [
      "8/3 s",
      "4 s",
      "12 s",
      "4√5/3 s"
    ],
    "answer": "4 s",
    "solutionSteps": [
      "[1 mark] The direction ratios 2, 1, −2 have √(4 + 1 + 4) = 3, so the direction cosine with the z-axis is −2/3: the slide drops 2/3 m for every metre of its length. The drop from z = 9 to z = 1 is 8 m, so the rider travels 8 ÷ (2/3) = 12 m along the slide, taking 12/3 = 4 s. (8/3 s divides the drop by the speed, 12 s forgets the speed, and 4√5/3 s uses the horizontal distance.) Correct option: (B)."
    ],
    "finalAnswer": "(B) 4 s",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-99",
    "modelledOn": "Class 12 Maths official bank row C12M-CBSEQB-99"
  },
  {
    "id": "C12M-LT-3D-119",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The direction cosines of the y-axis are 0, 1, 0. Reason (R) : The y-axis makes angles π/2, 0 and π/2 with the x-, y- and z-axes respectively.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The direction cosines are cos(π/2), cos 0, cos(π/2) = 0, 1, 0. Both statements are true and Reason (R) gives Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-120",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If a line has direction ratios 2, −1, 2, then its only direction cosines are 2/3, −1/3, 2/3. Reason (R) : The direction ratios of a line are not unique: any non-zero multiple of one set of direction ratios is another set.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] A line can be directed either way, so −2/3, 1/3, −2/3 are also direction cosines of the same line: Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-121",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The line \\(\\frac{x - 1}{2} = \\frac{y + 3}{-1} = \\frac{z}{4}\\) passes through the point (1, −3, 0). Reason (R) : The direction ratios of this line are 2, −1, 4.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] (1, −3, 0) makes each fraction 0, so it lies on the line: Assertion (A) is true. Reason (R) is true, but the direction ratios say nothing about which points lie on the line. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-122",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The line through (1, 0, 0) with direction ratios 1, 2, 3 and the line through (0, 1, 0) with direction ratios −2, −4, −6 are parallel. Reason (R) : Two lines whose direction ratios are proportional are the same line.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] −2, −4, −6 is −2 times 1, 2, 3, so the lines are parallel: Assertion (A) is true. The vector from (1, 0, 0) to (0, 1, 0) has direction ratios −1, 1, 0, which is not a multiple of 1, 2, 3, so (0, 1, 0) is not on the first line and the two lines are distinct. Hence Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-123",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The lines \\(\\frac{x - 1}{3} = \\frac{y + 1}{1} = \\frac{z}{-2}\\) and \\(\\frac{x - 7}{-6} = \\frac{y - 1}{-2} = \\frac{z + 4}{4}\\) are two distinct parallel lines. Reason (R) : Two lines whose direction ratios are proportional are either parallel or the same line.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] The direction ratios −6, −2, 4 are −2 times 3, 1, −2, and the point (7, 1, −4) of the second line also lies on the first ((7 − 1)/3 = (1 + 1)/1 = (−4)/(−2) = 2), so the two equations describe the same line: Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-124",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The lines \\(\\frac{x - 2}{3} = \\frac{y + 1}{-2} = \\frac{z}{4}\\) and \\(\\frac{x}{2} = \\frac{y - 1}{5} = \\frac{z + 3}{1}\\) are perpendicular. Reason (R) : Lines with direction ratios a₁, b₁, c₁ and a₂, b₂, c₂ are perpendicular if and only if a₁a₂ + b₁b₂ + c₁c₂ = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] (3)(2) + (−2)(5) + (4)(1) = 6 − 10 + 4 = 0, so by Reason (R) the lines are perpendicular. Both statements are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-125",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The point (3, 1, 5) lies on the line through (1, −1, 1) and (2, 0, 3). Reason (R) : To check whether a point lies on a line in space, it is enough to check that its coordinates satisfy one of the two equalities in the line's Cartesian equations.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] The line through the two points has direction ratios 1, 1, 2, and (3, 1, 5) gives (3 − 1)/1 = (1 + 1)/1 = (5 − 1)/2 = 2, so Assertion (A) is true. Reason (R) is false: a line in space needs BOTH equalities; for example, (2, 0, 7) satisfies (x − 1)/1 = (y + 1)/1 but not (z − 1)/2 = 1, so it is not on the line. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-126",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The x-axis and the line through (0, 2, 0) parallel to the z-axis are skew lines. Reason (R) : The direction cosines of the z-axis are 0, 0, 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The lines are not parallel (1, 0, 0 and 0, 0, 1), and a common point (t, 0, 0) = (0, 2, s) would need 0 = 2, so they do not meet: they are skew and Assertion (A) is true. Reason (R) is true but only gives a direction; it does not show that the lines fail to meet. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-127",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The lines \\(\\vec{r} = -\\hat{\\imath} - \\hat{\\jmath} + 3\\hat{k} + \\lambda(2\\hat{\\imath} + \\hat{\\jmath} - \\hat{k})\\) and \\(\\vec{r} = 2\\hat{\\jmath} - \\hat{k} + \\mu(\\hat{\\imath} - 2\\hat{\\jmath} + 3\\hat{k})\\) intersect. Reason (R) : Two lines that are not parallel intersect if the shortest distance between them is zero.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] \\(\\vec{b}_{1} \\times \\vec{b}_{2} = \\hat{\\imath} - 7\\hat{\\jmath} - 5\\hat{k}\\) (not \\(\\vec{0}\\)) and \\(\\vec{a}_{2} - \\vec{a}_{1} = \\hat{\\imath} + 3\\hat{\\jmath} - 4\\hat{k}\\), so \\(d = \\frac{|(\\vec{a}_{2} - \\vec{a}_{1}) \\cdot (\\vec{b}_{1} \\times \\vec{b}_{2})|}{|\\vec{b}_{1} \\times \\vec{b}_{2}|}\\) = |1 − 21 + 20|/√75 = 0. By Reason (R) the lines intersect (at (1, 0, 2)). Both statements are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-128",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The shortest distance between the lines \\(\\vec{r} = \\hat{\\imath} + \\hat{\\jmath} + \\lambda(2\\hat{\\imath} - \\hat{k})\\) and \\(\\vec{r} = -\\hat{\\jmath} + \\hat{k} + \\mu(2\\hat{\\imath} - 3\\hat{\\jmath} - 2\\hat{k})\\) is 1 unit. Reason (R) : The shortest distance between two skew lines \\(\\vec{r} = \\vec{a}_{1} + \\lambda\\vec{b}_{1}\\) and \\(\\vec{r} = \\vec{a}_{2} + \\mu\\vec{b}_{2}\\) is \\(|\\vec{a}_{2} - \\vec{a}_{1}|\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] \\(\\vec{b}_{1} \\times \\vec{b}_{2} = -3\\hat{\\imath} + 2\\hat{\\jmath} - 6\\hat{k}\\), \\(|\\vec{b}_{1} \\times \\vec{b}_{2}|\\) = 7, and \\(\\vec{a}_{2} - \\vec{a}_{1} = -\\hat{\\imath} - 2\\hat{\\jmath} + \\hat{k}\\), so \\(d = \\frac{|(\\vec{a}_{2} - \\vec{a}_{1}) \\cdot (\\vec{b}_{1} \\times \\vec{b}_{2})|}{|\\vec{b}_{1} \\times \\vec{b}_{2}|}\\) = |3 − 4 − 6|/7 = |−7|/7 = 1: Assertion (A) is true. Reason (R) is false: \\(|\\vec{a}_{2} - \\vec{a}_{1}|\\) is only the distance between the two given points of the lines, here √6, not the shortest distance. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-129",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The line \\(\\frac{x - 2}{0} = \\frac{y + 1}{3} = \\frac{z - 4}{-4}\\) is parallel to the x-axis. Reason (R) : A line with direction ratios 0, b, c, where b and c are not both zero, is perpendicular to the x-axis.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] The line has direction ratios 0, 3, −4, and (0)(1) + (3)(0) + (−4)(0) = 0, so it is perpendicular to the x-axis, not parallel to it: Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-130",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The acute angle between the line \\(\\frac{x}{1} = \\frac{y}{1} = \\frac{z}{\\sqrt{2}}\\) and the z-axis is π/4. Reason (R) : The acute angle between the same line and the x-axis is π/3.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The direction ratios 1, 1, √2 have √(1 + 1 + 2) = 2, so the direction cosines are 1/2, 1/2, √2/2. The acute angle with the z-axis is cos⁻¹(√2/2) = π/4 and with the x-axis cos⁻¹(1/2) = π/3, so both statements are true. Each angle comes from its own direction cosine, so Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-131",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Direction cosines/ratios of a line joining two points",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The acute angle between the line through (1, 2, 3) and (2, 1, 3) and the x-axis is π/4. Reason (R) : The direction cosines of the line through (1, 2, 3) and (2, 1, 3) are 1, −1, 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] The line has direction ratios 1, −1, 0, with √(1 + 1 + 0) = √2, so its direction cosines are 1/√2, −1/√2, 0 (or their negatives), and the acute angle with the x-axis is cos⁻¹(1/√2) = π/4: Assertion (A) is true. Reason (R) is false: 1, −1, 0 are direction ratios, not direction cosines, since 1² + (−1)² + 0² = 2 ≠ 1. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-132",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The vector equation of the line through the points (2, −1, 3) and (4, 1, 2) is \\(\\vec{r} = 2\\hat{\\imath} - \\hat{\\jmath} + 3\\hat{k} + \\lambda(2\\hat{\\imath} + 2\\hat{\\jmath} - \\hat{k})\\). Reason (R) : The line through the points with position vectors \\(\\vec{a}\\) and \\(\\vec{b}\\) is \\(\\vec{r} = \\vec{a} + \\lambda(\\vec{b} - \\vec{a})\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] With \\(\\vec{a} = 2\\hat{\\imath} - \\hat{\\jmath} + 3\\hat{k}\\) and \\(\\vec{b} = 4\\hat{\\imath} + \\hat{\\jmath} + 2\\hat{k}\\), \\(\\vec{b} - \\vec{a} = 2\\hat{\\imath} + 2\\hat{\\jmath} - \\hat{k}\\), which gives the equation in Assertion (A). Both statements are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-133",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The Cartesian equations of the line \\(\\vec{r} = 3\\hat{\\imath} - \\hat{k} + \\lambda(\\hat{\\imath} + 2\\hat{\\jmath} - 3\\hat{k})\\) are \\(\\frac{x - 1}{3} = \\frac{y - 2}{0} = \\frac{z + 3}{-1}\\). Reason (R) : The line through the point (x₁, y₁, z₁) with direction ratios a, b, c has Cartesian equations \\(\\frac{x - x_{1}}{a} = \\frac{y - y_{1}}{b} = \\frac{z - z_{1}}{c}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] The line passes through (3, 0, −1) with direction ratios 1, 2, −3, so by Reason (R) its Cartesian equations are \\(\\frac{x - 3}{1} = \\frac{y}{2} = \\frac{z + 1}{-3}\\). The equations in Assertion (A) swap the point and the direction, so Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-134",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The angle between two lines with direction ratios 1, 1, 0 and 1, 0, 1 is π/3. Reason (R) : Both these lines are perpendicular to a line with direction ratios 1, −1, −1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] cos θ = |1 + 0 + 0|/(√2 × √2) = 1/2, so θ = π/3 and Assertion (A) is true. (1)(1) + (1)(−1) + 0 = 0 and (1)(1) + 0 + (1)(−1) = 0, so Reason (R) is true, but being perpendicular to a common line does not fix the angle between the two lines. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  },
  {
    "id": "C12M-LT-3D-135",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-three-dimensional-geometry",
    "subtopic": "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : The lines x = y = z and x = −y = z are skew. Reason (R) : Two lines in space that are neither parallel nor intersecting are called skew lines.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Both lines pass through the origin, so they intersect and are not skew: Assertion (A) is false. Reason (R) is the definition of skew lines and is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2022-23-20",
    "modelledOn": "Class 12 Maths official bank row C12M-SQP-2022-23-20"
  }
];
