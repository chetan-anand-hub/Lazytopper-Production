// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: relations-and-functions
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-35", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "LA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "A function f : [−4, 4] → [0, 4] is given by f(x) = √(16 − x²). Show that f is an onto function but not a one-one function. Further, find all possible values of 'a' for which f(a) = √7.",
    answer: "f is onto but not one-one; a = ±3",
    solutionSteps: ["[1 mark] Onto: let y = √(16 − x²), so y ≥ 0.", "[1 mark] Squaring, x = ±√(16 − y²).", "[1 mark] For each y ∈ [0, 4], x is a real number in [−4, 4], so the range [0, 4] equals the co-domain and f is onto.", "[1 mark] Not one-one: f(−1) = f(1) = √15 but −1 ≠ 1.", "[1 mark] f(a) = √7 ⟹ 16 − a² = 7 ⟹ a = ±3."],
    finalAnswer: "f is onto but not one-one; a = ±3",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-5-1-1", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Let A = {3, 5}. Then number of reflexive relations on A is",
    options: ["2", "4", "0", "8"],
    answer: "4",
    solutionSteps: ["[1 mark] A reflexive relation on A must contain (3, 3) and (5, 5); the other 2 ordered pairs (3, 5), (5, 3) may be present or absent, giving 2² = 4 reflexive relations. Correct option: (b)."],
    finalAnswer: "(b) 4",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2023-65-5-1-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "An organization conducted bike race under two different categories - Boys and Girls. There were 28 participants in all. Among all of them, finally three from category 1 and two from category 2 were selected for the final race. Ravi forms two sets B and G with these participants for his college project. Let B = {b₁, b₂, b₃} and G = {g₁, g₂}, where B represents the set of Boys selected and G the set of Girls selected for the final race. Based on the above information, answer the following questions : (I) How many relations are possible from B to G ? (II) Among all the possible relations from B to G, how many functions can be formed from B to G ? (III) Let R : B → B be defined by R = {(x, y) : x and y are students of the same sex}. Check if R is an equivalence relation.",
    answer: "(I) 64 (II) 8 (III) R is an equivalence relation",
    solutionSteps: ["[1 mark] (I) Number of relations from B to G = 2^(3 × 2) = 2⁶ = 64.", "[1 mark] (II) Number of functions from B to G = 2³ = 8.", "[2 marks] (III) All elements of B are boys, so (x, x) ∈ R (reflexive); (x, y) ∈ R ⟹ (y, x) ∈ R (symmetric); (x, y), (y, z) ∈ R ⟹ (x, z) ∈ R (transitive). Hence R is an equivalence relation."],
    finalAnswer: "(I) 64 (II) 8 (III) R is an equivalence relation",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/5/1",
  },
  { id: "C12M-PYQ-2023-65-5-1-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "An organization conducted bike race under two different categories - Boys and Girls. There were 28 participants in all. Among all of them, finally three from category 1 and two from category 2 were selected for the final race. Ravi forms two sets B and G with these participants for his college project. Let B = {b₁, b₂, b₃} and G = {g₁, g₂}, where B represents the set of Boys selected and G the set of Girls selected for the final race. Based on the above information, answer the following questions : (I) How many relations are possible from B to G ? (II) Among all the possible relations from B to G, how many functions can be formed from B to G ? (III) A function f : B → G be defined by f = {(b₁, g₁), (b₂, g₂), (b₃, g₁)}. Check if f is bijective. Justify your answer.",
    answer: "(I) 64 (II) 8 (III) f is not bijective",
    solutionSteps: ["[1 mark] (I) Number of relations from B to G = 2^(3 × 2) = 2⁶ = 64.", "[1 mark] (II) Number of functions from B to G = 2³ = 8.", "[2 marks] (III) f(b₁) = f(b₃) = g₁ with b₁ ≠ b₃, so f is not one-one; hence f is not bijective (also |B| = 3 > |G| = 2, so no bijection exists)."],
    finalAnswer: "(I) 64 (II) 8 (III) f is not bijective",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/5/1",
  },
];
