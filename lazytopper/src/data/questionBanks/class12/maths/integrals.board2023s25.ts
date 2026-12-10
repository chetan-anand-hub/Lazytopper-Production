// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: integrals
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_INTEGRALS_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-13", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "A", marks: 1, format: "MCQ", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Anti-derivative of (tan x − 1)/(tan x + 1) with respect to x is",
    options: ["sec²(π/4 − x) + c", "−sec²(π/4 − x) + c", "log|sec(π/4 − x)| + c", "−log|sec(π/4 − x)| + c"],
    answer: "log|sec(π/4 − x)| + c",
    solutionSteps: ["[1 mark] (tan x − 1)/(tan x + 1) = −tan(π/4 − x). Since d/dx[log|cos(π/4 − x)|] = tan(π/4 − x), the anti-derivative is −log|cos(π/4 − x)| + c = log|sec(π/4 − x)| + c. Correct option: (c)."],
    finalAnswer: "(c) log|sec(π/4 − x)| + c",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-26a", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "C", marks: 3, format: "SA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Evaluate ∫_{0}^{π/4} log(1 + tan x) dx.",
    answer: "(π/8) log 2",
    solutionSteps: ["[1 mark] I = ∫_{0}^{π/4} log(1 + tan x) dx = ∫_{0}^{π/4} log(1 + tan(π/4 − x)) dx = ∫_{0}^{π/4} log(2/(1 + tan x)) dx.", "[1 mark] Adding: 2I = ∫_{0}^{π/4} log 2 dx = (π/4) log 2.", "[1 mark] I = (π/8) log 2."],
    finalAnswer: "(π/8) log 2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-26b", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "SA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find ∫ dx/√(sin³x cos(x − α)).",
    answer: "−(2/cos α)√(sin α + cos α cot x) + c",
    solutionSteps: ["[1 mark] sin³x cos(x − α) = sin⁴x (sin α + cos α cot x), so the integral = ∫ cosec²x dx/√(sin α + cos α cot x).", "[1 mark] Put sin α + cos α cot x = t ⟹ cosec²x dx = −dt/cos α.", "[1 mark] I = −(1/cos α)∫ t^(−1/2) dt = −(2/cos α)√t + c = −(2/cos α)√(sin α + cos α cot x) + c."],
    finalAnswer: "−(2/cos α)√(sin α + cos α cot x) + c",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-27", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Integration by substitution, partial fractions, by parts", section: "C", marks: 3, format: "SA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Find ∫ e^(cot⁻¹x) ((1 − x + x²)/(1 + x²)) dx.",
    answer: "x e^(cot⁻¹x) + c",
    solutionSteps: ["[1 mark] Put cot⁻¹x = t, x = cot t, dx/(1 + x²) = −dt; integral = −∫ eᵗ(1 − cot t + cot²t) dt.", "[1 mark] Since 1 + cot²t = cosec²t, this is ∫ eᵗ(cot t − cosec²t) dt.", "[1 mark] Using ∫ eᵗ(f(t) + f′(t)) dt = eᵗ f(t): result = eᵗ cot t + c = x e^(cot⁻¹x) + c."],
    finalAnswer: "x e^(cot⁻¹x) + c",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-28", classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals", section: "C", marks: 3, format: "SA", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Evaluate ∫_{log√2}^{log√3} dx/((eˣ + e⁻ˣ)(eˣ − e⁻ˣ)).",
    answer: "(1/4) log(3/2)",
    solutionSteps: ["[1 mark] (eˣ + e⁻ˣ)(eˣ − e⁻ˣ) = e²ˣ − e⁻²ˣ, so the integrand = e²ˣ/(e⁴ˣ − 1).", "[1 mark] Put e²ˣ = t, e²ˣ dx = dt/2; limits x = log√2 → t = 2 and x = log√3 → t = 3: I = ½∫_{2}^{3} dt/(t² − 1).", "[1 mark] I = ¼[log|(t − 1)/(t + 1)|] from 2 to 3 = ¼(log(1/2) − log(1/3)) = (1/4) log(3/2)."],
    finalAnswer: "(1/4) log(3/2)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
];
