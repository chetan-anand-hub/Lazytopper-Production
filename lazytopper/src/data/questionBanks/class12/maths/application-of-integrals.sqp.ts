// Class 12 Maths — CBSE Sample Question Papers 2018-19 … 2026-27 (C12-NIGHT-SQP), official cbseacademic.nic.in Maths SQP + marking scheme.
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking schemes. Ids C12M-SQP-<session>-<qNo>[a|b].
// NOTATION as the board-PYQ files: plain Unicode, fractions a/b, vectors î ĵ k̂ and a⃗, ∫_{a}^{b} f(x) dx. ncertRef deliberately unset.
// Sessions present: see ids. Case-study photographs that are decorative are not bound; real figures are (see crop-manifest.json).
// Chapter: Application of Integrals
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATION_OF_INTEGRALS_SQP: CanonicalQuestion[] = [
  { id: "C12M-SQP-2026-27-34a", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area of a region bounded by a curve and a line (e.g. parabola and line)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Using integration, find the area of the region {(x, y) : 0 ≤ y ≤ √(4 − x²), x ≥ 2 − y}.",
    answer: "π − 2 square units",
    solutionSteps: ["[1 mark] y = √(4 − x²) is the upper semicircle of radius 2 with centre (0, 0); x = 2 − y is the line x + y = 2 with intercepts 2 on both axes. Sketch the region.", "[1 mark] The line meets the circle at (0, 2) and (2, 0).", "[1 mark] Area = ∫_{0}^{2} (√(4 − x²) − (2 − x)) dx.", "[1 mark] = [ (x/2)√(4 − x²) + 2 sin⁻¹(x/2) − 2x + x²/2 ] from 0 to 2.", "[1 mark] = π − 4 + 2 = (π − 2) square units."],
    finalAnswer: "π − 2 square units",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2025-26-23b", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the area of the shaded region in the enclosed figure. (The figure shows the parabola x² = y, the line y = 4 meeting it at A and B, and the y-axis; the shaded region lies in the first quadrant between the y-axis, the line y = 4 and the parabola.)",
    answer: "16/3 square units",
    solutionSteps: ["[1 mark] Shaded area = ∫_{0}^{4} x dy = ∫_{0}^{4} √y dy.", "[1 mark] = (2/3)[y^(3/2)] from 0 to 4 = (2/3) × 8 = 16/3 square units."],
    finalAnswer: "16/3 square units",
    requiresDiagram: true, diagramDescription: "The parabola x² = y (vertex O at the origin) and the horizontal line y = 4 meeting it at A (left) and B (right); N is where the y-axis meets y = 4. The region bounded by the y-axis from O to N, the line y = 4 from N to B and the parabola from B to O (right half) is shaded.",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2025-26-28a", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Sketch the graph y = |x + 1|. Evaluate ∫_{−4}^{2} |x + 1| dx. What does the value of this integral represent on the graph?",
    answer: "9; the area bounded by y = |x + 1|, the x-axis and the lines x = −4 and x = 2",
    solutionSteps: ["[1 mark] Sketch: a V-shaped graph with vertex (−1, 0), y = −x − 1 for x < −1 and y = x + 1 for x ≥ −1.", "[0.5 mark] ∫_{−4}^{2} |x + 1| dx = ∫_{−4}^{−1} (−x − 1) dx + ∫_{−1}^{2} (x + 1) dx.", "[0.5 mark] = [−(x + 1)²/2] from −4 to −1 + [(x + 1)²/2] from −1 to 2.", "[0.5 mark] = 9/2 + 9/2 = 9.", "[0.5 mark] It represents the area bounded by the curve y = |x + 1|, the x-axis and the lines x = −4 and x = 2."],
    finalAnswer: "9; the area bounded by y = |x + 1|, the x-axis and the lines x = −4 and x = 2",
    isCompetencyBased: false,
  },
  { id: "C12M-SQP-2024-25-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area of a region bounded by a curve and a line (e.g. parabola and line)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A student observes an open-air Honeybee nest on the branch of a tree, whose plane figure is of parabolic shape given by x² = 4y. Then the area (in sq units) of the region bounded by the parabola x² = 4y and the line y = 4 is",
    options: ["32/3", "64/3", "128/3", "256/3"],
    answer: "64/3",
    solutionSteps: ["[1 mark] The region is symmetric about the y-axis, so area = 2∫_{0}^{4} 2√y dy = 4 · (2/3)[y^(3/2)] from 0 to 4 = (8/3) × 8 = 64/3 square units. Correct option: (B)."],
    finalAnswer: "(B) 64/3",
    isCompetencyBased: true,
  },
  { id: "C12M-SQP-2023-24-32", classLevel: "12", subject: "Maths", topicKey: "c12-math-application-of-integrals", subtopic: "Area under simple curves: lines, circles, parabolas, ellipses (standard form)", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Make a rough sketch of the region {(x, y) : 0 ≤ y ≤ x² + 1, 0 ≤ y ≤ x + 1, 0 ≤ x ≤ 2} and find the area of the region, using the method of integration.",
    answer: "23/6 square units",
    solutionSteps: ["[1 mark] Sketch the parabola y = x² + 1 and the line y = x + 1 for 0 ≤ x ≤ 2 with the x-axis and the lines x = 0, x = 2; shade the region lying below both.", "[1 mark] x² + 1 = x + 1 gives x = 0, 1, so the points of intersection are (0, 1) and (1, 2); for 0 ≤ x ≤ 1 the lower boundary is y = x² + 1 and for 1 ≤ x ≤ 2 it is y = x + 1.", "[1 mark] Area = ∫_{0}^{1} (x² + 1) dx + ∫_{1}^{2} (x + 1) dx.", "[1 mark] = [x³/3 + x] from 0 to 1 + [x²/2 + x] from 1 to 2 = 4/3 + 5/2.", "[1 mark] = 23/6 square units."],
    finalAnswer: "23/6 square units",
    isCompetencyBased: false,
  },
];
