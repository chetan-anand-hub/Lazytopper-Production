import type { ComponentType, LazyExoticComponent } from "react";

import { lazyWithRetry as lazy } from "../../lib/lazyWithRetry";
import type { Class12SubjectKey } from "../registry";

/**
 * C12 S2 — the Exam Trends page of each Class 12 subject, loaded on demand inside the Class 12 chunk.
 * `/class-12/:subject/exam-trends` is one generic route; a subject serves it only when the registry lists
 * "exam-trends" for it AND it has an entry here (trendsPages.test.ts pins the two together).
 * Maths uses the merged ExamTrendsClass12Maths view (C12-TRENDS-PAGE-1), unchanged. [FU-C12-TRENDS-ROUTE]
 */
export const CLASS12_TRENDS_PAGES: Partial<Record<Class12SubjectKey, LazyExoticComponent<ComponentType>>> = {
  maths: lazy(() => import("../../pages/ExamTrendsClass12Maths")),
};
