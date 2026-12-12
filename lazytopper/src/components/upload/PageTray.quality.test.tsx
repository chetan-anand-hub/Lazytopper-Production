// src/components/upload/PageTray.quality.test.tsx
//
// PHOTO-QUALITY-1 (owner ruling 12 Dec 2026) — a page photo too small or blurry to read is flagged IN THE TRAY with a kind
// message, Retake (primary) and Use anyway (secondary). Never a hard block: the payload is built either way. With the
// option absent (every Class 10 surface) the check never runs and nothing new renders.
//
//   pnpm exec vitest run --maxWorkers=1 src/components/upload/PageTray.quality.test.tsx

import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import PageTray, { usePageTray, type PageTrayQualityOptions, type PhotoQualityEvent, type TrayPayload, type UsePageTrayOptions } from "./PageTray";
import { checkUploadFile } from "../../services/uploadLimits";
import { PHOTO_QUALITY_MESSAGE, assessPhotoQuality } from "../../services/photoQuality";
import type { DecodedPhoto, PreparedPhoto } from "../../services/preparePhoto";
import type { AssembledPdf, PdfPageInput } from "../../services/assemblePagesPdf";

/** The file name carries the photo's ORIGINAL size: "small-…" is a 576×1024 WhatsApp copy, anything else 2160×3840. */
const sizeOf = (name: string) => (name.startsWith("small") ? { w: 576, h: 1024 } : { w: 2160, h: 3840 });
const photo = (name: string) => new File([new Uint8Array(2048)], name, { type: "image/jpeg" });
const decoded = (file: File): DecodedPhoto => {
  const { w, h } = sizeOf(file.name);
  return { file, source: {} as CanvasImageSource, geometry: { sourceWidth: w, sourceHeight: h, orientation: 1 }, fileOrientation: 1, release: vi.fn() };
};
const prepared = (file: File): PreparedPhoto => ({
  base64: btoa(`${file.name}|`.padEnd(48, ".")) + "A".repeat(2000), mimeType: "image/jpeg", width: 2000, height: 1500, bytes: 1500, quality: 0.85, passthrough: false,
});
const seams: Pick<UsePageTrayOptions, "decode" | "prepare" | "thumb" | "assemble" | "renderPreview" | "shrink"> = {
  decode: async (f: File) => decoded(f),
  prepare: async (p: DecodedPhoto) => prepared(p.file),
  thumb: (p: DecodedPhoto) => `data:image/jpeg;base64,T-${p.file.name}`,
  assemble: async (pages: PdfPageInput[]): Promise<AssembledPdf> => {
    const b64 = btoa(`%PDF-1.3 ${pages.length}`);
    return { base64: b64, bytes: atob(b64).length, pageCount: pages.length, pages: [] };
  },
  renderPreview: () => ({ url: "data:image/jpeg;base64,P" }),
  shrink: async (f: File) => f,
};

let events: PhotoQualityEvent[];
let check: ReturnType<typeof vi.fn>;
let quality: PageTrayQualityOptions;

beforeEach(() => {
  events = [];
  // The real verdict on the photo's original size (the blur half is covered in photoQuality.test.ts).
  check = vi.fn((p: DecodedPhoto) => assessPhotoQuality({ width: p.geometry.sourceWidth, height: p.geometry.sourceHeight, blurScore: 400 }));
  quality = { check: check as unknown as PageTrayQualityOptions["check"], onEvent: (e) => events.push(e) };
});

let lastPayload: TrayPayload | null = null;
function Host({ withQuality }: { withQuality: boolean }) {
  const [, setP] = useState<TrayPayload | null>(null);
  const tray = usePageTray({
    check: (file) => checkUploadFile(file, "answers"),
    onPayload: (p) => {
      lastPayload = p;
      setP(p);
    },
    onError: () => {},
    allowMultiPage: true,
    ...seams,
    ...(withQuality ? { quality } : {}),
  });
  return (
    <div>
      <input data-testid="host-input" type="file" multiple onChange={(e) => tray.addFiles(e.target.files ? Array.from(e.target.files) : [])} />
      <PageTray tray={tray} />
      <button type="button" data-testid="host-send" onClick={() => tray.noteSent()}>send</button>
      <output data-testid="host-summary">{JSON.stringify(tray.qualitySummary())}</output>
    </div>
  );
}

function setFiles(input: HTMLElement, files: File[]) {
  Object.defineProperty(input, "files", { value: files, configurable: true });
  fireEvent.change(input);
}
async function addOne(name: string) {
  setFiles(screen.getByTestId("host-input"), [photo(name)]);
  fireEvent.click(await screen.findByTestId("pcs-confirm"));
  await waitFor(() => expect(screen.queryByTestId("photo-crop-step")).toBeNull());
}

describe("PHOTO-QUALITY-1 · the tray warning (check ON — a Class 12 Test Series upload)", () => {
  it("★ a 576×1024 page shows the kind message with Retake (primary) and Use anyway (secondary); the payload is still built", async () => {
    render(<Host withQuality />);
    await addOne("small-p1.jpg");
    const warn = await screen.findByTestId("page-quality-warn");
    expect(warn.textContent).toContain(PHOTO_QUALITY_MESSAGE);
    expect(PHOTO_QUALITY_MESSAGE).toBe("This photo may be too blurry or small for us to read every step. Retake it in good light, close to the page.");
    const retake = screen.getByTestId("page-quality-retake");
    const useAnyway = screen.getByTestId("page-quality-use-anyway");
    expect(retake.textContent).toBe("Retake");
    expect(retake.className).toBe("lt-pt__retake"); // the filled, primary button
    expect(useAnyway.textContent).toBe("Use anyway");
    expect(useAnyway.className).toBe("lt-pt__skip"); // the tray's existing outline (secondary) button
    expect(screen.getByRole("button", { name: /Page 1 — tap to crop or rotate/ }).className).toContain("lt-pt__thumb--warn");
    expect(events).toEqual(["warned"]);
    // Never a hard block: the page is in the payload as usual.
    await waitFor(() => expect(lastPayload?.pageCount).toBe(1));
    expect(JSON.parse(screen.getByTestId("host-summary").textContent!)).toEqual({ flaggedPages: [1], usedAnyway: [], pageQuality: [{ page: 1, small: true, blurry: false }] });
  });

  it("C12-GRADER-CONSENSUS-1: the summary's pageQuality lists the flagged pages by tray position (= PDF page), good pages left out", async () => {
    render(<Host withQuality />);
    await addOne("good-p1.jpg");
    await addOne("small-p2.jpg");
    await waitFor(() => expect(lastPayload?.pageCount).toBe(2));
    expect(JSON.parse(screen.getByTestId("host-summary").textContent!).pageQuality).toEqual([{ page: 2, small: true, blurry: false }]);
  });

  it("a good page shows nothing; the check ran on it", async () => {
    render(<Host withQuality />);
    await addOne("good-p1.jpg");
    await screen.findByTestId("page-tray");
    expect(check).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("page-quality-warn")).toBeNull();
    expect(events).toEqual([]);
  });

  it("Use anyway hides the message, keeps the page and records it (and a send with it records sent_flagged)", async () => {
    render(<Host withQuality />);
    await addOne("good-p1.jpg");
    await addOne("small-p2.jpg");
    const warn = await screen.findByTestId("page-quality-warn");
    expect(warn.textContent).toContain("Page 2:");
    fireEvent.click(screen.getByTestId("page-quality-use-anyway"));
    expect(screen.queryByTestId("page-quality-warn")).toBeNull();
    expect(screen.getAllByTestId("page-tray-item")).toHaveLength(2);
    expect(JSON.parse(screen.getByTestId("host-summary").textContent!)).toEqual({ flaggedPages: [2], usedAnyway: [2], pageQuality: [{ page: 2, small: true, blurry: false }] });
    fireEvent.click(screen.getByTestId("host-send"));
    expect(events).toEqual(["warned", "used_anyway", "sent_flagged"]);
  });

  it("Retake opens the picker for THAT page; a good new photo replaces it in place and the message goes", async () => {
    render(<Host withQuality />);
    await addOne("small-p1.jpg");
    await screen.findByTestId("page-quality-warn");
    const input = screen.getByTestId("page-quality-retake-input") as HTMLInputElement;
    const clicked = vi.spyOn(input, "click").mockImplementation(() => {});
    fireEvent.click(screen.getByTestId("page-quality-retake"));
    expect(clicked).toHaveBeenCalledTimes(1); // desktop (fine pointer): the file picker, no camera capture
    setFiles(input, [photo("good-retake.jpg")]);
    fireEvent.click(await screen.findByTestId("pcs-confirm"));
    await waitFor(() => expect(screen.queryByTestId("page-quality-warn")).toBeNull());
    expect(screen.getAllByTestId("page-tray-item")).toHaveLength(1);
    expect(events).toEqual(["warned", "retake"]);
    expect(JSON.parse(screen.getByTestId("host-summary").textContent!)).toEqual({ flaggedPages: [], usedAnyway: [], pageQuality: [] });
    fireEvent.click(screen.getByTestId("host-send"));
    expect(events).toEqual(["warned", "retake"]); // nothing flagged left: no sent_flagged
  });

  it("a re-crop of the SAME flagged photo keeps its measurement and the student's Use anyway (no second warning)", async () => {
    render(<Host withQuality />);
    await addOne("small-p1.jpg");
    fireEvent.click(await screen.findByTestId("page-quality-use-anyway"));
    fireEvent.click(screen.getByRole("button", { name: /Page 1 — tap to crop or rotate/ }));
    fireEvent.click(await screen.findByTestId("pcs-confirm"));
    await waitFor(() => expect(screen.queryByTestId("photo-crop-step")).toBeNull());
    expect(screen.queryByTestId("page-quality-warn")).toBeNull();
    expect(check).toHaveBeenCalledTimes(1);
    expect(events).toEqual(["warned", "used_anyway"]);
  });

  it("a check that throws never blocks the page", async () => {
    quality = { check: () => { throw new Error("no canvas"); }, onEvent: (e) => events.push(e) };
    render(<Host withQuality />);
    await addOne("small-p1.jpg");
    await screen.findByTestId("page-tray");
    expect(screen.queryByTestId("page-quality-warn")).toBeNull();
    await waitFor(() => expect(lastPayload?.pageCount).toBe(1));
  });
});

describe("PHOTO-QUALITY-1 · check OFF (every Class 10 surface)", () => {
  it("★ the same 576×1024 page: no check, no message, no Retake inputs, no record", async () => {
    render(<Host withQuality={false} />);
    await addOne("small-p1.jpg");
    await screen.findByTestId("page-tray");
    expect(check).not.toHaveBeenCalled();
    expect(screen.queryByTestId("page-quality-warn")).toBeNull();
    expect(screen.queryByTestId("page-quality-retake-input")).toBeNull();
    expect(screen.queryByTestId("page-quality-retake-camera")).toBeNull();
    expect(screen.getByRole("button", { name: /Page 1 — tap to crop or rotate/ }).className).toBe("lt-pt__thumb");
    fireEvent.click(screen.getByTestId("host-send"));
    expect(events).toEqual([]);
  });
});
