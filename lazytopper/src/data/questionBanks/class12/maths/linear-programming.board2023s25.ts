// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: linear-programming
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_LINEAR_PROGRAMMING_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The objective function Z = ax + by of an LPP has maximum value 42 at (4, 6) and minimum value 19 at (3, 2). Which of the following is true ?",
    options: ["a = 9, b = 1", "a = 5, b = 2", "a = 3, b = 5", "a = 5, b = 3"],
    answer: "a = 3, b = 5",
    solutionSteps: ["[1 mark] 4a + 6b = 42 and 3a + 2b = 19. Solving, a = 3 and b = 5 (check: 12 + 30 = 42, 9 + 10 = 19). Correct option: (c)."],
    finalAnswer: "(c) a = 3, b = 5",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "SA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Minimize Z = 5x + 10y subject to constraints x + 2y ≤ 120, x + y ≥ 60, x − 2y ≥ 0, x ≥ 0, y ≥ 0.",
    answer: "Minimum Z = 300 at (60, 0)",
    solutionSteps: ["[2 marks] Correct graph of the constraints, with the bounded feasible region having corner points A(40, 20), B(60, 30), C(120, 0), D(60, 0).", "[1 mark] Z at A = 400, at B = 600, at C = 600, at D = 300. Minimum value of Z is 300, at x = 60, y = 0."],
    finalAnswer: "Minimum Z = 300 at (60, 0)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-2-29", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "SA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following linear programming problem graphically : Maximize Z = x + 2y subject to constraints x + 2y ≥ 100, 2x − y ≤ 0, 2x + y ≤ 200, x ≥ 0, y ≥ 0.",
    answer: "Maximum Z = 400 at (0, 200)",
    solutionSteps: ["[2 marks] Correct graph of the constraints, with the bounded feasible region having corner points A(0, 200), B(0, 50), C(20, 40), D(50, 100).", "[1 mark] Z at A = 400, at B = 100, at C = 100, at D = 250. Maximum value of Z is 400, at x = 0, y = 200."],
    finalAnswer: "Maximum Z = 400 at (0, 200)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/2",
  },
  { id: "C12M-PYQ-2023-65-2-3-26", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "C", marks: 3, format: "SA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following Linear Programming problem graphically : Maximize Z = 3x + 3.5y subject to constraints x + 2y ≥ 240, 3x + 1.5y ≥ 270, 1.5x + 2y ≤ 310, x ≥ 0, y ≥ 0.",
    answer: "Maximum Z = 595 at (140, 50)",
    solutionSteps: ["[2 marks] Correct graph of the constraints, with the bounded feasible region having corner points A(40, 100), B(140, 50), C(20, 140).", "[1 mark] Z at A = 470, at B = 595, at C = 550. Maximum value of Z is 595, at x = 140, y = 50."],
    finalAnswer: "Maximum Z = 595 at (140, 50)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2023-65-5-1-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-linear-programming", subtopic: "Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions", section: "D", marks: 5, format: "LA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Solve the following Linear Programming Problem graphically : Maximize P = 70x + 40y subject to 3x + 2y ≤ 9, 3x + y ≤ 9, x ≥ 0, y ≥ 0.",
    answer: "Maximum P = 210 at (3, 0)",
    solutionSteps: ["[1 mark] Draw the lines 3x + 2y = 9 and 3x + y = 9.", "[2 marks] Correct graph with the bounded feasible region (shaded) having corner points O(0, 0), B(0, 4.5), C(3, 0).", "[1 mark] P at O = 0, at B = 180, at C = 210.", "[1 mark] Maximum value of P is 210, at x = 3, y = 0."],
    finalAnswer: "Maximum P = 210 at (3, 0)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/5/1",
  },
];
