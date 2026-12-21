// src/components/worksheet/pdfExportStatus.ts
//
// PDF-FEEDBACK-1 — what a student SEES while a graded-sheet PDF is made, and when it cannot be made. Kept apart from
// worksheetPdfExport.ts (which pulls in html2canvas / jsPDF / the print docs and is loaded on the tap) so a page can show these
// lines without importing the PDF engine: this file is a few hundred bytes and imports React only.

import { useCallback, useRef, useState } from "react";
import { isChunkLoadError } from "../../lib/lazyWithRetry";

/** Student-facing line for a PDF that could not be made (PDF-BANDS-1; every graded-sheet download since PDF-FEEDBACK-1). */
export const PDF_EXPORT_FAILED_LINE = "Couldn't make the PDF on this device. Please try again or use a laptop.";

/** PDF-FEEDBACK-2 (review): the same line for a student who is ALREADY on a laptop / desktop - "use a laptop" would be no help. */
export const PDF_EXPORT_FAILED_LINE_DESKTOP = "Couldn't make the PDF on this device. Please try again.";

/**
 * DOWNLOAD-AFTER-UPDATE-1 (21 Dec 2026): the site was updated while this tab was open, so the PDF maker's file for THIS page version is no
 * longer served. Trying again can never work in this tab; a refresh always does, and the result is stored in My results.
 */
export const PDF_PAGE_UPDATED_LINE = "LazyTopper was updated while this page was open. Refresh the page, then download again. Your result is saved in My results.";

/** The line for a failed PDF: the refresh line when a file of this page version could not be loaded, else `fallback`. PURE. */
export function pdfFailedLineFor(error: unknown, fallback: string = PDF_EXPORT_FAILED_LINE, online: boolean = typeof navigator === "undefined" || navigator.onLine !== false): string {
  const stale = isChunkLoadError(error) || /Unable to preload CSS/i.test(String((error as { message?: unknown } | null)?.message ?? ""));
  return stale && online ? PDF_PAGE_UPDATED_LINE : fallback;
}

/** Shown on the download button from the tap until the first page is ready (the page count is not known yet). */
export const PDF_MAKING_LINE = "Making your PDF…";

/** `done` pages of `total` are in the file. Called with (0, total) once the page count is known, then after every page.
 *  DOWNLOAD-ROBUST-1: `phase` "figures" = `done` of `total` figures / diagrams prepared BEFORE the pages are drawn (a long Class 12
 *  sheet spent ~60 s here showing a frozen "page 1 of 22"). */
export type PdfProgressFn = (done: number, total: number, phase?: "figures") => void;

/** DOWNLOAD-ROBUST-1: added to the label once a PDF has taken this long, so a slow device never looks frozen. */
export const PDF_SLOW_AFTER_MS = 15_000;
export const PDF_SLOW_SUFFIX = " · long papers take up to a minute — keep this tab open";

/**
 * The button text while the PDF is made: "Making your PDF… page X of N", X being the page being made now (1-based, never past
 * N). Before the page count is known (total 0) it is the plain "Making your PDF…".
 */
export function pdfProgressLabel(done: number, total: number, phase?: "figures"): string {
  const n = Math.floor(Number(total));
  if (!(n > 0)) return PDF_MAKING_LINE;
  if (phase === "figures") {
    const f = Math.min(n, Math.max(0, Math.floor(Number(done) || 0)));
    return `${PDF_MAKING_LINE} preparing figures ${f} of ${n}`;
  }
  const x = Math.min(n, Math.max(1, Math.floor(Number(done) || 0) + 1));
  return `${PDF_MAKING_LINE} page ${x} of ${n}`;
}

/**
 * DOWNLOAD-ROBUST-1 - how far along a progress label is, 0..1, for the bar under a busy download button (figures are the first
 * 30%, pages the rest); null when the label carries no count ("Making your PDF…"). Reads the label this file writes. PURE.
 */
export function pdfProgressFraction(label: string | null | undefined): number | null {
  const t = String(label ?? "");
  const fig = /preparing figures (\d+) of (\d+)/.exec(t);
  if (fig) return Number(fig[2]) > 0 ? Math.min(1, Number(fig[1]) / Number(fig[2])) * 0.3 : null;
  const pg = /page (\d+) of (\d+)/.exec(t);
  if (pg && Number(pg[2]) > 0) return 0.3 + 0.7 * Math.min(1, Math.max(0, Number(pg[1]) - 1) / Number(pg[2]));
  return null;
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
    // DOWNLOAD-ROBUST-1: past PDF_SLOW_AFTER_MS the label says so (never a frozen-looking button on a slow device).
    let slow = false;
    let last = PDF_MAKING_LINE;
    const slowTimer = setTimeout(() => {
      slow = true;
      setProgress(last + PDF_SLOW_SUFFIX);
    }, PDF_SLOW_AFTER_MS);
    try {
      await job((done, total, phase) => {
        last = pdfProgressLabel(done, total, phase);
        setProgress(slow ? last + PDF_SLOW_SUFFIX : last);
      });
      return true;
    } catch (error) {
      setError(pdfFailedLineFor(error, failedLine));
      return false;
    } finally {
      clearTimeout(slowTimer);
      busyRef.current = false;
      setBusy(false);
      setProgress(null);
    }
  }, [failedLine]);
  const clearError = useCallback(() => setError(null), []);
  return { busy, progress, error, run, clearError };
}
