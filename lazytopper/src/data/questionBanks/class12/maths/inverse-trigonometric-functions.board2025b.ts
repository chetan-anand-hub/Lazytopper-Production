// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: inverse-trigonometric-functions
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-2-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The principal value of sin⁻¹(cos(43π/5)) is",
    options: ["−7π/5", "−π/10", "π/10", "3π/5"],
    answer: "−π/10",
    solutionSteps: ["[1 mark] cos(43π/5) = cos(8π + 3π/5) = cos(3π/5). Then sin⁻¹(cos(3π/5)) = sin⁻¹(sin(π/2 − 3π/5)) = sin⁻¹(sin(−π/10)) = −π/10, which lies in [−π/2, π/2]. Correct option: (b)."],
    finalAnswer: "(b) −π/10",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/2",
  },
  { id: "C12M-PYQ-2025-65-2-3-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The value of cos(π/6 + cot⁻¹(−√3)) is",
    options: ["−1", "−√3/2", "0", "1"],
    answer: "−1",
    solutionSteps: ["[1 mark] cot⁻¹(−√3) = π − π/6 = 5π/6 (principal value branch (0, π)). So π/6 + 5π/6 = π and cos π = −1. Correct option: (a)."],
    finalAnswer: "(a) −1",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/3",
  },
];
