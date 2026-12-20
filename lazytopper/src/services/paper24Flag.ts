// src/services/paper24Flag.ts
//
// GRADE-INTERRUPT-1: the build flag of the 24-page paper tray. PAPER-UPLOAD-24-1 (20 Dec 2026): ON BY DEFAULT (production has had
// VITE_PAPER_24_PAGES=1 since 12 Dec); VITE_PAPER_24_PAGES=0 / false / off is the off-switch (8 pages on every surface). Kept apart from uploadLimits.ts, which scripts compile standalone (no import.meta there).
import { MAX_UPLOAD_PAGES, paperUploadPagesFor } from "./uploadLimits";

/** Is the 24-page paper tray on in this build? */
export function paper24PagesOn(): boolean {
  return paperUploadPagesFor(import.meta.env?.VITE_PAPER_24_PAGES) > MAX_UPLOAD_PAGES;
}

/** How many photos a FULL paper's upload tray (Chapter Test, Full Mock, their missing-page upload) takes: 24 when on, else 8. */
export function paperUploadPages(): number {
  return paperUploadPagesFor(import.meta.env?.VITE_PAPER_24_PAGES);
}
