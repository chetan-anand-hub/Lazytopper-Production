// Raster source figures for CLASS 12 MATHS board-paper PYQs (C12-PYQ-BANK-1) — id-keyed, same entry shape as
// mathsFigureVisuals.ts. Assets live under public/figures/c12-maths/<chapter>/<rowId>.webp; the crop manifest
// (public/figures/c12-maths/crop-manifest.json) records source PDF, page, crop box and sha256 per asset and is
// pinned by class12MathsFigureVisuals.test.ts.
//
// WIRING: getFiguresForQuestion() in visualConceptRegistry.ts concatenates only MATHS_FIGURE_VISUALS and
// SCIENCE_FIGURE_VISUALS. Class 12 figures are NOT served until that function also spreads this array
// (a one-line edit at visualConceptRegistry.ts:360-362, deliberately outside this lane). Use
// getClass12FiguresForQuestion() below until then.
import type { VisualConcept } from "../visualConceptRegistry";

export const CLASS12_MATHS_FIGURE_VISUALS: VisualConcept[] = [
  { id: "maths-c12-application-of-integrals-fig-c12m-pyq-2025-17", title: "Source figure", chapter: "Application of Integrals", subject: "maths", filePath: "/figures/c12-maths/application-of-integrals/C12M-PYQ-2025-17.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2025-17" },
  { id: "maths-c12-application-of-integrals-fig-c12m-pyq-2026-38a-case", title: "Source figure", chapter: "Application of Integrals", subject: "maths", filePath: "/figures/c12-maths/application-of-integrals/C12M-PYQ-2026-38-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2026-38a" },
  { id: "maths-c12-application-of-integrals-fig-c12m-pyq-2026-38b-case", title: "Source figure", chapter: "Application of Integrals", subject: "maths", filePath: "/figures/c12-maths/application-of-integrals/C12M-PYQ-2026-38-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2026-38b" },
  { id: "maths-c12-applications-of-derivatives-fig-c12m-pyq-2023-37a-case", title: "Source figure", chapter: "Application of Derivatives", subject: "maths", filePath: "/figures/c12-maths/applications-of-derivatives/C12M-PYQ-2023-37-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2023-37a" },
  { id: "maths-c12-applications-of-derivatives-fig-c12m-pyq-2023-37b-case", title: "Source figure", chapter: "Application of Derivatives", subject: "maths", filePath: "/figures/c12-maths/applications-of-derivatives/C12M-PYQ-2023-37-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2023-37b" },
  { id: "maths-c12-applications-of-derivatives-fig-c12m-pyq-2024-36a-case", title: "Source figure", chapter: "Application of Derivatives", subject: "maths", filePath: "/figures/c12-maths/applications-of-derivatives/C12M-PYQ-2024-36-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2024-36a" },
  { id: "maths-c12-applications-of-derivatives-fig-c12m-pyq-2024-36b-case", title: "Source figure", chapter: "Application of Derivatives", subject: "maths", filePath: "/figures/c12-maths/applications-of-derivatives/C12M-PYQ-2024-36-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2024-36b" },
  { id: "maths-c12-applications-of-derivatives-fig-c12m-pyq-2025-36a-case", title: "Source figure", chapter: "Application of Derivatives", subject: "maths", filePath: "/figures/c12-maths/applications-of-derivatives/C12M-PYQ-2025-36-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2025-36a" },
  { id: "maths-c12-applications-of-derivatives-fig-c12m-pyq-2025-36b-case", title: "Source figure", chapter: "Application of Derivatives", subject: "maths", filePath: "/figures/c12-maths/applications-of-derivatives/C12M-PYQ-2025-36-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2025-36b" },
  { id: "maths-c12-applications-of-derivatives-fig-c12m-pyq-2026-22-case", title: "Source figure", chapter: "Application of Derivatives", subject: "maths", filePath: "/figures/c12-maths/applications-of-derivatives/C12M-PYQ-2026-22-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2026-22" },
  { id: "maths-c12-applications-of-derivatives-fig-c12m-pyq-2026-36a-case", title: "Source figure", chapter: "Application of Derivatives", subject: "maths", filePath: "/figures/c12-maths/applications-of-derivatives/C12M-PYQ-2026-36-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2026-36a" },
  { id: "maths-c12-applications-of-derivatives-fig-c12m-pyq-2026-36b-case", title: "Source figure", chapter: "Application of Derivatives", subject: "maths", filePath: "/figures/c12-maths/applications-of-derivatives/C12M-PYQ-2026-36-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2026-36b" },
  { id: "maths-c12-continuity-and-differentiability-fig-c12m-pyq-2023-38-case", title: "Source figure", chapter: "Continuity and Differentiability", subject: "maths", filePath: "/figures/c12-maths/continuity-and-differentiability/C12M-PYQ-2023-38-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2023-38" },
  { id: "maths-c12-inverse-trigonometric-functions-fig-c12m-pyq-2024-38a", title: "Source figure", chapter: "Inverse Trigonometric Functions", subject: "maths", filePath: "/figures/c12-maths/inverse-trigonometric-functions/C12M-PYQ-2024-38a.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2024-38a" },
  { id: "maths-c12-inverse-trigonometric-functions-fig-c12m-pyq-2024-38b", title: "Source figure", chapter: "Inverse Trigonometric Functions", subject: "maths", filePath: "/figures/c12-maths/inverse-trigonometric-functions/C12M-PYQ-2024-38b.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2024-38b" },
  { id: "maths-c12-inverse-trigonometric-functions-fig-c12m-pyq-2025-18", title: "Source figure", chapter: "Inverse Trigonometric Functions", subject: "maths", filePath: "/figures/c12-maths/inverse-trigonometric-functions/C12M-PYQ-2025-18.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2025-18" },
  { id: "maths-c12-linear-programming-fig-c12m-pyq-2026-17", title: "Source figure", chapter: "Linear Programming", subject: "maths", filePath: "/figures/c12-maths/linear-programming/C12M-PYQ-2026-17.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2026-17" },
  { id: "maths-c12-probability-fig-c12m-pyq-2023-36a-case", title: "Source figure", chapter: "Probability", subject: "maths", filePath: "/figures/c12-maths/probability/C12M-PYQ-2023-36-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2023-36a" },
  { id: "maths-c12-probability-fig-c12m-pyq-2023-36b-case", title: "Source figure", chapter: "Probability", subject: "maths", filePath: "/figures/c12-maths/probability/C12M-PYQ-2023-36-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2023-36b" },
  { id: "maths-c12-probability-fig-c12m-pyq-2023-36a", title: "Source figure", chapter: "Probability", subject: "maths", filePath: "/figures/c12-maths/probability/C12M-PYQ-2023-36a.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2023-36a" },
  { id: "maths-c12-probability-fig-c12m-pyq-2023-36b", title: "Source figure", chapter: "Probability", subject: "maths", filePath: "/figures/c12-maths/probability/C12M-PYQ-2023-36b.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2023-36b" },
  { id: "maths-c12-probability-fig-c12m-pyq-2024-37-case", title: "Source figure", chapter: "Probability", subject: "maths", filePath: "/figures/c12-maths/probability/C12M-PYQ-2024-37-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2024-37" },
  { id: "maths-c12-probability-fig-c12m-pyq-2025-38-case", title: "Source figure", chapter: "Probability", subject: "maths", filePath: "/figures/c12-maths/probability/C12M-PYQ-2025-38-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2025-38" },
  { id: "maths-c12-probability-fig-c12m-pyq-2026-37a-case", title: "Source figure", chapter: "Probability", subject: "maths", filePath: "/figures/c12-maths/probability/C12M-PYQ-2026-37-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2026-37a" },
  { id: "maths-c12-probability-fig-c12m-pyq-2026-37b-case", title: "Source figure", chapter: "Probability", subject: "maths", filePath: "/figures/c12-maths/probability/C12M-PYQ-2026-37-case.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2026-37b" },
  { id: "maths-c12-vectors-fig-c12m-pyq-2023-23a", title: "Source figure", chapter: "Vector Algebra", subject: "maths", filePath: "/figures/c12-maths/vectors/C12M-PYQ-2023-23a.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2023-23a" },
  { id: "maths-c12-vectors-fig-c12m-pyq-2024-25", title: "Source figure", chapter: "Vector Algebra", subject: "maths", filePath: "/figures/c12-maths/vectors/C12M-PYQ-2024-25.webp", keywords: [], isInteractive: false, questionId: "C12M-PYQ-2024-25" },
];

/** Class 12 counterpart of getFiguresForQuestion(): exact, id-keyed, never heuristic. */
export function getClass12FiguresForQuestion(questionId: string | undefined | null): VisualConcept[] {
  if (!questionId) return [];
  return CLASS12_MATHS_FIGURE_VISUALS.filter((f) => f.questionId === questionId);
}
