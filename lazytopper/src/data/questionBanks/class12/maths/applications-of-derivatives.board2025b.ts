// Class 12 Maths — CBSE board-paper PYQs 2025 (lane B: sets 65/2/2, 65/2/3, 65/4/2, 65/4/3, 65/5/1-3), chapter: applications-of-derivatives
// Source: CBSE Class XII Mathematics (041) 2025 question papers + marking schemes (cbse.gov.in). Transcribed from 200-dpi page images;
// answers and step marks checked against each set's marking scheme. Notation as in the .pyq.ts files. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2025B: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2025-65-4-2-25", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the local maxima and local minima of the function f(x) = (8/3)x³ − 12x² + 18x + 5.",
    answer: "No local maxima or local minima (x = 3/2 is a point of inflexion)",
    solutionSteps: ["[0.5 mark] f′(x) = 8x² − 24x + 18.", "[0.5 mark] f′(x) = 2(4x² − 12x + 9) = 2(2x − 3)².", "[0.5 mark] For critical points f′(x) = 0, so 2(2x − 3)² = 0 and x = 3/2.", "[0.5 mark] f′(x) does not change sign as x crosses 3/2 from left to right, so f has no local maxima or local minima."],
    finalAnswer: "No local maxima or local minima (x = 3/2 is a point of inflexion)",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/2",
  },
  { id: "C12M-PYQ-2025-65-4-3-25", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Rate of change of quantities", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A cylindrical water container has developed a leak at the bottom. The water is leaking at the rate of 5 cm³/s from the leak. If the radius of the container is 15 cm, find the rate at which the height of water is decreasing inside the container, when the height of water is 2 metres.",
    answer: "1/(45π) cm/s",
    solutionSteps: ["[0.5 mark] Let V, r, h be the volume, radius and height. dV/dt = −5 cm³/s and V = πr²h = π(15)²h = 225πh.", "[1 mark] dV/dt = 225π dh/dt, so −5 = 225π dh/dt.", "[0.5 mark] dh/dt = −5/(225π) = −1/(45π). The height of water is decreasing at the rate of 1/(45π) cm/s (independent of the height)."],
    finalAnswer: "1/(45π) cm/s",
    isCompetencyBased: false, pyqYear: "2025", pyqSet: "65/4/3",
  },
];
