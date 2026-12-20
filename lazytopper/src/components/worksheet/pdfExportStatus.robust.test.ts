// DOWNLOAD-ROBUST-1 — the graded-sheet download never looks frozen (incident 20 Dec 2026: "page 1 of 22" for ~60 s while the figures
// of a long Class 12 sheet were prepared).
//
//   pnpm exec vitest run --maxWorkers=1 src/components/worksheet/pdfExportStatus.robust.test.ts
import { describe, expect, it } from "vitest";
import { PDF_MAKING_LINE, pdfProgressFraction, pdfProgressLabel } from "./pdfExportStatus";

describe("progress: figures, then pages, with a bar fraction", () => {
  it("the figures phase has its own count", () => {
    expect(pdfProgressLabel(0, 40, "figures")).toBe(`${PDF_MAKING_LINE} preparing figures 0 of 40`);
    expect(pdfProgressLabel(17, 40, "figures")).toBe(`${PDF_MAKING_LINE} preparing figures 17 of 40`);
    expect(pdfProgressLabel(99, 40, "figures")).toBe(`${PDF_MAKING_LINE} preparing figures 40 of 40`);
  });
  it("pages are unchanged", () => {
    expect(pdfProgressLabel(0, 22)).toBe(`${PDF_MAKING_LINE} page 1 of 22`);
    expect(pdfProgressLabel(0, 0)).toBe(PDF_MAKING_LINE);
  });
  it("the bar moves through figures (0-30%) then pages (30-100%), and is absent without a count", () => {
    expect(pdfProgressFraction(PDF_MAKING_LINE)).toBeNull();
    expect(pdfProgressFraction(null)).toBeNull();
    expect(pdfProgressFraction(pdfProgressLabel(0, 40, "figures"))).toBe(0);
    expect(pdfProgressFraction(pdfProgressLabel(20, 40, "figures"))).toBeCloseTo(0.15);
    expect(pdfProgressFraction(pdfProgressLabel(0, 22))).toBeCloseTo(0.3);
    expect(pdfProgressFraction(pdfProgressLabel(21, 22))).toBeCloseTo(0.3 + 0.7 * (21 / 22));
    expect(pdfProgressFraction(`${pdfProgressLabel(10, 22)} · long papers take up to a minute — keep this tab open`)).toBeCloseTo(0.3 + 0.7 * (10 / 22));
  });
});
