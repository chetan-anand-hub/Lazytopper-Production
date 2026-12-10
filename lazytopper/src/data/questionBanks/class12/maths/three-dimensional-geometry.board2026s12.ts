// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Three Dimensional Geometry
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_THREE_D_GEOMETRY_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-1-2-9", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The length of perpendicular drawn from the point (1, 2, 3) on line x/0 = y/1 = z/0 is",
    options: ["2", "6", "√10", "√14"],
    answer: "√10",
    solutionSteps: ["[1 mark] The line x/0 = y/1 = z/0 is the Y-axis. The foot of the perpendicular from (1, 2, 3) is (0, 2, 0), so the length is √(1² + 0² + 3²) = √10. Correct option: (c)."],
    finalAnswer: "(c) √10",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-2-33", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Prove that the line through points A(0, −1, −1) and B(4, 5, 1) intersects the line through points C(3, 9, 4) and D(−4, 4, 4). Hence, write the equation of line passing through the point of intersection of lines AB and CD as well as origin.",
    answer: "Lines intersect at (10, 14, 4); required line x/10 = y/14 = z/4",
    solutionSteps: ["[1 mark] Line AB : x/2 = (y + 1)/3 = (z + 1)/1 and line CD : (x − 3)/(−7) = (y − 9)/(−5) = (z − 4)/0.", "[1 mark] A general point of AB is (2λ, 3λ − 1, λ − 1) and of CD is (−7μ + 3, −5μ + 9, 4).", "[1 mark] For intersection : λ − 1 = 4, 2λ = −7μ + 3 and 3λ − 1 = −5μ + 9.", "[0.5 mark] The first two give λ = 5, μ = −1, which satisfy the third equation, so the lines intersect.", "[0.5 mark] The point of intersection is (10, 14, 4).", "[1 mark] The line through the origin and (10, 14, 4) is x/10 = y/14 = z/4, i.e. x/5 = y/7 = z/2."],
    finalAnswer: "Lines intersect at (10, 14, 4); required line x/10 = y/14 = z/4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-3-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-three-dimensional-geometry", subtopic: "Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The length of perpendicular drawn from the point (3, 4, 2) on the line x/0 = y/0 = z/1 is",
    options: ["2", "9", "5", "√29"],
    answer: "5",
    solutionSteps: ["[1 mark] The line x/0 = y/0 = z/1 is the Z-axis. The foot of the perpendicular from (3, 4, 2) is (0, 0, 2), so the length is √(3² + 4² + 0²) = 5. Correct option: (c)."],
    finalAnswer: "(c) 5",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
];
