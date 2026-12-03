import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const send = vi.fn();
vi.mock("../../analytics/analytics", () => ({ sendAnalyticsHit: (...a: unknown[]) => send(...a) }));

import { trackFreeSigninReturn, __resetFreeSigninReturnForTests } from "./freeSigninAnalytics";

describe("FREE-TRACK-1 free_signin_return", () => {
  beforeEach(() => {
    send.mockReset();
    __resetFreeSigninReturnForTests();
  });

  it("sends free_signin_return { resource_type, item } to the vendors and GA4, once per resource per page load", () => {
    trackFreeSigninReturn("pyq_all", "maths");
    trackFreeSigninReturn("pyq_all", "maths");
    trackFreeSigninReturn("mini_sample", "cbq-maths");
    expect(send).toHaveBeenCalledTimes(2);
    expect(send).toHaveBeenNthCalledWith(
      1,
      "event",
      { name: "free_signin_return", data: { resource_type: "pyq_all", item: "maths" } },
      { ga4: { resource_type: "pyq_all", item: "maths" } },
    );
  });

  it("never throws when analytics throws", () => {
    send.mockImplementation(() => {
      throw new Error("boom");
    });
    expect(() => trackFreeSigninReturn("pyq_all", "science")).not.toThrow();
  });
});

/** Run the FREE-TRACK-1 inline block from index.html as written, with a fake window and document. */
function runInlineBlock(gtag: ((...a: unknown[]) => void) | undefined) {
  const html = readFileSync(resolve(__dirname, "../../../index.html"), "utf-8");
  const block = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).find((b) => b.includes('"free_pdf_download"'));
  if (!block) throw new Error("index.html has no FREE-TRACK-1 inline block");
  let handler: ((ev: unknown) => void) | null = null;
  const win = { gtag, location: { href: "https://www.lazytopper.com/free-study-material-class-10", origin: "https://www.lazytopper.com" } };
  const doc = {
    addEventListener: (kind: string, fn: (ev: unknown) => void, capture: boolean) => {
      expect(kind).toBe("click");
      expect(capture).toBe(true);
      handler = fn;
    },
  };
  new Function("window", "document", block)(win, doc);
  const click = (href: string, attrs: Record<string, string> = {}) => {
    const a = { getAttribute: (n: string) => (n === "href" ? href : null), hasAttribute: (n: string) => n in attrs };
    handler?.({ target: { closest: () => a } });
  };
  return { click, listening: () => handler !== null };
}

describe("FREE-TRACK-1 index.html listener", () => {
  it("counts /free/*.pdf taps with the file name and type", () => {
    const gtag = vi.fn();
    const { click } = runInlineBlock(gtag);
    click("/free/pyq/lazytopper-class-10-real-numbers-pyqs.pdf");
    click("/free/pyq/lazytopper-class-10-maths-all-chapters-pyqs.pdf");
    click("/free/lazytopper-cbse-class-10-grading-rubric.pdf");
    expect(gtag.mock.calls).toEqual([
      ["event", "free_pdf_download", { file_name: "lazytopper-class-10-real-numbers-pyqs.pdf", resource_type: "pyq_chapter" }],
      ["event", "free_pdf_download", { file_name: "lazytopper-class-10-maths-all-chapters-pyqs.pdf", resource_type: "pyq_all" }],
      ["event", "free_pdf_download", { file_name: "lazytopper-cbse-class-10-grading-rubric.pdf", resource_type: "free_pdf" }],
    ]);
  });

  it("counts a free sign-in tap for a free file, and nothing for other links", () => {
    const gtag = vi.fn();
    const { click } = runInlineBlock(gtag);
    click(`/login?reason=login&redirect=${encodeURIComponent("/free-study-material-class-10?pyq=science")}`, { "data-signin-cta": "" });
    click(`/login?reason=login&redirect=${encodeURIComponent("/cbq-packs?sample=cbq-maths")}`, { "data-signin-cta": "" });
    click("/login?reason=login&redirect=%2Fpricing", { "data-signin-cta": "" });
    click("/pricing");
    click("https://example.com/free/x.pdf");
    expect(gtag.mock.calls).toEqual([
      ["event", "free_signin_tap", { resource_type: "pyq_all", item: "science" }],
      ["event", "free_signin_tap", { resource_type: "mini_sample", item: "cbq-maths" }],
    ]);
  });

  it("does nothing where the GA4 block defined no gtag (/u/ links, automated contexts)", () => {
    expect(runInlineBlock(undefined).listening()).toBe(false);
  });
});
