// DOWNLOAD-ROBUST-1 — the ONE download helper (incident 20 Dec 2026: scorecard downloads did nothing on the student's device).
// Every fallback path: a normal browser, an in-app browser that ignores `download`, a browser without object URLs, and jsPDF docs.
//
//   pnpm exec vitest run --maxWorkers=1 src/services/downloadFile.test.ts
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { dismissDownloadReady, isDownloadHostile, needsTapToDownload, openElsewhereHint, saveFile, savePdfDoc } from "./downloadFile";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const ANDROID_CHROME = "Mozilla/5.0 (Linux; Android 14; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const IOS_SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const WHATSAPP = "Mozilla/5.0 (Linux; Android 14; SM-A145F Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 WhatsApp/2.24";
const INSTAGRAM_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 320.0";
const GMAIL_IOS_WEBVIEW = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const ANDROID_WV = "Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0 Mobile Safari/537.36";

function urlApi() {
  const made: string[] = [];
  const revoked: string[] = [];
  return { made, revoked, api: { createObjectURL: vi.fn(() => { const u = `blob:x/${made.length}`; made.push(u); return u; }), revokeObjectURL: vi.fn((u: string) => { revoked.push(u); }) } };
}
const pdfBlob = () => new Blob(["%PDF-1.7"], { type: "application/pdf" });

afterEach(() => {
  dismissDownloadReady();
  vi.useRealTimers();
});

describe("isDownloadHostile", () => {
  it("normal browsers are not hostile", () => {
    for (const ua of [CHROME, ANDROID_CHROME, IOS_SAFARI, "", undefined]) expect(isDownloadHostile(ua), String(ua)).toBe(false);
  });
  it("in-app browsers and WebViews are", () => {
    for (const ua of [WHATSAPP, INSTAGRAM_IOS, GMAIL_IOS_WEBVIEW, ANDROID_WV, "… FBAN/FBIOS …", "… GSA/300.0 Mobile Safari/604.1"]) expect(isDownloadHostile(ua), ua).toBe(true);
  });
});

describe("saveFile", () => {
  it("a normal browser: clicks a download anchor AND leaves a 'ready' bar whose link downloads the same file", () => {
    const u = urlApi();
    const clicks: Array<{ href: string; download: string }> = [];
    const spy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clicks.push({ href: this.href, download: this.download });
    });
    const out = saveFile(pdfBlob(), "FM-C12C-02-S1-graded.pdf", { userAgent: CHROME, urlApi: u.api });
    spy.mockRestore();
    expect(out).toEqual({ kind: "saved", filename: "FM-C12C-02-S1-graded.pdf" });
    expect(clicks).toEqual([{ href: "blob:x/0", download: "FM-C12C-02-S1-graded.pdf" }]);
    const link = document.querySelector('[data-testid="download-ready-link"]') as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("blob:x/0");
    expect(link.download).toBe("FM-C12C-02-S1-graded.pdf");
    expect(link.textContent).toBe("Download again");
    expect(document.querySelector('[data-testid="download-ready"]')?.textContent).toMatch(/Your PDF is ready\./);
    expect(document.querySelector('[data-testid="download-ready"]')?.textContent).not.toMatch(/Didn't download/);
    expect(document.querySelector('[data-testid="download-ready-hint"]')).toBeNull();
  });

  it("an in-app browser (WhatsApp): no silent anchor click - an 'Open PDF' link in a new tab is the path", () => {
    const u = urlApi();
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const out = saveFile(pdfBlob(), "answer-key.pdf", { userAgent: WHATSAPP, urlApi: u.api });
    expect(click).not.toHaveBeenCalled();
    click.mockRestore();
    expect(out.kind).toBe("ready");
    const link = document.querySelector('[data-testid="download-ready-link"]') as HTMLAnchorElement;
    expect(link.target).toBe("_blank");
    expect(link.textContent).toBe("Open PDF");
    expect(document.querySelector('[data-testid="download-ready"]')?.textContent).toMatch(/tap to open it/);
    // review: Android WebViews often refuse a blob: link - the bar says how to get to Chrome
    expect(document.querySelector('[data-testid="download-ready-hint"]')?.textContent).toMatch(/Open in Chrome/);
  });

  it("iOS in-app: the hint says Safari; a browser that can share files gets a Share button on the bar", async () => {
    const u = urlApi();
    const shared: unknown[] = [];
    const nav = { canShare: () => true, share: async (d: unknown) => { shared.push(d); } };
    saveFile(pdfBlob(), "answer-key.pdf", { userAgent: INSTAGRAM_IOS, urlApi: u.api, nav });
    expect(document.querySelector('[data-testid="download-ready-hint"]')?.textContent).toMatch(/Open in Safari/);
    (document.querySelector('[data-testid="download-ready-share"]') as HTMLButtonElement).click();
    await Promise.resolve();
    expect(shared).toHaveLength(1);
  });

  it("the folded-in notebook delivery: tap on iOS / in-app, saved on desktop; openElsewhereHint only in-app", () => {
    expect(needsTapToDownload(IOS_SAFARI)).toBe(true);
    expect(needsTapToDownload(CHROME)).toBe(false);
    expect(openElsewhereHint(CHROME)).toBeNull();
    expect(openElsewhereHint(ANDROID_WV)).toMatch(/Chrome/);
  });

  it("no object URLs (or no document): 'unsupported' - the caller shows its own failure line; nothing half-done", () => {
    expect(saveFile(pdfBlob(), "a.pdf", { urlApi: undefined as never, userAgent: CHROME, doc: undefined })).toBeDefined();
    const broken = { createObjectURL: () => { throw new Error("no"); }, revokeObjectURL: () => {} };
    expect(saveFile(pdfBlob(), "a.pdf", { userAgent: CHROME, urlApi: broken })).toEqual({ kind: "unsupported", filename: "a.pdf" });
    expect(document.querySelector('[data-testid="download-ready"]')).toBeNull();
  });

  it("one bar at a time; closing (or the timeout) removes it and releases the file", () => {
    vi.useFakeTimers();
    const u = urlApi();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    saveFile(pdfBlob(), "one.pdf", { userAgent: CHROME, urlApi: u.api });
    saveFile(pdfBlob(), "two.pdf", { userAgent: CHROME, urlApi: u.api });
    expect(document.querySelectorAll('[data-testid="download-ready"]')).toHaveLength(1);
    expect(u.revoked).toEqual(["blob:x/0"]);
    (document.querySelector(".lt-dlready__x") as HTMLButtonElement).click();
    expect(document.querySelector('[data-testid="download-ready"]')).toBeNull();
    expect(u.revoked).toEqual(["blob:x/0", "blob:x/1"]);
    saveFile(pdfBlob(), "three.pdf", { userAgent: CHROME, urlApi: u.api, keepMs: 1000 });
    vi.advanceTimersByTime(1001);
    expect(document.querySelector('[data-testid="download-ready"]')).toBeNull();
    vi.restoreAllMocks();
  });
});

describe("savePdfDoc", () => {
  it("a jsPDF doc goes through saveFile as a Blob", () => {
    const u = urlApi();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const doc = { output: vi.fn(() => pdfBlob()), save: vi.fn() };
    expect(savePdfDoc(doc, "k.pdf", { userAgent: CHROME, urlApi: u.api }).kind).toBe("saved");
    expect(doc.output).toHaveBeenCalledWith("blob");
    expect(doc.save).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });
  it("a doc without a Blob output (or no object URLs) keeps jsPDF's own save", () => {
    const doc = { output: vi.fn(() => "not a blob"), save: vi.fn() };
    savePdfDoc(doc, "k.pdf");
    expect(doc.save).toHaveBeenCalledWith("k.pdf");
    const doc2 = { save: vi.fn() };
    savePdfDoc(doc2, "k2.pdf");
    expect(doc2.save).toHaveBeenCalledWith("k2.pdf");
  });
});
