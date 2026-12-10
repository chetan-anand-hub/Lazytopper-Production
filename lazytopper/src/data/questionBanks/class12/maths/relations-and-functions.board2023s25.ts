// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: relations-and-functions
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "LA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "A function f : [−4, 4] → [0, 4] is given by f(x) = √(16 − x²). Show that f is an onto function but not a one-one function. Further, find all possible values of 'a' for which f(a) = √7.",
    answer: "f is onto but not one-one; a = ±3",
    solutionSteps: ["[1 mark] Onto: let y = √(16 − x²), so y ≥ 0.", "[1 mark] Squaring, x = ±√(16 − y²).", "[1 mark] For each y ∈ [0, 4], x is a real number in [−4, 4], so the range [0, 4] equals the co-domain and f is onto.", "[1 mark] Not one-one: f(−1) = f(1) = √15 but −1 ≠ 1.", "[1 mark] f(a) = √7 ⟹ 16 − a² = 7 ⟹ a = ±3."],
    finalAnswer: "f is onto but not one-one; a = ±3",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
];
