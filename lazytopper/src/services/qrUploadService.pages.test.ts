// PAPER-UPLOAD-24-1 — the QR slot carries the desktop tray's page cap to the phone (incident 20 Dec 2026: a Class 12 Full Mock
// sent by QR stopped at 8 pages). The phone trusts only the server's answer, and only 8 or 24.
//
//   pnpm exec vitest run --maxWorkers=1 src/services/qrUploadService.pages.test.ts

import { afterEach, describe, expect, it, vi } from "vitest";
import { mintQrSlot, peekQrSlot, slotPagesOf } from "./qrUploadService";
import { MAX_PAPER_UPLOAD_PAGES, MAX_UPLOAD_PAGES, QR_SLOT_PAGE_CAPS } from "./uploadLimits";

afterEach(() => vi.unstubAllGlobals());

function stubFetch(body: unknown, status = 200) {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  }));
  return calls;
}

describe("PAPER-UPLOAD-24-1 · the QR slot's page cap", () => {
  it("slotPagesOf: 24 only for exactly 24, else 8 (mirrors the server allowlist)", () => {
    expect(QR_SLOT_PAGE_CAPS).toEqual([MAX_UPLOAD_PAGES, MAX_PAPER_UPLOAD_PAGES]);
    expect(slotPagesOf(24)).toBe(24);
    for (const v of [undefined, null, 8, 25, 100, "24", [24], 0]) expect(slotPagesOf(v), String(v)).toBe(8);
  });

  it("mint sends the host's cap and reads back the server's (a full paper's 24)", async () => {
    const calls = stubFetch({ ok: true, uploadToken: "u".repeat(43), pickupToken: "p".repeat(43), expiresAt: 1, variant: "document", maxPages: 24 });
    const slot = await mintQrSlot("id-token", "document", 24);
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({ variant: "document", maxPages: 24 });
    expect(slot?.maxPages).toBe(24);
  });

  it("a host that passes no cap sends the old body; a server that does not echo a cap is 8", async () => {
    const calls = stubFetch({ ok: true, uploadToken: "u".repeat(43), pickupToken: "p".repeat(43), expiresAt: 1, variant: "photo" });
    const slot = await mintQrSlot("id-token", "photo");
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({ variant: "photo" });
    expect(slot?.maxPages).toBe(8);
  });

  it("the phone's peek carries the slot's cap (24 on a paper slot, 8 otherwise / on failure)", async () => {
    stubFetch({ ok: true, state: "pending", variant: "document", maxPages: 24 });
    expect(await peekQrSlot("u".repeat(43))).toEqual({ state: "pending", mode: "document", maxPages: 24 });
    stubFetch({ ok: true, state: "pending", variant: "document" });
    expect((await peekQrSlot("u".repeat(43))).maxPages).toBe(8);
    stubFetch({ ok: false, reason: "expired" }, 404);
    expect((await peekQrSlot("u".repeat(43))).maxPages).toBe(8);
  });
});
