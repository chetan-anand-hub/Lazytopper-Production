// src/components/testAnalysis/mistakeNotebookPdf.ts
//
// MISTAKE-NOTEBOOK-PDF-1 — make the Mistake notebook PDF report. Imported ONLY by the download button's tap (dynamic import), so
// the report model, the print doc, the Class 10 bank chapters and the PDF engine never reach a page's first load.
// The PDF engine is the graded sheet's own (worksheetPdfExport.renderElementToPdf): same page chrome, same trust footer, same
// text-PDF path with the raster fallback, same progress reporting. No second PDF stack.

import { createElement } from "react";
import type { AnalysedQuestion } from "./testAnalysisModel";
import type { NotebookPdfSource } from "./notebookPdfSource";
import { buildNotebookReport, notebookPdfFilename, type BankContent, type NotebookReport } from "./mistakeNotebookReport";
import { MistakeNotebookPrintDoc } from "./MistakeNotebookPrintDoc";
import { bankChaptersFor, ensureBankChapters, getBankRows } from "../../data/bankChapters/loader";
import { bankRowMeta } from "../../data/bankChapters/bankIdIndex";
import { gradedRunningHeader, renderElementToPdf } from "../worksheet/worksheetPdfExport";
import type { PdfProgressFn } from "../worksheet/pdfExportStatus";

/** Class 10: the notebook questions' own bank rows (question + stored solution), loaded for the chapters they come from. A chapter
 *  that cannot be loaded leaves its entries without a question text (the PDF says no model answer is stored) — never blocks it. */
export async function loadClass10BankContent(rows: readonly AnalysedQuestion[]): Promise<Map<string, BankContent>> {
  const ids = rows.filter((r) => r.miss !== null && r.id).map((r) => String(r.id));
  const topicKeys = ids.map((id) => bankRowMeta(id)?.topicKey ?? null);
  const out = new Map<string, BankContent>();
  if (ids.length === 0) return out;
  try {
    await ensureBankChapters(topicKeys);
    const want = new Set(ids);
    for (const q of getBankRows(bankChaptersFor(topicKeys))) {
      const id = String(q.id);
      if (want.has(id)) out.set(id, { questionText: q.questionText, solutionSteps: q.solutionSteps ?? null, finalAnswer: q.finalAnswer ?? null });
    }
  } catch {
    /* entries keep their grade's model answer, or say none is stored */
  }
  return out;
}

export async function makeNotebookReport(rows: readonly AnalysedQuestion[], source: NotebookPdfSource, now: number): Promise<NotebookReport> {
  const bank = source.classLevel === "10" ? await loadClass10BankContent(rows) : null;
  return buildNotebookReport({ rows, source, bank, now });
}

/** Builds and saves the PDF; `deliver` receives the file (the local download helper). Resolves with the file name. */
export async function exportMistakeNotebookPdf(args: {
  rows: readonly AnalysedQuestion[];
  source: NotebookPdfSource;
  /** The download time (header "Made …", file name); default: now. */
  now?: number;
  onProgress?: PdfProgressFn;
  deliver: (blob: Blob, filename: string) => void | Promise<void>;
}): Promise<string> {
  const now = args.now ?? Date.now();
  const report = await makeNotebookReport(args.rows, args.source, now);
  const filename = notebookPdfFilename(report.classLevel, now, args.source.c12Product);
  return renderElementToPdf(createElement(MistakeNotebookPrintDoc, { report }), filename, {
    runningHeader: gradedRunningHeader([report.productLabel, "Mistake notebook"]),
    lightPages: true,
    trimTail: true,
    textPages: true,
    ...(report.classLevel === "12" ? { mathImages: true } : {}),
    ...(args.onProgress ? { onProgress: args.onProgress } : {}),
    deliver: args.deliver,
  });
}
