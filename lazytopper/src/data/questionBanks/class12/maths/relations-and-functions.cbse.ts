// Class 12 Maths — CBSE practice papers / question bank / competency booklet (C12-NIGHT-SQP). Ids C12M-CBSEPP-/CBSEQB-/CBSECB-.
// Transcribed from the page IMAGES. NOTE: CBSE publishes NO answer key for the 'Additional Practice Questions' papers, so those answers and step marks are lane-derived (solved and re-checked), not copied from a marking scheme. ncertRef deliberately unset.
// Chapter: Relations and Functions
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_CBSE: CanonicalQuestion[] = [
  { id: "C12M-CBSEPP-2023-24-19", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "X = {0, 2, 4, 6, 8}. P is a relation on X defined by P = {(0, 2), (4, 2), (4, 6), (8, 6), (2, 4), (0, 4)}. Assertion (A): The relation P on set X is a transitive relation. Reason (R): The relation P has a subset of the form {(a, b), (b, c), (a, c)}, where a, b, c ∈ X.",
    options: ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).", "Assertion (A) is true and Reason (R) is false.", "Assertion (A) is false and Reason (R) is true."],
    answer: "Assertion (A) is false and Reason (R) is true.",
    solutionSteps: ["[1 mark] (4, 2) and (2, 4) are in P but (4, 4) is not, so P is not transitive and A is false. For R take a = 0, b = 2, c = 4: (0, 2), (2, 4) and (0, 4) are all in P, so R is true. Correct option: (D)."],
    finalAnswer: "(D) Assertion (A) is false and Reason (R) is true.",
    isCompetencyBased: true,
  },
  { id: "C12M-CBSEPP-2023-24-32a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "The Earth has 24 time zones, defined by dividing the Earth into 24 equal longitudinal segments; regions in the same zone have the same standard time. A relation R is defined on the set U = {all people on the Earth} such that R = {(x, y) | the time difference between the time zones x and y reside in is 6 hours}. (i) Check whether the relation R is reflexive, symmetric and transitive. (ii) Is the relation R an equivalence relation? Show your work.",
    answer: "R is symmetric only; it is not reflexive and not transitive, hence not an equivalence relation",
    solutionSteps: ["[1 mark] Reflexive: a person x is in the same time zone as himself, so the difference is 0 hours, not 6, and (x, x) ∉ R. R is not reflexive.", "[1 mark] Symmetric: if the time difference between x's and y's zones is 6 hours then the difference between y's and x's zones is also 6 hours, so (x, y) ∈ R ⇒ (y, x) ∈ R. R is symmetric.", "[2 marks] Transitive: take x in zone 0, y in a zone 6 hours ahead and z in a zone 6 hours ahead of y. Then (x, y), (y, z) ∈ R but x and z differ by 12 hours (or, if z is 6 hours behind y, are in the same zone), so (x, z) ∉ R. R is not transitive.", "[1 mark] (ii) R is not reflexive and not transitive, so it is not an equivalence relation."],
    finalAnswer: "R is symmetric only; it is not reflexive and not transitive, hence not an equivalence relation",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-32b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "A function f : R − {−1, 1} → R is defined by f(x) = x/(x² − 1). (i) Check if f is one-one. (ii) Check if f is onto. Show your work.",
    answer: "f is not one-one but f is onto",
    solutionSteps: ["[1 mark] Suppose f(a) = f(b): a(b² − 1) = b(a² − 1), so (b − a)(ab + 1) = 0.", "[1 mark] a ≠ b is possible when ab = −1: f(2) = 2/3 and f(−1/2) = (−1/2)/(−3/4) = 2/3. So f is not one-one.", "[1 mark] For onto, let y = x/(x² − 1), i.e. yx² − x − y = 0.", "[1 mark] If y = 0 then x = 0; if y ≠ 0 the discriminant 1 + 4y² > 0, so real roots exist.", "[1 mark] x = ±1 never satisfies yx² − x − y = 0 (they give ∓1 = 0), so the roots lie in the domain. Every real y has a pre-image, so f is onto."],
    finalAnswer: "f is not one-one but f is onto",
    isCompetencyBased: false,
  },
];
