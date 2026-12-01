import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";

// PR-E2a.2 FIX 1 — self-test of the real-file PDF export path. Mocks the heavy
// libs (html2canvas + jspdf) and stubs the jsdom canvas (no 2d backend), then
// asserts: (a) CLEAN ISOLATION — html2canvas captures a node that contains ONLY
// the worksheet print-doc (never the app); (b) pagination adds image pages;
// (c) a real file is saved with the right name. Runs in CI/Codespaces vitest.

const saveMock = vi.fn();
const addImageMock = vi.fn();
const addPageMock = vi.fn();
const html2canvasMock = vi.fn();

/** Sentinel app chrome — the CONTROL for "clean isolation". If the capture target ever
 *  widened to the live app tree, this string would be inside it. */
const APP_SENTINEL = "APP-CHROME-SENTINEL";

/**
 * What the capture target looked like AT CAPTURE TIME.
 *
 * `renderElementToPdf` unmounts the React root and removes the offscreen host in its
 * `finally`, so the element handed to html2canvas is empty and detached by the time any
 * assertion runs — inspecting the stored reference afterwards proves nothing about the
 * capture (that timing is what made this suite red). Snapshot the properties while the
 * export is still holding the host.
 */
interface Capture {
  /** The worksheet print-doc was really rendered into the host. */
  hasPrintDoc: boolean;
  /** Nothing BUT the print doc is in the capture target. */
  childCount: number;
  kind: string | null;
  questionCount: string | null;
  /** Isolation controls: the host is not inside the app tree and carries none of it. */
  insideAppTree: boolean;
  containsAppChrome: boolean;
}
const captures: Capture[] = [];

/**
 * The REAL jsPDF surface `worksheetPdfExport.ts` uses: a NAMED `jsPDF` export,
 * constructed with `new jsPDF({orientation,unit,format})`, then `addPage` / `addImage` /
 * `save` plus the footer's setDrawColor / setLineWidth / line / setFont / setFontSize /
 * setTextColor / text. Built by a plain factory (not `vi.fn().mockImplementation`), so
 * the constructor keeps working after `vi.restoreAllMocks()` — a restored `vi.fn()` has
 * no implementation, so `new jsPDF()` returned a bare `{}` and every test after the
 * first died on "pdf.addImage is not a function".
 */
function makePdfStub() {
  return {
    addPage: addPageMock,
    addImage: addImageMock,
    save: saveMock,
    setDrawColor: vi.fn(),
    setLineWidth: vi.fn(),
    line: vi.fn(),
    setFont: vi.fn(),
    setFontSize: vi.fn(),
    setTextColor: vi.fn(),
    setFillColor: vi.fn(),
    rect: vi.fn(),
    text: vi.fn(),
  };
}

vi.mock("jspdf", () => ({
  jsPDF: function jsPDF(this: unknown) {
    return makePdfStub();
  },
}));
vi.mock("html2canvas", () => ({
  default: (el: HTMLElement, ...rest: unknown[]) => {
    const doc = el.querySelector(".lt-wsp");
    captures.push({
      hasPrintDoc: doc !== null,
      childCount: el.childElementCount,
      kind: doc?.getAttribute("data-kind") ?? null,
      questionCount: doc?.getAttribute("data-question-count") ?? null,
      insideAppTree: el.closest("#root") !== null,
      containsAppChrome: (el.textContent ?? "").includes(APP_SENTINEL),
    });
    return html2canvasMock(el, ...rest);
  },
}));

import {
  exportWorksheetPdf,
  pageGeometry,
  planBands,
  scaleToFit,
  captureFits,
  CAPTURE_MAX_AREA,
  CAPTURE_MAX_SIDE,
  PdfBlankCaptureError,
} from "./worksheetPdfExport";
import { planSlices } from "./worksheetPagination";

const ws: PersistedWorksheet = {
  worksheetId: "ws-test",
  createdAt: "2026-06-20T00:00:00Z",
  title: "Real Numbers — Board exam mix",
  subject: "Maths",
  grade: "10",
  sectionFilter: "All sections (A–E)",
  totalMarks: 3,
  questions: [
    { qNumber: 1, id: "q1", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "A", questionText: "Prove 2√5 irrational.", marks: 1 },
    { qNumber: 2, id: "q2", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "C", questionText: "Evaluate a² − b².", marks: 2, solutionSteps: ["factorise"], finalAnswer: "(a−b)(a+b)" },
  ],
};

beforeEach(() => {
  saveMock.mockClear();
  addImageMock.mockClear();
  addPageMock.mockClear();
  captures.length = 0;
  // A live app tree, so "the capture is isolated from the app" is a real assertion
  // and not a vacuous one against an empty document.
  document.body.innerHTML = `<div id="root"><h1>${APP_SENTINEL}</h1></div>`;
  // Tall captured canvas → multiple A4 pages.
  html2canvasMock.mockReset();
  html2canvasMock.mockResolvedValue({ width: 1520, height: 5000, toDataURL: () => "data:image/jpeg;base64,AAA" });
  // jsdom has no real 2d canvas backend — stub the slice canvas methods.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    fillStyle: "",
    fillRect: vi.fn(),
    drawImage: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/jpeg;base64,AAA");
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("exportWorksheetPdf — real file download (Option B)", () => {
  it("captures ONLY the worksheet doc, paginates, and saves a questions PDF", async () => {
    const filename = await exportWorksheetPdf(ws, "questions");

    // Clean isolation: the capture target is a host containing the print-doc only.
    expect(html2canvasMock).toHaveBeenCalledTimes(1);
    expect(captures).toHaveLength(1);
    const [cap] = captures;
    expect(cap.hasPrintDoc).toBe(true);
    // ...and THIS worksheet's doc, in questions form.
    expect(cap.kind).toBe("questions");
    expect(cap.questionCount).toBe(String(ws.questions.length));
    // Nothing else is in the frame: exactly one child (the print doc), no app chrome,
    // and the host is offscreen/outside the live app tree.
    expect(cap.childCount).toBe(1);
    expect(cap.containsAppChrome).toBe(false);
    expect(cap.insideAppTree).toBe(false);

    // Pagination: the 5000px-tall canvas really spans several A4 pages, and one
    // addPage is issued per page AFTER the first.
    const pages = addImageMock.mock.calls.length;
    expect(pages).toBeGreaterThan(1);
    expect(addPageMock).toHaveBeenCalledTimes(pages - 1);

    // A real file is saved with the questions filename.
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(saveMock.mock.calls[0][0]).toMatch(/questions\.pdf$/);
    expect(filename).toMatch(/questions\.pdf$/);
  });

  it("saves the answer-key PDF under its own filename", async () => {
    const filename = await exportWorksheetPdf(ws, "answers");
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(filename).toMatch(/answer-key\.pdf$/);
    // The captured doc is the answer-key variant, not the questions sheet.
    expect(captures[0].kind).toBe("answers");
  });

  it("FIX D — carries the unique CODE in the filename so worksheets don't collide", async () => {
    const a = await exportWorksheetPdf(ws, "questions", "WS-M-RN-03");
    const b = await exportWorksheetPdf(ws, "questions", "WS-M-RN-04");
    // Same topic/title, but the code makes the two downloads distinct (the bug fixed).
    expect(a).toContain("WS-M-RN-03");
    expect(b).toContain("WS-M-RN-04");
    expect(a).not.toBe(b);
    expect(a).toMatch(/questions\.pdf$/);
  });

  it("FIX D — falls back to the code-less name when no code is supplied (never crashes)", async () => {
    const filename = await exportWorksheetPdf(ws, "questions");
    expect(filename).toMatch(/^lazytopper-.*-questions\.pdf$/);
    expect(filename).not.toMatch(/WS-/);
  });

  it("removes the offscreen host after export (no DOM leak)", async () => {
    const before = document.body.childElementCount;
    await exportWorksheetPdf(ws, "questions");
    expect(document.body.childElementCount).toBe(before);
  });
});

// PDF-BANDS-1 (owner, 1 Dec 2026) - a long sheet (a 38-question Full Mock graded sheet) came out with an EMPTY body: the whole
// document was captured in ONE canvas, past the browser's canvas cap (iOS ~16.7M px area; 32,767 px a side), and the browser hands
// back an unpainted canvas without an error. A host 20,000 CSS px tall is ~2.6x past that budget at the 2x raster scale.
describe("PDF-BANDS-1 - a long document is captured in page bands inside the canvas budget", () => {
  const HOST_W = 760;
  const IMG_W = 210 - 12 * 2; // PAGE_W - 2 * MARGIN_X (mm)

  /** Make the offscreen host (and only it) report a laid-out height of `hostH` CSS px; every other box is 0-sized. */
  function hostHeight(hostH: number) {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const isHost = this.getAttribute("aria-hidden") === "true" && this.style.width === `${HOST_W}px`;
      const h = isHost ? hostH : 0;
      return { top: 0, left: 0, right: isHost ? HOST_W : 0, bottom: h, width: isHost ? HOST_W : 0, height: h, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
    });
  }

  /** html2canvas as the real one sizes its canvas: floor(width * scale) x floor(height * scale), height = crop or the host's. */
  function realSizedCanvas(hostH: number, painted = true) {
    html2canvasMock.mockImplementation(async (_el: HTMLElement, o: { scale: number; height?: number }) => {
      const width = Math.floor(HOST_W * o.scale);
      const height = Math.floor((o.height ?? Math.ceil(hostH)) * o.scale);
      return {
        width,
        height,
        toDataURL: () => "data:image/jpeg;base64,AAA",
        // a real canvas: html2canvas paints the white background (alpha 255); a refused one reads back transparent
        getContext: () => ({ getImageData: () => ({ data: new Uint8ClampedArray([255, 255, 255, painted ? 255 : 0]) }) }),
      };
    });
  }

  /** The cuts the single-capture path makes on a full raster of `fullH` px (no atoms in these docs). */
  function plannedPages(fullH: number): number {
    const g = pageGeometry({});
    const pxPerMm = (HOST_W * 2) / IMG_W;
    return planSlices([], fullH, Math.max(1, Math.floor((297 - g.top - g.footerH) * pxPerMm))).length;
  }

  it("never asks html2canvas for more than the area / side budget, and makes one body page per planned slice", async () => {
    hostHeight(20000);
    realSizedCanvas(20000);
    await exportWorksheetPdf(ws, "questions");

    const calls = html2canvasMock.mock.calls as Array<[HTMLElement, { scale: number; y?: number; height?: number }]>;
    expect(calls.length).toBeGreaterThan(1); // banded, not one whole capture
    for (const [, o] of calls) {
      expect(o.height).toBeDefined(); // every body capture is a crop, never the whole 20,000 px host
      const w = Math.floor(HOST_W * o.scale);
      const h = Math.floor((o.height as number) * o.scale);
      expect(w * h).toBeLessThanOrEqual(CAPTURE_MAX_AREA);
      expect(Math.max(w, h)).toBeLessThanOrEqual(CAPTURE_MAX_SIDE);
      expect(o.scale).toBe(2); // whole pages fit at the normal 2x scale: no quality was given up
    }
    // the bands tile the document top to bottom, with no gap and no overlap
    let y = 0;
    for (const [, o] of calls) {
      expect(o.y).toBeCloseTo(y, 6);
      y += o.height as number;
    }
    expect(y).toBeCloseTo(20000, 6);

    const expected = plannedPages(40000);
    expect(expected).toBeGreaterThan(10);
    expect(addImageMock).toHaveBeenCalledTimes(expected);
    expect(addPageMock).toHaveBeenCalledTimes(expected - 1);
    expect(saveMock).toHaveBeenCalledTimes(1);
  });

  it("lays out the long document's pages exactly as the one-capture path would (same page heights)", async () => {
    hostHeight(20000);
    realSizedCanvas(20000);
    await exportWorksheetPdf(ws, "questions");
    const banded = addImageMock.mock.calls.map((c) => c[5] as number);

    // the old path: one 1520 x 40000 raster (what html2canvas returns where the browser allows it), host height unmeasured
    vi.restoreAllMocks();
    addImageMock.mockClear();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/jpeg;base64,AAA");
    html2canvasMock.mockReset();
    html2canvasMock.mockResolvedValue({ width: 1520, height: 40000, toDataURL: () => "data:image/jpeg;base64,AAA" });
    await exportWorksheetPdf(ws, "questions");
    const single = addImageMock.mock.calls.map((c) => c[5] as number);
    expect(banded).toEqual(single);
  });

  it("an ordinary short document is still captured ONCE, whole, with the same page count as before", async () => {
    hostHeight(3000); // 1520 x 6000 = 9.1M px: inside the budget
    realSizedCanvas(3000);
    await exportWorksheetPdf(ws, "questions");
    expect(html2canvasMock).toHaveBeenCalledTimes(1);
    const [, o] = html2canvasMock.mock.calls[0] as [HTMLElement, { y?: number; height?: number }];
    expect(o.y).toBeUndefined();
    expect(o.height).toBeUndefined();
    expect(addImageMock).toHaveBeenCalledTimes(plannedPages(6000));
  });

  it("a band that comes back blank throws a clear error and saves NO PDF", async () => {
    hostHeight(20000);
    realSizedCanvas(20000, false);
    await expect(exportWorksheetPdf(ws, "questions")).rejects.toBeInstanceOf(PdfBlankCaptureError);
    expect(saveMock).not.toHaveBeenCalled();
  });

  it("a 0-sized capture (short document too) throws instead of saving an empty PDF", async () => {
    html2canvasMock.mockResolvedValue({ width: 0, height: 0, toDataURL: () => "data:," });
    await expect(exportWorksheetPdf(ws, "questions")).rejects.toThrow(/pdf_blank_capture/);
    expect(saveMock).not.toHaveBeenCalled();
  });

  it("a page canvas with no 2d context (device out of canvas memory) throws instead of adding an empty page", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    await expect(exportWorksheetPdf(ws, "questions")).rejects.toBeInstanceOf(PdfBlankCaptureError);
    expect(saveMock).not.toHaveBeenCalled();
  });

  it("planBands groups whole pages under the budget and gives an over-budget page a band of its own", () => {
    // 1520 px wide: at most floor(16e6 / 1520) = 10526 px tall per band
    expect(planBands([0, 4000, 8000, 12000, 16000], 1520)).toEqual([
      { from: 0, to: 2 },
      { from: 2, to: 4 },
    ]);
    expect(planBands([0, 30000, 31000], 1520)).toEqual([
      { from: 0, to: 1 },
      { from: 1, to: 2 },
    ]);
  });

  it("scaleToFit lowers the scale of a band that would still exceed the budget, and only then", () => {
    expect(scaleToFit(760, 3000, 2)).toBe(2);
    const s = scaleToFit(760, 15000, 2); // one page taller than the budget allows at 2x
    expect(s).toBeLessThan(2);
    expect(captureFits(760, 15000, s)).toBe(true);
    expect(captureFits(760, 15000, 2)).toBe(false);
  });

  // Live evidence (coordinator, 1 Dec): a student's FM-S-03 graded sheet on desktop Edge was 38 pages, ~40,800 CSS px tall =
  // 81,600 px at 2x, past Chromium's 32,767 px per side; every body page was the same all-white image. Desktop fails too.
  it("a ~42,000 CSS px sheet (a long Full Mock) is captured in bands, every band canvas released after use", async () => {
    hostHeight(42000);
    const made: Array<{ width: number; height: number }> = [];
    html2canvasMock.mockImplementation(async (_el: HTMLElement, o: { scale: number; height?: number }) => {
      const c = {
        width: Math.floor(HOST_W * o.scale),
        height: Math.floor((o.height ?? 42000) * o.scale),
        toDataURL: () => "data:image/jpeg;base64,AAA",
        getContext: () => ({ getImageData: () => ({ data: new Uint8ClampedArray([255, 255, 255, 255]) }) }),
      };
      made.push(c);
      return c;
    });
    await exportWorksheetPdf(ws, "questions");
    const calls = html2canvasMock.mock.calls as Array<[HTMLElement, { scale: number; height?: number }]>;
    expect(calls.length).toBeGreaterThanOrEqual(8); // 84,000 px of raster / at most 10,526 px a band
    for (const [, o] of calls) {
      const h = Math.floor((o.height as number) * o.scale);
      expect(Math.floor(HOST_W * o.scale) * h).toBeLessThanOrEqual(CAPTURE_MAX_AREA);
      expect(h).toBeLessThanOrEqual(CAPTURE_MAX_SIDE);
    }
    expect(addImageMock).toHaveBeenCalledTimes(plannedPages(84000));
    expect(plannedPages(84000)).toBeGreaterThanOrEqual(38);
    // memory: no band raster is left alive once its pages are in the PDF
    for (const c of made) expect([c.width, c.height]).toEqual([0, 0]);
    expect(saveMock).toHaveBeenCalledTimes(1);
  });
});
