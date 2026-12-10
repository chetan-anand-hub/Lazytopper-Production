// Class 12 Maths — CBSE practice papers / question bank / competency booklet (C12-NIGHT-SQP). Ids C12M-CBSEPP-/CBSEQB-/CBSECB-.
// Transcribed from the page IMAGES. NOTE: CBSE publishes NO answer key for the 'Additional Practice Questions' papers, so those answers and step marks are lane-derived (solved and re-checked), not copied from a marking scheme. ncertRef deliberately unset.
// Chapter: Vector Algebra
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_CBSE: CanonicalQuestion[] = [
  { id: "C12M-CBSEPP-2023-24-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "For which of these vectors is the projection on the y-axis zero? (i) 2ĵ (ii) −5k̂ (iii) î − 4k̂",
    options: ["only (i)", "only (ii)", "only (i) and (ii)", "only (ii) and (iii)"],
    answer: "only (ii) and (iii)",
    solutionSteps: ["[1 mark] The projection on the y-axis is the ĵ-component. It is 2 for (i) and 0 for both (ii) and (iii)."],
    finalAnswer: "(D) only (ii) and (iii)",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-12", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If (î + λĵ) × (5î + 3ĵ + σk̂) = 0, what are the values of λ and σ?",
    options: ["λ = 3/5, σ = 0", "λ = 5/3, σ = 5", "λ = 3, σ = 0", "(cannot be found as there are two unknowns and only one equation)"],
    answer: "λ = 3/5, σ = 0",
    solutionSteps: ["[1 mark] The cross product is λσ î − σ ĵ + (3 − 5λ) k̂ = 0, so σ = 0 and 3 − 5λ = 0, i.e. λ = 3/5."],
    finalAnswer: "(A) λ = 3/5, σ = 0",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The flight paths of two airplanes in a flight simulator game are shown. The coordinates of the airports P and Q are P(−2, 1, 3) and Q(3, 4, −1). Airplane 1 flies directly from P to Q. Airplane 2 has a layover at R and then flies to Q. The path of Airplane 2 from P to R can be represented by the vector 5î + ĵ − 2k̂. (Assume that the flight path is straight and fuel is consumed uniformly throughout the flight.) (i) Find the vector that represents the flight path of Airplane 1. (ii) Write the vector representing the path of Airplane 2 from R to Q. (iii) What is the angle between the flight paths of Airplane 1 and Airplane 2 just after takeoff? Show your work.",
    answer: "(i) 5î + 3ĵ − 4k̂ (ii) 2ĵ − 2k̂ (iii) cos⁻¹(6√15/25)",
    solutionSteps: ["[1 mark] (i) PQ⃗ = (3 + 2)î + (4 − 1)ĵ + (−1 − 3)k̂ = 5î + 3ĵ − 4k̂.", "[1 mark] (ii) RQ⃗ = PQ⃗ − PR⃗ = (5 − 5)î + (3 − 1)ĵ + (−4 + 2)k̂ = 2ĵ − 2k̂.", "[2 marks] (iii) cos θ = (PQ⃗ · PR⃗)/(|PQ⃗||PR⃗|) = (25 + 3 + 8)/(√50 · √30) = 36/√1500 = 6√15/25, so θ = cos⁻¹(6√15/25) (about 21.6°)."],
    finalAnswer: "(i) 5î + 3ĵ − 4k̂ (ii) 2ĵ − 2k̂ (iii) cos⁻¹(6√15/25)",
    isCompetencyBased: true,
  },
  { id: "C12M-CBSEPP-2023-24-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Addition, scalar multiple, section formula (position vector dividing a segment)", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The flight paths of two airplanes in a flight simulator game are shown. The coordinates of the airports P and Q are P(−2, 1, 3) and Q(3, 4, −1). Airplane 1 flies directly from P to Q. Airplane 2 has a layover at R and then flies to Q. The path of Airplane 2 from P to R can be represented by the vector 5î + ĵ − 2k̂. (Assume that the flight path is straight and fuel is consumed uniformly throughout the flight.) (i) Find the vector that represents the flight path of Airplane 1. (ii) Write the vector representing the path of Airplane 2 from R to Q. (iii) Consider that Airplane 1 started the flight with a full fuel tank. Find the position vector of the point where a third of the fuel runs out if the entire fuel is required for the flight. Show your work.",
    answer: "(i) 5î + 3ĵ − 4k̂ (ii) 2ĵ − 2k̂ (iii) −(1/3)î + 2ĵ + (5/3)k̂",
    solutionSteps: ["[1 mark] (i) PQ⃗ = (3 + 2)î + (4 − 1)ĵ + (−1 − 3)k̂ = 5î + 3ĵ − 4k̂.", "[1 mark] (ii) RQ⃗ = PQ⃗ − PR⃗ = (5 − 5)î + (3 − 1)ĵ + (−4 + 2)k̂ = 2ĵ − 2k̂.", "[2 marks] (iii) Fuel is used uniformly, so after one third of the fuel the plane is 1/3 of the way from P to Q: P + (1/3)PQ⃗ = (−2 + 5/3)î + (1 + 1)ĵ + (3 − 4/3)k̂ = −(1/3)î + 2ĵ + (5/3)k̂."],
    finalAnswer: "(i) 5î + 3ĵ − 4k̂ (ii) 2ĵ − 2k̂ (iii) −(1/3)î + 2ĵ + (5/3)k̂",
    isCompetencyBased: true,
  },
];
