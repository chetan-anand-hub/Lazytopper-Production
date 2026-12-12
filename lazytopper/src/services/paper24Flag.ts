// src/services/paper24Flag.ts
//
// GRADE-INTERRUPT-1: the build flag of the 24-page paper tray. SHIPS DARK: only VITE_PAPER_24_PAGES=1 (exactly "1") turns it on; unset =
// the 8-page tray on every surface. Kept apart from uploadLimits.ts, which scripts compile standalone (no import.meta there).
import { paperUploadPagesFor } from "./uploadLimits";

/** Is the 24-page paper tray on in this build? */
export function paper24PagesOn(): boolean {
  return import.meta.env?.VITE_PAPER_24_PAGES === "1";
}

/** How many photos a FULL paper's upload tray (Chapter Test, Full Mock, their missing-page upload) takes: 24 when on, else 8. */
export function paperUploadPages(): number {
  return paperUploadPagesFor(import.meta.env?.VITE_PAPER_24_PAGES);
}
