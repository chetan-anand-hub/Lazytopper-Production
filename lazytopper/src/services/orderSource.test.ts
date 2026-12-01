/**
 * ORDER-SOURCE-1 - the client half: every order-create request carries the coarse visit source as `source` (allow-listed keys,
 * click ids as `true` only), and carries nothing when there is none or the kill switch VITE_ORDER_SOURCE_DISABLED=1 is on.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ORDER_SOURCE_KEY, VISIT_SOURCE_KEY, orderSourceForCheckout, rememberVisitSourceOnce, resetVisitSourceAttempt } from "../analytics/visitSource";
import { AD_CLICK_KEY, captureAdClickIds, readAdClick } from "../analytics/adClick";
import { createSelfOrder, createWhoOrder } from "./checkoutWho";
import { createGuestOrder } from "./guestPay";
import { createPackOrder, createPayOrder } from "./checkout";
import { createParentOrder, mintParentLink } from "./parentPay";
import { createParentPackOrder, mintParentPackLink } from "./parentPayPack";

vi.mock("./firebaseClient", () => ({ authClient: { currentUser: { getIdToken: async () => "tok" } } }));

const STORED = { ref: null, utm_source: "google", utm_medium: "cpc", utm_campaign: "PDF_Packs", utm_content: null, landing: "/packs", gclid: true, fbclid: false };
// INAPP-GAP-1: every order also carries the coarse browser class (jsdom reads as "desktop") and the hop state.
const BROWSER = { ua: "desktop", hop: "none" };
const WANT = { utm_source: "google", utm_medium: "cpc", utm_campaign: "PDF_Packs", landing: "/packs", gclid: true, ...BROWSER };

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
  resetVisitSourceAttempt();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function stubFetch() {
  const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return { ok: true, status: 200, json: async () => ({ ok: true, orderId: "o1", keyId: "k", amountPaise: 100 }) } as Response;
  });
  return calls;
}

const item = { kind: "pack", sku: "pack_cbq", target: "maths", label: "x", description: "x" } as never;
const sites: Array<[string, () => Promise<unknown>]> = [
  ["checkout.createPayOrder", () => createPayOrder("till_boards")],
  ["checkout.createPackOrder", () => createPackOrder("pack_cbq", "maths")],
  ["guestPay.createGuestOrder", () => createGuestOrder(item, "9876543948")],
  ["checkoutWho.createWhoOrder", () => createWhoOrder(item, { phone: "+919876543210", first: "A" } as never, false)],
  ["checkoutWho.createSelfOrder", () => createSelfOrder(item)],
  ["parentPay.createParentOrder", () => createParentOrder("tok", "month")],
  ["parentPayPack.createParentPackOrder", () => createParentPackOrder("tok")],
];

describe("orderSourceForCheckout", () => {
  it("nothing stored -> only the browser class + hop (no visit source invented)", () => {
    expect(orderSourceForCheckout()).toEqual(BROWSER);
  });
  it("reads the tab copy; click ids are booleans; no value, query or url can come out", () => {
    window.sessionStorage.setItem(ORDER_SOURCE_KEY, JSON.stringify({ ...STORED, gclid: "REAL-CLICK-ID", landing: "/packs?gclid=abc", utm_source: "a@b.com" }));
    const out = orderSourceForCheckout();
    expect(out).toEqual({ utm_medium: "cpc", utm_campaign: "PDF_Packs", landing: "/", ...BROWSER });
    expect(JSON.stringify(out)).not.toContain("REAL-CLICK-ID");
  });
  it("survives sign-up: the tab order copy is still there after the sign-up copy is taken", () => {
    rememberVisitSourceOnce({ pathname: "/packs", search: "?utm_source=google&utm_medium=cpc&gclid=ABC" }, "", "lazytopper.com");
    window.sessionStorage.removeItem(VISIT_SOURCE_KEY);
    expect(orderSourceForCheckout()).toEqual({ utm_source: "google", utm_medium: "cpc", landing: "/packs", gclid: true, ...BROWSER });
  });
  it("kill switch -> undefined", () => {
    window.sessionStorage.setItem(ORDER_SOURCE_KEY, JSON.stringify(STORED));
    vi.stubEnv("VITE_ORDER_SOURCE_DISABLED", "1");
    expect(orderSourceForCheckout()).toBeUndefined();
  });
});

describe("every order-create request carries `source`", () => {
  it.each(sites)("%s", async (_name, run) => {
    window.sessionStorage.setItem(ORDER_SOURCE_KEY, JSON.stringify(STORED));
    const calls = stubFetch();
    await run();
    expect(calls).toHaveLength(1);
    expect(calls[0].body.source).toEqual(WANT);
  });
  it.each(sites)("%s: nothing stored -> browser class only", async (_name, run) => {
    const calls = stubFetch();
    await run();
    expect(calls[0].body.source).toEqual(BROWSER);
  });
  it.each(sites)("%s: kill switch -> no source key", async (_name, run) => {
    window.sessionStorage.setItem(ORDER_SOURCE_KEY, JSON.stringify(STORED));
    vi.stubEnv("VITE_ORDER_SOURCE_DISABLED", "1");
    const calls = stubFetch();
    await run();
    expect("source" in calls[0].body).toBe(false);
  });
});

/* CLICKID-1 (owner ruling 1 Dec 2026): the Google click-id VALUES ride in `adClick`, separately from the boolean `source`. */
const GCLID = "Cj0KCQiA-landing_ID_123";
describe("CLICKID-1 · adClick", () => {
  it("captures only well-formed gclid / gbraid / wbraid values (never fbclid, never a phone-shaped run)", () => {
    expect(captureAdClickIds(`?gclid=${GCLID}&gbraid=0AAAAADz_gbraid1&fbclid=IwAR_fbclid_long_value&wbraid=short`)).toEqual({ gclid: GCLID, gbraid: "0AAAAADz_gbraid1" });
    for (const q of ["", "?gclid=", "?gclid=abc", "?gclid=has%20space%20inside", "?gclid=Cj0KCQ9876543210xyz", `?gclid=${"a".repeat(201)}`]) expect(captureAdClickIds(q)).toBeNull();
  });
  it("a landing with a click id stores it for 7 days (lazy writer); the latest ad click wins; a landing without one keeps it", async () => {
    rememberVisitSourceOnce({ pathname: "/packs", search: `?gclid=${GCLID}` }, "", "lazytopper.com");
    await vi.dynamicImportSettled();
    const first = readAdClick();
    expect(first).toMatchObject({ gclid: GCLID });
    expect(typeof first?.clickAt).toBe("number");
    const stored = JSON.parse(window.localStorage.getItem(AD_CLICK_KEY) as string);
    expect(stored.exp - stored.at).toBe(7 * 24 * 60 * 60 * 1000);
    resetVisitSourceAttempt();
    rememberVisitSourceOnce({ pathname: "/", search: "?utm_source=x" }, "", "lazytopper.com");
    await vi.dynamicImportSettled();
    expect(readAdClick()?.gclid).toBe(GCLID);
    resetVisitSourceAttempt();
    rememberVisitSourceOnce({ pathname: "/", search: "?gclid=Cj0KCQiA-second_click_9" }, "", "lazytopper.com");
    await vi.dynamicImportSettled();
    expect(readAdClick()).toMatchObject({ gclid: "Cj0KCQiA-second_click_9" });
    expect(readAdClick()?.gclid).not.toBe(GCLID);
  });
  it("an expired, tampered or unreadable copy is not read (and is removed when expired)", () => {
    window.localStorage.setItem(AD_CLICK_KEY, JSON.stringify({ gclid: GCLID, at: Date.now() - 10, exp: Date.now() - 1 }));
    expect(readAdClick()).toBeNull();
    expect(window.localStorage.getItem(AD_CLICK_KEY)).toBeNull();
    window.localStorage.setItem(AD_CLICK_KEY, JSON.stringify({ gclid: "bad id", at: Date.now(), exp: Date.now() + 1000 }));
    expect(readAdClick()).toBeNull();
    window.localStorage.setItem(AD_CLICK_KEY, "{not json");
    expect(readAdClick()).toBeNull();
  });
  it.each(sites)("%s carries `adClick`; `source` stays boolean-only", async (_name, run) => {
    window.sessionStorage.setItem(ORDER_SOURCE_KEY, JSON.stringify(STORED));
    window.localStorage.setItem(AD_CLICK_KEY, JSON.stringify({ gclid: GCLID, at: 1_000, exp: Date.now() + 60_000 }));
    const calls = stubFetch();
    await run();
    expect(calls[0].body.adClick).toEqual({ gclid: GCLID, clickAt: 1_000 });
    expect(calls[0].body.source).toEqual(WANT);
  });
  it.each(sites)("%s: no stored click -> no adClick key; kill switch -> none", async (_name, run) => {
    const calls = stubFetch();
    await run();
    expect("adClick" in calls[0].body).toBe(false);
    window.localStorage.setItem(AD_CLICK_KEY, JSON.stringify({ gclid: GCLID, at: 1_000, exp: Date.now() + 60_000 }));
    vi.stubEnv("VITE_ORDER_SOURCE_DISABLED", "1");
    await run();
    expect("adClick" in calls[1].body).toBe(false);
  });
  it("the parent-link mint (Board Pass and pack) carries the child's click", async () => {
    window.localStorage.setItem(AD_CLICK_KEY, JSON.stringify({ gclid: GCLID, at: 1_000, exp: Date.now() + 60_000 }));
    const calls: Array<Record<string, unknown>> = [];
    vi.stubGlobal("fetch", async (_url: string, init: { body: string }) => {
      calls.push(JSON.parse(init.body));
      return { ok: true, status: 200, json: async () => ({ ok: true, token: "t".repeat(43), expiresAt: "2026-12-04T00:00:00Z", prices: {}, pack: { sku: "pack_cbq" } }) } as Response;
    });
    await mintParentLink().catch(() => undefined);
    await mintParentPackLink({ sku: "pack_cbq" as never, target: "maths" }).catch(() => undefined);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toEqual({ adClick: { gclid: GCLID, clickAt: 1_000 } });
    expect(calls[1]).toEqual({ pack: { sku: "pack_cbq", target: "maths" }, adClick: { gclid: GCLID, clickAt: 1_000 } });
  });
});
