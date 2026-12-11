// Class 12 Maths — CBSE board-paper PYQs 2024, series 1-3 (sets 65/1/2, 65/1/3, 65/2/1-3, 65/3/1-3), chapter: relations-and-functions
// C12-BOARD-2024-S123. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2024S123: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-1-2-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A relation R defined on set A = {x : x ∈ Z and 0 ≤ x ≤ 10} as R = {(x, y) : x = y} is given to be an equivalence relation. The number of equivalence classes is :",
    options: ["1", "2", "10", "11"],
    answer: "11",
    solutionSteps: ["[1 mark] Under R = {(x, y) : x = y} every element is related only to itself, so each equivalence class is a single element. A has 11 elements (0, 1, …, 10), so there are 11 equivalence classes. Correct option: (D)."],
    finalAnswer: "11",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2024-65-1-3-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A relation R defined on a set of human beings as R = {(x, y) : x is 5 cm shorter than y} is :",
    options: ["reflexive only", "reflexive and transitive", "symmetric and transitive", "neither transitive, nor symmetric, nor reflexive"],
    answer: "neither transitive, nor symmetric, nor reflexive",
    solutionSteps: ["[1 mark] x is not 5 cm shorter than x, so R is not reflexive; if x is 5 cm shorter than y then y is not shorter than x, so R is not symmetric; if x is 5 cm shorter than y and y is 5 cm shorter than z, then x is 10 cm shorter than z, so R is not transitive. Correct option: (D)."],
    finalAnswer: "neither transitive, nor symmetric, nor reflexive",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/3",
  },
];
