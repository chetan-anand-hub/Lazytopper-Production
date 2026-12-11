// src/data/class12MathTopicTrends.ts
//
// Class 12 Maths (CBSE 2026-27) Exam Trends data: one entry per chapter, same shape as class10MathTopicTrends.ts
// (weightagePercent, tier, summary, conceptWeightage) plus the Class 12 fields the page needs (subPattern, volatile, evidence).
//
// SOURCE: C12-TRENDS-10Y (11 Dec 2026): exam_trends_10y.json / EXAM_TRENDS_10Y.md, built on the C12-ANALYSIS-TRENDS pipeline
// re-run on trunk d89a50f (after the restore lane #2052). subPattern, conceptWeightage, forms and singlePaperRange come from that
// pipeline's current-pattern papers (2023 onward) and are labelled "current paper pattern" on the page.
//
// WHAT THE DATA REALLY IS
//   * 10 CBSE board exams, 2016-2026 (no exam in 2021, COVID). Each exam's marks on topics outside the 2026-27 syllabus are
//     removed and the rest renormalised to 80; sets are averaged inside a year.
//   * Linear recency weights by exam order: 2016=1 ... 2026=10 (2023-26 carry 62% of the weight).
//   * 2017 is counted from a publisher compilation of that year's board questions (thin: about 3-4 marks off per chapter);
//     2018 rests on one set; 2022 was a 40-mark Term II paper on 6 chapters and enters only as a split inside those chapters.
//   * weightagePercent = 10-exam weighted chapter marks, SCALED INSIDE EACH UNIT to CBSE's 2026-27 unit marks / 80
//     (I 8, II 10, III 35, IV 14, V 5, VI 8), the same rule as Class 10's WEIGHTAGE-1. CBSE publishes marks per UNIT only
//     ("No chapter wise weightage"), so a chapter figure is an estimate from real papers, never a CBSE figure.
//   * No competency-based share is claimed for Class 12 (unconfirmed from CBSE documents).
//
// TIERS: follow the file, with two owner rulings (11 Dec 2026): Matrices stays High-ROI, and Application of Integrals stays
// High-ROI although its 10-exam number is 4.80. Three Dimensional Geometry stays Must-crack. Hand-set, not derived at runtime.
// CONFIDENCE: the file's, capped at "medium" for Probability (syllabus change) and for the three chapters whose restored bank
// rows may still be incomplete (Inverse Trig, Continuity and Differentiability, Application of Integrals).
//
// topicKey and every conceptWeightage key match the Class 12 registry (src/curriculum/class12Maths.ts).

import type { TopicTier } from "./class10MathTopicTrends";

export type Class12TopicTier = TopicTier;
export type EvidenceConfidence = "high" | "medium";
export type Class12ExamYear = "2016" | "2017" | "2018" | "2019" | "2020" | "2022" | "2023" | "2024" | "2025" | "2026";

export interface Class12TopicTrend {
  /** Registry chapter key (src/curriculum/class12Maths.ts). */
  topicKey: string;
  /** Registry chapter title. */
  name: string;
  unit: "I" | "II" | "III" | "IV" | "V" | "VI";
  /** Chapter share of the 80-mark paper, % (unit-scaled, see header). */
  weightagePercent: number;
  tier: Class12TopicTier;
  /** Single papers swing a lot (range >= 8 marks or CV >= 0.35 in the current pattern). */
  volatile: boolean;
  summary: string;
  /** C12 parity: the card's one short description line (Class 10 style); the paper-pattern summary sits in the card's
   *  collapsible detail. Written from the chapter's 2026-27 syllabus concepts (conceptWeightage keys). */
  description: string;
  /** "Expect: ..." the usual question forms in the current paper pattern: a shape, never a specific question. */
  subPattern: string;
  /** Subtopic split inside the chapter (registry subtopic strings, current paper pattern), sums to 100. */
  conceptWeightage: Record<string, number>;
  evidence: {
    /** Recency-weighted (linear 1..10) average chapter marks per exam, in-syllabus, before unit scaling. */
    avgMarks10y: number;
    /** In-syllabus marks per exam on an 80 scale; null where the exam did not assess the chapter (2022 Term II). */
    perYear: Record<Class12ExamYear, number | null>;
    /** % of the (weighted) exams in which the chapter carried 5 or more marks. */
    papersWith5PlusMarksPct: number;
    /** [lowest, highest] marks in a single paper of the current pattern (2023 onward). */
    singlePaperRange: [number, number];
    /** Average count per paper of each question form in the current pattern. */
    formsPerPaper: Record<string, number>;
    confidence: EvidenceConfidence;
    note?: string;
    /** Set where board questions of an owner-ruled type may still be unplaced. */
    bankIncompleteNote?: string;
  };
}

export const CLASS12_TRENDS_EXAM_COUNT = 10;
/** The exams behind every figure, in order (2021: none held). */
export const CLASS12_TRENDS_EXAM_YEARS: readonly Class12ExamYear[] = [
  "2016", "2017", "2018", "2019", "2020", "2022", "2023", "2024", "2025", "2026",
];

/** CBSE 2026-27 unit marks (Class 12 Maths, 80-mark theory). */
export const class12UnitMarks = {
  "I": {
    "name": "Relations and Functions",
    "cbseMarks": 8
  },
  "II": {
    "name": "Algebra",
    "cbseMarks": 10
  },
  "III": {
    "name": "Calculus",
    "cbseMarks": 35
  },
  "IV": {
    "name": "Vectors and Three-Dimensional Geometry",
    "cbseMarks": 14
  },
  "V": {
    "name": "Linear Programming",
    "cbseMarks": 5
  },
  "VI": {
    "name": "Probability",
    "cbseMarks": 8
  }
} as const;

const topics: Record<string, Class12TopicTrend> = {
  "integrals": {
    topicKey: "c12-math-integrals",
    name: "Integrals",
    unit: "III",
    weightagePercent: 11.26,
    tier: "must-crack",
    volatile: false,
    description: "Indefinite integrals by substitution, partial fractions and parts, and definite integrals with their properties.",
    summary: "In the current paper pattern, a paper has on average 2.48 × 3-mark SA, 1.71 × 1-mark MCQ, 0.52 × 5-mark LA.",
    subPattern: "3-mk SA + 1-mk MCQ",
    conceptWeightage: {"Integration by substitution, partial fractions, by parts": 48, "Fundamental Theorem of Calculus (without proof); properties and evaluation of definite integrals": 41, "The listed standard forms (x² ± a², √ forms, ax² + bx + c, (px + q)/…, √(a² ± x²) …)": 11},
    evidence: {
      avgMarks10y: 9.94,
      perYear: {"2016": 9.77, "2017": 9.23, "2018": 12.97, "2019": 13.92, "2020": 7.67, "2022": 23.66, "2023": 11.07, "2024": 9.73, "2025": 7.98, "2026": 8.61},
      papersWith5PlusMarksPct: 96,
      singlePaperRange: [4.71, 11.36],
      formsPerPaper: {"3-mk SA": 2.48, "1-mk MCQ": 1.71, "5-mk LA": 0.52},
      confidence: "high",
      note: "Eased from 11.1 marks in 2023 to 8.6 in 2026, mostly definite integrals, and earlier full exams ran from 7.7 to 13.9. Read the slide as gentle, not a rule. It is still the chapter with the most marks.",
    },
  },
  "applications-of-derivatives": {
    topicKey: "c12-math-applications-of-derivatives",
    name: "Application of Derivatives",
    unit: "III",
    weightagePercent: 10.59,
    tier: "must-crack",
    volatile: true,
    description: "Rate of change, increasing and decreasing functions, and maxima and minima with real-life problems.",
    summary: "In the current paper pattern, a paper has on average 1.38 × 4-mark case study, 1.1 × 2-mark VSA, 1 × 1-mark MCQ.",
    subPattern: "4-mk case study + 2-mk VSA",
    conceptWeightage: {"Maxima and minima (first and second derivative tests), real-life problems": 51, "Rate of change of quantities": 26, "Increasing/decreasing functions": 23},
    evidence: {
      avgMarks10y: 9.35,
      perYear: {"2016": 8.31, "2017": 22.15, "2018": 8.65, "2019": 6.63, "2020": 12.04, "2022": null, "2023": 8.01, "2024": 8.72, "2025": 9.52, "2026": 8.11},
      papersWith5PlusMarksPct: 98,
      singlePaperRange: [5.13, 15.29],
      formsPerPaper: {"4-mk case study": 1.38, "2-mk VSA": 1.1, "1-mk MCQ": 1.0},
      confidence: "high",
    },
  },
  "three-dimensional-geometry": {
    topicKey: "c12-math-three-dimensional-geometry",
    name: "Three Dimensional Geometry",
    unit: "IV",
    weightagePercent: 9.29,
    tier: "must-crack",
    volatile: false,
    description: "Vector and Cartesian equations of a line, angle between lines, skew lines and shortest distance.",
    summary: "In the current paper pattern, a paper has on average 1.43 × 5-mark LA, 1.19 × 1-mark MCQ, 0.57 × 2-mark VSA.",
    subPattern: "5-mk LA + 1-mk MCQ",
    conceptWeightage: {"Cartesian and vector equation of a line; skew lines; shortest distance; angle between two lines": 93, "Direction cosines/ratios of a line joining two points": 7},
    evidence: {
      avgMarks10y: 6.8,
      perYear: {"2016": 2.45, "2017": 6.77, "2018": 4.32, "2019": 5.33, "2020": 5.72, "2022": 7.77, "2023": 9.13, "2024": 7.55, "2025": 7.89, "2026": 7.62},
      papersWith5PlusMarksPct: 82,
      singlePaperRange: [4.8, 10.56],
      formsPerPaper: {"5-mk LA": 1.43, "1-mk MCQ": 1.19, "2-mk VSA": 0.57},
      confidence: "medium",
      note: "Must-crack because of today's syllabus: planes were removed, so CBSE now fills the unit with lines (7.5 to 9.1 marks since 2023, against 2.5 to 6.8 in 2016 to 2020). It is a close call and would drop to High-ROI if old exams counted much more.",
    },
  },
  "continuity-and-differentiability": {
    topicKey: "c12-math-continuity-and-differentiability",
    name: "Continuity and Differentiability",
    unit: "III",
    weightagePercent: 9.2,
    tier: "must-crack",
    volatile: false,
    description: "Continuity, the chain rule, implicit, logarithmic and parametric differentiation, and second derivatives.",
    summary: "In the current paper pattern, a paper has on average 2 × 1-mark MCQ, 1.62 × 2-mark VSA, 0.95 × 3-mark SA.",
    subPattern: "1-mk MCQ + 2-mk VSA",
    conceptWeightage: {"Continuity, differentiability, chain rule, composite functions": 40, "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives": 37, "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions": 23},
    evidence: {
      avgMarks10y: 8.11,
      perYear: {"2016": 10.51, "2017": 4.92, "2018": 10.81, "2019": 10.64, "2020": 9.27, "2022": null, "2023": 6.77, "2024": 7.88, "2025": 7.92, "2026": 7.4},
      papersWith5PlusMarksPct: 93,
      singlePaperRange: [4.08, 10.39],
      formsPerPaper: {"1-mk MCQ": 2.0, "2-mk VSA": 1.62, "3-mk SA": 0.95},
      confidence: "medium",
    },
  },
  "probability": {
    topicKey: "c12-math-probability",
    name: "Probability",
    unit: "VI",
    weightagePercent: 10.0,
    tier: "high-roi",
    volatile: false,
    description: "Conditional probability, the multiplication theorem, independent events, total probability and Bayes' theorem.",
    summary: "In the current paper pattern, a paper has on average 1.29 × 4-mark case study, 0.86 × 1-mark MCQ, 0.86 × 3-mark SA.",
    subPattern: "4-mk case study + 1-mk MCQ",
    conceptWeightage: {"Total probability and Bayes' theorem": 56, "Conditional probability, multiplication theorem, independent events": 44},
    evidence: {
      avgMarks10y: 6.69,
      perYear: {"2016": 7.18, "2017": 3.69, "2018": 6.49, "2019": 9.63, "2020": 6.39, "2022": 16.37, "2023": 5.53, "2024": 5.69, "2025": 5.89, "2026": 7.62},
      papersWith5PlusMarksPct: 81,
      singlePaperRange: [1.11, 8.37],
      formsPerPaper: {"4-mk case study": 1.29, "1-mk MCQ": 0.86, "3-mk SA": 0.86},
      confidence: "medium",
      note: "Random variable, probability distribution and mean left the CBSE syllabus in 2025-26, so marks for them are removed from every exam. The 2026 paper is the first without them (7.6 marks for Probability) and is the best guide.",
    },
  },
  "vectors": {
    topicKey: "c12-math-vectors",
    name: "Vector Algebra",
    unit: "IV",
    weightagePercent: 8.21,
    tier: "high-roi",
    volatile: false,
    description: "Vector basics, addition and section formula, and scalar (dot) and vector (cross) products with their uses.",
    summary: "In the current paper pattern, a paper has on average 2.1 × 1-mark MCQ, 1.48 × 2-mark VSA, 0.43 × 3-mark SA.",
    subPattern: "1-mk MCQ + 2-mk VSA",
    conceptWeightage: {"Scalar (dot) and vector (cross) products: definition, geometry, properties, applications": 61, "Vectors and scalars, magnitude, direction cosines/ratios of a vector, types of vectors, position vector, components": 23, "Addition, scalar multiple, section formula (position vector dividing a segment)": 16},
    evidence: {
      avgMarks10y: 6.01,
      perYear: {"2016": 6.67, "2017": 7.38, "2018": 8.65, "2019": 3.81, "2020": 5.4, "2022": 11.06, "2023": 5.23, "2024": 6.43, "2025": 6.45, "2026": 6.09},
      papersWith5PlusMarksPct: 84,
      singlePaperRange: [3.08, 9.17],
      formsPerPaper: {"1-mk MCQ": 2.1, "2-mk VSA": 1.48, "3-mk SA": 0.43},
      confidence: "medium",
      note: "Stays High-ROI under every recency weighting. It would only reach Must-crack if old exams counted as much as recent ones.",
    },
  },
  "differential-equations": {
    topicKey: "c12-math-differential-equations",
    name: "Differential Equations",
    unit: "III",
    weightagePercent: 6.7,
    tier: "high-roi",
    volatile: false,
    description: "Order and degree, and solving variables-separable, homogeneous and linear first-order equations.",
    summary: "In the current paper pattern, a paper has on average 1.62 × 1-mark MCQ, 1.19 × 3-mark SA, 0.24 × 4-mark case study.",
    subPattern: "1-mk MCQ + 3-mk SA",
    conceptWeightage: {"Variables separable; homogeneous first order first degree": 51, "Linear DEs dy/dx + py = q and dx/dy + px = q": 32, "Definition, order and degree, general and particular solutions": 17},
    evidence: {
      avgMarks10y: 5.91,
      perYear: {"2016": 9.45, "2017": 13.54, "2018": 4.32, "2019": 6.07, "2020": 6.01, "2022": 12.35, "2023": 5.13, "2024": 4.98, "2025": 5.53, "2026": 5.81},
      papersWith5PlusMarksPct: 82,
      singlePaperRange: [2.04, 9.23],
      formsPerPaper: {"1-mk MCQ": 1.62, "3-mk SA": 1.19, "4-mk case study": 0.24},
      confidence: "high",
    },
  },
  "determinants": {
    topicKey: "c12-math-determinants",
    name: "Determinants",
    unit: "II",
    weightagePercent: 6.86,
    tier: "high-roi",
    volatile: false,
    description: "Determinants up to 3 × 3, minors and cofactors, adjoint and inverse, and solving linear systems.",
    summary: "In the current paper pattern, a paper has on average 1.33 × 1-mark MCQ, 1.05 × 5-mark LA, 0.24 × 4-mark case study.",
    subPattern: "1-mk MCQ + 5-mk LA",
    conceptWeightage: {"Consistency of systems; solving 2- or 3-variable systems with unique solution by inverse": 55, "Determinant up to 3 × 3, minors, cofactors": 28, "Adjoint and inverse": 14, "Area of a triangle using determinants": 3},
    evidence: {
      avgMarks10y: 5.19,
      perYear: {"2016": 8.56, "2017": 4.31, "2018": 3.24, "2019": 3.79, "2020": 5.54, "2022": null, "2023": 5.13, "2024": 6.42, "2025": 5.32, "2026": 4.93},
      papersWith5PlusMarksPct: 63,
      singlePaperRange: [1.05, 8.15],
      formsPerPaper: {"1-mk MCQ": 1.33, "5-mk LA": 1.05, "4-mk case study": 0.24},
      confidence: "high",
    },
  },
  "application-of-integrals": {
    topicKey: "c12-math-application-of-integrals",
    name: "Application of Integrals",
    unit: "III",
    weightagePercent: 6.0,
    tier: "high-roi",
    volatile: false,
    description: "Area under simple curves: lines, circles, parabolas and ellipses in standard form.",
    summary: "In the current paper pattern, a paper has on average 0.76 × 5-mark LA, 0.48 × 1-mark MCQ, 0.29 × 4-mark case study.",
    subPattern: "5-mk LA",
    conceptWeightage: {"Area under simple curves: lines, circles, parabolas, ellipses (standard form)": 97, "Area of a region bounded by a curve and a line (e.g. parabola and line)": 3},
    evidence: {
      avgMarks10y: 5.29,
      perYear: {"2016": 3.68, "2017": 0.0, "2018": 6.49, "2019": 6.07, "2020": 6.59, "2022": 8.79, "2023": 5.94, "2024": 5.39, "2025": 5.15, "2026": 5.28},
      papersWith5PlusMarksPct: 84,
      singlePaperRange: [3.33, 9.17],
      formsPerPaper: {"5-mk LA": 0.76, "1-mk MCQ": 0.48, "4-mk case study": 0.29},
      confidence: "medium",
      note: "Its 10-exam figure sits just under 5 marks because some older area questions are no longer in the syllabus and 2017 is thinly covered; since 2023 it has run 5.2 to 5.9 marks a paper. We rank it High-ROI.",
    },
  },
  "linear-programming": {
    topicKey: "c12-math-linear-programming",
    name: "Linear Programming",
    unit: "V",
    weightagePercent: 6.25,
    tier: "high-roi",
    volatile: false,
    description: "Graphical method in two variables: feasible regions and optimal solutions.",
    summary: "In the current paper pattern, a paper has on average 1.29 × 1-mark MCQ, 0.76 × 3-mark SA, 0.24 × 1-mark A-R.",
    subPattern: "1-mk MCQ + 3-mk SA",
    conceptWeightage: {"Terminology, graphical method in two variables, feasible/infeasible regions and solutions, optimal solutions": 100},
    evidence: {
      avgMarks10y: 5.67,
      perYear: {"2016": 8.31, "2017": 4.92, "2018": 6.49, "2019": 7.61, "2020": 6.32, "2022": null, "2023": 5.13, "2024": 5.18, "2025": 5.18, "2026": 5.39},
      papersWith5PlusMarksPct: 96,
      singlePaperRange: [5.0, 6.8],
      formsPerPaper: {"1-mk MCQ": 1.29, "3-mk SA": 0.76, "1-mk A-R": 0.24},
      confidence: "high",
      note: "Real-life word-problem formulation is rare: only 2 of the 94 board LPP questions in the question bank for 2023-26 are word problems. Almost every question already gives the constraints or the feasible region.",
    },
  },
  "relations-and-functions": {
    topicKey: "c12-math-relations-and-functions",
    name: "Relations and Functions",
    unit: "I",
    weightagePercent: 6.85,
    tier: "high-roi",
    volatile: false,
    description: "Reflexive, symmetric, transitive and equivalence relations, and one-one and onto functions.",
    summary: "In the current paper pattern, a paper has on average 0.57 × 5-mark LA, 0.57 × 4-mark case study, 0.52 × 3-mark SA.",
    subPattern: "5-mk LA + 4-mk case study",
    conceptWeightage: {"One-one and onto functions": 54, "Types of relations: reflexive, symmetric, transitive, equivalence": 46},
    evidence: {
      avgMarks10y: 4.65,
      perYear: {"2016": 1.71, "2017": 0.0, "2018": 3.24, "2019": 3.56, "2020": 5.02, "2022": null, "2023": 5.33, "2024": 5.61, "2025": 5.35, "2026": 4.68},
      papersWith5PlusMarksPct: 60,
      singlePaperRange: [3.0, 7.13],
      formsPerPaper: {"5-mk LA": 0.57, "4-mk case study": 0.57, "3-mk SA": 0.52},
      confidence: "high",
    },
  },
  "matrices": {
    topicKey: "c12-math-matrices",
    name: "Matrices",
    unit: "II",
    weightagePercent: 5.64,
    tier: "high-roi",
    volatile: true,
    description: "Types of matrices, operations and their properties, transpose, symmetric and skew-symmetric, and invertible matrices.",
    summary: "In the current paper pattern, a paper has on average 3 × 1-mark MCQ, 0.19 × 5-mark LA, 0.19 × 1-mark A-R.",
    subPattern: "1-mk MCQ",
    conceptWeightage: {"Addition, multiplication, scalar multiplication and simple properties": 46, "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric": 37, "Invertible matrices; uniqueness of inverse": 17},
    evidence: {
      avgMarks10y: 4.27,
      perYear: {"2016": 2.65, "2017": 3.08, "2018": 4.32, "2019": 2.81, "2020": 2.8, "2022": null, "2023": 4.93, "2024": 3.74, "2025": 5.04, "2026": 5.22},
      papersWith5PlusMarksPct: 29,
      singlePaperRange: [2.04, 9.41],
      formsPerPaper: {"1-mk MCQ": 3.0, "5-mk LA": 0.19, "1-mk A-R": 0.19},
      confidence: "high",
      note: "Almost all of it comes as 1-mark MCQs on types, transpose and operations.",
    },
  },
  "inverse-trigonometric-functions": {
    topicKey: "c12-math-inverse-trigonometric-functions",
    name: "Inverse Trigonometric Functions",
    unit: "I",
    weightagePercent: 3.15,
    tier: "good-to-do",
    volatile: false,
    description: "Domain, range and principal value branches of the inverse trigonometric functions, and their graphs.",
    summary: "In the current paper pattern, a paper has on average 1.05 × 2-mark VSA, 0.67 × 1-mark MCQ, 0.29 × 1-mark A-R.",
    subPattern: "2-mk VSA + 1-mk MCQ",
    conceptWeightage: {"Definition, range, domain, principal value branch": 84, "Graphs of inverse trigonometric functions": 12, "Simplifying an inverse trigonometric expression by one substitution (e.g. tan⁻¹(cos x/(1 − sin x)) in simplest form)": 4},
    evidence: {
      avgMarks10y: 2.14,
      perYear: {"2016": 0.73, "2017": 0.0, "2018": 0.0, "2019": 0.13, "2020": 1.24, "2022": null, "2023": 2.67, "2024": 2.68, "2025": 2.76, "2026": 3.25},
      papersWith5PlusMarksPct: 4,
      singlePaperRange: [1.02, 5.0],
      formsPerPaper: {"2-mk VSA": 1.05, "1-mk MCQ": 0.67, "1-mk A-R": 0.29},
      confidence: "medium",
    },
  },
};

export const class12MathTopicTrends = {
  /** Not computed for Class 12: the bank's difficulty tags are extractor judgements, not board data. */
  difficultyDistributionPercent: null,
  marksAllocation: {
    "Section A (18 MCQ + 2 A-R, 1 mark)": 20,
    "Section B (VSA, 2 marks)": 10,
    "Section C (SA, 3 marks)": 18,
    "Section D (LA, 5 marks)": 20,
    "Section E (3 case studies, 4 marks)": 12,
  } as Record<string, number>,
  topics,
} as const;

export type Class12TopicKey = string;

export const class12TopicTrendList: Class12TopicTrend[] = Object.values(class12MathTopicTrends.topics);

/** Expected marks shown on a card: the unit-scaled share of the 80-mark paper. */
export function class12ExpectedMarks(t: Pick<Class12TopicTrend, "weightagePercent">): number {
  return Math.round(t.weightagePercent * 0.8 * 10) / 10;
}
