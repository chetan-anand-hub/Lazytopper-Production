// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Integrals
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INTEGRALS_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-2-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "∫ (1 + tan x)/(1 − tan x) dx is equal to :",
    options: ["sec²(π/4 + x) + C", "sec²(π/4 − x) + C", "log|sec(π/4 + x)| + C", "log|sec(π/4 − x)| + C"],
    answer: "log|sec(π/4 + x)| + C",
    solutionSteps: ["[1 mark] (1 + tan x)/(1 − tan x) = tan(π/4 + x), so the integral is ∫ tan(π/4 + x) dx = log|sec(π/4 + x)| + C. Correct option: (c)."],
    finalAnswer: "(c) log|sec(π/4 + x)| + C",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-2-30", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Evaluate : ∫_{0}^{π/2} |sin x − cos x| dx",
    answer: "2√2 − 2",
    solutionSteps: ["[1 mark] sin x − cos x changes sign at x = π/4: |sin x − cos x| = cos x − sin x on [0, π/4] and sin x − cos x on [π/4, π/2].", "[1 mark] ∫_{0}^{π/4} (cos x − sin x) dx = [sin x + cos x]_{0}^{π/4} = √2 − 1, and ∫_{π/4}^{π/2} (sin x − cos x) dx = [−cos x − sin x]_{π/4}^{π/2} = −1 + √2.", "[1 mark] Sum = (√2 − 1) + (√2 − 1) = 2√2 − 2."],
    finalAnswer: "2√2 − 2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-3-14", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The primitive of 2/(1 + cos 2x) is",
    options: ["sec² x", "2 sec² x tan x", "tan x", "−cot x"],
    answer: "tan x",
    solutionSteps: ["[1 mark] 1 + cos 2x = 2cos²x, so 2/(1 + cos 2x) = sec²x and its primitive is tan x. Correct option: (c)."],
    finalAnswer: "(c) tan x",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
];
