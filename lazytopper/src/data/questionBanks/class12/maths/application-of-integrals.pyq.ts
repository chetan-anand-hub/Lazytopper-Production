// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Application of Integrals
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2024, 2025, 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-34", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the ellipse x²/16 + y²/4 = 1, included between the lines x = −2 and x = 2.",
    answer: "4√3 + 8π/3 square units",
    solutionSteps: ["[1 mark] Sketch the ellipse and shade the region between x = −2 and x = 2.", "[1 mark] By symmetry about both axes, Area = 4 ∫_{0}^{2} y dx.", "[2 marks] y = (1/2)√(16 − x²), so Area = 4 · (1/2) ∫_{0}^{2} √(4² − x²) dx = 2[(x/2)√(16 − x²) + 8 sin⁻¹(x/4)]_{0}^{2}.", "[1 mark] = 2[√12 + 8π/6] = 4√3 + 8π/3 square units."],
    finalAnswer: "4√3 + 8π/3 square units",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2025-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The area of the shaded region bounded by the curves y² = x, x = 4 and the x-axis is given by [figure]",
    options: ["∫_{0}^{4} x dx", "∫_{0}^{2} y² dy", "2∫_{0}^{4} √x dx", "∫_{0}^{4} √x dx"],
    answer: "∫_{0}^{4} √x dx",
    solutionSteps: ["[1 mark] The shaded region lies above the x-axis (upper half of the parabola y = √x) between x = 0 and x = 4, so the area = ∫_{0}^{4} √x dx. Correct option: (d)."],
    finalAnswer: "(d) ∫_{0}^{4} √x dx",
    requiresDiagram: true, diagramDescription: "Graph of the parabola y² = x (both branches, vertex at the origin) with the region above the x-axis, under the upper branch y = √x and to the left of the vertical line x = 4 shaded with hatching. x-axis marked 1 to 6, y-axis marked −1, 1, 2; the line x = 4 is labelled.",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2025-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Sketch the graph of y = |x + 3| and find the area of the region enclosed by the curve, x-axis, between x = −6 and x = 0, using integration.",
    answer: "9 square units",
    solutionSteps: ["[1 mark] Sketch: y = |x + 3| is a V-shaped graph with vertex (−3, 0), rising to (−6, 3) and (0, 3).", "[0.5 mark] Required area = ∫_{−6}^{0} y dx.", "[0.5 mark] = 2∫_{−3}^{0} (x + 3) dx", "[0.5 mark] = 2[(x + 3)²/2]_{−3}^{0}.", "[0.5 mark] = 9 square units."],
    finalAnswer: "9 square units",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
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
