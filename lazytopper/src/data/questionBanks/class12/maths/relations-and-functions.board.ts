// Class 12 Maths — CBSE board-paper PYQs 2019, 2020 and 2024 compartment, chapter: Relations and Functions
// C12-NIGHT-BOARD. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbseacademic.nic.in);
// 2024 compartment papers (65/S/1-3) have no published marking scheme: solved and verified by LazyTopper (rows flagged in the PR).
// Old-pattern mapping: 6-mark long answers -> 5-mark Section D; 4-mark -> 3-mark Section C (steps merged to fit; no marks invented).
// Notation as the existing 65/1/1 rows. ncertRef unset. pyqSet = first set (of those with a question paper) in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2019-65-2-3-16a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "C", marks: 3, format: "Short", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Check whether the relation R defined on the set A = {1, 2, 3, 4, 5, 6} as R = {(a, b) : b = a + 1} is reflexive, symmetric or transitive.",
    answer: "R is neither reflexive, nor symmetric, nor transitive",
    solutionSteps: ["[1 mark] R = {(1, 2), (2, 3), (3, 4), (4, 5), (5, 6)}. For 1 ∈ A, (1, 1) ∉ R, so R is not reflexive.", "[1 mark] (1, 2) ∈ R but (2, 1) ∉ R, so R is not symmetric.", "[1 mark] (1, 2), (2, 3) ∈ R but (1, 3) ∉ R, so R is not transitive."],
    finalAnswer: "R is neither reflexive, nor symmetric, nor transitive",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/2/3",
  },
  { id: "C12M-PYQ-2019-65-3-1-13a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Show that the relation R on the set Z of all integers, given by R = {(a, b) : 2 divides (a − b)} is an equivalence relation.",
    answer: "R is an equivalence relation",
    solutionSteps: ["[1 mark] Reflexive: for a ∈ Z, a − a = 0 is divisible by 2, so (a, a) ∈ R.", "[1 mark] Symmetric: if 2 divides (a − b) then 2 divides (b − a), so (b, a) ∈ R.", "[1 mark] Transitive: a − b = 2p and b − c = 2q give a − c = 2(p + q), so (a, c) ∈ R. Hence R is reflexive, symmetric and transitive, i.e. an equivalence relation."],
    finalAnswer: "R is an equivalence relation",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/3/1",
  },
  { id: "C12M-PYQ-2019-65-4-1-15b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Show that the relation S in the set A = {x ∈ Z : 0 ≤ x ≤ 12} given by S = {(a, b) : a, b ∈ Z, |a − b| is divisible by 3} is an equivalence relation.",
    answer: "S is an equivalence relation",
    solutionSteps: ["[1 mark] Reflexive: |a − a| = 0 is divisible by 3, so (a, a) ∈ S.", "[1 mark] Symmetric: |a − b| = 3m implies |b − a| = 3m, so (b, a) ∈ S.", "[1 mark] Transitive: |a − b| = 3m and |b − c| = 3n give a − b = ±3m and b − c = ±3n, so a − c = ±3m ± 3n is a multiple of 3 and |a − c| is divisible by 3. Hence S is an equivalence relation."],
    finalAnswer: "S is an equivalence relation",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/4/1",
  },
  { id: "C12M-PYQ-2019-65-5-1-17a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Prove that the relation R in the set A = {1, 2, 3, 4, 5, 6, 7} given by R = {(a, b) : |a − b| is even} is an equivalence relation.",
    answer: "R is an equivalence relation",
    solutionSteps: ["[1 mark] Reflexive: |a − a| = 0 is even, so (a, a) ∈ R.", "[1 mark] Symmetric: |a − b| even implies |b − a| even, so (b, a) ∈ R.", "[1 mark] Transitive: |a − b| and |b − c| even means a − b and b − c are even, so a − c is even and (a, c) ∈ R. Hence R is an equivalence relation."],
    finalAnswer: "R is an equivalence relation",
    isCompetencyBased: false, pyqYear: "2019", pyqSet: "65/5/1",
  },
];
