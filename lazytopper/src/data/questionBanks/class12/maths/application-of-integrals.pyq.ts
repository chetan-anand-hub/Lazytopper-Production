// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Application of Integrals
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-10", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The area bounded by the curve y = x|x|, x-axis and the ordinates x = −1 and x = 1 is given by",
    options: ["0", "1/3", "2/3", "4/3"],
    answer: "2/3",
    solutionSteps: ["[1 mark] y = x|x| is an odd function, so the areas on either side of the y-axis are equal: area = 2 ∫_{0}^{1} x² dx = 2 × (1/3) = 2/3. Correct option: (c)."],
    finalAnswer: "(c) 2/3",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-38a", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Roundabouts are often made on busy roads to ease the traffic and avoid red lights. One such round-about is made such that equation representing its boundary is given by C₁ : x² + y² = 64. There is a circular pond with a fountain in the middle of the roundabout whose equation is given by C₂ : x² + y² = 4. Based on the given information, answer the following questions : (i) Represent the given equations C₁ and C₂ with the help of a diagram. (ii) Express y as a function of x, (y = f(x)), for C₁ and C₂. (iii)(a) Using integration find the area of region covered by the roundabout.",
    answer: "(i) concentric circles of radii 8 and 2 (ii) y = ±√(64 − x²), y = ±√(4 − x²) (iii) 64π sq. units",
    solutionSteps: ["[1 mark] (i) Two concentric circles with centre at the origin: C₁ of radius 8 and C₂ of radius 2.", "[1 mark] (ii) C₁ : y = √(64 − x²) or y = −√(64 − x²); C₂ : y = √(4 − x²) or y = −√(4 − x²).", "[2 marks] (iii)(a) Area = 4∫_{0}^{8} √(64 − x²) dx = 2[x√(64 − x²) + 64 sin⁻¹(x/8)]_{0}^{8} = 64π sq. units."],
    finalAnswer: "(i) concentric circles of radii 8 and 2 (ii) y = ±√(64 − x²), y = ±√(4 − x²) (iii) 64π sq. units",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-38b", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Roundabouts are often made on busy roads to ease the traffic and avoid red lights. One such round-about is made such that equation representing its boundary is given by C₁ : x² + y² = 64. There is a circular pond with a fountain in the middle of the roundabout whose equation is given by C₂ : x² + y² = 4. Based on the given information, answer the following questions : (i) Represent the given equations C₁ and C₂ with the help of a diagram. (ii) Express y as a function of x, (y = f(x)), for C₁ and C₂. (iii)(b) Using integration, find the area of region covered by circular pond.",
    answer: "(i) concentric circles of radii 8 and 2 (ii) y = ±√(64 − x²), y = ±√(4 − x²) (iii) 4π sq. units",
    solutionSteps: ["[1 mark] (i) Two concentric circles with centre at the origin: C₁ of radius 8 and C₂ of radius 2.", "[1 mark] (ii) C₁ : y = √(64 − x²) or y = −√(64 − x²); C₂ : y = √(4 − x²) or y = −√(4 − x²).", "[2 marks] (iii)(b) Area = 4∫_{0}^{2} √(4 − x²) dx = 2[x√(4 − x²) + 4 sin⁻¹(x/2)]_{0}^{2} = 4π sq. units."],
    finalAnswer: "(i) concentric circles of radii 8 and 2 (ii) y = ±√(64 − x²), y = ±√(4 − x²) (iii) 4π sq. units",
    isCompetencyBased: true, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
