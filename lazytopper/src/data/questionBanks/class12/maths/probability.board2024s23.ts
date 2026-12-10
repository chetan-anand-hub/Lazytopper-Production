// Class 12 Maths — CBSE board-paper PYQs 2024, series 2-3, chapter: probability
// C12-BOARD-2024-S23. Source: CBSE Class XII Mathematics (041) official question papers + marking schemes (cbse.gov.in); transcribed from 200-dpi page images, answers checked against the official marking scheme of the set.
// Deduped set by set and against every existing .pyq.ts / .board*.ts row and the open s123/s45 branches; one row per distinct question, first set keeps the id. ncertRef unset. pyqSet = first set in which the question appears.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_BOARD2024S23: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2024-65-2-1-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Applying",
    questionText: "Let E be an event of a sample space S of an experiment, then P(S | E) =",
    options: ["P(S ∩ E)", "P(E)", "1", "0"],
    answer: "1",
    solutionSteps: ["[1 mark] P(S | E) = P(S ∩ E)/P(E) = P(E)/P(E) = 1. Correct option: (C)."],
    finalAnswer: "1",
    isCompetencyBased: false, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-38a", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Airplanes are by far the safest mode of transportation when the number of transported passengers are measured against personal injuries and fatality totals. [Figure: a grid of transport icons (bus, motorcycle, tram, taxi, train, helicopter, auto-rickshaw, van, aeroplane) and a cartoon aeroplane.] Previous records state that the probability of an airplane crash is 0·00001%. Further, there are 95% chances that there will be survivors after a plane crash. Assume that in case of no crash, all travellers survive. Let E₁ be the event that there is a plane crash and E₂ be the event that there is no crash. Let A be the event that passengers survive after the journey. On the basis of the above information, answer the following questions : (i) Find the probability that the airplane will not crash. (ii) Find P(A | E₁) + P(A | E₂). (iii)(a) Find P(A).",
    answer: "(i) 0·9999999 (ii) 195/100 (iii) 999999995/1000000000",
    solutionSteps: ["[1 mark] (i) P(E₂) = 1 − 0·0000001 = 0·9999999.", "[1 mark] (ii) P(A | E₁) + P(A | E₂) = 95/100 + 1 = 195/100.", "[1 mark] (iii)(a) P(A) = P(E₁)P(A | E₁) + P(E₂)P(A | E₂).", "[1 mark] = (1/10⁷)(95/100) + (9999999/10⁷)(1) = 999999995/1000000000."],
    finalAnswer: "(i) 0·9999999 (ii) 195/100 (iii) 999999995/1000000000",
    requiresDiagram: true, diagramDescription: "Transport icons (bus, motorcycle, tram, taxi, train, helicopter, auto-rickshaw, van, aeroplane) and a cartoon aeroplane, printed with the case study.",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/2/1",
  },
  { id: "C12M-PYQ-2024-65-2-1-38b", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Airplanes are by far the safest mode of transportation when the number of transported passengers are measured against personal injuries and fatality totals. [Figure: a grid of transport icons (bus, motorcycle, tram, taxi, train, helicopter, auto-rickshaw, van, aeroplane) and a cartoon aeroplane.] Previous records state that the probability of an airplane crash is 0·00001%. Further, there are 95% chances that there will be survivors after a plane crash. Assume that in case of no crash, all travellers survive. Let E₁ be the event that there is a plane crash and E₂ be the event that there is no crash. Let A be the event that passengers survive after the journey. On the basis of the above information, answer the following questions : (i) Find the probability that the airplane will not crash. (ii) Find P(A | E₁) + P(A | E₂). (iii)(b) Find P(E₂ | A).",
    answer: "(i) 0·9999999 (ii) 195/100 (iii) 999999900/999999995",
    solutionSteps: ["[1 mark] (i) P(E₂) = 1 − 0·0000001 = 0·9999999.", "[1 mark] (ii) P(A | E₁) + P(A | E₂) = 95/100 + 1 = 195/100.", "[1 mark] (iii)(b) P(E₂ | A) = P(E₂)P(A | E₂)/[P(E₁)P(A | E₁) + P(E₂)P(A | E₂)].", "[1 mark] = (9999999/10⁷)/(999999995/10⁹) = 999999900/999999995."],
    finalAnswer: "(i) 0·9999999 (ii) 195/100 (iii) 999999900/999999995",
    requiresDiagram: true, diagramDescription: "Transport icons (bus, motorcycle, tram, taxi, train, helicopter, auto-rickshaw, van, aeroplane) and a cartoon aeroplane, printed with the case study.",
    isCompetencyBased: true, pyqYear: "2024", pyqSet: "65/2/1",
  },
];
