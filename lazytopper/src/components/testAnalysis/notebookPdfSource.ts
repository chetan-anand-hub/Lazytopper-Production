// src/components/testAnalysis/notebookPdfSource.ts
//
// MISTAKE-NOTEBOOK-PDF-1 — what a Mistake notebook hands its "Download my mistake notebook (PDF)" button. Kept tiny (types + one
// index builder, no React, no PDF engine): every surface that renders the notebook imports this; the report model, the print doc
// and the PDF engine load on the tap only (mistakeNotebookPdf.ts).
//
// The grade index is the student's OWN stored grade per notebook row — the same payload the notebook rows were analysed from —
// so the PDF reads each entry's mistake type and model answer off the real graded response, never a re-grade or a guess.

import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import type { SessionPerQuestionPayload, SessionRecord } from "../../services/sessionRecords";
import type { C12Product } from "../../lib/testSeriesC12/c12Catalogue";

/** One graded question's key: the same (paper, sitting, question) the notebook row carries. */
export function notebookGradeKey(worksheetId: string, gradedAt: number, qNumber: number): string {
  return `${worksheetId}|${gradedAt}|${qNumber}`;
}

export type NotebookGradeIndex = ReadonlyMap<string, WorksheetQuestionGrade>;

/**
 * The stored grade of every question of the student's graded records (`gradedAt` read exactly as analyseHistory /
 * analyseC12History read it), plus the paper on screen (`current`, keyed at Number.MAX_SAFE_INTEGER as the panels key it).
 */
export function notebookGradeIndex(
  records: readonly SessionRecord[],
  payloads: readonly SessionPerQuestionPayload[],
  current?: { worksheetId: string; response: WorksheetGradeResponse | null | undefined } | null,
): Map<string, WorksheetQuestionGrade> {
  const byRef = new Map<string, SessionPerQuestionPayload>();
  for (const p of payloads) if (p && typeof p.ref === "string") byRef.set(p.ref, p);
  const out = new Map<string, WorksheetQuestionGrade>();
  const add = (worksheetId: string, gradedAt: number, response: WorksheetGradeResponse | null | undefined) => {
    const results = Array.isArray(response?.results) ? response!.results : [];
    for (const r of results) {
      const k = notebookGradeKey(worksheetId, gradedAt, r.qNumber);
      if (!out.has(k)) out.set(k, r);
    }
  };
  if (current?.worksheetId) add(current.worksheetId, Number.MAX_SAFE_INTEGER, current.response);
  for (const rec of records) {
    const payload = byRef.get(rec.perQuestionRef);
    if (payload?.response) add(String(rec.worksheetId ?? ""), Number(rec.gradedAt) || 0, payload.response);
  }
  return out;
}

/** The Class 10 notebook covers every graded Chapter Test and Full Mock (Test Series papers included). */
export const CLASS10_NOTEBOOK_LABEL = "Class 10 Maths & Science · Chapter Tests and Full Mocks";

/** What the notebook's download button needs besides the rows it already shows. */
export interface NotebookPdfSource {
  classLevel: "10" | "12";
  /** The product line on the report ("Class 10 Pre-Boards Test Series", "Class 12 Chemistry Test Series (043)"). */
  productLabel: string;
  /** Class 12 only: which product the rows belong to (its weakest-chapter rule and paper names). */
  c12Product?: C12Product;
  grades: NotebookGradeIndex;
}
