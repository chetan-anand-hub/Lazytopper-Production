// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: applications-of-derivatives
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-8", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Rate of change of quantities", section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "The total cost C(x) associated with the production of x units of an item is given by C(x) = 0·005x³ − 0·02x² + 30x + 5000. Find the marginal cost when 3 units are produced, where by marginal cost we mean the instantaneous rate of change of total cost at any level of output.",
    answer: "30·015",
    solutionSteps: ["[1 mark] Marginal cost = C′(x) = 0·015x² − 0·04x + 30.", "[1 mark] At x = 3: C′(3) = 0·015(9) − 0·04(3) + 30 = 0·135 − 0·12 + 30 = 30·015."],
    finalAnswer: "30·015",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-16b", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Increasing/decreasing functions", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the intervals in which the function f(x) = x⁴/4 − x³ − 5x² + 24x + 12 is (a) strictly increasing, (b) strictly decreasing.",
    answer: "Strictly increasing on (−3, 2) ∪ (4, ∞); strictly decreasing on (−∞, −3) ∪ (2, 4)",
    solutionSteps: ["[1 mark] f′(x) = x³ − 3x² − 10x + 24 = (x − 2)(x − 4)(x + 3).", "[1 mark] f′(x) = 0 at x = −3, 2, 4, and the sign of f′ on the four intervals is −, +, −, + from left to right.", "[1 mark] f is strictly increasing on (−3, 2) ∪ (4, ∞) and strictly decreasing on (−∞, −3) ∪ (2, 4)."],
    finalAnswer: "Strictly increasing on (−3, 2) ∪ (4, ∞); strictly decreasing on (−∞, −3) ∪ (2, 4)",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-17", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "An open tank with a square base and vertical sides is to be constructed from a metal sheet so as to hold a given quantity of water. Show that the cost of material will be least when the depth of the tank is half of its width.",
    answer: "Cost of material is least when depth = (1/2) × width",
    solutionSteps: ["[1 mark] Let the base side be x and depth y, with volume V = x²y constant, so y = V/x². The cost is least when the area of sheet is least: A = x² + 4xy = x² + 4V/x.", "[1 mark] \\(\\frac{dA}{dx}\\) = 2x − 4V/x² = 0 gives x³ = 2V, so y = V/x² = x/2.", "[1 mark] \\(\\frac{d^{2}A}{dx^{2}}\\) = 2 + 8V/x³ > 0, so the area, and hence the cost, is minimum when y = x/2, i.e. depth is half the width."],
    finalAnswer: "Cost of material is least when depth = (1/2) × width",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
