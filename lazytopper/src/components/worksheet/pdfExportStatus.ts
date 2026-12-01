// src/components/worksheet/pdfExportStatus.ts
//
// PDF-FEEDBACK-1 — what a student SEES while a graded-sheet PDF is made, and when it cannot be made. Kept apart from
// worksheetPdfExport.ts (which pulls in html2canvas / jsPDF / the print docs and is loaded on the tap) so a page can show these
// lines without importing the PDF engine: this file is a few hundred bytes and imports React only.

import { useCallback, useRef, useState } from "react";

/** Student-facing line for a PDF that could not be made (PDF-BANDS-1; every graded-sheet download since PDF-FEEDBACK-1). */
export const PDF_EXPORT_FAILED_LINE = "Couldn't make the PDF on this device. Please try again or use a laptop.";

/** PDF-FEEDBACK-2 (review): the same line for a student who is ALREADY on a laptop / desktop - "use a laptop" would be no help. */
export const PDF_EXPORT_FAILED_LINE_DESKTOP = "Couldn't make the PDF on this device. Please try again.";

/** Shown on the download button from the tap until the first page is ready (the page count is not known yet). */
export const PDF_MAKING_LINE = "Making your PDF…";

/** `done` pages of `total` are in the file. Called with (0, total) once the page count is known, then after every page. */
export type PdfProgressFn = (done: number, total: number) => void;

/**
 * The button text while the PDF is made: "Making your PDF… page X of N", X being the page being made now (1-based, never past
 * N). Before the page count is known (total 0) it is the plain "Making your PDF…".
 */
export function pdfProgressLabel(done: number, total: number): string {
  const n = Math.floor(Number(total));
  if (!(n > 0)) return PDF_MAKING_LINE;
  const x = Math.min(n, Math.max(1, Math.floor(Number(done) || 0) + 1));
  return `${PDF_MAKING_LINE} page ${x} of ${n}`;
}

export interface PdfDownloadState {
  /** True from the tap until the job settles: the button is disabled (no double tap). */
  busy: boolean;
  /** The button text while busy ("Making your PDF… page X of N"), else null. */
  progress: string | null;
  /** PDF_EXPORT_FAILED_LINE after a failed job, until the next tap; else null. */
  error: string | null;
  /** Runs `job` once (a tap while busy is ignored). Resolves true when the PDF was saved, false when it failed or was ignored. */
  run: (job: (onProgress: PdfProgressFn) => Promise<unknown>) => Promise<boolean>;
  /** Drops the failure line (e.g. when the result on screen is replaced). */
  clearError: () => void;
}

/** One graded-sheet download: busy flag, progress text and the honest failure line. Never throws. `failedLine` is the line shown
 *  on a failure (default PDF_EXPORT_FAILED_LINE; a desktop surface passes PDF_EXPORT_FAILED_LINE_DESKTOP). */
export function usePdfDownload(failedLine: string = PDF_EXPORT_FAILED_LINE): PdfDownloadState {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busyRef = useRef(false);
  const run = useCallback(async (job: (onProgress: PdfProgressFn) => Promise<unknown>): Promise<boolean> => {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    setProgress(PDF_MAKING_LINE);
    try {
      await job((done, total) => setProgress(pdfProgressLabel(done, total)));
      return true;
    } catch {
      setError(failedLine);
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
      setProgress(null);
    }
  }, [failedLine]);
  const clearError = useCallback(() => setError(null), []);
  return { busy, progress, error, run, clearError };
}
