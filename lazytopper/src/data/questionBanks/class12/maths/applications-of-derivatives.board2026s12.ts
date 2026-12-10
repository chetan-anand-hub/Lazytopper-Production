// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Application of Derivatives
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-1-2-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The absolute maximum value of f(x) = x² + 1 in [−5, 2] is",
    options: ["26", "1", "5", "2"],
    answer: "26",
    solutionSteps: ["[1 mark] f′(x) = 2x = 0 gives x = 0. f(−5) = 26, f(0) = 1, f(2) = 5, so the absolute maximum value is 26. Correct option: (a)."],
    finalAnswer: "(a) 26",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-3-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The least value of f(x) = e⁻ˣ in [0, 3] is",
    options: ["e⁻³", "−1", "1", "−e³"],
    answer: "e⁻³",
    solutionSteps: ["[1 mark] f′(x) = −e⁻ˣ < 0, so f is decreasing on [0, 3] and the least value is f(3) = e⁻³. Correct option: (a)."],
    finalAnswer: "(a) e⁻³",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
];
