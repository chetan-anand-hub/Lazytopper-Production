// Class 12 Maths — CBSE practice papers / question bank / competency booklet (C12-NIGHT-SQP). Ids C12M-CBSEPP-/CBSEQB-/CBSECB-.
// Transcribed from the page IMAGES. NOTE: CBSE publishes NO answer key for the 'Additional Practice Questions' papers, so those answers and step marks are lane-derived (solved and re-checked), not copied from a marking scheme. ncertRef deliberately unset.
// Chapter: Determinants
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_CBSE: CanonicalQuestion[] = [
  { id: "C12M-CBSEPP-2023-24-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "V is a matrix of order 3 such that |adj V| = 7. Which of these could be |V|?",
    options: ["7²", "7", "√7", "∛7"],
    answer: "√7",
    solutionSteps: ["[1 mark] For order 3, |adj V| = |V|² = 7, so |V| = ±√7. Of the options, only √7 is possible."],
    finalAnswer: "(C) √7",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Area of a triangle using determinants", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The points D, E and F are the mid-points of AB, BC and CA respectively, where A(0, 0), B(2, 2), C(4, 6). What is the area of the shaded region (the three corner triangles ADF, BDE and CEF)?",
    options: ["2 sq units", "3/2 sq units", "1/2 sq units", "(2√26 − 1) sq units"],
    answer: "3/2 sq units",
    solutionSteps: ["[1 mark] Area of triangle ABC = ½|0(2 − 6) + 2(6 − 0) + 4(0 − 2)| = ½(4) = 2. Each corner triangle is one quarter of ABC, so the shaded region is 3/4 × 2 = 3/2 sq units."],
    finalAnswer: "(B) 3/2 sq units",
    requiresDiagram: true, diagramDescription: "Triangle ABC with A(0, 0), B(2, 2), C(4, 6); D, E, F are the mid-points of AB, BC, CA; the three corner triangles ADF, BDE and CEF are shaded.",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Abdul threw a basketball in the direction of the basketball hoop, which traversed a parabolic path y = ax² + bx + c in a vertical plane. The ball traversed through the points (10, 16), (20, 22) and (30, 25), taking the point where Abdul stands as the origin of the xy-coordinate system. The hoop is at a horizontal distance of 70 feet from Abdul and the height of the top edge of the rim is 10 feet from the floor. Did the ball successfully go through the hoop? Justify your answer.",
    answer: "No; at x = 70 ft the ball is at height 7 ft, below the 10 ft rim (path y = −0.015x² + 1.05x + 7)",
    solutionSteps: ["[1 mark] The points give 100a + 10b + c = 16, 400a + 20b + c = 22, 900a + 30b + c = 25.", "[1 mark] Subtracting pairs: 300a + 10b = 6 and 500a + 10b = 3.", "[1 mark] Hence a = −3/200, b = 21/20 and c = 7 (the coefficient matrix has a non-zero determinant, so the solution is unique): y = −0.015x² + 1.05x + 7.", "[1 mark] At x = 70: y = −0.015(4900) + 1.05(70) + 7 = −73.5 + 73.5 + 7 = 7.", "[1 mark] The ball is at height 7 ft, below the 10 ft rim, when it reaches the horizontal distance of the hoop, so the ball did not go through the hoop."],
    finalAnswer: "No; at x = 70 ft the ball is at height 7 ft, below the 10 ft rim (path y = −0.015x² + 1.05x + 7)",
    requiresDiagram: true, diagramDescription: "Illustration of a basketball player at the left throwing a ball along a dashed parabolic path y = ax² + bx + c towards a hoop on a pole at the right; the hoop is 10 feet above the floor and 70 feet horizontally from the player.",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2022-23-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Sravan is a nutritionist. He wants to create a mixture of orange juice, beetroot juice and kiwi juice that can provide 1860 mg of vitamin C, 22 mg of iron and 760 mg of calcium. The quantity of each nutrient per litre of juice (in mg per litre) is: orange juice - vitamin C 500, iron 2, calcium 100; beetroot juice - vitamin C 20, iron 5, calcium 120; kiwi juice - vitamin C 800, iron 3, calcium 200. Using the matrix method, find how many litres of each juice Sravan should add into the mixture. Show your work.",
    answer: "Orange juice 2 litres, beetroot juice 3 litres, kiwi juice 1 litre",
    solutionSteps: ["[1 mark] Let x, y, z be the litres of orange, beetroot and kiwi juice: 500x + 20y + 800z = 1860, 2x + 5y + 3z = 22, 100x + 120y + 200z = 760. In matrix form AX = B with A = [[500, 20, 800], [2, 5, 3], [100, 120, 200]], X = [x, y, z]ᵀ, B = [1860, 22, 760]ᵀ.", "[1 mark] |A| = 500(1000 − 360) − 20(400 − 300) + 800(240 − 500) = 320000 − 2000 − 208000 = 110000 ≠ 0, so A⁻¹ exists and X = A⁻¹B (unique solution).", "[2 marks] Computing the adjoint and X = (adj A)B/|A| (or reducing the system: 29x + 46z = 104 and 123x + 197z = 443) gives x = 2 and z = 1, then y = 3.", "[1 mark] Check: 500(2) + 20(3) + 800(1) = 1860; 2(2) + 5(3) + 3(1) = 22; 100(2) + 120(3) + 200(1) = 760. So 2 litres of orange juice, 3 litres of beetroot juice and 1 litre of kiwi juice."],
    finalAnswer: "Orange juice 2 litres, beetroot juice 3 litres, kiwi juice 1 litre",
    isCompetencyBased: false,
  },
];
