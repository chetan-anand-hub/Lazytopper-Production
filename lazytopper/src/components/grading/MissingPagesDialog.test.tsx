// src/components/grading/MissingPagesDialog.test.tsx
//
// GRADE-INTERRUPT-1 (follow-up (a)) — the dialog for questions an interrupted check never marked takes SEVERAL pages through the
// page tray, up to the HOST SURFACE'S own cap, and sends them as ONE request (one assembled PDF). The one-photo dialog is
// untouched and is still what a list WITHOUT interrupted questions opens.
//
//   pnpm exec vitest run --maxWorkers=1 src/components/grading/MissingPagesDialog.test.tsx

import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import MissingPagesDialog from "./MissingPagesDialog";
import MissingPageUploadDialog from "./MissingPageUploadDialog";
import { MAX_UPLOAD_PAGES } from "../../services/uploadLimits";
import { INTERRUPTED_DIALOG_TITLE, INTERRUPTED_FREE_LINE, MISSING_PAGE_DIALOG_SUB, MISSING_PAGE_DIALOG_TITLE, interruptedBoxLine } from "../../lib/missingPage";
import { ADD_PAGES_USES_CHECK_LINE } from "../../lib/notFoundNotAttempted";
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
const trayOptions = {
  decode: async (f: File) => decoded(f),
  prepare: async (p: DecodedPhoto) => prepared(p.file),
  thumb: (p: DecodedPhoto) => `data:image/jpeg;base64,T-${p.file.name}`,
  assemble: async (pages: PdfPageInput[], maxPages?: number): Promise<AssembledPdf> => {
    assembleCalls.push({ n: pages.length, maxPages });
    const b64 = btoa(`%PDF-1.3 ${pages.length} pages`);
    return { base64: b64, bytes: atob(b64).length, pageCount: pages.length, pages: [] };
  },
  renderPreview: () => ({ url: "data:image/jpeg;base64,P" }),
  shrink: async (f: File) => f,
};
const LINES = [interruptedBoxLine([6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18])];
const photos = (n: number) => Array.from({ length: n }, (_, i) => photo(`p${i + 1}.jpg`));
function pick(files: File[]) {
  const input = screen.getByTestId("missing-pages-file");
  Object.defineProperty(input, "files", { value: files, configurable: true });
  fireEvent.change(input);
}
const base = { lines: LINES, busy: false, error: null, onClose: () => {} };

beforeEach(() => {
  assembleCalls.length = 0;
});

describe("GRADE-INTERRUPT-1 · the several-page dialog", () => {
  it("★ a 3-page re-upload of 13 interrupted rows is ONE request: three photos, one assembled PDF, one onSubmit", async () => {
    const onSubmit = vi.fn();
    render(<MissingPagesDialog {...base} maxPages={24} onSubmit={onSubmit} trayOptions={trayOptions} />);
    expect(screen.getByTestId("missing-page-line").textContent).toBe(LINES[0]);
    expect((screen.getByTestId("missing-pages-send") as HTMLButtonElement).disabled).toBe(true); // nothing to send yet
    await act(async () => {
      pick(photos(3));
    });
    await waitFor(() => expect(screen.getAllByTestId("page-tray-item")).toHaveLength(3));
    await waitFor(() => expect((screen.getByTestId("missing-pages-send") as HTMLButtonElement).disabled).toBe(false));
    expect(assembleCalls.at(-1)).toEqual({ n: 3, maxPages: 24 }); // the cap rides along; the PDF target still follows the page COUNT (3.2 MB up to 8 pages)
    fireEvent.click(screen.getByTestId("missing-pages-send"));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const sent = onSubmit.mock.calls[0][0];
    expect(sent.imageMimeType).toBe("application/pdf");
    expect(atob(sent.imageBase64)).toBe("%PDF-1.3 3 pages");
  });

  it("★ it takes the host surface's own cap: 8 where the surface's tray is 8, 24 where it is 24", async () => {
    const { unmount } = render(<MissingPagesDialog {...base} maxPages={MAX_UPLOAD_PAGES} onSubmit={vi.fn()} trayOptions={trayOptions} />);
    await act(async () => {
      pick(photos(12));
    });
    await waitFor(() => expect(screen.getAllByTestId("page-tray-item")).toHaveLength(8));
    expect(screen.getByText("That's a lot — check these 8 first, then the rest")).toBeTruthy();
    unmount();
    render(<MissingPagesDialog {...base} maxPages={24} onSubmit={vi.fn()} trayOptions={trayOptions} />);
    await act(async () => {
      pick(photos(24));
    });
    await waitFor(() => expect(screen.getAllByTestId("page-tray-item")).toHaveLength(24));
    await waitFor(() => expect(assembleCalls.at(-1)).toEqual({ n: 24, maxPages: 24 }));
  });

  it("(c) says what the server will do: the host's line is shown as given, and 'Marking…' blocks a second send", async () => {
    const onSubmit = vi.fn();
    const { rerender } = render(<MissingPagesDialog {...base} maxPages={8} usesCheckLine={INTERRUPTED_FREE_LINE} onSubmit={onSubmit} trayOptions={trayOptions} />);
    expect(screen.getByTestId("missing-page-uses-check").textContent).toBe("This does not use one of this paper's checks.");
    rerender(<MissingPagesDialog {...base} maxPages={8} usesCheckLine={ADD_PAGES_USES_CHECK_LINE} onSubmit={onSubmit} trayOptions={trayOptions} />);
    expect(screen.getByTestId("missing-page-uses-check").textContent).toBe("It uses one of this paper's checks.");
    await act(async () => {
      pick(photos(2));
    });
    await waitFor(() => expect((screen.getByTestId("missing-pages-send") as HTMLButtonElement).disabled).toBe(false));
    rerender(<MissingPagesDialog {...base} maxPages={8} busy onSubmit={onSubmit} trayOptions={trayOptions} />);
    expect((screen.getByTestId("missing-pages-send") as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("Marking…");
  });
});

describe("GRADE-INTERRUPT-1 · which dialog opens", () => {
  it("no interrupted question -> the one-photo dialog, exactly as before; interrupted -> the several-page dialog", async () => {
    const props = { lines: ["Q3 · No answer found on your pages — counted as Not attempted · 0."], busy: false, error: null, onSubmit: vi.fn(), onClose: () => {} };
    const { unmount } = render(<MissingPageUploadDialog {...props} />);
    expect(await screen.findByTestId("missing-page-dialog", {}, { timeout: 30000 })).toBeTruthy();
    expect(screen.queryByTestId("missing-pages-file")).toBeNull(); // the one-photo dialog
    expect(screen.getByTestId("missing-page-file")).toBeTruthy();
    unmount();
    render(<MissingPageUploadDialog {...props} lines={LINES} multiPageMax={24} trayOptions={trayOptions} />);
    expect(await screen.findByTestId("missing-page-dialog", {}, { timeout: 30000 })).toBeTruthy();
    expect(screen.getByTestId("missing-pages-file")).toBeTruthy(); // the several-page dialog
    expect(screen.queryByTestId("missing-page-file")).toBeNull();
  }, 90000);

  it("★ not-found / unreadable rows take several pages too, in the 10 Dec words (same title and sentence); a 3-page upload is one request", async () => {
    const onSubmit = vi.fn();
    const lines = ["Q5–Q6, Q8 · No answer found on your pages — counted as Not attempted · 0."];
    render(<MissingPageUploadDialog lines={lines} busy={false} error={null} onSubmit={onSubmit} onClose={() => {}} multiPageMax={8} usesCheckLine={ADD_PAGES_USES_CHECK_LINE} trayOptions={trayOptions} />);
    expect(await screen.findByTestId("missing-page-dialog", {}, { timeout: 30000 })).toBeTruthy();
    expect(screen.getByText(MISSING_PAGE_DIALOG_TITLE)).toBeTruthy();
    expect(screen.getByText(MISSING_PAGE_DIALOG_SUB)).toBeTruthy();
    expect(screen.queryByText(INTERRUPTED_DIALOG_TITLE)).toBeNull();
    expect(screen.getByTestId("missing-page-uses-check").textContent).toBe("It uses one of this paper's checks.");
    await act(async () => {
      pick(photos(3));
    });
    await waitFor(() => expect((screen.getByTestId("missing-pages-send") as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByTestId("missing-pages-send"));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].imageMimeType).toBe("application/pdf");
  }, 90000);
});
