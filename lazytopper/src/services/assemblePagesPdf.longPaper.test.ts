// PAPER-UPLOAD-24-1 (review) — a FULL paper's tray (more than 8 pages) steps below the 1,600 px / q0.4 floor (1,400 px, then
// greyscale) before giving up, and never tells a student sending a whole paper to "try fewer pages".
//
//   pnpm exec vitest run --maxWorkers=1 src/services/assemblePagesPdf.longPaper.test.ts
import { describe, expect, it } from "vitest";
import {
  LONG_PAPER_EXTRA_RUNGS,
  PAGES_TOO_LARGE_MESSAGE,
  PAPER_PAGES_TOO_LARGE_MESSAGE,
  PDF_RUNGS,
  PagesTooLargeError,
  assemblePagesPdf,
  type PdfPageInput,
} from "./assemblePagesPdf";
import { LONG_PAPER_PDF_TARGET_BYTES } from "./uploadLimits";

// A fake page and a fake jsPDF: the assembler's ladder is what is under test (sizes are reported, not drawn).
const page = (i: number): PdfPageInput => ({ base64: "A".repeat(4000), mimeType: "image/png", width: 2000, height: 1500, ...{ i } } as PdfPageInput);
const fakeJsPdf = async () =>
  ({
    jsPDF: class {
      private n = 0;
      addPage() { this.n += 1; }
      addImage() {}
      output() { return new ArrayBuffer(10); }
    },
  }) as unknown as typeof import("jspdf");

/** Bytes per page by (edge, quality, grey): big enough that only `fitsAt` fits a 24-page target. */
function reencoder(fitsAt: (edge: number, q: number, grey: boolean) => boolean) {
  const calls: Array<[number, number, boolean]> = [];
  const fn = async (_p: PdfPageInput, edge: number, q: number, opts?: { grey?: boolean }) => {
    calls.push([edge, q, !!opts?.grey]);
    const per = fitsAt(edge, q, !!opts?.grey) ? Math.floor(LONG_PAPER_PDF_TARGET_BYTES / 30) : LONG_PAPER_PDF_TARGET_BYTES;
    return { base64: "A".repeat(Math.ceil((per * 4) / 3 / 4) * 4), width: edge, height: Math.round(edge * 0.75) };
  };
  return Object.assign(fn, { calls });
}

describe("PAPER-UPLOAD-24-1 · the long paper's extra rungs", () => {
  it("the extra rungs come AFTER the floor and step to 1,400 px, then greyscale", () => {
    expect(LONG_PAPER_EXTRA_RUNGS[0]).toEqual([1400, 0.35]);
    expect(LONG_PAPER_EXTRA_RUNGS.some((r) => r[2] === "grey")).toBe(true);
  });

  it("24 pages that do not fit at the old floor are sent at 1,400 px greyscale", async () => {
    const re = reencoder((edge, _q, grey) => edge === 1400 && grey);
    const out = await assemblePagesPdf(Array.from({ length: 24 }, (_, i) => page(i)), { maxPages: 24, reencode: re, loadJsPdf: fakeJsPdf });
    expect(out.pageCount).toBe(24);
    expect(re.calls.at(-1)).toEqual([1400, 0.35, true]);
  });

  it("a paper that fits nowhere says how to finish - never \"try fewer pages\"", async () => {
    const re = reencoder(() => false);
    const err = await assemblePagesPdf(Array.from({ length: 24 }, (_, i) => page(i)), { maxPages: 24, reencode: re, loadJsPdf: fakeJsPdf }).catch((e) => e);
    expect(err).toBeInstanceOf(PagesTooLargeError);
    expect(err.message).toBe(PAPER_PAGES_TOO_LARGE_MESSAGE);
    expect(err.message).not.toMatch(/fewer pages/);
  });

  it("an 8-page tray is unchanged: the old ladder only, the old message", async () => {
    const re = reencoder(() => false);
    const err = await assemblePagesPdf(Array.from({ length: 8 }, (_, i) => page(i)), { reencode: re, loadJsPdf: fakeJsPdf }).catch((e) => e);
    expect(err.message).toBe(PAGES_TOO_LARGE_MESSAGE);
    expect(re.calls.every(([edge]) => edge >= 1600)).toBe(true);
    expect(re.calls.length).toBe(8 * PDF_RUNGS.length);
  });
});
