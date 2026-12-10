// Class 12 Maths — CBSE board-paper PYQs 2025 (all sets other than 65/1/1, which is in relations-and-functions.pyq.ts), chapter: relations-and-functions
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2025: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-2-1-27", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let R be a relation defined over N, where N is set of natural numbers, defined as \"mRn if and only if m is a multiple of n, m, n ∈ N.\" Find whether R is reflexive, symmetric and transitive or not.",
    answer: "R is reflexive and transitive but not symmetric",
    solutionSteps: ["[1 mark] Reflexive: every x ∈ N is a multiple of itself, so xRx; R is reflexive.", "[1 mark] Symmetric: 8 is a multiple of 2, so 8R2, but 2 is not a multiple of 8, so 2 is not related to 8; R is not symmetric.", "[1 mark] Transitive: if xRy and yRz then x = my and y = nz for m, n ∈ N, so x = mnz with mn ∈ N, hence xRz; R is transitive."],
    finalAnswer: "R is reflexive and transitive but not symmetric",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2025-65-2-1-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A school is organizing a debate competition with participants as speakers S = {S₁, S₂, S₃, S₄} and these are judged by judges J = {J₁, J₂, J₃}. Each speaker can be assigned one judge. Let R be a relation from set S to J defined as R = {(x, y) : speaker x is judged by judge y, x ∈ S, y ∈ J}. Based on the above, answer the following : (i) How many relations can be there from S to J ? (ii) A student identifies a function from S to J as f = {(S₁, J₁), (S₂, J₂), (S₃, J₂), (S₄, J₃)}. Check if it is bijective. (iii) How many one-one functions can be there from set S to set J ?",
    answer: "(i) 2¹² (ii) not bijective (iii) 0",
    solutionSteps: ["[1 mark] (i) |S × J| = 4 × 3 = 12, so the number of relations from S to J is 2¹² = 4096.", "[1 mark] (ii) S₂ and S₃ are assigned the same judge J₂, so f is not one-one; hence it is not bijective.", "[2 marks] (iii) n(S) = 4 > n(J) = 3, so no one-one function exists from S to J; the number is 0."],
    finalAnswer: "(i) 2¹² (ii) not bijective (iii) 0",
    isCompetencyBased: true, pyqYear: "2025", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2025-65-2-1-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A school is organizing a debate competition with participants as speakers S = {S₁, S₂, S₃, S₄} and these are judged by judges J = {J₁, J₂, J₃}. Each speaker can be assigned one judge. Let R be a relation from set S to J defined as R = {(x, y) : speaker x is judged by judge y, x ∈ S, y ∈ J}. Based on the above, answer the following : (i) How many relations can be there from S to J ? (ii) A student identifies a function from S to J as f = {(S₁, J₁), (S₂, J₂), (S₃, J₂), (S₄, J₃)}. Check if it is bijective. (iii) Another student considers a relation R₁ = {(S₁, S₂), (S₂, S₄)} in set S. Write minimum ordered pairs to be included in R₁ so that R₁ is reflexive but not symmetric.",
    answer: "(i) 2¹² (ii) not bijective (iii) (S₁, S₁), (S₂, S₂), (S₃, S₃), (S₄, S₄)",
    solutionSteps: ["[1 mark] (i) |S × J| = 4 × 3 = 12, so the number of relations from S to J is 2¹² = 4096.", "[1 mark] (ii) S₂ and S₃ are assigned the same judge J₂, so f is not one-one; hence it is not bijective.", "[2 marks] (iii) Add (S₁, S₁), (S₂, S₂), (S₃, S₃), (S₄, S₄) to make R₁ reflexive; R₁ stays non-symmetric since (S₁, S₂) ∈ R₁ but (S₂, S₁) ∉ R₁."],
    finalAnswer: "(i) 2¹² (ii) not bijective (iii) (S₁, S₁), (S₂, S₂), (S₃, S₃), (S₄, S₄)",
    isCompetencyBased: true, pyqYear: "2025", pyqSet: "65/2/1",
  },
];
