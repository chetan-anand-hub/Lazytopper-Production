// Class 12 Maths — CBSE practice papers / question bank / competency booklet (C12-NIGHT-SQP). Ids C12M-CBSEPP-/CBSEQB-/CBSECB-.
// Transcribed from the page IMAGES. NOTE: CBSE publishes NO answer key for the 'Additional Practice Questions' papers, so those answers and step marks are lane-derived (solved and re-checked), not copied from a marking scheme. ncertRef deliberately unset.
// Chapter: Inverse Trigonometric Functions
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INVERSE_TRIG_CBSE: CanonicalQuestion[] = [
  { id: "C12M-CBSEPP-2023-24-21a", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Definition, range, domain, principal value branch", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the domain of the function y = cos⁻¹(|x − 1|). Show your steps.",
    answer: "[0, 2]",
    solutionSteps: ["[1 mark] cos⁻¹ is defined only for arguments in [−1, 1], and |x − 1| ≥ 0, so we need |x − 1| ≤ 1.", "[1 mark] −1 ≤ x − 1 ≤ 1 gives 0 ≤ x ≤ 2, so the domain is [0, 2]."],
    finalAnswer: "[0, 2]",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-21b", classLevel: "12", subject: "Maths", topicKey: "c12-math-inverse-trigonometric-functions", subtopic: "Graphs of inverse trigonometric functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Draw the graph of the following function: y = 2 sin⁻¹(x), −π ≤ y ≤ π.",
    answer: "Increasing curve through (−1, −π), (−1/2, −π/3), (0, 0), (1/2, π/3), (1, π), for x ∈ [−1, 1]",
    solutionSteps: ["[1 mark] sin⁻¹ x is defined for x ∈ [−1, 1] with range [−π/2, π/2], so y = 2 sin⁻¹ x has range [−π, π]. Table: x = −1, −1/2, 0, 1/2, 1 gives y = −π, −π/3, 0, π/3, π.", "[1 mark] Plot these points and join them with an increasing S-shaped curve passing through the origin, with vertical tangents at x = ±1 (the mirror of the sine curve about y = x, stretched by 2 along the y-axis)."],
    finalAnswer: "Increasing curve through (−1, −π), (−1/2, −π/3), (0, 0), (1/2, π/3), (1, π), for x ∈ [−1, 1]",
    isCompetencyBased: false,
  },
];
