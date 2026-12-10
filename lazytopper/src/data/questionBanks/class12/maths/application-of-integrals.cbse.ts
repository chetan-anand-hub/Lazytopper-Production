// Class 12 Maths — CBSE practice papers / question bank / competency booklet (C12-NIGHT-SQP). Ids C12M-CBSEPP-/CBSEQB-/CBSECB-.
// Transcribed from the page IMAGES. NOTE: CBSE publishes NO answer key for the 'Additional Practice Questions' papers, so those answers and step marks are lane-derived (solved and re-checked), not copied from a marking scheme. ncertRef deliberately unset.
// Chapter: Application of Integrals
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_CBSE: CanonicalQuestion[] = [
  { id: "C12M-CBSEPP-2023-24-8", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Shown is the curve y = log(x + 1) for x ≥ 0. Which of these is the area of the shaded region (under the curve between x = 1 and x = 3)?",
    options: ["6 log 2 − 2", "6 log 2 − 6", "6 log 2", "5 log 2"],
    answer: "6 log 2 − 2",
    solutionSteps: ["[1 mark] Area = ∫_{1}^{3} log(x + 1) dx = [(x + 1) log(x + 1) − (x + 1)]_{1}^{3} = (4 log 4 − 4) − (2 log 2 − 2) = 8 log 2 − 4 − 2 log 2 + 2 = 6 log 2 − 2."],
    finalAnswer: "(A) 6 log 2 − 2",
    requiresDiagram: true, diagramDescription: "Grid graph of y = log(x + 1) for x ≥ 0, rising slowly from the origin; the region under the curve between x = 1 and x = 3 is shaded with vertical lines.",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Concrete elliptical water pipes, each 10 feet in length, have the inner circumference shown by the graph (an ellipse crossing the x-axis at ±6 and the y-axis at ±4, with x and y in feet). Assume the water flows uniformly and fully covers the inner cross-sectional area of the pipe. Find the volume of water in the pipe at a given instant, in terms of π. Use the integration method and show your steps. (Volume = Area of the base × Height.)",
    answer: "240π cubic feet",
    solutionSteps: ["[1 mark] The ellipse is x²/36 + y²/16 = 1, so y = (2/3)√(36 − x²) in the upper half.", "[1 mark] By symmetry, Area = 4 ∫_{0}^{6} (2/3)√(36 − x²) dx.", "[2 marks] ∫_{0}^{6} √(36 − x²) dx = [(x/2)√(36 − x²) + 18 sin⁻¹(x/6)]_{0}^{6} = 18 · π/2 = 9π, so Area = 4 · (2/3) · 9π = 24π square feet.", "[1 mark] Volume = Area × length = 24π × 10 = 240π cubic feet."],
    finalAnswer: "240π cubic feet",
    requiresDiagram: true, diagramDescription: "Photograph of concrete elliptical pipes beside a graph of the inner circumference: an ellipse centred at the origin crossing the x-axis at −6 and 6 and the y-axis at −4 and 4 (feet).",
    isCompetencyBased: false,
  },
];
