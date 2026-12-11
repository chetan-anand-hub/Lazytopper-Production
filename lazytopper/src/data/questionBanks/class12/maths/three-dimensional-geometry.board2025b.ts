// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: three-dimensional-geometry
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-4-2-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Direction cosines/ratios of a line joining two points", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "If the direction cosines of a line are λ, λ, λ, then λ is equal to :",
    options: ["−1/√3", "1", "1/√3", "±1/√3"],
    answer: "±1/√3",
    solutionSteps: ["[1 mark] l² + m² + n² = 1 gives 3λ² = 1, so λ = ±1/√3. Correct option: (d)."],
    finalAnswer: "(d) ±1/√3",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2025-65-4-3-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Direction cosines/ratios of a line joining two points", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The coordinates of the foot of the perpendicular drawn from the point A(−2, 3, 5) on the y-axis is :",
    options: ["(0, 0, 5)", "(0, 3, 0)", "(−2, 0, 5)", "(−2, 0, 0)"],
    answer: "(0, 3, 0)",
    solutionSteps: ["[1 mark] The foot on the y-axis has x = 0 and z = 0 with the same y-coordinate as A, so it is (0, 3, 0). Correct option: (b)."],
    finalAnswer: "(b) (0, 3, 0)",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/3",
  },
  { id: "C12M-PYQ-2025-65-5-1-35a", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the foot of the perpendicular drawn from the point (1, 1, 4) on the line \\(\\frac{x + 2}{5} = \\frac{y + 1}{2} = \\frac{-z + 4}{-3}\\).",
    answer: "(1/2, 0, 11/2)",
    solutionSteps: ["[1 mark] Let \\(\\frac{x + 2}{5} = \\frac{y + 1}{2} = \\frac{z - 4}{3}\\) = λ. A general point on the line is M(5λ − 2, 2λ − 1, 3λ + 4).", "[1 mark] Direction ratios of PM, with P(1, 1, 4), are \\(\\langle 5\\lambda - 3, 2\\lambda - 2, 3\\lambda \\rangle\\).", "[1 mark] PM ⊥ line: 5(5λ − 3) + 2(2λ − 2) + 3(3λ) = 0.", "[1 mark] 38λ = 19, so λ = 1/2.", "[1 mark] Hence the foot of the perpendicular is M(1/2, 0, 11/2)."],
    finalAnswer: "(1/2, 0, 11/2)",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2025-65-5-1-35b", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the point on the line \\(\\frac{x - 1}{3} = \\frac{y + 1}{2} = \\frac{z - 4}{3}\\) at a distance of 2√2 units from the point (−1, −1, 2).",
    answer: "(1, −1, 4) or (−25/11, −35/11, 8/11)",
    solutionSteps: ["[1 mark] Let \\(\\frac{x - 1}{3} = \\frac{y + 1}{2} = \\frac{z - 4}{3}\\) = λ. A general point on the line is P(3λ + 1, 2λ − 1, 3λ + 4).", "[1.5 marks] Distance from (−1, −1, 2) is 2√2: √[(3λ + 2)² + (2λ)² + (3λ + 2)²] = 2√2.", "[1 mark] 22λ² + 24λ = 0, so λ = 0 or λ = −12/11.", "[1.5 marks] Hence the points are (1, −1, 4) and (−25/11, −35/11, 8/11)."],
    finalAnswer: "(1, −1, 4) or (−25/11, −35/11, 8/11)",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/5/1",
  },
];
