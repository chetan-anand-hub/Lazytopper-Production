// Class 12 Maths — CBSE board-paper PYQs 2025 (all sets other than 65/1/1, which is in inverse-trigonometric-functions.pyq.ts), chapter: inverse-trigonometric-functions
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_BOARD2025: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-1-2-24", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Evaluate : sin⁻¹(sin 3π/5)",
    answer: "2π/5",
    solutionSteps: ["[1 mark] sin⁻¹(sin 3π/5) = sin⁻¹(sin(π − 2π/5)) = sin⁻¹(sin 2π/5), since sin(π − θ) = sin θ.", "[0.5 mark] 2π/5 lies in the principal range [−π/2, π/2], so sin⁻¹(sin 2π/5) = 2π/5.", "[0.5 mark] Hence the value is 2π/5."],
    finalAnswer: "2π/5",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2025-65-2-1-5", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "If y = sin⁻¹x, −1 ≤ x ≤ 0, then the range of y is",
    options: ["(−π/2, 0)", "[−π/2, 0)", "[−π/2, 0]", "(−π/2, 0]"],
    answer: "[−π/2, 0]",
    solutionSteps: ["[1 mark] sin⁻¹ has principal range [−π/2, π/2]; for x from −1 to 0, y goes from −π/2 to 0, so y ∈ [−π/2, 0]. Correct option: (c)."],
    finalAnswer: "(c) [−π/2, 0]",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2025-65-4-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The principal value of sin⁻¹(sin(−10π/3)) is :",
    options: ["−2π/3", "−π/3", "π/3", "2π/3"],
    answer: "π/3",
    solutionSteps: ["[1 mark] sin(−10π/3) = sin(−10π/3 + 4π) = sin(2π/3) = sin(π/3), and π/3 lies in [−π/2, π/2], so the principal value is π/3. Correct option: (c)."],
    finalAnswer: "(c) π/3",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2025-65-4-1-23b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Find domain of sin⁻¹√(x − 1).",
    answer: "[1, 2]",
    solutionSteps: ["[1 mark] sin⁻¹ is defined for −1 ≤ √(x − 1) ≤ 1; since √(x − 1) ≥ 0, we need 0 ≤ x − 1 ≤ 1.", "[1 mark] So 1 ≤ x ≤ 2 and the domain is [1, 2]."],
    finalAnswer: "[1, 2]",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/1",
  },
];
