/**
 * PDF-FEEDBACK-1 - (B) every graded-sheet export reports its progress, page by page, so the download button can say
 * "Making your PDF… page X of N"; (C) a several-paper (pack) file captures each set through the SAME banded capture as a single
 * paper, so a long set never comes out blank; and the error paths of both. html2canvas / jsPDF are mocked (scaffold as
 * worksheetPdfExport.test.ts, PDF-BANDS-1).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import type { WorksheetGradeResponse } from "../../ai/aiClient";

const saveMock = vi.fn();
const addImageMock = vi.fn();
const addPageMock = vi.fn();
const html2canvasMock = vi.fn();

vi.mock("jspdf", () => ({
  jsPDF: function jsPDF(this: unknown) {
    return {
      addPage: addPageMock,
      addImage: addImageMock,
      save: saveMock,
      setDrawColor: vi.fn(), setLineWidth: vi.fn(), line: vi.fn(), setFont: vi.fn(), setFontSize: vi.fn(), setTextColor: vi.fn(),
      setFillColor: vi.fn(), rect: vi.fn(), roundedRect: vi.fn(), text: vi.fn(), getTextWidth: () => 10, setProperties: vi.fn(),
    };
  },
}));
vi.mock("html2canvas", () => ({ default: (el: HTMLElement, ...rest: unknown[]) => html2canvasMock(el, ...rest) }));
vi.mock("./paperQr", () => ({
  PAPER_QR_MM: 18,
  buildPaperQrMatrix: async () => [[true]],
  drawPaperQr: () => {},
}));

import {
  exportWorksheetPdf,
  exportGradedWorksheetPdf,
  exportGradedCheckImprovePdf,
  exportWorksheetSetsPdf,
  PdfBlankCaptureError,
  CAPTURE_MAX_AREA,
  CAPTURE_MAX_SIDE,
  PDF_EXPORT_FAILED_LINE,
} from "./worksheetPdfExport";
import { PDF_EXPORT_FAILED_LINE as STATUS_LINE } from "./pdfExportStatus";

const HOST_W = 760;

const ws: PersistedWorksheet = {
  worksheetId: "ws-progress",
  createdAt: "2026-12-01T00:00:00Z",
  title: "Real Numbers",
  subject: "Maths",
  grade: "10",
  sectionFilter: "All sections (A–E)",
  totalMarks: 3,
  questions: [
    { qNumber: 1, id: "q1", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "A", questionText: "Prove 2√5 irrational.", marks: 1 },
    { qNumber: 2, id: "q2", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "C", questionText: "Evaluate a² − b².", marks: 2, solutionSteps: ["factorise"], finalAnswer: "(a−b)(a+b)" },
  ],
};
const response: WorksheetGradeResponse = {
  ok: true,
  results: [{ qNumber: 2, couldNotRead: false, totalMarks: 2, marksAwarded: 1 } as WorksheetGradeResponse["results"][number]],
  totalQuestions: 2,
  gradedCount: 1,
  pendingCount: 0,
  gradedMarksAwarded: 1,
  gradedMarksTotal: 2,
} as WorksheetGradeResponse;

/** Make every offscreen host (and only it) report a laid-out height of `hostH` CSS px. */
function hostHeight(hostH: number) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const isHost = this.getAttribute("aria-hidden") === "true" && this.style.width === `${HOST_W}px`;
    const h = isHost ? hostH : 0;
    return { top: 0, left: 0, right: isHost ? HOST_W : 0, bottom: h, width: isHost ? HOST_W : 0, height: h, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
  });
}
/** html2canvas as the real one sizes its canvas; `painted` false = the browser refused it (transparent). */
function realSizedCanvas(hostH: number, painted = true) {
  const made: Array<{ width: number; height: number }> = [];
  html2canvasMock.mockImplementation(async (_el: HTMLElement, o: { scale: number; height?: number }) => {
    const c = {
      width: Math.floor(HOST_W * o.scale),
      height: Math.floor((o.height ?? Math.ceil(hostH)) * o.scale),
      toDataURL: () => "data:image/jpeg;base64,AAA",
      getContext: () => ({ getImageData: () => ({ data: new Uint8ClampedArray([255, 255, 255, painted ? 255 : 0]) }) }),
    };
    made.push(c);
    return c;
  });
  return made;
}

beforeEach(() => {
  saveMock.mockClear();
  addImageMock.mockClear();
  addPageMock.mockClear();
  html2canvasMock.mockReset();
  // a FRESH canvas per capture, as the real html2canvas returns (a released raster must not be handed out again)
  html2canvasMock.mockImplementation(async () => ({ width: 1520, height: 5000, toDataURL: () => "data:image/jpeg;base64,AAA" }));
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/jpeg;base64,AAA");
  vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** (0, N) first, then 1..N in order, N = the body pages in the file. */
function expectPageProgress(calls: Array<[number, number]>, pages: number) {
  expect(pages).toBeGreaterThan(0);
  expect(calls[0]).toEqual([0, pages]);
  expect(calls.slice(1)).toEqual(Array.from({ length: pages }, (_, i) => [i + 1, pages]));
}

describe("PDF-FEEDBACK-1 (B) - progress callbacks", () => {
  it("the shared line has ONE home (pdfExportStatus) and is re-exported unchanged", () => {
    expect(PDF_EXPORT_FAILED_LINE).toBe(STATUS_LINE);
    expect(STATUS_LINE).toBe("Couldn't make the PDF on this device. Please try again or use a laptop.");
  });

  it("graded worksheet sheet (Worksheet / Chapter Test / Full Mock / Quick Practice): (0,N) then every page, N = pages in the file", async () => {
    const calls: Array<[number, number]> = [];
    await exportGradedWorksheetPdf({ ws, response, name: "T", code: "CT-M-RN-01", coaching: "c", onProgress: (d, t) => calls.push([d, t]) });
    expectPageProgress(calls, addImageMock.mock.calls.length);
    expect(saveMock).toHaveBeenCalledTimes(1);
  });

  it("a LONG banded sheet (~40,000 CSS px, 38-question mock) reports every page across every band", async () => {
    hostHeight(40000);
    realSizedCanvas(40000);
    const calls: Array<[number, number]> = [];
    await exportGradedWorksheetPdf({ ws, response, name: "FM", code: "FM-M-01", coaching: "c", onProgress: (d, t) => calls.push([d, t]) });
    expect(html2canvasMock.mock.calls.length).toBeGreaterThan(1); // banded
    expect(addImageMock.mock.calls.length).toBeGreaterThanOrEqual(30);
    expectPageProgress(calls, addImageMock.mock.calls.length);
  });

  it("Answer Checker graded sheet: exportGradedCheckImprovePdf(props, { onProgress })", async () => {
    const calls: Array<[number, number]> = [];
    await exportGradedCheckImprovePdf(
      { code: "CI-M-RN-01", name: "Answer Checker", questions: [{ qNumber: 1, questionText: "x", totalMarks: 2, marksAwarded: 1 }], gradedMarksAwarded: 1, gradedMarksTotal: 2, pendingCount: 0, coaching: "c" },
      { onProgress: (d, t) => calls.push([d, t]) },
    );
    expectPageProgress(calls, addImageMock.mock.calls.length);
  });

  it("exportWorksheetPdf (question paper / solution key) reports progress too", async () => {
    const calls: Array<[number, number]> = [];
    await exportWorksheetPdf(ws, "answers", "WS-M-RN-01", { onProgress: (d, t) => calls.push([d, t]) });
    expectPageProgress(calls, addImageMock.mock.calls.length);
  });

  it("a progress listener that throws never stops the PDF", async () => {
    await exportGradedWorksheetPdf({ ws, response, name: "T", code: "CT-1", coaching: "c", onProgress: () => { throw new Error("listener"); } });
    expect(saveMock).toHaveBeenCalledTimes(1);
  });

  it("no listener -> unchanged (existing callers pass nothing)", async () => {
    await exportGradedWorksheetPdf({ ws, response, name: "T", code: "CT-1", coaching: "c" });
    expect(saveMock).toHaveBeenCalledTimes(1);
  });

  it("a failed capture reports no page past the failure and saves nothing (the caller then shows the honest line)", async () => {
    hostHeight(40000);
    let n = 0;
    html2canvasMock.mockImplementation(async (_el: HTMLElement, o: { scale: number; height?: number }) => {
      n += 1;
      const painted = n < 3; // the THIRD band comes back blank
      return {
        width: Math.floor(HOST_W * o.scale),
        height: Math.floor((o.height ?? 40000) * o.scale),
        toDataURL: () => "data:image/jpeg;base64,AAA",
        getContext: () => ({ getImageData: () => ({ data: new Uint8ClampedArray([255, 255, 255, painted ? 255 : 0]) }) }),
      };
    });
    const calls: Array<[number, number]> = [];
    await expect(
      exportGradedWorksheetPdf({ ws, response, name: "FM", code: "FM-1", coaching: "c", onProgress: (d, t) => calls.push([d, t]) }),
    ).rejects.toBeInstanceOf(PdfBlankCaptureError);
    expect(saveMock).not.toHaveBeenCalled();
    const total = calls[0][1];
    expect(calls[calls.length - 1][0]).toBeLessThan(total); // stopped part-way: never claimed the file was finished
  });
});

describe("PDF-FEEDBACK-1 (C) - a several-paper (pack) file captures each set in bands", () => {
  const sets = [1, 2].map((n) => ({ code: `PK-M-RN-CBQ${n}`, ws: { ...ws, worksheetId: `set-${n}`, title: `Set ${n}` } }));

  it("a LONG set (~20,000 CSS px) is never captured whole: every capture is a crop inside the canvas budget", async () => {
    hostHeight(20000);
    const made = realSizedCanvas(20000);
    await exportWorksheetSetsPdf(sets, "questions", { filename: "f.pdf", rasterScale: 2 });
    const calls = html2canvasMock.mock.calls as Array<[HTMLElement, { scale: number; y?: number; height?: number }]>;
    expect(calls.length).toBeGreaterThan(2); // more than one capture per set
    for (const [, o] of calls) {
      expect(o.height).toBeDefined();
      const w = Math.floor(HOST_W * o.scale);
      const h = Math.floor((o.height as number) * o.scale);
      expect(w * h).toBeLessThanOrEqual(CAPTURE_MAX_AREA);
      expect(Math.max(w, h)).toBeLessThanOrEqual(CAPTURE_MAX_SIDE);
    }
    // each set's bands tile it top to bottom
    let y = 0;
    let setsSeen = 0;
    for (const [, o] of calls) {
      if (o.y === 0) {
        if (setsSeen > 0) expect(y).toBeCloseTo(20000, 6);
        setsSeen += 1;
        y = 0;
      }
      expect(o.y).toBeCloseTo(y, 6);
      y += o.height as number;
    }
    expect(setsSeen).toBe(2);
    expect(y).toBeCloseTo(20000, 6);
    for (const c of made) expect([c.width, c.height]).toEqual([0, 0]); // every band released
    expect(saveMock).toHaveBeenCalledTimes(1);
  });

  it("a long set lays out the SAME pages as the one-capture path would (same page heights)", async () => {
    hostHeight(20000);
    realSizedCanvas(20000);
    await exportWorksheetSetsPdf(sets.slice(0, 1), "questions", { filename: "f.pdf", rasterScale: 2 });
    const banded = addImageMock.mock.calls.map((c) => c[5] as number);

    vi.restoreAllMocks();
    addImageMock.mockClear();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/jpeg;base64,AAA");
    html2canvasMock.mockReset();
    html2canvasMock.mockResolvedValue({ width: 1520, height: 40000, toDataURL: () => "data:image/jpeg;base64,AAA" });
    await exportWorksheetSetsPdf(sets.slice(0, 1), "questions", { filename: "f.pdf", rasterScale: 2 });
    expect(banded).toEqual(addImageMock.mock.calls.map((c) => c[5] as number));
  });

  it("a short set is still captured ONCE, whole (unchanged)", async () => {
    hostHeight(3000);
    realSizedCanvas(3000);
    await exportWorksheetSetsPdf(sets.slice(0, 1), "questions", { filename: "f.pdf" });
    expect(html2canvasMock).toHaveBeenCalledTimes(1);
    expect((html2canvasMock.mock.calls[0][1] as { height?: number }).height).toBeUndefined();
  });

  it("a blank band in a set throws PdfBlankCaptureError and saves NO file (was: an empty page saved)", async () => {
    hostHeight(20000);
    realSizedCanvas(20000, false);
    await expect(exportWorksheetSetsPdf(sets, "questions", { filename: "f.pdf" })).rejects.toBeInstanceOf(PdfBlankCaptureError);
    expect(saveMock).not.toHaveBeenCalled();
  });

  it("a page canvas with no 2d context throws instead of saving an empty page (was: silently blank)", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    await expect(exportWorksheetSetsPdf(sets, "questions", { filename: "f.pdf" })).rejects.toBeInstanceOf(PdfBlankCaptureError);
    expect(saveMock).not.toHaveBeenCalled();
  });

  it("a page JPEG that failed to encode (\"data:,\") throws instead of saving", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:,");
    await expect(exportWorksheetSetsPdf(sets, "questions", { filename: "f.pdf" })).rejects.toBeInstanceOf(PdfBlankCaptureError);
    expect(saveMock).not.toHaveBeenCalled();
  });

  it("the set-level progress (Preparing… set k of n) is unchanged", async () => {
    const calls: Array<[number, number]> = [];
    await exportWorksheetSetsPdf(sets, "questions", { filename: "f.pdf", onProgress: (k, n) => calls.push([k, n]) });
    expect(calls).toEqual([[1, 2], [2, 2]]);
  });
});
