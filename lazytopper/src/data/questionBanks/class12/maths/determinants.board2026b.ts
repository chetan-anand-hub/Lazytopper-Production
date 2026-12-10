// Class 12 Maths — CBSE board-paper PYQs 2026 (sets 65/3/2, 65/3/3, 65/4/1-3, 65/5/1-3 and the 2026 compartment 65/7/1-3), chapter: Determinants
// C12-BOARD-2026-B. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in).
// One row per distinct question; pyqSet = first set (in the order 65/3/2, 65/3/3, 65/4/1.., 65/5/1.., 65/7/1..) in which it appears.
// Transcribed from page images; answers checked against the official marking scheme for that set.
// Case-study photos/figures are bound to the rows (public/figures/c12-maths). Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DETERMINANTS_BOARD2026B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-2-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A(adj A) = [[2026, 0, 0], [0, 2026, 0], [0, 0, 2026]], then the value of |adj A| is equal to :",
    options: ["2026", "(2026)⁻¹", "(2026)⁻²", "(2026)²"],
    answer: "(2026)²",
    solutionSteps: ["[1 mark] A(adj A) = |A| I, so |A| = 2026. For a 3 × 3 matrix |adj A| = |A|² = (2026)². Correct option: (d)."],
    finalAnswer: "(d) (2026)²",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/2",
  },
  { id: "C12M-PYQ-2026-65-3-3-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Adjoint and inverse", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If A(adj A) = [[3, 0, 0], [0, 3, 0], [0, 0, 3]], then the value of |2A| is :",
    options: ["6", "54", "12", "24"],
    answer: "24",
    solutionSteps: ["[1 mark] A(adj A) = |A| I gives |A| = 3. For a 3 × 3 matrix |2A| = 2³|A| = 8 × 3 = 24. Correct option: (d)."],
    finalAnswer: "(d) 24",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/3",
  },
  { id: "C12M-PYQ-2026-65-4-1-4", classLevel: "12", subject: "Maths", topicKey: "c12-math-determinants", subtopic: "Area of a triangle using determinants", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If points (2, 3), (0, 4) and (p, 2) are collinear, then the value of p is :",
    options: ["4/7", "−3/7", "4", "−4"],
    answer: "4",
    solutionSteps: ["[1 mark] Collinear points give a zero area: the determinant |2 3 1; 0 4 1; p 2 1| = 0, i.e. 2(4 − 2) − 3(0 − p) + 1(0 − 4p) = 4 + 3p − 4p = 0, so p = 4. Equivalently the slopes −1/2 and −2/p are equal. Correct option: (c)."],
    finalAnswer: "(c) 4",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/4/1",
  },
];
