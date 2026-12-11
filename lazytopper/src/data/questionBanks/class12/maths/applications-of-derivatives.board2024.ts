// Class 12 Maths — CBSE board-paper PYQs 2024 (main sets 65/1/1-65/5/3 and compartment 65/S/1-3), chapter: applications-of-derivatives
// C12-BOARD-2024. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); answers checked against the official marking scheme of the set.
// Deduped against the existing .pyq.ts / .board.ts rows; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD2024: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-S-1-36a", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Rate of change of quantities", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A sandbag is dropped from a balloon at a height of 60 metres. When the angle of elevation of the sun is 30°, the position of the sandbag is given by the equation y = 60 − 4.9t², where y is the height of the sandbag above the ground and t is the time in seconds. On the basis of the above information, answer the following questions : (i) Find the relation between x and y, where x is the distance of the shadow at P from the point Q and y is the height of the sandbag above the ground. (ii) After how much time will the sandbag be 35 metres above the ground ? (iii)(a) Find the rate at which the shadow of the sandbag is travelling along the ground when the sandbag is at a height of 35 metres.",
    answer: "(i) x = √3 y (ii) t = 5√10/7 seconds (iii) the shadow travels at 7√30 m/s (\\(\\frac{dx}{dt}\\) = −7√30)",
    solutionSteps: ["[1 mark] (i) tan 30° = y/x, so x = √3 y.", "[1 mark] (ii) 60 − 4.9t² = 35 gives 4.9t² = 25, so t = 5√10/7 seconds.", "[2 marks] (iii)(a) x = √3 y = √3(60 − 4.9t²), so \\(\\frac{dx}{dt}\\) = −9.8√3 t. At t = 5√10/7: \\(\\frac{dx}{dt}\\) = −9.8√3 · 5√10/7 = −7√30 m/s (the shadow moves at 7√30 m/s)."],
    finalAnswer: "(i) x = √3 y (ii) t = 5√10/7 seconds (iii) the shadow travels at 7√30 m/s (\\(\\frac{dx}{dt}\\) = −7√30)",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/S/1",
  },
  { id: "C12M-PYQ-2024-65-S-1-36b", classLevel: "12", subject: "Maths", topicKey: "c12-math-applications-of-derivatives", subtopic: "Rate of change of quantities", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A sandbag is dropped from a balloon at a height of 60 metres. When the angle of elevation of the sun is 30°, the position of the sandbag is given by the equation y = 60 − 4.9t², where y is the height of the sandbag above the ground and t is the time in seconds. On the basis of the above information, answer the following questions : (i) Find the relation between x and y, where x is the distance of the shadow at P from the point Q and y is the height of the sandbag above the ground. (ii) After how much time will the sandbag be 35 metres above the ground ? (iii)(b) How fast is the height of the sandbag decreasing when 2 seconds have elapsed ?",
    answer: "(i) x = √3 y (ii) t = 5√10/7 seconds (iii) the height decreases at 19.6 m/s",
    solutionSteps: ["[1 mark] (i) tan 30° = y/x, so x = √3 y.", "[1 mark] (ii) 60 − 4.9t² = 35 gives 4.9t² = 25, so t = 5√10/7 seconds.", "[2 marks] (iii)(b) \\(\\frac{dy}{dt}\\) = −9.8t = −9.8 × 2 = −19.6 m/s: the height of the sandbag is decreasing at 19.6 m/s."],
    finalAnswer: "(i) x = √3 y (ii) t = 5√10/7 seconds (iii) the height decreases at 19.6 m/s",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/S/1",
  },
];
