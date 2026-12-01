/**
 * PDF-FEEDBACK-1 - the download button's progress text and the shared busy / failure hook used by every graded-sheet download
 * (Quick Practice, history list, Answer Checker, Worksheet). The ResultsScorecard slots: ResultsScorecard.pdfStatus.test.tsx.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { PDF_EXPORT_FAILED_LINE, PDF_EXPORT_FAILED_LINE_DESKTOP, PDF_MAKING_LINE, pdfProgressLabel, usePdfDownload } from "./pdfExportStatus";

afterEach(() => cleanup());

describe("pdfProgressLabel", () => {
  it("names the page being made, 1-based, never past N", () => {
    expect(pdfProgressLabel(0, 12)).toBe("Making your PDF… page 1 of 12");
    expect(pdfProgressLabel(5, 12)).toBe("Making your PDF… page 6 of 12");
    expect(pdfProgressLabel(12, 12)).toBe("Making your PDF… page 12 of 12");
  });
  it("before the page count is known (or junk) it is the plain line", () => {
    expect(pdfProgressLabel(0, 0)).toBe(PDF_MAKING_LINE);
    expect(pdfProgressLabel(Number.NaN, Number.NaN)).toBe(PDF_MAKING_LINE);
  });
});

describe("usePdfDownload", () => {
  it("busy + progress while the job runs, then clear; resolves true", async () => {
    const { result } = renderHook(() => usePdfDownload());
    let report: (d: number, t: number) => void = () => {};
    let finish: () => void = () => {};
    let p!: Promise<boolean>;
    act(() => {
      p = result.current.run((onProgress) => {
        report = onProgress;
        return new Promise<void>((r) => (finish = r));
      });
    });
    expect(result.current.busy).toBe(true);
    expect(result.current.progress).toBe(PDF_MAKING_LINE);
    act(() => report(3, 9));
    expect(result.current.progress).toBe("Making your PDF… page 4 of 9");
    await act(async () => {
      finish();
      expect(await p).toBe(true);
    });
    expect(result.current.busy).toBe(false);
    expect(result.current.progress).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("a failed job shows the honest line (resolves false, never throws); the next tap clears it", async () => {
    const { result } = renderHook(() => usePdfDownload());
    await act(async () => {
      expect(await result.current.run(async () => { throw new Error("pdf_blank_capture"); })).toBe(false);
    });
    expect(result.current.error).toBe(PDF_EXPORT_FAILED_LINE);
    expect(result.current.busy).toBe(false);
    await act(async () => {
      await result.current.run(async () => "ok");
    });
    expect(result.current.error).toBeNull();
  });

  it("a second tap while busy is ignored (no double PDF)", async () => {
    const { result } = renderHook(() => usePdfDownload());
    const job = vi.fn(() => new Promise<void>(() => {}));
    act(() => {
      void result.current.run(job);
    });
    let second!: boolean;
    await act(async () => {
      second = await result.current.run(job);
    });
    expect(second).toBe(false);
    expect(job).toHaveBeenCalledTimes(1);
  });

  it("clearError drops the line", async () => {
    const { result } = renderHook(() => usePdfDownload());
    await act(async () => {
      await result.current.run(async () => { throw new Error("x"); });
    });
    act(() => result.current.clearError());
    expect(result.current.error).toBeNull();
  });

  it("PDF-FEEDBACK-2: a desktop surface's own line (no 'use a laptop')", async () => {
    const { result } = renderHook(() => usePdfDownload(PDF_EXPORT_FAILED_LINE_DESKTOP));
    await act(async () => {
      await result.current.run(async () => { throw new Error("x"); });
    });
    expect(result.current.error).toBe("Couldn't make the PDF on this device. Please try again.");
    expect(result.current.error).not.toMatch(/laptop/);
  });
});
