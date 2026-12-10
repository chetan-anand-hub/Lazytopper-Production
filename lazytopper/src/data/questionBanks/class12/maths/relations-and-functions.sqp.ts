// Class 12 Maths — CBSE Sample Question Papers 2018-19 … 2026-27 (C12-NIGHT-SQP), official cbseacademic.nic.in Maths SQP + marking scheme.
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking schemes. Ids C12M-SQP-<session>-<qNo>[a|b].
// NOTATION as the board-PYQ files: plain Unicode, fractions a/b, vectors î ĵ k̂ and a⃗, ∫_{a}^{b} f(x) dx. ncertRef deliberately unset.
// Sessions present: see ids. Case-study photographs that are decorative are not bound; real figures are (see crop-manifest.json).
// Chapter: Relations and Functions
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_SQP: CanonicalQuestion[] = [
  { id: "C12M-SQP-2026-27-32a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Let A = N × N, where N is the set of natural numbers, and a relation R is defined on A such that (a, b) R (c, d) if and only if a² + d² = b² + c². Check whether R is an equivalence relation or not.",
    answer: "R is an equivalence relation",
    solutionSteps: ["[1.5 marks] Reflexive: for (p, q) ∈ N × N, p² + q² = q² + p², so (p, q) R (p, q).", "[1.5 marks] Symmetric: (p, q) R (r, s) ⇒ p² + s² = q² + r² ⇒ r² + q² = s² + p² ⇒ (r, s) R (p, q).", "[1.5 marks] Transitive: (p, q) R (r, s) and (r, s) R (u, v) give p² + s² = q² + r² and r² + v² = s² + u²; adding, p² + v² = q² + u², so (p, q) R (u, v).", "[0.5 mark] R is reflexive, symmetric and transitive, hence an equivalence relation."],
    finalAnswer: "R is an equivalence relation",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2026-27-32b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A relation R : (−∞, ∞) → [0, ∞) is defined as R = {(x, y) : y = x² + 5}. Draw its graph and check whether it is a function or not. If the given relation is a function, then examine whether the function is injective, and whether it is surjective or not.",
    answer: "R is a function f(x) = x² + 5; it is not injective and not surjective",
    solutionSteps: ["[1 mark] Graph: the parabola y = x² + 5 with vertex (0, 5), opening upwards.", "[1 mark] Every x has exactly one image x² + 5 in [0, ∞), so R is a function f(x) = x² + 5.", "[1.5 marks] f(−1) = f(1) = 6, so f is many-one and not injective.", "[1.5 marks] The range of f is [5, ∞) ≠ [0, ∞) (e.g. 1 = x² + 5 has no real solution), so f is not surjective."],
    finalAnswer: "R is a function f(x) = x² + 5; it is not injective and not surjective",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2025-26-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A city's traffic management department is planning to optimize traffic flow by analyzing the connectivity between various traffic signals. The city has five major spots labelled A, B, C, D and E. The one-way traffic flow data is: (1) A to B, A to C and A to D; (2) B to C and B to E; (3) C to E; (4) D to E and D to C. The department wants to represent and analyze this data using relations and functions. Use the given data to answer the following questions: (I) Is the traffic flow reflexive? Justify. (II) Is the traffic flow transitive? Justify. (III)(A) Represent the relation describing the traffic flow as a set of ordered pairs. Also state the domain and range of the relation.",
    answer: "(I) not reflexive (II) not transitive (III) R = {(A,B), (A,C), (A,D), (B,C), (B,E), (C,E), (D,E), (D,C)}; domain {A, B, C, D}, range {B, C, D, E}",
    solutionSteps: ["[1 mark] (I) (A, A) ∉ R: no spot is connected with itself, so the flow is not reflexive.", "[1 mark] (II) (A, B) ∈ R and (B, E) ∈ R, but (A, E) ∉ R, so the flow is not transitive.", "[1 mark] (III)(A) R = {(A, B), (A, C), (A, D), (B, C), (B, E), (C, E), (D, E), (D, C)}.", "[1 mark] Domain = {A, B, C, D} and range = {B, C, D, E}."],
    finalAnswer: "(I) not reflexive (II) not transitive (III) R = {(A,B), (A,C), (A,D), (B,C), (B,E), (C,E), (D,E), (D,C)}; domain {A, B, C, D}, range {B, C, D, E}",
    isCompetencyBased: true,
  },
  { id: "C12M-SQP-2025-26-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A city's traffic management department is planning to optimize traffic flow by analyzing the connectivity between various traffic signals. The city has five major spots labelled A, B, C, D and E. The one-way traffic flow data is: (1) A to B, A to C and A to D; (2) B to C and B to E; (3) C to E; (4) D to E and D to C. The department wants to represent and analyze this data using relations and functions. Use the given data to answer the following questions: (I) Is the traffic flow reflexive? Justify. (II) Is the traffic flow transitive? Justify. (III)(B) Does the traffic flow represent a function? Justify your answer.",
    answer: "(I) not reflexive (II) not transitive (III) not a function, since A has three images",
    solutionSteps: ["[1 mark] (I) (A, A) ∉ R: no spot is connected with itself, so the flow is not reflexive.", "[1 mark] (II) (A, B) ∈ R and (B, E) ∈ R, but (A, E) ∉ R, so the flow is not transitive.", "[2 marks] (III)(B) No, the traffic flow does not represent a function, because A has three images (B, C and D) while a function gives each element exactly one image."],
    finalAnswer: "(I) not reflexive (II) not transitive (III) not a function, since A has three images",
    isCompetencyBased: true,
  },
];
