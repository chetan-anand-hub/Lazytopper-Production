// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Application of Derivatives
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-7", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The least value of f(x) = x³ − 12x, x ∈ [0, 3] is",
    options: ["−16", "−9", "0", "16"],
    answer: "−16",
    solutionSteps: ["[1 mark] f′(x) = 3x² − 12 = 0 gives x = 2 in [0, 3]. f(0) = 0, f(2) = 8 − 24 = −16, f(3) = 27 − 36 = −9. The least value is −16. Correct option: (a)."],
    finalAnswer: "(a) −16",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-22", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Rate of change of quantities", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A room freshner bottle in the shape of an inverted cone sprays the perfume at regular intervals such that volume of the perfume in the bottle decreases at the steady rate of 1 mm³/min. Find the rate at which level of perfume is dropping at an instant when level of perfume in the bottle is 10 mm, if the semi-vertical angle of conical bottle is π/6.",
    answer: "The level of perfume is dropping at 3/(100π) mm/min.",
    solutionSteps: ["[0.5 mark] Let v, r, h be the volume, radius and height of the perfume at time t. dv/dt = −1 mm³/min. r/h = tan(π/6) ⟹ r = h/√3.", "[0.5 mark] v = (1/3)πr²h = (1/3)π(h²/3)h = πh³/9.", "[0.5 mark] dv/dt = (π/9)(3h²) dh/dt = (π/3)h² dh/dt.", "[0.5 mark] dh/dt = −3/(πh²); at h = 10, dh/dt = −3/(100π). The level is dropping at 3/(100π) mm/min."],
    finalAnswer: "The level of perfume is dropping at 3/(100π) mm/min.",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "An online delivery company in a city has 5000 subscribers and collects annual subscription fees of ₹ 300 per subscriber for unlimited free deliveries. The company wishes to increase the annual subscription fee. It is predicted that, for every increase of ₹ 1, ten subscribers will discontinue. Assume that the company increased the annual fee by ₹ x. Based on the given information, answer the following questions : (i) How many subscribers will discontinue after an increase of ₹ x in annual fee ? (ii) If R(x) denotes the total revenue collected after the increase of ₹ x in subscription fee, express R(x) as a function of x. (iii)(a) Find the value of x for which R(x) is maximum.",
    answer: "(i) 10x (ii) R(x) = (5000 − 10x)(300 + x) (iii) x = 100",
    solutionSteps: ["[1 mark] (i) 10x subscribers will discontinue.", "[1 mark] (ii) R(x) = (5000 − 10x)(300 + x).", "[2 marks] (iii)(a) R′(x) = 2000 − 20x = 0 ⟹ x = 100. R″(x) = −20 < 0, so R(x) is maximum at x = 100."],
    finalAnswer: "(i) 10x (ii) R(x) = (5000 − 10x)(300 + x) (iii) x = 100",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "An online delivery company in a city has 5000 subscribers and collects annual subscription fees of ₹ 300 per subscriber for unlimited free deliveries. The company wishes to increase the annual subscription fee. It is predicted that, for every increase of ₹ 1, ten subscribers will discontinue. Assume that the company increased the annual fee by ₹ x. Based on the given information, answer the following questions : (i) How many subscribers will discontinue after an increase of ₹ x in annual fee ? (ii) If R(x) denotes the total revenue collected after the increase of ₹ x in subscription fee, express R(x) as a function of x. (iii)(b) Find the sub-intervals of (0, 5000) in which R(x) is increasing and decreasing.",
    answer: "(i) 10x (ii) R(x) = (5000 − 10x)(300 + x) (iii) increasing in (0, 100), decreasing in (100, 5000)",
    solutionSteps: ["[1 mark] (i) 10x subscribers will discontinue.", "[1 mark] (ii) R(x) = (5000 − 10x)(300 + x).", "[2 marks] (iii)(b) R′(x) = 2000 − 20x = 0 ⟹ x = 100. R′(x) > 0 in (0, 100), so R(x) is increasing there; R′(x) < 0 in (100, 5000), so R(x) is decreasing there."],
    finalAnswer: "(i) 10x (ii) R(x) = (5000 − 10x)(300 + x) (iii) increasing in (0, 100), decreasing in (100, 5000)",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
