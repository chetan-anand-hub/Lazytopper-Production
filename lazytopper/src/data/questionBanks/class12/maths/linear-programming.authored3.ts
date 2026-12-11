// C12-AUTHORED-3 ALG (11 Dec 2026): LazyTopper-authored Class 12 Maths questions, round 2 (SHAPE_PLAN_2.md Parts A, E, G), linear-programming.
// Each row is written from scratch (own context, numbers and wording) and modelled on the official bank row in `shapedFrom` / `modelledOn`.
// Reference books (RD Sharma, Arihant and others) were used only for question TYPES; no text, numbers, story or figure is taken from them.
// Every number and answer was checked with sympy (authored3/ALG/verify). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_AUTHORED3: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-LPP-056",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A school canteen in Pune prepares x plates of poha and y plates of upma each morning. The constraints on gas and on serving plates give the feasible region shown in the figure, bounded by the lines 2x + y = 100, x + y = 70 and the two axes. [Figure: first quadrant; the line 2x + y = 100 through (50, 0) and (0, 100) and the line x + y = 70 through (70, 0) and (0, 70) are drawn and labelled; they meet at the point (30, 40); the shaded region OABC has O(0, 0), A on the x-axis where 2x + y = 100 meets it, B where the two lines meet, and C on the y-axis where x + y = 70 meets it, and lies on the origin side of both lines.] The canteen makes a profit of ₹15 on each plate of poha and ₹12 on each plate of upma, so the profit is Z = 15x + 12y (in ₹). Based on the above information, answer the following questions: (i) Write the coordinates of the corner points O, A, B and C of the feasible region. (ii) Find the value of Z at each corner point. (iii)(a) Find the number of plates of each item the canteen should prepare to make the maximum profit, and find the maximum profit.",
    "answer": "(i) O(0, 0), A(50, 0), B(30, 40), C(0, 70) (ii) 0, 750, 930, 840 (iii)(a) 30 plates of poha and 40 of upma; maximum profit ₹930",
    "solutionSteps": [
      "[1 mark] (i) O(0, 0), A(50, 0), B(30, 40) and C(0, 70).",
      "[1 mark] (ii) Z(O) = 0, Z(A) = 750, Z(B) = 450 + 480 = 930, Z(C) = 840.",
      "[1 mark] (iii)(a) The region is bounded, so the maximum of Z occurs at a corner point; the largest value is 930, at B(30, 40).",
      "[1 mark] The canteen should prepare 30 plates of poha and 40 plates of upma, for a maximum profit of ₹930."
    ],
    "finalAnswer": "(i) O(0, 0), A(50, 0), B(30, 40), C(0, 70) (ii) 0, 750, 930, 840 (iii)(a) 30 plates of poha and 40 of upma; maximum profit ₹930",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-2-1-37",
    "modelledOn": "C12M-PYQ-2024-65-2-1-37"
  },
  {
    "id": "C12M-LT-LPP-057",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Hard",
    "bloomSkill": "Applying",
    "questionText": "A school canteen in Pune prepares x plates of poha and y plates of upma each morning. The constraints on gas and on serving plates give the feasible region shown in the figure, bounded by the lines 2x + y = 100, x + y = 70 and the two axes. [Figure: first quadrant; the line 2x + y = 100 through (50, 0) and (0, 100) and the line x + y = 70 through (70, 0) and (0, 70) are drawn and labelled; they meet at the point (30, 40); the shaded region OABC has O(0, 0), A on the x-axis where 2x + y = 100 meets it, B where the two lines meet, and C on the y-axis where x + y = 70 meets it, and lies on the origin side of both lines.] The canteen makes a profit of ₹15 on each plate of poha and ₹12 on each plate of upma, so the profit is Z = 15x + 12y (in ₹). Based on the above information, answer the following questions: (i) Write the coordinates of the corner points O, A, B and C of the feasible region. (ii) Find the value of Z at each corner point. (iii)(b) The profit on a plate of upma changes to ₹k, while the profit on poha stays ₹15. Find the value of k for which the profit is maximum at both B and C, and state at how many points the maximum is then attained.",
    "answer": "(i) O(0, 0), A(50, 0), B(30, 40), C(0, 70) (ii) 0, 750, 930, 840 (iii)(b) k = 15; maximum ₹1050 at every point of segment BC (infinitely many points)",
    "solutionSteps": [
      "[1 mark] (i) O(0, 0), A(50, 0), B(30, 40) and C(0, 70).",
      "[1 mark] (ii) Z(O) = 0, Z(A) = 750, Z(B) = 450 + 480 = 930, Z(C) = 840.",
      "[1 mark] (iii)(b) With Z = 15x + ky, Z(B) = 450 + 40k and Z(C) = 70k. Equal values need 450 + 40k = 70k, so k = 15; then Z(B) = Z(C) = 1050 > Z(A) = 750 > Z(O) = 0.",
      "[1 mark] So for k = 15 the maximum ₹1050 is attained at B and C, and at every point of the segment BC: infinitely many points."
    ],
    "finalAnswer": "(i) O(0, 0), A(50, 0), B(30, 40), C(0, 70) (ii) 0, 750, 930, 840 (iii)(b) k = 15; maximum ₹1050 at every point of segment BC (infinitely many points)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-2-1-37",
    "modelledOn": "C12M-PYQ-2024-65-2-1-37"
  },
  {
    "id": "C12M-LT-LPP-058",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A farmer in Punjab plans to sow x acres of wheat and y acres of mustard. The limits on land, water and seed give the feasible region shown in the figure. [Figure: first quadrant; the lines x + y = 10, x = 6 and y = 8 are drawn and labelled; the shaded region OPQRS has O(0, 0), P on the x-axis at x = 6, Q where x = 6 meets x + y = 10, R where x + y = 10 meets y = 8, and S on the y-axis at y = 8; the region lies on the origin side of all three lines.] The profit is ₹4,000 per acre of wheat and ₹3,000 per acre of mustard, so Z = 4000x + 3000y (in ₹). Based on the above information, answer the following questions: (i) Write the coordinates of the corner points of the feasible region. (ii) Find the value of Z at each corner point. (iii)(a) How many acres of each crop should the farmer sow to make the maximum profit? Find the maximum profit.",
    "answer": "(i) O(0, 0), P(6, 0), Q(6, 4), R(2, 8), S(0, 8) (ii) 0, 24000, 36000, 32000, 24000 (iii)(a) 6 acres wheat, 4 acres mustard; ₹36,000",
    "solutionSteps": [
      "[1 mark] (i) O(0, 0), P(6, 0), Q(6, 4), R(2, 8), S(0, 8).",
      "[1 mark] (ii) Z = 0, 24000, 24000 + 12000 = 36000, 8000 + 24000 = 32000 and 24000 at O, P, Q, R, S respectively.",
      "[1 mark] (iii)(a) The region is bounded, so the maximum is at a corner point: the largest value is 36000, at Q(6, 4).",
      "[1 mark] The farmer should sow 6 acres of wheat and 4 acres of mustard; the maximum profit is ₹36,000."
    ],
    "finalAnswer": "(i) O(0, 0), P(6, 0), Q(6, 4), R(2, 8), S(0, 8) (ii) 0, 24000, 36000, 32000, 24000 (iii)(a) 6 acres wheat, 4 acres mustard; ₹36,000",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-2-1-37",
    "modelledOn": "C12M-PYQ-2024-65-2-1-37"
  },
  {
    "id": "C12M-LT-LPP-059",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A farmer in Punjab plans to sow x acres of wheat and y acres of mustard. The limits on land, water and seed give the feasible region shown in the figure. [Figure: first quadrant; the lines x + y = 10, x = 6 and y = 8 are drawn and labelled; the shaded region OPQRS has O(0, 0), P on the x-axis at x = 6, Q where x = 6 meets x + y = 10, R where x + y = 10 meets y = 8, and S on the y-axis at y = 8; the region lies on the origin side of all three lines.] The profit is ₹4,000 per acre of wheat and ₹3,000 per acre of mustard, so Z = 4000x + 3000y (in ₹). Based on the above information, answer the following questions: (i) Write the coordinates of the corner points of the feasible region. (ii) Find the value of Z at each corner point. (iii)(b) If the profit on mustard rises to ₹5,000 per acre while that on wheat is unchanged, find the new sowing plan that gives the maximum profit, and the maximum profit.",
    "answer": "(i) O(0, 0), P(6, 0), Q(6, 4), R(2, 8), S(0, 8) (ii) 0, 24000, 36000, 32000, 24000 (iii)(b) 2 acres wheat, 8 acres mustard; ₹48,000",
    "solutionSteps": [
      "[1 mark] (i) O(0, 0), P(6, 0), Q(6, 4), R(2, 8), S(0, 8).",
      "[1 mark] (ii) Z = 0, 24000, 24000 + 12000 = 36000, 8000 + 24000 = 32000 and 24000 at O, P, Q, R, S respectively.",
      "[1 mark] (iii)(b) With Z = 4000x + 5000y: Z(O) = 0, Z(P) = 24000, Z(Q) = 44000, Z(R) = 48000, Z(S) = 40000.",
      "[1 mark] The maximum is ₹48,000 at R(2, 8): 2 acres of wheat and 8 acres of mustard."
    ],
    "finalAnswer": "(i) O(0, 0), P(6, 0), Q(6, 4), R(2, 8), S(0, 8) (ii) 0, 24000, 36000, 32000, 24000 (iii)(b) 2 acres wheat, 8 acres mustard; ₹48,000",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-2-1-37",
    "modelledOn": "C12M-PYQ-2024-65-2-1-37"
  },
  {
    "id": "C12M-LT-LPP-060",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A hostel warden mixes two health drinks, P and Q, for the evening snack. With x litres of P and y litres of Q, the nutrient requirements give the unbounded feasible region shown in the figure. [Figure: first quadrant; the line 2x + y = 8 through (4, 0) and (0, 8) and the line x + 2y = 10 through (10, 0) and (0, 5) are drawn and labelled; they meet at (2, 4); the shaded region lies on the side of both lines away from the origin and is open upward and to the right; its corner points are marked on the y-axis, at the meeting point of the lines, and on the x-axis.] Drink P costs ₹6 per litre and drink Q costs ₹5 per litre, so the cost is Z = 6x + 5y (in ₹). Based on the above information, answer the following questions: (i) Write the coordinates of the corner points of the feasible region. (ii) Find the value of Z at each corner point. (iii) Find the minimum cost, and justify that it is the minimum on this unbounded region.",
    "answer": "(i) (0, 8), (2, 4), (10, 0) (ii) 40, 32, 60 (iii) minimum ₹32 at (2, 4)",
    "solutionSteps": [
      "[1 mark] (i) The corner points are (0, 8), (2, 4) and (10, 0).",
      "[1 mark] (ii) Z(0, 8) = 40, Z(2, 4) = 12 + 20 = 32, Z(10, 0) = 60.",
      "[1 mark] (iii) The smallest corner value is 32, at (2, 4). Since the region is unbounded, draw the open half-plane 6x + 5y < 32.",
      "[1 mark] It has no point in common with the feasible region, so the minimum cost is ₹32, with 2 litres of P and 4 litres of Q."
    ],
    "finalAnswer": "(i) (0, 8), (2, 4), (10, 0) (ii) 40, 32, 60 (iii) minimum ₹32 at (2, 4)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-2-1-37",
    "modelledOn": "C12M-PYQ-2024-65-2-1-37"
  },
  {
    "id": "C12M-LT-LPP-061",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A tuition centre in Kota runs x weekday batches and y weekend batches of a crash course each month. It must run at least 6 batches in all, and since a weekday batch gives 1 hour of teaching and a weekend batch 3 hours, it must give at least 12 hours of teaching. The feasible region is shown in the figure. [Figure: first quadrant; the line x + y = 6 through (6, 0) and (0, 6) and the line x + 3y = 12 through (12, 0) and (0, 4) are drawn and labelled; they meet at (3, 3); the shaded region lies on the side of both lines away from the origin and is open upward and to the right.] A weekday batch costs ₹3,000 and a weekend batch costs ₹4,000 to run, so the monthly cost is Z = 3000x + 4000y (in ₹). Based on the above information, answer the following questions: (i) Write the coordinates of the corner points of the feasible region. (ii) Find the value of Z at each corner point. (iii)(a) Find the minimum monthly cost and the number of batches of each kind for it. Justify that the minimum exists.",
    "answer": "(i) (12, 0), (3, 3), (0, 6) (ii) 36000, 21000, 24000 (iii)(a) minimum ₹21,000 with 3 weekday and 3 weekend batches",
    "solutionSteps": [
      "[1 mark] (i) The corner points are (12, 0), (3, 3) and (0, 6).",
      "[1 mark] (ii) Z(12, 0) = 36000, Z(3, 3) = 9000 + 12000 = 21000, Z(0, 6) = 24000.",
      "[1 mark] (iii)(a) The smallest corner value is 21000, at (3, 3). The region is unbounded, so consider the open half-plane 3000x + 4000y < 21000.",
      "[1 mark] It has no point in common with the feasible region, so the minimum cost is ₹21,000, with 3 weekday and 3 weekend batches."
    ],
    "finalAnswer": "(i) (12, 0), (3, 3), (0, 6) (ii) 36000, 21000, 24000 (iii)(a) minimum ₹21,000 with 3 weekday and 3 weekend batches",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-2-1-37",
    "modelledOn": "C12M-PYQ-2024-65-2-1-37"
  },
  {
    "id": "C12M-LT-LPP-062",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A tuition centre in Kota runs x weekday batches and y weekend batches of a crash course each month. It must run at least 6 batches in all, and since a weekday batch gives 1 hour of teaching and a weekend batch 3 hours, it must give at least 12 hours of teaching. The feasible region is shown in the figure. [Figure: first quadrant; the line x + y = 6 through (6, 0) and (0, 6) and the line x + 3y = 12 through (12, 0) and (0, 4) are drawn and labelled; they meet at (3, 3); the shaded region lies on the side of both lines away from the origin and is open upward and to the right.] A weekday batch costs ₹3,000 and a weekend batch costs ₹4,000 to run, so the monthly cost is Z = 3000x + 4000y (in ₹). Based on the above information, answer the following questions: (i) Write the coordinates of the corner points of the feasible region. (ii) Find the value of Z at each corner point. (iii)(b) Does Z have a maximum value on this region? Justify your answer.",
    "answer": "(i) (12, 0), (3, 3), (0, 6) (ii) 36000, 21000, 24000 (iii)(b) No: the half-plane 3000x + 4000y > 36000 meets the region, so there is no maximum",
    "solutionSteps": [
      "[1 mark] (i) The corner points are (12, 0), (3, 3) and (0, 6).",
      "[1 mark] (ii) Z(12, 0) = 36000, Z(3, 3) = 9000 + 12000 = 21000, Z(0, 6) = 24000.",
      "[1 mark] (iii)(b) The region is unbounded; consider the largest corner value 36000 and the open half-plane 3000x + 4000y > 36000.",
      "[1 mark] It has points in common with the region, for example (20, 0), where Z = 60000. So Z has no maximum value on this region."
    ],
    "finalAnswer": "(i) (12, 0), (3, 3), (0, 6) (ii) 36000, 21000, 24000 (iii)(b) No: the half-plane 3000x + 4000y > 36000 meets the region, so there is no maximum",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-2-1-37",
    "modelledOn": "C12M-PYQ-2024-65-2-1-37"
  },
  {
    "id": "C12M-LT-LPP-063",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "[Figure: first quadrant; the line L₁ through (4, 0) and (0, 4) and the line L₂ through (6, 0) and (0, 2) are drawn; the shaded region lies in the first quadrant on the origin side of L₁ and on the side of L₂ away from the origin.] The shaded region in the figure is the set of points satisfying",
    "options": [
      "x + y ≤ 4, x + 3y ≥ 6, x ≥ 0, y ≥ 0",
      "x + y ≥ 4, x + 3y ≤ 6, x ≥ 0, y ≥ 0",
      "x + y ≤ 4, x + 3y ≤ 6, x ≥ 0, y ≥ 0",
      "x + y ≥ 4, x + 3y ≥ 6, x ≥ 0, y ≥ 0"
    ],
    "answer": "x + y ≤ 4, x + 3y ≥ 6, x ≥ 0, y ≥ 0",
    "solutionSteps": [
      "[1 mark] L₁ is x + y = 4 and L₂ is x + 3y = 6. The origin gives 0 ≤ 4 and 0 < 6, so the origin side of L₁ is x + y ≤ 4 and the side of L₂ away from the origin is x + 3y ≥ 6. Correct option: (A)."
    ],
    "finalAnswer": "(A) x + y ≤ 4, x + 3y ≥ 6, x ≥ 0, y ≥ 0",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-17",
    "modelledOn": "C12M-PYQ-2026-17"
  },
  {
    "id": "C12M-LT-LPP-064",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "[Figure: first quadrant; the lines x + 2y = 10 (through (10, 0) and (0, 5)) and 3x + y = 15 (through (5, 0) and (0, 15)) are drawn and labelled; the shaded region lies on the origin side of both lines.] The corner points of the shaded region are",
    "options": [
      "(0, 0), (5, 0), (4, 3), (0, 5)",
      "(0, 0), (10, 0), (4, 3), (0, 15)",
      "(0, 0), (5, 0), (3, 4), (0, 5)",
      "(5, 0), (4, 3), (0, 5)"
    ],
    "answer": "(0, 0), (5, 0), (4, 3), (0, 5)",
    "solutionSteps": [
      "[1 mark] Solving x + 2y = 10 and 3x + y = 15 gives x = 4, y = 3. On the axes the region stops at the nearer intercepts, (5, 0) and (0, 5), and it contains the origin. Correct option: (A)."
    ],
    "finalAnswer": "(A) (0, 0), (5, 0), (4, 3), (0, 5)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-17",
    "modelledOn": "C12M-PYQ-2026-17"
  },
  {
    "id": "C12M-LT-LPP-065",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "[Figure: first quadrant; the vertical line x = 1, the horizontal line y = 2 and the line x + y = 7 are drawn and labelled; the shaded triangular region lies to the right of x = 1, above y = 2 and on the origin side of x + y = 7.] Write the constraints that describe the shaded region, and find its corner points.",
    "answer": "x ≥ 1, y ≥ 2, x + y ≤ 7; corner points (1, 2), (5, 2), (1, 6)",
    "solutionSteps": [
      "[1 mark] The constraints are x ≥ 1, y ≥ 2 and x + y ≤ 7.",
      "[1 mark] Corner points: x = 1 and y = 2 meet at (1, 2); y = 2 and x + y = 7 meet at (5, 2); x = 1 and x + y = 7 meet at (1, 6)."
    ],
    "finalAnswer": "x ≥ 1, y ≥ 2, x + y ≤ 7; corner points (1, 2), (5, 2), (1, 6)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-17",
    "modelledOn": "C12M-PYQ-2026-17"
  },
  {
    "id": "C12M-LT-LPP-066",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "[Figure: first quadrant; the line 2x + y = 6 through (3, 0) and (0, 6) and the line x + y = 4 through (4, 0) and (0, 4) are drawn and labelled; the shaded region lies on the side of both lines away from the origin, in the first quadrant, and is open upward and to the right.] Write the constraints that give the shaded region, and its corner points.",
    "answer": "2x + y ≥ 6, x + y ≥ 4, x ≥ 0, y ≥ 0; corner points (0, 6), (2, 2), (4, 0)",
    "solutionSteps": [
      "[1 mark] The region is on the side of both lines away from the origin: 2x + y ≥ 6, x + y ≥ 4, x ≥ 0, y ≥ 0.",
      "[1 mark] 2x + y = 6 and x + y = 4 meet at (2, 2), so the corner points are (0, 6), (2, 2) and (4, 0)."
    ],
    "finalAnswer": "2x + y ≥ 6, x + y ≥ 4, x ≥ 0, y ≥ 0; corner points (0, 6), (2, 2), (4, 0)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-4-3-31",
    "modelledOn": "C12M-PYQ-2025-65-4-3-31"
  },
  {
    "id": "C12M-LT-LPP-067",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "[Figure: the shaded feasible region is the quadrilateral with corner points O(0, 0), A(6, 0), B(4, 3) and C(0, 4).] For which of the following objective functions is the maximum on this region attained at B only?",
    "options": [
      "Z = 3x + 4y",
      "Z = 4x + y",
      "Z = x + 4y",
      "Z = 2x"
    ],
    "answer": "Z = 3x + 4y",
    "solutionSteps": [
      "[1 mark] At O, A, B, C: 3x + 4y gives 0, 18, 24, 16 (maximum at B only); 4x + y gives 0, 24, 19, 4 (at A); x + 4y gives 0, 6, 16, 16 (at B and C, so along BC); 2x gives 0, 12, 8, 0 (at A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Z = 3x + 4y",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-17",
    "modelledOn": "C12M-PYQ-2026-17"
  },
  {
    "id": "C12M-LT-LPP-068",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Every corner point of the feasible region of an LPP is a feasible solution.\nReason (R): The feasible region is the set of all points that satisfy all the constraints, including the non-negativity constraints, and it includes its boundary.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] A corner point lies on the boundary of the feasible region, and by Reason (R) the boundary belongs to the region, so every corner point satisfies all the constraints. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-2-1-20",
    "modelledOn": "C12M-PYQ-2025-65-2-1-20"
  },
  {
    "id": "C12M-LT-LPP-069",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If the feasible region of an LPP is bounded, the objective function Z = ax + by has both a maximum and a minimum value on it.\nReason (R): If the feasible region of an LPP is unbounded, Z = ax + by has neither a maximum nor a minimum value on it.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] On a bounded region Z has both a maximum and a minimum, each at a corner point, so Assertion (A) is true. Reason (R) is false: on x + y ≥ 4, x ≥ 0, y ≥ 0 the function Z = x + y has the minimum 4 although the region is unbounded. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-2-1-20",
    "modelledOn": "C12M-PYQ-2025-65-2-1-20"
  },
  {
    "id": "C12M-LT-LPP-070",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For the constraints x + y ≤ 4, x ≥ 0, y ≥ 0, the objective function Z = x + y attains its maximum at infinitely many points.\nReason (R): The feasible region given by x + y ≤ 4, x ≥ 0, y ≥ 0 is bounded.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Z = 4 at both corner points (4, 0) and (0, 4), so Z = 4 at every point of the segment joining them: Assertion (A) is true. Reason (R) is true, but boundedness only guarantees that a maximum exists; it does not explain why it is attained at infinitely many points. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-2-1-20",
    "modelledOn": "C12M-PYQ-2025-65-2-1-20"
  },
  {
    "id": "C12M-LT-LPP-071",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The point (2, 3) lies in the feasible region of x + y ≤ 6, x ≥ 0, y ≥ 0.\nReason (R): A point lies in the feasible region if and only if it satisfies every constraint.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] 2 + 3 = 5 ≤ 6 and both coordinates are non-negative, so by Reason (R) the point is feasible. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-072",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The point (5, 2) is a feasible solution of the constraints 2x + y ≤ 10, x ≥ 0, y ≥ 0.\nReason (R): A feasible solution of an LPP must satisfy all of its constraints, including the non-negativity constraints.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] 2(5) + 2 = 12 > 10, so the point breaks the first constraint and is not a feasible solution: Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-073",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For the constraints x + 2y ≤ 8, x ≥ 0, y ≥ 0, the maximum value of Z = 3x + 2y is 24.\nReason (R): On a bounded feasible region, the maximum value of the objective function occurs at a corner point.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The region is bounded with corner points (0, 0), (8, 0), (0, 4), where Z = 0, 24, 8. By Reason (R) the maximum is 24. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-074",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): On the region x + y ≥ 4, x ≥ 0, y ≥ 0, the objective function Z = x + y has the minimum value 4.\nReason (R): An objective function never has an optimal value on an unbounded feasible region.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] Every feasible point has x + y ≥ 4 and (4, 0) gives Z = 4, so the minimum is 4: Assertion (A) is true. Reason (R) is false, as this very example has a minimum on an unbounded region. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-075",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): On the region 2x + y ≥ 6, x ≥ 0, y ≥ 0, the objective function Z = 3x + y attains a maximum value.\nReason (R): If the feasible region is unbounded, a maximum or a minimum of the objective function may not exist.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] The region is unbounded and contains (k, 0) for every k ≥ 3, where Z = 3k grows without limit, so there is no maximum: Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-076",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The feasible region given by x + y ≤ 5, x ≥ 0, y ≥ 0 is bounded.\nReason (R): The origin satisfies the constraint x + y ≤ 5.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The region is the triangle with corners (0, 0), (5, 0), (0, 5), which can be enclosed in a circle, so Assertion (A) is true. Reason (R) is true, but it only tells which side of the line is shaded, not why the region is bounded. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-077",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The constraints x + y ≤ 2, x + y ≥ 5, x ≥ 0, y ≥ 0 have no feasible solution.\nReason (R): No point (x, y) can satisfy both x + y ≤ 2 and x + y ≥ 5.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is true since x + y cannot be at most 2 and at least 5 together, and that is exactly why the feasible region is empty. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-078",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For the constraints 2x + y ≤ 10, x + 3y ≤ 15, x ≥ 0, y ≥ 0, the objective function Z = 4x + 2y has the same maximum value at the corner points (5, 0) and (3, 4).\nReason (R): The maximum value of an objective function on a bounded feasible region is always attained at exactly one point.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] The corner points are (0, 0), (5, 0), (3, 4), (0, 5), with Z = 0, 20, 20, 10, so the maximum 20 is at (5, 0) and (3, 4): Assertion (A) is true. Reason (R) is false, since here every point of the segment joining (5, 0) and (3, 4) gives 20. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-079",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If Z = ax + by has the same maximum value at two corner points of a bounded feasible region, then it attains that maximum only at those two points.\nReason (R): If two corner points give the same maximum value of Z, every point of the line segment joining them gives that same value.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] By Reason (R), the maximum is attained at every point of the joining segment, that is, at infinitely many points, so Assertion (A) is false. Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-080",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): In an LPP, the conditions x ≥ 0, y ≥ 0 are called non-negative constraints.\nReason (R): The objective function of an LPP is a linear function.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Both statements are standard and true, but the linearity of the objective function says nothing about the name of the conditions x ≥ 0, y ≥ 0. Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-081",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For the constraints x ≤ 3, y ≤ 2, x ≥ 0, y ≥ 0, the maximum value of Z = x + y is 6.\nReason (R): On a bounded feasible region, the maximum value of the objective function occurs at a corner point.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] The corner points are (0, 0), (3, 0), (3, 2), (0, 2), with Z = 0, 3, 5, 2, so by Reason (R) the maximum is 5, not 6. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-082",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The objective function Z = 3x + 4y is a linear function of x and y.\nReason (R): Every constraint of an LPP must be written as an equation.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] Z = 3x + 4y is of the first degree in x and y, so Assertion (A) is true. The constraints of an LPP are linear inequalities, such as x + y ≤ 6, so Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-083",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The corner points of the feasible region given by x + y ≤ 4, x ≥ 1, y ≥ 0 are (1, 0), (4, 0), (1, 3) and (0, 4).\nReason (R): Every corner point of a feasible region satisfies all the constraints.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] (0, 4) breaks x ≥ 1, so it is not a corner point of this region; the corner points are (1, 0), (4, 0) and (1, 3). Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-084",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For the constraints x + y ≥ 3, x ≥ 0, y ≥ 0, the minimum value of Z = 2x + 3y is 6.\nReason (R): The feasible region given by x + y ≥ 3, x ≥ 0, y ≥ 0 is unbounded.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The corner points (3, 0), (0, 3) give Z = 6, 9, and the open half-plane 2x + 3y < 6 has no common point with the region (2x + 3y ≥ 2(x + y) ≥ 6), so the minimum is 6: Assertion (A) is true. Reason (R) is true, but unboundedness is what makes the half-plane check necessary; it does not explain why the minimum is 6. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-085",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For the constraints x + 2y ≥ 4, x ≥ 0, y ≥ 0, the objective function Z = x − y has no minimum value.\nReason (R): By taking x = 0 and y large enough, points of the feasible region can be found at which x − y is smaller than any given number.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] For every y ≥ 2 the point (0, y) is feasible and Z = −y, which decreases without limit. So Z has no minimum. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-086",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The feasible region given by x ≥ 2, y ≥ 1, x + y ≤ 2 is empty.\nReason (R): A feasible region can be empty only when two of the constraint lines are parallel.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] x ≥ 2 and y ≥ 1 force x + y ≥ 3 > 2, so no point is feasible: Assertion (A) is true. In this example none of the lines x = 2, y = 1, x + y = 2 are parallel, so Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
  {
    "id": "C12M-LT-LPP-087",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-linear-programming",
    "subtopic": "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For the constraints x + y ≤ 6, x ≥ 2, y ≥ 1, the minimum value of Z = 3x + 5y is 11.\nReason (R): The point (2, 1) satisfies the constraint x + y ≤ 6.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The corner points (2, 1), (5, 1), (2, 4) give Z = 11, 20, 26, so the minimum is 11: Assertion (A) is true. Reason (R) is true, but showing that one point is feasible does not show that Z is smallest there. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-5-1-20",
    "modelledOn": "C12M-PYQ-2026-65-5-1-20"
  },
];
