// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Inverse Trigonometric Functions
// C12-BOARD-2026. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2026: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-3-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The domain of f(x) = cos⁻¹(2x − 5) is :",
    options: ["[−1, 1]", "[4, 6]", "[−7, −3]", "[2, 3]"],
    answer: "[2, 3]",
    solutionSteps: ["[1 mark] cos⁻¹ is defined for −1 ≤ 2x − 5 ≤ 1, i.e. 4 ≤ 2x ≤ 6, so x ∈ [2, 3]. Correct option: (d)."],
    finalAnswer: "(d) [2, 3]",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2026-65-3-1-23a", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the value of sin [cot⁻¹ √2 (cos (tan⁻¹ 1))].",
    answer: "1/√2",
    solutionSteps: ["[1 mark] tan⁻¹ 1 = π/4, so cos(tan⁻¹ 1) = 1/√2 and √2 × (1/√2) = 1; the expression becomes sin(cot⁻¹ 1).", "[1 mark] cot⁻¹ 1 = π/4, so sin(π/4) = 1/√2."],
    finalAnswer: "1/√2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/3/1",
  },
];
