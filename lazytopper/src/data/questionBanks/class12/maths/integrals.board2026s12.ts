// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Integrals
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INTEGRALS_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-1-2-30", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Evaluate : ∫_{0}^{1} x sin⁻¹ x dx",
    answer: "π/8",
    solutionSteps: ["[1 mark] By parts: ∫ x sin⁻¹x dx = [sin⁻¹x · x²/2]₀¹ − ∫₀¹ x²/(2√(1 − x²)) dx = π/4 + (1/2)∫₀¹ (1 − x² − 1)/√(1 − x²) dx.", "[1 mark] = π/4 + (1/2)[∫₀¹ √(1 − x²) dx − ∫₀¹ dx/√(1 − x²)] = π/4 + (1/2)[x/2 √(1 − x²) + (1/2) sin⁻¹x − sin⁻¹x]₀¹.", "[1 mark] = π/4 + (1/2)(π/4 − π/2) = π/4 − π/8 = π/8."],
    finalAnswer: "π/8",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-3-26", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : ∫_{0}^{1} log(1 + x²) dx",
    answer: "log 2 − 2 + π/2",
    solutionSteps: ["[1 mark] By parts: ∫₀¹ log(1 + x²) dx = [x log(1 + x²)]₀¹ − ∫₀¹ 2x²/(1 + x²) dx = log 2 − 2 ∫₀¹ (1 + x² − 1)/(1 + x²) dx.", "[1 mark] = log 2 − 2 [∫₀¹ dx − ∫₀¹ dx/(1 + x²)] = log 2 − 2 [x − tan⁻¹ x]₀¹.", "[1 mark] = log 2 − 2 + π/2."],
    finalAnswer: "log 2 − 2 + π/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
];
