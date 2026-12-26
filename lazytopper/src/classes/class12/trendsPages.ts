import type { ComponentType, LazyExoticComponent } from "react";

import { lazyWithRetry as lazy } from "../../lib/lazyWithRetry";
import type { ExamTrendsClass12MathsProps } from "../../pages/ExamTrendsClass12Maths";

/**
 * C12 S2 — the Exam Trends view of each Class 12 subject (or subject paper), loaded on demand inside the Class 12
 * chunk. Keyed "<subject>" or "<subject>/<paper>". A subject/paper with no entry here shows an honest "coming soon"
 * Exam Trends page.
 * Standard Mathematics uses the merged ExamTrendsClass12Maths view (C12-TRENDS-PAGE-1). [FU-C12-TRENDS-ROUTE]
 */
export const CLASS12_TRENDS_PAGES: Readonly<Record<string, LazyExoticComponent<ComponentType<ExamTrendsClass12MathsProps>>>> = {
  "maths/standard": lazy(() => import("../../pages/ExamTrendsClass12Maths")),
  // C12-AMATH-TRENDS-1: Applied Mathematics (241), computed from its four full board papers (2023-2026).
  "maths/applied": lazy(() => import("../../pages/ExamTrendsClass12AppliedMaths")),
  // CHIPS-2027-1: Chemistry (043) has one paper: /class-12/chemistry/exam-trends (Class12SubjectExamTrends). Physics / Biology: add here.
  chemistry: lazy(() => import("../../pages/ExamTrendsClass12Chemistry")),
  // PHYS-LAUNCH-1: Physics (042), one paper: /class-12/physics/exam-trends (registry serves it only with VITE_C12_PHYS=1).
  physics: lazy(() => import("../../pages/ExamTrendsClass12Physics")),
};

export function trendsKey(subject: string, paper?: string | null): string {
  return paper ? `${subject}/${paper}` : subject;
}
