// Class 12 Maths — CBSE board-paper PYQs 2022 (Term-2 papers 65/1/1-65/5/3) and 2022 compartment (65/6/1-65/6/3), chapter: three-dimensional-geometry
// C12-BOARD-2022. Source: CBSE Class XII Mathematics (041) Term-II 2022 official question papers + marking schemes (cbse.gov.in). Rows were transcribed from page images; every answer checked against the marking scheme and recomputed.
// Term-2 mapping: 2-mark -> Section B; 3-mark -> Section C; 4-mark case study -> Section E; 4-mark long answer -> 3-mark Section C (steps merged to fit; no marks invented). OR parts are separate a/b rows. pyqSet = first set in which the question appears.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2022: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2022-65-1-2-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the co-ordinates of the point on the line (x + 2)/3 = (y + 1)/2 = (z − 3)/2 which is at a distance of 5 units from the point (1, 3, 3).",
    answer: "(−2, −1, 3) or (4, 3, 7)",
    solutionSteps: ["[1 mark] A general point on the line is (3t − 2, 2t − 1, 2t + 3).", "[1 mark] Distance 5 from (1, 3, 3): (3t − 3)² + (2t − 4)² + (2t)² = 25, i.e. 17t² − 34t = 0, so t = 0 or t = 2.", "[1 mark] The points are (−2, −1, 3) and (4, 3, 7)."],
    finalAnswer: "(−2, −1, 3) or (4, 3, 7)",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2022-65-2-1-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Write the cartesian equation of the line PQ passing through points P(2, 2, 1) and Q(5, 1, −2). Hence, find the y-coordinate of the point on the line PQ whose z-coordinate is −2.",
    answer: "(x − 2)/3 = (y − 2)/(−1) = (z − 1)/(−3); y = 1",
    solutionSteps: ["[1 mark] Direction ratios 3, −1, −3, so the line is (x − 2)/3 = (y − 2)/(−1) = (z − 1)/(−3).", "[1 mark] Putting z = −2: (y − 2)/(−1) = (−3)/(−3) = 1, so y − 2 = −1 and y = 1."],
    finalAnswer: "(x − 2)/3 = (y − 2)/(−1) = (z − 1)/(−3); y = 1",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2022-65-3-3-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the shortest distance between the following lines : r⃗ = 3î + 5ĵ + 7k̂ + λ(î − 2ĵ + k̂) and r⃗ = (−î − ĵ − k̂) + μ(7î − 6ĵ + k̂).",
    answer: "2√29 (= √116)",
    solutionSteps: ["[1 mark] a⃗₁ = 3î + 5ĵ + 7k̂, b⃗₁ = î − 2ĵ + k̂; a⃗₂ = −î − ĵ − k̂, b⃗₂ = 7î − 6ĵ + k̂. a⃗₂ − a⃗₁ = −4î − 6ĵ − 8k̂.", "[1 mark] b⃗₁ × b⃗₂ = 4î + 6ĵ + 8k̂, |b⃗₁ × b⃗₂| = √116; (a⃗₂ − a⃗₁)·(b⃗₁ × b⃗₂) = −16 − 36 − 64 = −116.", "[1 mark] S.D. = |−116|/√116 = √116 = 2√29."],
    finalAnswer: "2√29 (= √116)",
    isCompetencyBased: false, pyqYear: "2022", pyqSet: "65/3/3",
  },
];
