import type { CanonicalQuestion } from "../../../predictionTypes";

// Source: CBSE Class X Mathematics Standard (041) Previous Year Question Papers — 2025-26 board exam
// Question papers + matched marking schemes (MS_X_041_Mathematics_30-x-x_2025-26) from CBSE
// topicKey: "pair-of-linear-equations"
// Extraction date: 2026-05-25
// PDF tool: pymupdf 1.27.2.3 (0 cid artifacts confirmed via probe)
// Coverage: 7 text-extractable Standard QPs (30/4/x, 30/5/x, 30(B)); 9 scanned QPs (30/1/x, 30/2/x, 30/3/x) skipped — require OCR; all 9 Maths Basic (430-x-x) skipped per scope
// Section A MCQ answers absent on 30/4/x MS (rendered as images by CBSE); kept where 30/5/x or 30(B) MS produced text.

export const PAIR_LINEAR_EQUATIONS_PYQ_2026: CanonicalQuestion[] = [
  { id: "PYQ-M-2026-PLE-001", subject: "Maths", topicKey: "pair-of-linear-equations", subtopic: "Conditions for Infinitely Many Solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If pair of linear equations given by a₁x + b₁y + c₁ = 0 and a₂x + b₂y + c₂ = 0 has infinitely many solutions, then which of the following is definitely true ?",
    options: ["a₁/a₂ = c₂/c₁", "a₁a₂ ≠ b₁b₂", "a₁/a₂ ≠ b₁/b₂", "a₁b₂ = a₂b₁"],
    answer: "a₁b₂ = a₂b₁",
    solutionSteps: [
      "[1 mark] Infinitely many solutions ⟹ a₁/a₂ = b₁/b₂ = c₁/c₂, so a₁b₂ = a₂b₁ must hold. Correct option: (D) a₁b₂ = a₂b₁.",
    ],
    finalAnswer: "(D) a₁b₂ = a₂b₁",
    ncertRef: "PYQ 30(B) Q3", isCompetencyBased: true,
    pyqYear: "2026", pyqSet: "1" },
  { id: "PYQ-M-2026-PLE-002", subject: "Maths", topicKey: "pair-of-linear-equations", subtopic: "Conditions for Parallel Lines", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Assertion (A) : The system of linear equations 3x – 5y + 7 = 0 and –6 x + 10 y + 14 = 0 is inconsistent. Reason (R) : When two linear equations don't have unique solution, they always represent parallel lines.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true but Reason (R) is false.", "Assertion (A) is false but Reason (R) is true."],
    answer: "Assertion (A) is true but Reason (R) is false.",
    solutionSteps: ["[1 mark] Correct option: (c) Assertion (A) is true, but Reason (R) is false."],
    finalAnswer: "(c) Assertion (A) is true, but Reason (R) is false.",
    ncertRef: "PYQ 30/5/1 Q19", isCompetencyBased: true,
    pyqYear: "2026", pyqSet: "1" },
  { id: "PYQ-M-2026-PLE-003", subject: "Maths", topicKey: "pair-of-linear-equations", subtopic: "Graphical Method", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the system of linear equations : x = 4 and 3x – 2y = 6 graphically.",
    answer: "The lines x = 4 and 3x − 2y = 6 intersect at (4, 3). Solution: x = 4, y = 3.",
    solutionSteps: ["[1 mark] Table for 3x − 2y = 6 (y = (3x − 6)/2): (0, −3), (2, 0), (4, 3); plot and join to get the line.", "[1 mark] x = 4 is the vertical line through (4, 0), parallel to the y-axis; draw it on the same axes.", "[1 mark] Diagram: both lines drawn on the same graph with labelled x- and y-axes and a suitable scale; they intersect at (4, 3). Hence x = 4, y = 3 (check: 3(4) − 2(3) = 6 ✓)."],
    finalAnswer: "x = 4, y = 3",
    ncertRef: "PYQ 30/5/1 Q30", isCompetencyBased: true,
    pyqYear: "2026", pyqSet: "1",
  },
  { id: "PYQ-M-2026-PLE-004", subject: "Maths", topicKey: "pair-of-linear-equations", subtopic: "Graphical Method", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Use graphical method to solve the system of linear equations : y = –3 and x + 2y = 4.",
    answer: "Solution: 𝑥= 10, 𝑦= −3",
    solutionSteps: ["[2 marks] Correct graph of 𝑥+ 2𝑦= 4 Correct graph of 𝑦= −3", "[1 mark] Solution: 𝑥= 10, 𝑦= −3"],
    finalAnswer: "Solution: 𝑥= 10, 𝑦= −3",
    ncertRef: "PYQ 30/5/2 Q28", isCompetencyBased: true,
    pyqYear: "2026", pyqSet: "2" },
  { id: "PYQ-M-2026-PLE-005", subject: "Maths", topicKey: "pair-of-linear-equations", subtopic: "Graphical Method", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Use graphical method to solve the system of linear equations : x = –3 and 5x – 2y = –5.",
    answer: "Solution: 𝑥= −3, 𝑦= −5",
    solutionSteps: ["[2 marks] Correct graph of 5𝑥−2𝑦= −5 Correct graph of 𝑥= −3", "[1 mark] Solution: 𝑥= −3, 𝑦= −5"],
    finalAnswer: "Solution: 𝑥= −3, 𝑦= −5",
    ncertRef: "PYQ 30/5/3 Q27", isCompetencyBased: true,
    pyqYear: "2026", pyqSet: "3" },
];
