// src/components/upload/PageTray.paper24.test.tsx
//
// GRADE-INTERRUPT-1 §D — a FULL paper's answer sheet is 15-25 pages: the Chapter Test / Full Mock upload tray takes up to 24
// photos (MAX_PAPER_UPLOAD_PAGES); EVERY other surface stays at 8 (MAX_UPLOAD_PAGES, unchanged). Same harness as PageTray.test.tsx.
//
//   pnpm exec vitest run --maxWorkers=1 src/components/upload/PageTray.paper24.test.tsx

import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import PageTray, { usePageTray, type TrayPayload } from "./PageTray";
import {
  LONG_PAPER_PDF_TARGET_BYTES,
  MAX_PAPER_UPLOAD_PAGES,
  MAX_UPLOAD_PAGES,
  PAGES_PDF_TARGET_BYTES,
  REQUEST_BODY_BUDGET_BYTES,
  MAX_UPLOAD_PDF_BYTES,
  NON_FILE_PAYLOAD_ALLOWANCE_BYTES,
  TOO_MANY_PAGES_MESSAGE,
  checkUploadFile,
  pagesPdfTargetFor,
  tooManyPagesMessage,
} from "../../services/uploadLimits";
import type { DecodedPhoto, PreparedPhoto } from "../../services/preparePhoto";
import type { AssembledPdf, PdfPageInput } from "../../services/assemblePagesPdf";

const photo = (name: string) => new File([new Uint8Array(1024)], name, { type: "image/jpeg" });
const decoded = (file: File): DecodedPhoto => ({
  file, source: {} as CanvasImageSource, geometry: { sourceWidth: 4000, sourceHeight: 3000, orientation: 1 }, fileOrientation: 1, release: vi.fn(),
});
const prepared = (file: File): PreparedPhoto => ({
  base64: btoa(`${file.name}|`.padEnd(48, ".")) + "A".repeat(2000), mimeType: "image/jpeg", width: 2000, height: 1500, bytes: 1500, quality: 0.85, passthrough: false,
});
const assembleCalls: Array<{ n: number; maxPages: number | undefined }> = [];
const seams = {
  decode: async (f: File) => decoded(f),
  prepare: async (p: DecodedPhoto) => prepared(p.file),
  thumb: (p: DecodedPhoto) => `data:image/jpeg;base64,T-${p.file.name}`,
  assemble: async (pages: PdfPageInput[], maxPages?: number): Promise<AssembledPdf> => {
    assembleCalls.push({ n: pages.length, maxPages });
    const b64 = btoa("%PDF-1.3 pages");
    return { base64: b64, bytes: atob(b64).length, pageCount: pages.length, pages: [] };
  },
  renderPreview: () => ({ url: "data:image/jpeg;base64,P" }),
  shrink: async (f: File) => f,
};
const payloads: Array<TrayPayload | null> = [];

function Host({ maxPages }: { maxPages?: number }) {
  const tray = usePageTray({
    check: (file) => checkUploadFile(file, "answers"),
    onPayload: (p) => payloads.push(p),
    onError: () => {},
    ...(maxPages !== undefined ? { maxPages } : {}),
    ...seams,
  });
  return (
    <div>
      <input data-testid="host-input" type="file" multiple onChange={(e) => tray.addFiles(e.target.files ? Array.from(e.target.files) : [])} />
      <PageTray tray={tray} />
    </div>
  );
}
function pick(files: File[]) {
  const input = screen.getByTestId("host-input");
  Object.defineProperty(input, "files", { value: files, configurable: true });
  fireEvent.change(input);
}
const photos = (n: number) => Array.from({ length: n }, (_, i) => photo(`p${i + 1}.jpg`));

beforeEach(() => {
  payloads.length = 0;
  assembleCalls.length = 0;
});

describe("GRADE-INTERRUPT-1 §D · the page cap", () => {
  it("constants: 24 for a paper, 8 everywhere else (unchanged)", () => {
    expect(MAX_PAPER_UPLOAD_PAGES).toBe(24);
    expect(MAX_UPLOAD_PAGES).toBe(8);
    expect(TOO_MANY_PAGES_MESSAGE).toBe("That's a lot — check these 8 first, then the rest");
    expect(tooManyPagesMessage()).toBe(TOO_MANY_PAGES_MESSAGE);
    // PAPER-UPLOAD-24-1: a paper is ONE check - its full tray never says "then the rest".
    expect(tooManyPagesMessage(24)).toBe("That's the 24-page limit for one paper — check every answer page is in, then send them all together");
  });

  it("★ a paper tray (maxPages 24) keeps 24 photos and builds ONE PDF of all 24", async () => {
    render(<Host maxPages={MAX_PAPER_UPLOAD_PAGES} />);
    await act(async () => {
      pick(photos(24));
    });
    await waitFor(() => expect(screen.getAllByTestId("page-tray-item")).toHaveLength(24));
    await waitFor(() => expect(payloads.at(-1)?.pageCount).toBe(24));
    expect(assembleCalls.at(-1)).toEqual({ n: 24, maxPages: 24 });
  });

  it("★ a paper tray refuses the 25th with the 24-page line", async () => {
    render(<Host maxPages={MAX_PAPER_UPLOAD_PAGES} />);
    await act(async () => {
      pick(photos(24));
    });
    await waitFor(() => expect(screen.getAllByTestId("page-tray-item")).toHaveLength(24));
    fireEvent.click(screen.getByTestId("page-tray-add"));
    expect(await screen.findByText("That's the 24-page limit for one paper — check every answer page is in, then send them all together")).toBeTruthy();
    expect(screen.getAllByTestId("page-tray-item")).toHaveLength(24);
  });

  it("★ picking 30 at once on a paper tray keeps the first 24 and says so", async () => {
    render(<Host maxPages={MAX_PAPER_UPLOAD_PAGES} />);
    await act(async () => {
      pick(photos(30));
    });
    await waitFor(() => expect(screen.getAllByTestId("page-tray-item")).toHaveLength(24));
    expect(screen.getByText("That's the 24-page limit for one paper — check every answer page is in, then send them all together")).toBeTruthy();
  });

  it("★ every OTHER tray (no maxPages) still stops at 8, with the original line, and assembles with no page-cap argument", async () => {
    render(<Host />);
    await act(async () => {
      pick(photos(24));
    });
    await waitFor(() => expect(screen.getAllByTestId("page-tray-item")).toHaveLength(8));
    expect(screen.getByText(TOO_MANY_PAGES_MESSAGE)).toBeTruthy();
    await waitFor(() => expect(payloads.at(-1)?.pageCount).toBe(8));
    expect(assembleCalls.at(-1)).toEqual({ n: 8, maxPages: undefined });
  });

  it("only the Chapter Test / Full Mock upload panel opts into 24 (and the QR phone page, from its server-validated slot); no other host passes maxPages", () => {
    const root = path.resolve(__dirname, "..", "..");
    const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8");
    expect(read("components/chaptertest/ChapterTestUploadPanel.tsx")).toMatch(/maxPages:\s*paperUploadPages\(\)/);
    // PAPER-UPLOAD-24-1: the QR phone page's tray is sized by the slot the desktop minted (8 unless the server allowed 24).
    expect(read("pages/QrAnswerUploadPage.tsx")).toMatch(/maxPages:\s*slotMaxPages/);
    for (const rel of [
      "components/worksheet/WorksheetGradePanel.tsx",
      "components/question/SolutionChecker.tsx",
      "pages/desktop/DesktopCheckImprovePage.tsx",
      "pages/tutor/TutorPage.tsx",
    ]) {
      expect(read(rel), rel).not.toMatch(/maxPages\s*:/);
    }
  });
});

describe("GRADE-INTERRUPT-1 §D · the assembled PDF stays inside the request budget", () => {
  it("≤ 8 pages keep the 3.2 MB target exactly; a longer paper gets the long-paper target", () => {
    expect(pagesPdfTargetFor(2)).toBe(PAGES_PDF_TARGET_BYTES);
    expect(pagesPdfTargetFor(8)).toBe(PAGES_PDF_TARGET_BYTES);
    expect(pagesPdfTargetFor(9)).toBe(LONG_PAPER_PDF_TARGET_BYTES);
    expect(pagesPdfTargetFor(24)).toBe(LONG_PAPER_PDF_TARGET_BYTES);
  });
  it("★ the long-paper PDF, as base64 plus the questions JSON, fits REQUEST_BODY_BUDGET_BYTES, and is under the PDF guard", () => {
    expect(LONG_PAPER_PDF_TARGET_BYTES).toBeLessThanOrEqual(MAX_UPLOAD_PDF_BYTES);
    expect(Math.ceil(LONG_PAPER_PDF_TARGET_BYTES / 3) * 4 + NON_FILE_PAYLOAD_ALLOWANCE_BYTES).toBeLessThan(REQUEST_BODY_BUDGET_BYTES);
  });
});
