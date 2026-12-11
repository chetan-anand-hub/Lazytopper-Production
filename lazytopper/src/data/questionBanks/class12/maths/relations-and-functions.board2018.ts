// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: relations-and-functions
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-24a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let A = {x ∈ Z : 0 ≤ x ≤ 12}. Show that R = {(a, b) : a, b ∈ A, |a − b| is divisible by 4} is an equivalence relation. Find the set of all elements related to 1. Also write the equivalence class [2].",
    answer: "R is an equivalence relation; the elements related to 1 are {1, 5, 9}; [2] = {2, 6, 10}",
    solutionSteps: ["[1 mark] Reflexive: |a − a| = 0 is divisible by 4 for every a ∈ A, so (a, a) ∈ R.", "[1 mark] Symmetric: if |a − b| is divisible by 4 then |b − a| = |a − b| is divisible by 4, so (a, b) ∈ R implies (b, a) ∈ R.", "[2 marks] Transitive: if (a, b), (b, c) ∈ R then a − b = ±4m and b − c = ±4n; adding, a − c = 4(±m ± n), so |a − c| is divisible by 4 and (a, c) ∈ R.", "[1 mark] Hence R is an equivalence relation. The elements related to 1 are {1, 5, 9} and the equivalence class [2] = {2, 6, 10}."],
    finalAnswer: "R is an equivalence relation; the elements related to 1 are {1, 5, 9}; [2] = {2, 6, 10}",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
