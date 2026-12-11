// Class 12 Maths — CBSE board-paper PYQs 2018 (regular paper, set 65/1), chapter: vectors
// C12-BOARD-2018. Source: CBSE Class XII Mathematics (041) 2018 official question paper (65/1) + marking scheme. Transcribed from page images; every answer checked against the marking scheme and recomputed.
// 2018 pattern mapping: 2-mark -> Section B; 4-mark -> 3-mark Section C (marking-scheme steps merged to fit; no marks invented; value-based sub-parts dropped); 6-mark -> 5-mark Section D (steps merged). Syllabus-banned items and 1-mark non-MCQ items were not extracted.
// Notation as the existing 65/1/1 rows. ncertRef unset.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_VECTORS_BOARD2018: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2018-65-1-11", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "If θ is the angle between two vectors \\(\\hat{\\imath} - 2\\hat{\\jmath} + 3\\hat{k}\\) and \\(3\\hat{\\imath} - 2\\hat{\\jmath} + \\hat{k}\\), find sin θ.",
    answer: "2√6/7",
    solutionSteps: ["[1 mark] \\((\\hat{\\imath} - 2\\hat{\\jmath} + 3\\hat{k}) \\times (3\\hat{\\imath} - 2\\hat{\\jmath} + \\hat{k}) = 4\\hat{\\imath} + 8\\hat{\\jmath} + 4\\hat{k}\\), of magnitude 4√6; each vector has magnitude √14.", "[1 mark] sin θ = \\(|\\vec{a} \\times \\vec{b}|/(|\\vec{a}||\\vec{b}|)\\) = 4√6/14 = 2√6/7."],
    finalAnswer: "2√6/7",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
  { id: "C12M-PYQ-2018-65-1-20", classLevel: "12", subject: "Maths", topicKey: "c12-math-vectors", subtopic: "Scalar (dot) and vector (cross) products: definition, geometry, properties, applications", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Let \\(\\vec{a} = 4\\hat{\\imath} + 5\\hat{\\jmath} - \\hat{k}, \\vec{b} = \\hat{\\imath} - 4\\hat{\\jmath} + 5\\hat{k}\\) and \\(\\vec{c} = 3\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}\\). Find a vector \\(\\vec{d}\\) which is perpendicular to both \\(\\vec{c}\\) and \\(\\vec{b}\\) and \\(\\vec{d} \\cdot \\vec{a}\\) = 21.",
    answer: "\\(\\vec{d} = -(1/3)\\hat{\\imath} + (16/3)\\hat{\\jmath} + (13/3)\\hat{k}\\)",
    solutionSteps: ["[1 mark] \\(\\vec{d}\\) is parallel to \\(\\vec{c} \\times \\vec{b} = \\hat{\\imath} - 16\\hat{\\jmath} - 13\\hat{k}\\), so \\(\\vec{d} = \\lambda (\\hat{\\imath} - 16\\hat{\\jmath} - 13\\hat{k})\\).", "[1 mark] \\(\\vec{d} \\cdot \\vec{a}\\) = 21 gives 4λ − 80λ + 13λ = 21, so λ = −1/3.", "[1 mark] \\(\\vec{d} = -(1/3)\\hat{\\imath} + (16/3)\\hat{\\jmath} + (13/3)\\hat{k}\\)."],
    finalAnswer: "\\(\\vec{d} = -(1/3)\\hat{\\imath} + (16/3)\\hat{\\jmath} + (13/3)\\hat{k}\\)",
    isCompetencyBased: false, pyqYear: "2018", pyqSet: "65/1",
  },
];
