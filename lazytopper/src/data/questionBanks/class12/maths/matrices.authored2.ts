// C12-AUTHORED-2C (11 Dec 2026): LazyTopper-authored Class 12 Maths questions, first batch (SHAPE_PLAN.md), matrices.
// Includes the owner-approved sample row(s) for this chapter (ids 031/032), corrected per sample15/EXAMINER_REVIEW.md.
// Each row is written from scratch (own context, numbers and wording) and modelled on the official bank row in `shapedFrom` / `modelledOn`.
// Reference books were used only for the kind of skill and difficulty; no text, numbers, story or figure is taken from them.
// Every number and answer was checked with sympy (authored2/C/verify). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_AUTHORED2: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-MAT-031",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A school coding club sends secret numbers in pairs. A pair of numbers, written as a column matrix X, is encoded as Y = AX, where \\(A = \\begin{bmatrix} 3 & 2 \\\\ 4 & 3 \\end{bmatrix}\\). Based on the above information, answer the following questions: (i) Find A². (ii) Show that A² − 6A + I = O, where I is the identity matrix of order 2. (iii) Hence find A⁻¹, and find the pair X that was encoded as \\(Y = \\begin{bmatrix} 13 \\\\ 18 \\end{bmatrix}\\).",
    "answer": "(i) A² = [17 12; 24 17] (ii) shown (iii) A⁻¹ = 6I − A = [3 −2; −4 3]; X = [3; 2]",
    "solutionSteps": [
      "[1 mark] (i) \\(A^{2} = \\begin{bmatrix} 3 & 2 \\\\ 4 & 3 \\end{bmatrix} \\begin{bmatrix} 3 & 2 \\\\ 4 & 3 \\end{bmatrix} = \\begin{bmatrix} 17 & 12 \\\\ 24 & 17 \\end{bmatrix}\\).",
      "[1 mark] (ii) \\(A^{2} - 6A + I = \\begin{bmatrix} 17 & 12 \\\\ 24 & 17 \\end{bmatrix} - \\begin{bmatrix} 18 & 12 \\\\ 24 & 18 \\end{bmatrix} + \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix} = \\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}\\) = O.",
      "[0.5 mark] (iii) |A| = 9 − 8 = 1 ≠ 0, so A⁻¹ exists.",
      "[0.5 mark] Multiplying A² − 6A + I = O by A⁻¹: A − 6I + A⁻¹ = O, so \\(A^{-1} = 6I - A = \\begin{bmatrix} 3 & -2 \\\\ -4 & 3 \\end{bmatrix}\\).",
      "[1 mark] \\(X = A^{-1}Y = \\begin{bmatrix} 3 & -2 \\\\ -4 & 3 \\end{bmatrix} \\begin{bmatrix} 13 \\\\ 18 \\end{bmatrix} = \\begin{bmatrix} 39 - 36 \\\\ -52 + 54 \\end{bmatrix} = \\begin{bmatrix} 3 \\\\ 2 \\end{bmatrix}\\). The pair sent was 3, 2."
    ],
    "finalAnswer": "(i) A² = [17 12; 24 17] (ii) shown (iii) A⁻¹ = [3 −2; −4 3]; X = [3; 2]",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2020-21-20b",
    "modelledOn": "C12M-SQP-2020-21-20b"
  },
  {
    "id": "C12M-LT-MAT-033",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A photo-editing app made by students in Kochi moves every point P(x, y) of a design to a new point P′(x′, y′) given by \\(\\begin{bmatrix} x' \\\\ y' \\end{bmatrix} = A \\begin{bmatrix} x \\\\ y \\end{bmatrix}\\), where \\(A = \\begin{bmatrix} 2 & -1 \\\\ -3 & 2 \\end{bmatrix}\\). Based on the above information, answer the following questions: (i) Find A². (ii) Show that A² − 4A + I = O, where I is the identity matrix of order 2. (iii)(a) Hence find A⁻¹, and find the point P whose new position is P′(3, −4).",
    "answer": "(i) \\(A^{2} = \\begin{bmatrix} 7 & -4 \\\\ -12 & 7 \\end{bmatrix}\\) (ii) shown (iii)(a) \\(A^{-1} = \\begin{bmatrix} 2 & 1 \\\\ 3 & 2 \\end{bmatrix}\\); P(2, 1)",
    "solutionSteps": [
      "[1 mark] (i) \\(A^{2} = \\begin{bmatrix} 2 & -1 \\\\ -3 & 2 \\end{bmatrix} \\begin{bmatrix} 2 & -1 \\\\ -3 & 2 \\end{bmatrix} = \\begin{bmatrix} 4 + 3 & -2 - 2 \\\\ -6 - 6 & 3 + 4 \\end{bmatrix} = \\begin{bmatrix} 7 & -4 \\\\ -12 & 7 \\end{bmatrix}\\).",
      "[1 mark] (ii) \\(A^{2} - 4A + I = \\begin{bmatrix} 7 & -4 \\\\ -12 & 7 \\end{bmatrix} - \\begin{bmatrix} 8 & -4 \\\\ -12 & 8 \\end{bmatrix} + \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix} = \\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}\\) = O.",
      "[0.5 mark] (iii)(a) |A| = 4 − 3 = 1 ≠ 0, so A⁻¹ exists.",
      "[0.5 mark] Multiplying A² − 4A + I = O by A⁻¹: A − 4I + A⁻¹ = O, so \\(A^{-1} = 4I - A = \\begin{bmatrix} 2 & 1 \\\\ 3 & 2 \\end{bmatrix}\\).",
      "[1 mark] \\(\\begin{bmatrix} x \\\\ y \\end{bmatrix} = A^{-1} \\begin{bmatrix} 3 \\\\ -4 \\end{bmatrix} = \\begin{bmatrix} 2 & 1 \\\\ 3 & 2 \\end{bmatrix} \\begin{bmatrix} 3 \\\\ -4 \\end{bmatrix} = \\begin{bmatrix} 6 - 4 \\\\ 9 - 8 \\end{bmatrix} = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}\\), so P is (2, 1)."
    ],
    "finalAnswer": "(i) \\(A^{2} = \\begin{bmatrix} 7 & -4 \\\\ -12 & 7 \\end{bmatrix}\\) (ii) shown (iii)(a) \\(A^{-1} = \\begin{bmatrix} 2 & 1 \\\\ 3 & 2 \\end{bmatrix}\\); P(2, 1)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2020-21-20b",
    "modelledOn": "C12M-SQP-2020-21-20b"
  },
  {
    "id": "C12M-LT-MAT-034",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A photo-editing app made by students in Kochi moves every point P(x, y) of a design to a new point P′(x′, y′) given by \\(\\begin{bmatrix} x' \\\\ y' \\end{bmatrix} = A \\begin{bmatrix} x \\\\ y \\end{bmatrix}\\), where \\(A = \\begin{bmatrix} 2 & -1 \\\\ -3 & 2 \\end{bmatrix}\\). Based on the above information, answer the following questions: (i) Find A². (ii) Show that A² − 4A + I = O, where I is the identity matrix of order 2. (iii)(b) Using (ii), express A³ in the form pA + qI, and hence find A³.",
    "answer": "(i) \\(A^{2} = \\begin{bmatrix} 7 & -4 \\\\ -12 & 7 \\end{bmatrix}\\) (ii) shown (iii)(b) A³ = 15A − 4I = \\(\\begin{bmatrix} 26 & -15 \\\\ -45 & 26 \\end{bmatrix}\\)",
    "solutionSteps": [
      "[1 mark] (i) \\(A^{2} = \\begin{bmatrix} 2 & -1 \\\\ -3 & 2 \\end{bmatrix} \\begin{bmatrix} 2 & -1 \\\\ -3 & 2 \\end{bmatrix} = \\begin{bmatrix} 4 + 3 & -2 - 2 \\\\ -6 - 6 & 3 + 4 \\end{bmatrix} = \\begin{bmatrix} 7 & -4 \\\\ -12 & 7 \\end{bmatrix}\\).",
      "[1 mark] (ii) \\(A^{2} - 4A + I = \\begin{bmatrix} 7 & -4 \\\\ -12 & 7 \\end{bmatrix} - \\begin{bmatrix} 8 & -4 \\\\ -12 & 8 \\end{bmatrix} + \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix} = \\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}\\) = O.",
      "[1 mark] (iii)(b) From (ii), A² = 4A − I. So A³ = A · A² = 4A² − A = 4(4A − I) − A = 15A − 4I.",
      "[1 mark] \\(A^{3} = 15\\begin{bmatrix} 2 & -1 \\\\ -3 & 2 \\end{bmatrix} - 4\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix} = \\begin{bmatrix} 26 & -15 \\\\ -45 & 26 \\end{bmatrix}\\)."
    ],
    "finalAnswer": "(i) \\(A^{2} = \\begin{bmatrix} 7 & -4 \\\\ -12 & 7 \\end{bmatrix}\\) (ii) shown (iii)(b) A³ = 15A − 4I = \\(\\begin{bmatrix} 26 & -15 \\\\ -45 & 26 \\end{bmatrix}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-3-1-34a",
    "modelledOn": "C12M-PYQ-2023-65-3-1-34a"
  },
  {
    "id": "C12M-LT-MAT-035",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "For a treasure hunt at a school in Pune, three numbers written as a column matrix X are encoded as Y = AX, where \\(A = \\begin{bmatrix} 3 & -1 & -1 \\\\ -1 & 3 & -1 \\\\ -1 & -1 & 3 \\end{bmatrix}\\). Based on the above information, answer the following questions: (i) Find A². (ii) Show that A² − 5A + 4I = O, where I is the identity matrix of order 3. (iii)(a) Hence find A⁻¹.",
    "answer": "(i) \\(A^{2} = \\begin{bmatrix} 11 & -5 & -5 \\\\ -5 & 11 & -5 \\\\ -5 & -5 & 11 \\end{bmatrix}\\) (ii) shown (iii)(a) \\(A^{-1} = \\frac{1}{4} \\begin{bmatrix} 2 & 1 & 1 \\\\ 1 & 2 & 1 \\\\ 1 & 1 & 2 \\end{bmatrix}\\)",
    "solutionSteps": [
      "[1 mark] (i) \\(A^{2} = \\begin{bmatrix} 3 & -1 & -1 \\\\ -1 & 3 & -1 \\\\ -1 & -1 & 3 \\end{bmatrix} \\begin{bmatrix} 3 & -1 & -1 \\\\ -1 & 3 & -1 \\\\ -1 & -1 & 3 \\end{bmatrix} = \\begin{bmatrix} 11 & -5 & -5 \\\\ -5 & 11 & -5 \\\\ -5 & -5 & 11 \\end{bmatrix}\\).",
      "[1 mark] (ii) \\(A^{2} - 5A + 4I = \\begin{bmatrix} 11 & -5 & -5 \\\\ -5 & 11 & -5 \\\\ -5 & -5 & 11 \\end{bmatrix} - \\begin{bmatrix} 15 & -5 & -5 \\\\ -5 & 15 & -5 \\\\ -5 & -5 & 15 \\end{bmatrix} + \\begin{bmatrix} 4 & 0 & 0 \\\\ 0 & 4 & 0 \\\\ 0 & 0 & 4 \\end{bmatrix} = \\begin{bmatrix} 0 & 0 & 0 \\\\ 0 & 0 & 0 \\\\ 0 & 0 & 0 \\end{bmatrix}\\) = O.",
      "[0.5 mark] (iii)(a) |A| = 3(9 − 1) + 1(−3 − 1) − 1(1 + 3) = 24 − 4 − 4 = 16 ≠ 0, so A⁻¹ exists.",
      "[0.5 mark] Multiplying A² − 5A + 4I = O by A⁻¹: A − 5I + 4A⁻¹ = O, so A⁻¹ = (1/4)(5I − A).",
      "[1 mark] \\(A^{-1} = \\frac{1}{4}\\left(\\begin{bmatrix} 5 & 0 & 0 \\\\ 0 & 5 & 0 \\\\ 0 & 0 & 5 \\end{bmatrix} - \\begin{bmatrix} 3 & -1 & -1 \\\\ -1 & 3 & -1 \\\\ -1 & -1 & 3 \\end{bmatrix}\\right) = \\frac{1}{4} \\begin{bmatrix} 2 & 1 & 1 \\\\ 1 & 2 & 1 \\\\ 1 & 1 & 2 \\end{bmatrix}\\)."
    ],
    "finalAnswer": "(i) \\(A^{2} = \\begin{bmatrix} 11 & -5 & -5 \\\\ -5 & 11 & -5 \\\\ -5 & -5 & 11 \\end{bmatrix}\\) (ii) shown (iii)(a) \\(A^{-1} = \\frac{1}{4} \\begin{bmatrix} 2 & 1 & 1 \\\\ 1 & 2 & 1 \\\\ 1 & 1 & 2 \\end{bmatrix}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-2-27",
    "modelledOn": "C12M-PYQ-2026-65-4-2-27"
  },
  {
    "id": "C12M-LT-MAT-036",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "For a treasure hunt at a school in Pune, three numbers written as a column matrix X are encoded as Y = AX, where \\(A = \\begin{bmatrix} 3 & -1 & -1 \\\\ -1 & 3 & -1 \\\\ -1 & -1 & 3 \\end{bmatrix}\\). Based on the above information, answer the following questions: (i) Find A². (ii) Show that A² − 5A + 4I = O, where I is the identity matrix of order 3. (iii)(b) Using (ii), show that A³ = 21A − 20I, and hence find A³.",
    "answer": "(i) \\(A^{2} = \\begin{bmatrix} 11 & -5 & -5 \\\\ -5 & 11 & -5 \\\\ -5 & -5 & 11 \\end{bmatrix}\\) (ii) shown (iii)(b) A³ = 21A − 20I = \\(\\begin{bmatrix} 43 & -21 & -21 \\\\ -21 & 43 & -21 \\\\ -21 & -21 & 43 \\end{bmatrix}\\)",
    "solutionSteps": [
      "[1 mark] (i) \\(A^{2} = \\begin{bmatrix} 3 & -1 & -1 \\\\ -1 & 3 & -1 \\\\ -1 & -1 & 3 \\end{bmatrix} \\begin{bmatrix} 3 & -1 & -1 \\\\ -1 & 3 & -1 \\\\ -1 & -1 & 3 \\end{bmatrix} = \\begin{bmatrix} 11 & -5 & -5 \\\\ -5 & 11 & -5 \\\\ -5 & -5 & 11 \\end{bmatrix}\\).",
      "[1 mark] (ii) \\(A^{2} - 5A + 4I = \\begin{bmatrix} 11 & -5 & -5 \\\\ -5 & 11 & -5 \\\\ -5 & -5 & 11 \\end{bmatrix} - \\begin{bmatrix} 15 & -5 & -5 \\\\ -5 & 15 & -5 \\\\ -5 & -5 & 15 \\end{bmatrix} + \\begin{bmatrix} 4 & 0 & 0 \\\\ 0 & 4 & 0 \\\\ 0 & 0 & 4 \\end{bmatrix} = \\begin{bmatrix} 0 & 0 & 0 \\\\ 0 & 0 & 0 \\\\ 0 & 0 & 0 \\end{bmatrix}\\) = O.",
      "[1 mark] (iii)(b) From (ii), A² = 5A − 4I. So A³ = A · A² = 5A² − 4A = 5(5A − 4I) − 4A = 21A − 20I.",
      "[1 mark] \\(A^{3} = 21\\begin{bmatrix} 3 & -1 & -1 \\\\ -1 & 3 & -1 \\\\ -1 & -1 & 3 \\end{bmatrix} - 20I = \\begin{bmatrix} 43 & -21 & -21 \\\\ -21 & 43 & -21 \\\\ -21 & -21 & 43 \\end{bmatrix}\\)."
    ],
    "finalAnswer": "(i) \\(A^{2} = \\begin{bmatrix} 11 & -5 & -5 \\\\ -5 & 11 & -5 \\\\ -5 & -5 & 11 \\end{bmatrix}\\) (ii) shown (iii)(b) A³ = 21A − 20I = \\(\\begin{bmatrix} 43 & -21 & -21 \\\\ -21 & 43 & -21 \\\\ -21 & -21 & 43 \\end{bmatrix}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-3-1-34a",
    "modelledOn": "C12M-PYQ-2023-65-3-1-34a"
  },
  {
    "id": "C12M-LT-MAT-037",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "In a board game designed by students in Guwahati, a move takes a token from the square (x, y) to the square (x′, y′) given by \\(\\begin{bmatrix} x' \\\\ y' \\end{bmatrix} = A \\begin{bmatrix} x \\\\ y \\end{bmatrix}\\), where \\(A = \\begin{bmatrix} 4 & 1 \\\\ -2 & 1 \\end{bmatrix}\\). Based on the above information, answer the following questions: (i) Find A². (ii) Show that A² − 5A + 6I = O, where I is the identity matrix of order 2. (iii) Hence find A⁻¹.",
    "answer": "(i) \\(A^{2} = \\begin{bmatrix} 14 & 5 \\\\ -10 & -1 \\end{bmatrix}\\) (ii) shown (iii) \\(A^{-1} = \\frac{1}{6} \\begin{bmatrix} 1 & -1 \\\\ 2 & 4 \\end{bmatrix}\\)",
    "solutionSteps": [
      "[1 mark] (i) \\(A^{2} = \\begin{bmatrix} 4 & 1 \\\\ -2 & 1 \\end{bmatrix} \\begin{bmatrix} 4 & 1 \\\\ -2 & 1 \\end{bmatrix} = \\begin{bmatrix} 16 - 2 & 4 + 1 \\\\ -8 - 2 & -2 + 1 \\end{bmatrix} = \\begin{bmatrix} 14 & 5 \\\\ -10 & -1 \\end{bmatrix}\\).",
      "[1 mark] (ii) \\(A^{2} - 5A + 6I = \\begin{bmatrix} 14 & 5 \\\\ -10 & -1 \\end{bmatrix} - \\begin{bmatrix} 20 & 5 \\\\ -10 & 5 \\end{bmatrix} + \\begin{bmatrix} 6 & 0 \\\\ 0 & 6 \\end{bmatrix} = \\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}\\) = O.",
      "[0.5 mark] (iii) |A| = 4 + 2 = 6 ≠ 0, so A⁻¹ exists.",
      "[1 mark] Multiplying A² − 5A + 6I = O by A⁻¹: A − 5I + 6A⁻¹ = O, so A⁻¹ = (1/6)(5I − A).",
      "[0.5 mark] \\(A^{-1} = \\frac{1}{6}\\left(\\begin{bmatrix} 5 & 0 \\\\ 0 & 5 \\end{bmatrix} - \\begin{bmatrix} 4 & 1 \\\\ -2 & 1 \\end{bmatrix}\\right) = \\frac{1}{6} \\begin{bmatrix} 1 & -1 \\\\ 2 & 4 \\end{bmatrix}\\)."
    ],
    "finalAnswer": "(i) \\(A^{2} = \\begin{bmatrix} 14 & 5 \\\\ -10 & -1 \\end{bmatrix}\\) (ii) shown (iii) \\(A^{-1} = \\frac{1}{6} \\begin{bmatrix} 1 & -1 \\\\ 2 & 4 \\end{bmatrix}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2020-21-20b",
    "modelledOn": "C12M-SQP-2020-21-20b"
  },
  {
    "id": "C12M-LT-MAT-038",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "If A is a matrix of order 2 × 3 and B is a matrix such that both A′B and BA′ are defined, then the order of B is",
    "options": [
      "3 × 2",
      "2 × 3",
      "3 × 3",
      "2 × 2"
    ],
    "answer": "2 × 3",
    "solutionSteps": [
      "[1 mark] A′ has order 3 × 2. A′B is defined, so B has 2 rows; BA′ is defined, so B has 3 columns. Hence B is of order 2 × 3. Correct option: (B)."
    ],
    "finalAnswer": "(B) 2 × 3",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-3-2",
    "modelledOn": "C12M-PYQ-2026-65-4-3-2"
  },
  {
    "id": "C12M-LT-MAT-039",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "If the matrix \\(\\begin{bmatrix} 0 & a & -4 \\\\ 5 & b & 2 \\\\ c & -2 & 0 \\end{bmatrix}\\) is skew-symmetric, then a + b + c is equal to",
    "options": [
      "−1",
      "1",
      "−9",
      "9"
    ],
    "answer": "−1",
    "solutionSteps": [
      "[1 mark] A skew-symmetric matrix has \\(a_{ji} = -a_{ij}\\) and a zero diagonal. So a = −5, b = 0 and c = 4 (and the entries 2 and −2 check). Hence a + b + c = −1. Correct option: (A)."
    ],
    "finalAnswer": "(A) −1",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-2",
    "modelledOn": "C12M-PYQ-2026-65-7-1-2"
  },
  {
    "id": "C12M-LT-MAT-040",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For \\(P = \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}\\) and \\(Q = \\begin{bmatrix} 1 & 0 \\\\ 3 & 1 \\end{bmatrix}\\), (PQ)′ = P′Q′.\nReason (R): For any two matrices P and Q for which PQ is defined, (PQ)′ = Q′P′.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] PQ = \\(\\begin{bmatrix} 7 & 2 \\\\ 3 & 1 \\end{bmatrix}\\), so (PQ)′ = \\(\\begin{bmatrix} 7 & 3 \\\\ 2 & 1 \\end{bmatrix}\\), while P′Q′ = \\(\\begin{bmatrix} 1 & 0 \\\\ 2 & 1 \\end{bmatrix} \\begin{bmatrix} 1 & 3 \\\\ 0 & 1 \\end{bmatrix} = \\begin{bmatrix} 1 & 3 \\\\ 2 & 7 \\end{bmatrix}\\). So Assertion (A) is false. Reason (R) is the reversal law for transposes, which is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-3-2",
    "modelledOn": "C12M-PYQ-2026-65-4-3-2"
  },
  {
    "id": "C12M-LT-MAT-041",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "The number of symmetric matrices of order 2 × 2 whose every entry is 0 or 1 is",
    "options": [
      "4",
      "6",
      "8",
      "16"
    ],
    "answer": "8",
    "solutionSteps": [
      "[1 mark] A symmetric 2 × 2 matrix has the form \\(\\begin{bmatrix} a & b \\\\ b & d \\end{bmatrix}\\), so it is fixed by a, b and d. Each can be 0 or 1, giving 2 × 2 × 2 = 8 matrices. Correct option: (C)."
    ],
    "finalAnswer": "(C) 8",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-3-2",
    "modelledOn": "C12M-PYQ-2026-65-4-3-2"
  },
  {
    "id": "C12M-LT-MAT-042",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "If \\(\\begin{bmatrix} x + y & 3 \\\\ 4 & xy \\end{bmatrix} = \\begin{bmatrix} 7 & 3 \\\\ 4 & 12 \\end{bmatrix}\\), then the number of ordered pairs (x, y) of real numbers satisfying this equation is",
    "options": [
      "0",
      "1",
      "2",
      "4"
    ],
    "answer": "2",
    "solutionSteps": [
      "[1 mark] Equal matrices give x + y = 7 and xy = 12. So x and y are the roots of t² − 7t + 12 = 0, i.e. 3 and 4, giving the ordered pairs (3, 4) and (4, 3): 2 pairs. Correct option: (C)."
    ],
    "finalAnswer": "(C) 2",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-3-21",
    "modelledOn": "C12M-PYQ-2026-65-7-3-21"
  },
  {
    "id": "C12M-LT-MAT-043",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "If A is a square matrix such that A′ = 3A, then A is equal to",
    "options": [
      "O",
      "I",
      "3I",
      "(1/3)I"
    ],
    "answer": "O",
    "solutionSteps": [
      "[1 mark] A = (A′)′ = (3A)′ = 3A′ = 9A, so 8A = O and A = O. Correct option: (A)."
    ],
    "finalAnswer": "(A) O",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-2",
    "modelledOn": "C12M-PYQ-2026-65-7-1-2"
  },
  {
    "id": "C12M-LT-MAT-044",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Addition, multiplication, scalar multiplication and simple properties",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If P and Q are non-zero square matrices of order 2, then PQ ≠ O.\nReason (R): For \\(P = \\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix}\\), P² = O.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] P² = \\(\\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix} \\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix} = \\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}\\), so Reason (R) is true. Taking Q = P gives two non-zero matrices of order 2 with PQ = O, so Assertion (A) is false. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-2",
    "modelledOn": "C12M-PYQ-2026-65-7-1-2"
  },
  {
    "id": "C12M-LT-MAT-045",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Addition, multiplication, scalar multiplication and simple properties",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "If \\(A = \\begin{bmatrix} 1 & 1 \\\\ 1 & 1 \\end{bmatrix}\\), then A⁵ is equal to",
    "options": [
      "32A",
      "16A",
      "5A",
      "A"
    ],
    "answer": "16A",
    "solutionSteps": [
      "[1 mark] A² = \\(\\begin{bmatrix} 2 & 2 \\\\ 2 & 2 \\end{bmatrix}\\) = 2A. So A³ = 2A² = 4A, A⁴ = 8A and A⁵ = 16A. Correct option: (B)."
    ],
    "finalAnswer": "(B) 16A",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-3-2",
    "modelledOn": "C12M-PYQ-2026-65-4-3-2"
  },
  {
    "id": "C12M-LT-MAT-046",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If A is a square matrix such that A² = I, then A⁻¹ is equal to",
    "options": [
      "A",
      "I",
      "O",
      "A²"
    ],
    "answer": "A",
    "solutionSteps": [
      "[1 mark] A · A = I, so A is the inverse of A (the inverse is unique): A⁻¹ = A. Correct option: (A)."
    ],
    "finalAnswer": "(A) A",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-2",
    "modelledOn": "C12M-PYQ-2026-65-3-1-2"
  },
  {
    "id": "C12M-LT-MAT-047",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If \\(A^{-1} = \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}\\) and \\(B^{-1} = \\begin{bmatrix} 1 & 0 \\\\ 1 & 1 \\end{bmatrix}\\), then (AB)⁻¹ is equal to",
    "options": [
      "\\(\\begin{bmatrix} 1 & 2 \\\\ 1 & 3 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} 3 & 2 \\\\ 1 & 1 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} 2 & 2 \\\\ 1 & 2 \\end{bmatrix}\\)"
    ],
    "answer": "\\(\\begin{bmatrix} 1 & 2 \\\\ 1 & 3 \\end{bmatrix}\\)",
    "solutionSteps": [
      "[1 mark] (AB)⁻¹ = B⁻¹A⁻¹ = \\(\\begin{bmatrix} 1 & 0 \\\\ 1 & 1 \\end{bmatrix} \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix} = \\begin{bmatrix} 1 & 2 \\\\ 1 & 3 \\end{bmatrix}\\). (A⁻¹B⁻¹ gives the wrong order.) Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(\\begin{bmatrix} 1 & 2 \\\\ 1 & 3 \\end{bmatrix}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-5",
    "modelledOn": "C12M-PYQ-2026-65-2-1-5"
  },
  {
    "id": "C12M-LT-MAT-048",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If A is a square matrix of order 2 such that \\(A^{-1} = \\begin{bmatrix} 4 & -3 \\\\ -5 & 4 \\end{bmatrix}\\), then A is equal to",
    "options": [
      "\\(\\begin{bmatrix} 4 & 3 \\\\ 5 & 4 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} 4 & -3 \\\\ -5 & 4 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} 4 & 5 \\\\ 3 & 4 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} -4 & 3 \\\\ 5 & -4 \\end{bmatrix}\\)"
    ],
    "answer": "\\(\\begin{bmatrix} 4 & 3 \\\\ 5 & 4 \\end{bmatrix}\\)",
    "solutionSteps": [
      "[1 mark] A = (A⁻¹)⁻¹. Here |A⁻¹| = 16 − 15 = 1, so (A⁻¹)⁻¹ = adj(A⁻¹) = \\(\\begin{bmatrix} 4 & 3 \\\\ 5 & 4 \\end{bmatrix}\\). Check: \\(\\begin{bmatrix} 4 & 3 \\\\ 5 & 4 \\end{bmatrix}\\begin{bmatrix} 4 & -3 \\\\ -5 & 4 \\end{bmatrix} = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}\\). Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(\\begin{bmatrix} 4 & 3 \\\\ 5 & 4 \\end{bmatrix}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-2",
    "modelledOn": "C12M-PYQ-2026-65-3-1-2"
  },
  {
    "id": "C12M-LT-MAT-049",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If A is an invertible matrix with \\(A^{-1} = \\begin{bmatrix} 2 & -1 \\\\ -3 & 2 \\end{bmatrix}\\), then (A′)⁻¹ is equal to",
    "options": [
      "\\(\\begin{bmatrix} 2 & -3 \\\\ -1 & 2 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} 2 & -1 \\\\ -3 & 2 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} 2 & 1 \\\\ 3 & 2 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} -2 & 3 \\\\ 1 & -2 \\end{bmatrix}\\)"
    ],
    "answer": "\\(\\begin{bmatrix} 2 & -3 \\\\ -1 & 2 \\end{bmatrix}\\)",
    "solutionSteps": [
      "[1 mark] (A′)⁻¹ = (A⁻¹)′ = \\(\\begin{bmatrix} 2 & -3 \\\\ -1 & 2 \\end{bmatrix}\\). Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(\\begin{bmatrix} 2 & -3 \\\\ -1 & 2 \\end{bmatrix}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-5",
    "modelledOn": "C12M-PYQ-2026-65-2-1-5"
  },
  {
    "id": "C12M-LT-MAT-050",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If A is an invertible square matrix such that A² = 2A, then A is equal to",
    "options": [
      "I",
      "2I",
      "O",
      "A⁻¹"
    ],
    "answer": "2I",
    "solutionSteps": [
      "[1 mark] Multiplying A² = 2A by A⁻¹ gives A = 2I. Correct option: (B)."
    ],
    "finalAnswer": "(B) 2I",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-2",
    "modelledOn": "C12M-PYQ-2026-65-3-1-2"
  },
  {
    "id": "C12M-LT-MAT-051",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If \\(A = \\begin{bmatrix} 2 & 0 \\\\ 0 & 5 \\end{bmatrix}\\), then A⁻¹ is equal to",
    "options": [
      "\\(\\begin{bmatrix} \\frac{1}{2} & 0 \\\\ 0 & \\frac{1}{5} \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} -2 & 0 \\\\ 0 & -5 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} 5 & 0 \\\\ 0 & 2 \\end{bmatrix}\\)",
      "\\(\\begin{bmatrix} \\frac{1}{5} & 0 \\\\ 0 & \\frac{1}{2} \\end{bmatrix}\\)"
    ],
    "answer": "\\(\\begin{bmatrix} \\frac{1}{2} & 0 \\\\ 0 & \\frac{1}{5} \\end{bmatrix}\\)",
    "solutionSteps": [
      "[1 mark] |A| = 10 ≠ 0 and \\(\\begin{bmatrix} 2 & 0 \\\\ 0 & 5 \\end{bmatrix} \\begin{bmatrix} \\frac{1}{2} & 0 \\\\ 0 & \\frac{1}{5} \\end{bmatrix} = I\\), so \\(A^{-1} = \\begin{bmatrix} \\frac{1}{2} & 0 \\\\ 0 & \\frac{1}{5} \\end{bmatrix}\\). Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(\\begin{bmatrix} \\frac{1}{2} & 0 \\\\ 0 & \\frac{1}{5} \\end{bmatrix}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-5",
    "modelledOn": "C12M-PYQ-2026-65-2-1-5"
  },
  {
    "id": "C12M-LT-MAT-052",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If \\(A = \\begin{bmatrix} 3 & 1 & 1 \\\\ 1 & 3 & 1 \\\\ 1 & 1 & 3 \\end{bmatrix}\\), show that A² − 7A + 10I = O. Hence find A⁻¹, and express A³ in the form pA + qI.",
    "answer": "Shown; \\(A^{-1} = \\frac{1}{10} \\begin{bmatrix} 4 & -1 & -1 \\\\ -1 & 4 & -1 \\\\ -1 & -1 & 4 \\end{bmatrix}\\); A³ = 39A − 70I",
    "solutionSteps": [
      "[1 mark] \\(A^{2} = \\begin{bmatrix} 3 & 1 & 1 \\\\ 1 & 3 & 1 \\\\ 1 & 1 & 3 \\end{bmatrix} \\begin{bmatrix} 3 & 1 & 1 \\\\ 1 & 3 & 1 \\\\ 1 & 1 & 3 \\end{bmatrix} = \\begin{bmatrix} 11 & 7 & 7 \\\\ 7 & 11 & 7 \\\\ 7 & 7 & 11 \\end{bmatrix}\\).",
      "[1 mark] \\(A^{2} - 7A + 10I = \\begin{bmatrix} 11 & 7 & 7 \\\\ 7 & 11 & 7 \\\\ 7 & 7 & 11 \\end{bmatrix} - \\begin{bmatrix} 21 & 7 & 7 \\\\ 7 & 21 & 7 \\\\ 7 & 7 & 21 \\end{bmatrix} + \\begin{bmatrix} 10 & 0 & 0 \\\\ 0 & 10 & 0 \\\\ 0 & 0 & 10 \\end{bmatrix}\\) = O.",
      "[0.5 mark] |A| = 3(9 − 1) − 1(3 − 1) + 1(1 − 3) = 24 − 2 − 2 = 20 ≠ 0, so A⁻¹ exists.",
      "[1 mark] Multiplying by A⁻¹: A − 7I + 10A⁻¹ = O, so \\(A^{-1} = \\frac{1}{10}(7I - A) = \\frac{1}{10} \\begin{bmatrix} 4 & -1 & -1 \\\\ -1 & 4 & -1 \\\\ -1 & -1 & 4 \\end{bmatrix}\\).",
      "[1.5 marks] A² = 7A − 10I, so A³ = A · A² = 7A² − 10A = 7(7A − 10I) − 10A = 39A − 70I, i.e. \\(A^{3} = \\begin{bmatrix} 47 & 39 & 39 \\\\ 39 & 47 & 39 \\\\ 39 & 39 & 47 \\end{bmatrix}\\)."
    ],
    "finalAnswer": "Shown; \\(A^{-1} = \\frac{1}{10} \\begin{bmatrix} 4 & -1 & -1 \\\\ -1 & 4 & -1 \\\\ -1 & -1 & 4 \\end{bmatrix}\\); A³ = 39A − 70I",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-3-1-34a",
    "modelledOn": "C12M-PYQ-2023-65-3-1-34a"
  },
  {
    "id": "C12M-LT-MAT-053",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-matrices",
    "subtopic": "Invertible matrices; uniqueness of inverse",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Hard",
    "bloomSkill": "Applying",
    "questionText": "For \\(A = \\begin{bmatrix} 5 & -4 \\\\ 3 & -2 \\end{bmatrix}\\), find the numbers k and m such that A² = kA + mI. Hence find A⁻¹ and A⁴.",
    "answer": "k = 3, m = −2; \\(A^{-1} = \\frac{1}{2} \\begin{bmatrix} -2 & 4 \\\\ -3 & 5 \\end{bmatrix}\\); \\(A^{4} = \\begin{bmatrix} 61 & -60 \\\\ 45 & -44 \\end{bmatrix}\\)",
    "solutionSteps": [
      "[1 mark] \\(A^{2} = \\begin{bmatrix} 5 & -4 \\\\ 3 & -2 \\end{bmatrix} \\begin{bmatrix} 5 & -4 \\\\ 3 & -2 \\end{bmatrix} = \\begin{bmatrix} 25 - 12 & -20 + 8 \\\\ 15 - 6 & -12 + 4 \\end{bmatrix} = \\begin{bmatrix} 13 & -12 \\\\ 9 & -8 \\end{bmatrix}\\).",
      "[1 mark] \\(kA + mI = \\begin{bmatrix} 5k + m & -4k \\\\ 3k & -2k + m \\end{bmatrix}\\). Comparing entries: −4k = −12 gives k = 3, then 5k + m = 13 gives m = −2 (and −2k + m = −8 checks). So A² = 3A − 2I.",
      "[0.5 mark] |A| = −10 + 12 = 2 ≠ 0, so A⁻¹ exists.",
      "[1 mark] Multiplying A² − 3A + 2I = O by A⁻¹: A − 3I + 2A⁻¹ = O, so \\(A^{-1} = \\frac{1}{2}(3I - A) = \\frac{1}{2} \\begin{bmatrix} -2 & 4 \\\\ -3 & 5 \\end{bmatrix}\\).",
      "[1.5 marks] A⁴ = (A²)² = (3A − 2I)² = 9A² − 12A + 4I = 9(3A − 2I) − 12A + 4I = 15A − 14I, so \\(A^{4} = \\begin{bmatrix} 61 & -60 \\\\ 45 & -44 \\end{bmatrix}\\)."
    ],
    "finalAnswer": "k = 3, m = −2; \\(A^{-1} = \\frac{1}{2} \\begin{bmatrix} -2 & 4 \\\\ -3 & 5 \\end{bmatrix}\\); \\(A^{4} = \\begin{bmatrix} 61 & -60 \\\\ 45 & -44 \\end{bmatrix}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2023-65-3-1-34a",
    "modelledOn": "C12M-PYQ-2023-65-3-1-34a"
  },
];
