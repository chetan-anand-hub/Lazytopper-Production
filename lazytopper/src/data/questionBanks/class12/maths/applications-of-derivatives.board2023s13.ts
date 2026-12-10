// Class 12 Maths — CBSE 2023 board-paper PYQs, series 1 sets 65/1/2, 65/1/3 and series 3 sets 65/3/1, 65/3/2, 65/3/3 (lane C12-BOARD-2023-S13), chapter: Applications Of Derivatives
// Source: CBSE Class XII Mathematics (041) 2023 question papers + marking schemes (cbse.gov.in). Transcribed from the paper page IMAGES;
// answers and step marks checked against the marking scheme of that set. One row per distinct question: questions already in the 65/1/1 rows
// (*.pyq.ts) or in an earlier set of this lane are not repeated; each row keeps the first set it appeared in.
// NOTATION as C12-PYQ-BANK-1: plain Unicode; fractions a/b; matrices [[..],[..]]; |x|; ∫_{a}^{b} f(x) dx; vectors î ĵ k̂ and a⃗.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2023S13: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-1-2-23", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Increasing/decreasing functions", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the sub-intervals in which f(x) = log(2 + x) − x/(2 + x), x > −2 is increasing or decreasing.",
    answer: "Decreasing in (−2, 0); increasing in (0, ∞)",
    solutionSteps: ["[1 mark] f′(x) = 1/(2 + x) − 2/(2 + x)² = x/(2 + x)².", "[1 mark] For −2 < x < 0, f′(x) < 0, so f is decreasing in (−2, 0); for x > 0, f′(x) > 0, so f is increasing in (0, ∞)."],
    finalAnswer: "Decreasing in (−2, 0); increasing in (0, ∞)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/2",
  },
  { id: "C12M-PYQ-2023-65-1-3-21", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If the product of two positive numbers is 9, find the numbers so that the sum of their squares is minimum.",
    answer: "The numbers are 3 and 3",
    solutionSteps: ["[1 mark] Let the numbers be x and 9/x. Sum of squares f(x) = x² + 81/x², f′(x) = 2x − 162/x³ = 0 gives x⁴ = 81, x = 3.", "[1 mark] f″(x) = 2 + 486/x⁴ > 0, so f is minimum at x = 3. Both numbers are 3 (3 and 9/3 = 3)."],
    finalAnswer: "The numbers are 3 and 3",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/1/3",
  },
];
