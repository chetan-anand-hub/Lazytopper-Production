// Class 12 Maths — CBSE board-paper PYQs 2019, 2020 and 2024 compartment, chapter: Inverse Trigonometric Functions
// C12-NIGHT-BOARD. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbseacademic.nic.in);
// 2024 compartment papers (65/S/1-3) have no published marking scheme: solved and verified by LazyTopper (rows flagged in the PR).
// Old-pattern mapping: 6-mark long answers -> 5-mark Section D; 4-mark -> 3-mark Section C (steps merged to fit; no marks invented).
// Notation as the existing 65/1/1 rows. ncertRef unset. pyqSet = first set (of those with a question paper) in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2020-65-1-1-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The principal value of tan⁻¹(tan(3π/5)) is",
    options: ["2π/5", "−2π/5", "3π/5", "−3π/5"],
    answer: "−2π/5",
    solutionSteps: ["[1 mark] 3π/5 is outside (−π/2, π/2); tan(3π/5) = tan(3π/5 − π) = tan(−2π/5), so the principal value is −2π/5. Correct option: (b)."],
    finalAnswer: "(b) −2π/5",
    isCompetencyBased: false, pyqYear: "2020", pyqSet: "65/1/1",
  },
  { id: "C12M-PYQ-2020-65-1-2-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The principal value of cos⁻¹(cos(13π/6)) is",
    options: ["13π/6", "π/2", "π/3", "π/6"],
    answer: "π/6",
    solutionSteps: ["[1 mark] cos(13π/6) = cos(π/6) and π/6 ∈ [0, π], so the principal value is π/6. Correct option: (d)."],
    finalAnswer: "(d) π/6",
    isCompetencyBased: false, pyqYear: "2020", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2020-65-2-3-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Remembering",
    questionText: "The domain of the function f(x) = sin⁻¹(2x) is",
    options: ["[0, 1]", "[−1, 1]", "[−1/2, 1/2]", "[−2, 2]"],
    answer: "[−1/2, 1/2]",
    solutionSteps: ["[1 mark] sin⁻¹ needs −1 ≤ 2x ≤ 1, i.e. −1/2 ≤ x ≤ 1/2. Correct option: (c)."],
    finalAnswer: "(c) [−1/2, 1/2]",
    isCompetencyBased: false, pyqYear: "2020", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2020-65-3-1-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The principal value of cot⁻¹(−√3) is",
    options: ["−π/6", "π/6", "2π/3", "5π/6"],
    answer: "5π/6",
    solutionSteps: ["[1 mark] The principal value branch of cot⁻¹ is (0, π); cot(5π/6) = −√3, so cot⁻¹(−√3) = 5π/6. Correct option: (d)."],
    finalAnswer: "(d) 5π/6",
    isCompetencyBased: false, pyqYear: "2020", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2020-65-4-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The value of sin⁻¹(cos 3π/5) is",
    options: ["π/10", "3π/5", "−π/10", "−3π/5"],
    answer: "−π/10",
    solutionSteps: ["[1 mark] cos 3π/5 = sin(π/2 − 3π/5) = sin(−π/10), and −π/10 lies in the principal range [−π/2, π/2] of sin⁻¹, so sin⁻¹(cos 3π/5) = −π/10. Correct option: (c)."],
    finalAnswer: "(c) −π/10",
    isCompetencyBased: false, pyqYear: "2020", pyqSet: "65/4/1",
  },
];
