// DOWNLOAD-AFTER-UPDATE-1: a site update during a test must not leave the student with "try again" on a button that can never work.
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PDF_EXPORT_FAILED_LINE, PDF_EXPORT_FAILED_LINE_DESKTOP, PDF_PAGE_UPDATED_LINE, pdfFailedLineFor, usePdfDownload } from "./pdfExportStatus";

const STALE = new TypeError("Failed to fetch dynamically imported module: https://www.lazytopper.com/assets/worksheetPdfExport-abc123.js");

describe("a PDF that failed because the site was updated", () => {
  it("names the refresh, for every engine's message", () => {
    for (const m of [STALE.message, "error loading dynamically imported module: https://x/assets/a.js", "Importing a module script failed.", "Unable to preload CSS for /assets/a.css"])
      expect(pdfFailedLineFor(new Error(m))).toBe(PDF_PAGE_UPDATED_LINE);
  });
  it("any other failure, or no internet, keeps the ordinary line", () => {
    expect(pdfFailedLineFor(new Error("canvas is too large"))).toBe(PDF_EXPORT_FAILED_LINE);
    expect(pdfFailedLineFor(undefined, PDF_EXPORT_FAILED_LINE_DESKTOP)).toBe(PDF_EXPORT_FAILED_LINE_DESKTOP);
    expect(pdfFailedLineFor(STALE, PDF_EXPORT_FAILED_LINE, false)).toBe(PDF_EXPORT_FAILED_LINE);
  });
  it("the shared download hook shows it", async () => {
    const { result } = renderHook(() => usePdfDownload());
    await act(async () => {
      await result.current.run(() => Promise.reject(STALE));
    });
    expect(result.current.error).toBe(PDF_PAGE_UPDATED_LINE);
  });
});

describe("the PDF makers are fetched before they are needed", () => {
  it("a sitting's warm-up asks for them", async () => {
    const pre = await import("./pdfPreload");
    const spy = vi.spyOn(pre, "preloadPdfEngineIfAllowed").mockImplementation(() => undefined);
    const { SITTING_CHUNKS } = await import("../../lib/sittingWarm");
    const own = SITTING_CHUNKS.filter((l) => /preloadPdfEngineIfAllowed/.test(String(l)));
    expect(own).toHaveLength(1);
    await own[0]();
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
});
