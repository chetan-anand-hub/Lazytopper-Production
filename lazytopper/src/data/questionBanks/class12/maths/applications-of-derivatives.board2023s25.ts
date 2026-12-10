// Class 12 Maths — CBSE 2023 board-paper PYQs, series 2 and 5 (sets 65/2/1-3, 65/5/1-3), chapter: applications-of-derivatives
// C12-BOARD-2023-S25. Source: CBSE Class XII Mathematics (041) 2023 official question papers + marking schemes (cbseacademic.nic.in).
// Transcribed from the 200-dpi page images (the papers have no text layer); answers and step marks checked against the marking scheme of the same set.
// One row per distinct question across these six sets and the existing bank; the first set in which it appears keeps the id. ncertRef unset.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2023S25: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2023-65-2-1-22", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Rate of change of quantities", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A particle moves along the curve 3y = ax³ + 1 such that at a point with x-coordinate 1, y-coordinate is changing twice as fast as x-coordinate. Find the value of a.",
    answer: "a = 2",
    solutionSteps: ["[1 mark] Differentiating 3y = ax³ + 1 with respect to x: 3 dy/dx = 3ax².", "[1 mark] At x = 1, dy/dx = 2 (y changes twice as fast as x): 3(2) = 3a(1), so a = 2."],
    finalAnswer: "a = 2",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Engine displacement is the measure of the cylinder volume swept by all the pistons of a piston engine. The cylinder bore in the form of circular cylinder open at the top is to be made from a metal sheet of area 75π cm². Based on the above information, answer the following questions : (i) If the radius of cylinder is r cm and height is h cm, then write the volume V of cylinder in terms of radius r. (ii) Find dV/dr. (iii)(a) Find the radius of cylinder when its volume is maximum.",
    answer: "(i) V = (π/2)(75r − r³) (ii) dV/dr = (π/2)(75 − 3r²) (iii) r = 5 cm",
    solutionSteps: ["[1 mark] (i) r² + 2rh = 75 (open top), so h = (75 − r²)/(2r) and V = πr²h = (π/2)(75r − r³).", "[1 mark] (ii) dV/dr = (π/2)(75 − 3r²).", "[2 marks] (iii)(a) dV/dr = 0 ⟹ r = 5; d²V/dr² = −3πr < 0 at r = 5, so the volume is maximum when r = 5 cm."],
    finalAnswer: "(i) V = (π/2)(75r − r³) (ii) dV/dr = (π/2)(75 − 3r²) (iii) r = 5 cm",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Maxima and minima (first and second derivative tests), real-life problems", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Engine displacement is the measure of the cylinder volume swept by all the pistons of a piston engine. The cylinder bore in the form of circular cylinder open at the top is to be made from a metal sheet of area 75π cm². Based on the above information, answer the following questions : (i) If the radius of cylinder is r cm and height is h cm, then write the volume V of cylinder in terms of radius r. (ii) Find dV/dr. (iii)(b) For maximum volume, h > r. State true or false and justify.",
    answer: "(i) V = (π/2)(75r − r³) (ii) dV/dr = (π/2)(75 − 3r²) (iii) False; h = r = 5",
    solutionSteps: ["[1 mark] (i) r² + 2rh = 75 (open top), so h = (75 − r²)/(2r) and V = πr²h = (π/2)(75r − r³).", "[1 mark] (ii) dV/dr = (π/2)(75 − 3r²).", "[1 mark] (iii)(b) False. Volume is maximum at r = 5 (dV/dr = 0, d²V/dr² < 0).", "[1 mark] Then h = (75 − 25)/10 = 5 = r, so h = r, not h > r."],
    finalAnswer: "(i) V = (π/2)(75r − r³) (ii) dV/dr = (π/2)(75 − 3r²) (iii) False; h = r = 5",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-1-38", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Increasing/decreasing functions", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "The use of electric vehicles will curb air pollution in the long run. The use of electric vehicles is increasing every year and estimated electric vehicles in use at any time t is given by the function V : V(t) = (1/5)t³ − (5/2)t² + 25t − 2, where t represents the time and t = 1, 2, 3, … corresponds to year 2001, 2002, 2003, … respectively. Based on the above information, answer the following questions : (i) Can the above function be used to estimate number of vehicles in the year 2000 ? Justify. (ii) Prove that the function V(t) is an increasing function.",
    answer: "(i) No, V(0) = −2 is negative (ii) V′(t) > 0 for all t",
    solutionSteps: ["[2 marks] (i) The year 2000 corresponds to t = 0 and V(0) = −2; the number of vehicles cannot be negative, so the function cannot be used for the year 2000.", "[2 marks] (ii) V′(t) = (3/5)t² − 5t + 25 = (3/5)(t − 25/6)² + 175/12 > 0 for all t, so V(t) is an increasing function."],
    finalAnswer: "(i) No, V(0) = −2 is negative (ii) V′(t) > 0 for all t",
    isCompetencyBased: true, pyqYear: "2023", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2023-65-2-2-25", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Rate of change of quantities", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If the circumference of circle is increasing at the constant rate, prove that rate of change of area of circle is directly proportional to its radius.",
    answer: "dA/dt = k r (proportional to r)",
    solutionSteps: ["[1 mark] Let C = 2πr with dC/dt = k (constant); then 2π dr/dt = k, so dr/dt = k/(2π).", "[1 mark] A = πr² gives dA/dt = 2πr dr/dt = 2πr · k/(2π) = kr, so the rate of change of area is directly proportional to the radius."],
    finalAnswer: "dA/dt = k r (proportional to r)",
    isCompetencyBased: false, pyqYear: "2023", pyqSet: "65/2/2",
  },
];
