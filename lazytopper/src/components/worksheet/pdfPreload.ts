// src/components/worksheet/pdfPreload.ts
//
// PDF-LIGHT-1 - fetch the graded-sheet PDF engine (worksheetPdfExport + html2canvas + jsPDF, all lazy chunks) BEFORE the student
// taps "Download", so the tap does not wait on ~200 KB of script - but only where that costs a student nothing:
//   - only once a RESULTS screen is showing (each caller passes `active` = a grade is on screen); never on a landing page;
//   - only when the browser is idle (requestIdleCallback; else a few seconds after);
//   - only on a fast, unmetered connection: navigator.connection says effectiveType "4g" and not saveData. A browser that does not
//     say (Safari, Firefox) counts only on a desktop-class device (a mouse/trackpad: a fine pointer that can hover, the CSS media
//     query - the user agent is never read); a phone that does not say is left alone (owner ruling: low-end phones on slow networks
//     come first).
// The chunks are the same ones the tap loads (dynamic imports), so nothing is fetched twice and nothing joins the entry chunk.
// PDF-TEXT-1 (review): the same moment also fetches the real-text renderer's chunk (pdfTextSheet) and warms the three Inter faces
// most sheets use (400 / 600 / 700, ~56 KB each) into that chunk's cache - only here, on a results screen under the rules above.
// This file holds no PDF code itself.

import { useEffect } from "react";

interface ConnectionLike {
  effectiveType?: string;
  saveData?: boolean;
}
interface NavLike {
  connection?: ConnectionLike;
}

/** Would a prefetch cost this student nothing? `desktopPointer`: (pointer: fine) and (hover: hover). Pure (exported for its test). */
export function pdfPreloadAllowed(nav: NavLike | undefined, desktopPointer: boolean): boolean {
  if (!nav) return false;
  const c = nav.connection;
  if (c && typeof c === "object" && (c.effectiveType !== undefined || c.saveData !== undefined)) {
    return c.saveData !== true && c.effectiveType === "4g";
  }
  // no connection information: a desktop-class device only
  return desktopPointer;
}

let started = false;

/** Fetch the engine's chunks once per page load (a failure is ignored: the tap loads them as before). */
export function preloadPdfEngine(): void {
  if (started) return;
  started = true;
  void Promise.all([
    // through the exporter's own dynamic import of the text renderer: no new import site here, so the build's preload map (which
    // lives in the entry chunk) is unchanged (PERF-3)
    import("./worksheetPdfExport").then((m) => m.preloadPdfText()),
    import("html2canvas"),
    // DOWNLOAD-AFTER-UPDATE-1: the mistake notebook PDF too (its own small chunk)
    import("../testAnalysis/mistakeNotebookPdf"),
    import("jspdf"),
  ]).catch(() => {
    started = false;
  });
}

function desktopPointerNow(): boolean {
  try {
    return typeof window.matchMedia === "function" && window.matchMedia("(pointer: fine) and (hover: hover)").matches;
  } catch {
    return false;
  }
}

/** DOWNLOAD-AFTER-UPDATE-1: the prefetch at the start of a sitting (sittingWarm.ts), under the same network rule. */
export function preloadPdfEngineIfAllowed(): void {
  if (started || typeof window === "undefined") return;
  if (pdfPreloadAllowed(typeof navigator === "undefined" ? undefined : (navigator as unknown as NavLike), desktopPointerNow())) preloadPdfEngine();
}

/** On a results screen (`active`), when the device is idle and the network allows it, fetch the PDF engine once. */
export function usePdfPreload(active: boolean): void {
  useEffect(() => {
    if (!active || started || typeof window === "undefined") return;
    if (!pdfPreloadAllowed(typeof navigator === "undefined" ? undefined : (navigator as unknown as NavLike), desktopPointerNow())) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(() => preloadPdfEngine(), { timeout: 8000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => preloadPdfEngine(), 3000);
    return () => window.clearTimeout(t);
  }, [active]);
}

/** Tests only: forget that a prefetch was started. */
export function resetPdfPreloadForTest(): void {
  started = false;
}
