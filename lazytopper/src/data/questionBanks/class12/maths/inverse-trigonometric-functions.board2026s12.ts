// Class 12 Maths — CBSE board-paper PYQs 2026 (all regular sets 65/1..65/5 and the 2026 compartment sets 65/7/1-3), chapter: Inverse Trigonometric Functions
// C12-BOARD-2026-S12. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in / cbseacademic.nic.in).
// One row per distinct question across all sets (65/1/1 is in the *.pyq.ts files); pyqSet = first set in which the question appears.
// Transcribed from page images; answers checked against the official marking scheme (compartment sets: see PR for MS coverage).
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2026S12: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-65-1-2-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If tan⁻¹ x = 3y, then",
    options: ["−π/2 < y < π/2", "−3π/2 < y < 3π/2", "−π/6 < y < π/6", "−π/6 ≤ y ≤ π/6"],
    answer: "−π/6 < y < π/6",
    solutionSteps: ["[1 mark] The range of tan⁻¹ x is (−π/2, π/2), so −π/2 < 3y < π/2, i.e. −π/6 < y < π/6. Correct option: (c)."],
    finalAnswer: "(c) −π/6 < y < π/6",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-2-25b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : sin (tan⁻¹ (−√3) − sec⁻¹ 2)",
    answer: "−√3/2",
    solutionSteps: ["[1 mark] tan⁻¹(−√3) = −π/3 and sec⁻¹ 2 = π/3, so the expression is sin(−π/3 − π/3).", "[1 mark] = sin(−2π/3) = −√3/2."],
    finalAnswer: "−√3/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2026-65-1-3-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If sin⁻¹ x + π = y, then",
    options: ["−π/2 ≤ y ≤ π/2", "−3π/2 ≤ y ≤ −π/2", "π/2 ≤ y ≤ 3π/2", "0 ≤ y ≤ π"],
    answer: "π/2 ≤ y ≤ 3π/2",
    solutionSteps: ["[1 mark] The range of sin⁻¹ x is [−π/2, π/2], so y = sin⁻¹ x + π lies in [π/2, 3π/2]. Correct option: (c)."],
    finalAnswer: "(c) π/2 ≤ y ≤ 3π/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2026-65-1-3-23b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : cos[sin⁻¹(−1) − tan⁻¹(−√3)].",
    answer: "√3/2",
    solutionSteps: ["[1 mark] sin⁻¹(−1) = −π/2 and tan⁻¹(−√3) = −π/3, so the expression is cos(−π/2 + π/3).", "[1 mark] = cos(−π/6) = √3/2."],
    finalAnswer: "√3/2",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/3",
  },
  { id: "C12M-PYQ-2026-65-2-1-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the domain of g(x) = cos⁻¹(x² − 1). Hence, find the value of x for which g(x) = π/3. Also, write the range of cos⁻¹ x other than its principal branch.",
    answer: "Domain [−√2, √2]; x = ±√(3/2); another branch range e.g. [π, 2π]",
    solutionSteps: ["[1 mark] The domain of cos⁻¹ is [−1, 1], so −1 ≤ x² − 1 ≤ 1.", "[1 mark] Thus 0 ≤ x² ≤ 2, and the domain of g is [−√2, √2].", "[1 mark] g(x) = π/3 gives x² − 1 = cos(π/3) = 1/2.", "[1 mark] x² = 3/2, so x = ±√(3/2).", "[1 mark] Another branch of cos⁻¹ x has range, for example, [−π, 0] or [π, 2π]."],
    finalAnswer: "Domain [−√2, √2]; x = ±√(3/2); another branch range e.g. [π, 2π]",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2026-65-2-2-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find the domain of p(x) = sin⁻¹(1 − 2x²). Hence, find the value of x for which p(x) = π/6. Also, write the range of 2p(x) + π/2.",
    answer: "Domain [−1, 1]; x = ±1/2; range [−π/2, 3π/2]",
    solutionSteps: ["[1 mark] The domain of sin⁻¹ is [−1, 1], so −1 ≤ 1 − 2x² ≤ 1.", "[1 mark] This gives 0 ≤ x² ≤ 1, so the domain of p is [−1, 1].", "[1 mark] p(x) = π/6 gives 1 − 2x² = sin(π/6) = 1/2.", "[1 mark] x² = 1/4, so x = 1/2 or −1/2.", "[1 mark] The range of p is [−π/2, π/2], so −π ≤ 2p(x) ≤ π and −π/2 ≤ 2p(x) + π/2 ≤ 3π/2; the required range is [−π/2, 3π/2]."],
    finalAnswer: "Domain [−1, 1]; x = ±1/2; range [−π/2, 3π/2]",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/2/2",
  },
];
