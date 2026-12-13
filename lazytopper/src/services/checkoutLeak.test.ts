// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const track = vi.hoisted(() => vi.fn());
vi.mock("../analytics/analytics", () => ({ trackOnboardingEvent: track }));
// The signed-in account the default uid reader sees (review N6). Mutable per test.
const authState = vi.hoisted(() => ({ uid: "u1" as string | null }));
vi.mock("./firebaseClient", () => ({ authClient: { get currentUser() { return authState.uid ? { uid: authState.uid } : null; } } }));

import { CHECKOUT_OUTCOME_ENDPOINT, UNPAID_NOTE_KEY, browserFamily, reportSheetOutcome } from "./checkoutLeak";
import { UNPAID_STORE_KEY, UNPAID_TTL_MS, forgetUnpaidOrder, noteIsFor, parseOrderOpen, readRecentUnpaidOrder } from "./unpaidNote";
import { FAILED_CLOSE_FALLBACK_MS, instrumentRazorpay, resetCheckoutTimingForTests } from "./checkoutTiming";

/**
 * CHECKOUT-LEAK-1 - the shared trigger: browser family, the 48 h unpaid note (order id + product + time only), one outcome per sheet,
 * and on a student selling page a failed payment closes the sheet so the page's existing rescue shows.
 */
const T0 = Date.parse("2026-12-01T10:00:00+05:30");

beforeEach(() => {
  localStorage.clear();
  track.mockReset();
  authState.uid = "u1";
});

describe("browserFamily", () => {
  it.each([
    ["Mozilla/5.0 (Linux; Android 13; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36", "chrome"],
    ["Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36 Instagram 310.0.0.0", "instagram"],
    ["Mozilla/5.0 (Linux; Android 12; wv) AppleWebKit/537.36 Chrome/119.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/440.0.0;]", "facebook"],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1", "safari"],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1", "chrome"],
    ["Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36 SamsungBrowser/23.0", "other"],
    ["", "other"],
  ])("%s -> %s", (ua, fam) => {
    expect(browserFamily(ua)).toBe(fam);
  });
});

describe("the 48 h unpaid note (order id + time only)", () => {
  it("the sheet side and the nudge side use the SAME key (kept apart for the entry-chunk budget)", () => {
    expect(UNPAID_NOTE_KEY).toBe(UNPAID_STORE_KEY);
  });
  it("is read for 48 h, then expires and is removed", () => {
    localStorage.setItem(UNPAID_STORE_KEY, JSON.stringify({ orderId: "order_A1", at: T0 }));
    expect(readRecentUnpaidOrder(T0 + UNPAID_TTL_MS)).toEqual({ orderId: "order_A1", at: T0, uid: null });
    expect(readRecentUnpaidOrder(T0 + UNPAID_TTL_MS + 1)).toBeNull();
    expect(localStorage.getItem(UNPAID_STORE_KEY)).toBeNull();
  });
  it("forget(orderId) only drops that order; malformed notes are ignored", () => {
    localStorage.setItem(UNPAID_STORE_KEY, JSON.stringify({ orderId: "order_A1", at: T0 }));
    forgetUnpaidOrder("order_OTHER");
    expect(readRecentUnpaidOrder(T0)?.orderId).toBe("order_A1");
    forgetUnpaidOrder("order_A1");
    expect(readRecentUnpaidOrder(T0)).toBeNull();
    localStorage.setItem(UNPAID_STORE_KEY, JSON.stringify({ orderId: "x y", at: T0 }));
    expect(readRecentUnpaidOrder(T0)).toBeNull();
  });
  it("parseOrderOpen: only a known product reopens; anything else is 'show nothing'", () => {
    expect(parseOrderOpen({ ok: true, open: true, product: { kind: "pack", sku: "pack_cbq", target: "maths" } })).toEqual({ open: true, buy: { kind: "pack", sku: "pack_cbq", target: "maths" } });
    expect(parseOrderOpen({ ok: true, open: true, product: { kind: "pass" } })).toEqual({ open: true, buy: { kind: "pass" } });
    expect(parseOrderOpen({ ok: true, open: false })).toEqual({ open: false });
    expect(parseOrderOpen({ ok: true, open: true })).toBeNull();
    expect(parseOrderOpen(null)).toBeNull();
  });
});

describe("reportSheetOutcome", () => {
  const deps = () => {
    const sent: Array<[string, unknown]> = [];
    const tracked: string[] = [];
    return { sent, tracked, d: { send: (u: string, b: string) => void sent.push([u, JSON.parse(b)]), track: (o: string) => void tracked.push(o), now: () => T0, uid: async () => "u7" } };
  };
  it("sends outcome + browser; on a selling page a dismiss remembers { orderId, at, uid } only; paid drops it", async () => {
    const { sent, tracked, d } = deps();
    reportSheetOutcome("order_A1", "opened", "board_pass", d);
    expect(localStorage.getItem(UNPAID_STORE_KEY)).toBeNull();
    reportSheetOutcome("order_A1", "dismissed", "board_pass", d);
    await vi.waitFor(() => expect(JSON.parse(localStorage.getItem(UNPAID_STORE_KEY) as string)).toEqual({ orderId: "order_A1", at: T0, uid: "u7" }));
    reportSheetOutcome("order_A1", "paid", "board_pass", d);
    expect(localStorage.getItem(UNPAID_STORE_KEY)).toBeNull();
    expect(tracked).toEqual(["opened", "dismissed", "paid"]);
    expect(sent[0]).toEqual([CHECKOUT_OUTCOME_ENDPOINT, { orderId: "order_A1", outcome: "opened", browser: expect.any(String) }]);
  });
  it("N6: signed out -> the note carries uid null; the nudge side matches only the same account (or signed out to signed out)", async () => {
    const { d } = deps();
    reportSheetOutcome("order_A1", "dismissed", "packs", { ...d, uid: async () => null });
    await vi.waitFor(() => expect(readRecentUnpaidOrder(T0)).toEqual({ orderId: "order_A1", at: T0, uid: null }));
    const note = readRecentUnpaidOrder(T0)!;
    expect(noteIsFor(note, null)).toBe(true);
    expect(noteIsFor(note, "u1")).toBe(false);
    expect(noteIsFor({ ...note, uid: "u1" }, "u1")).toBe(true);
    expect(noteIsFor({ ...note, uid: "u1" }, "u2")).toBe(false);
    expect(noteIsFor({ ...note, uid: "u1" }, null)).toBe(false);
  });
  it("off a student selling page (a parent's link page) nothing is remembered", async () => {
    const { d } = deps();
    reportSheetOutcome("order_P1", "failed", "other", d);
    reportSheetOutcome("order_P1", "dismissed", "for_parents", d);
    await new Promise((r) => setTimeout(r, 0));
    expect(localStorage.getItem(UNPAID_STORE_KEY)).toBeNull();
  });
});

describe("instrumentRazorpay - CHECKOUT-LEAK-1", () => {
  type Opts = { order_id: string; handler: (r: unknown) => void; modal: { ondismiss: () => void } };
  class FakeRazorpay {
    static last: FakeRazorpay | null = null;
    opts: Opts;
    fail: Array<(r: unknown) => void> = [];
    closed = 0;
    dismissOnClose = true;
    constructor(opts: Opts) {
      this.opts = opts;
      FakeRazorpay.last = this;
    }
    on(event: string, cb: (r: unknown) => void) {
      if (event === "payment.failed") this.fail.push(cb);
    }
    open() {}
    close() {
      this.closed += 1;
      if (this.dismissOnClose) this.opts.modal.ondismiss();
    }
  }
  const Ctor = () => instrumentRazorpay(FakeRazorpay) as unknown as new (o: Opts) => FakeRazorpay;
  const outcomes = () => track.mock.calls.filter(([n]) => n === "checkout_sheet_outcome").map(([, d]) => (d as { outcome: string }).outcome);

  beforeEach(() => {
    resetCheckoutTimingForTests();
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response("{}"))));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    window.history.pushState({}, "", "/");
  });

  function openSheet(path: string, opts: Partial<{ dismissOnClose: boolean }> = {}) {
    window.history.pushState({}, "", path);
    const ondismiss = vi.fn();
    const handler = vi.fn();
    const rz = new (Ctor())({ order_id: "order_S1", handler, modal: { ondismiss } });
    if (opts.dismissOnClose === false) rz.dismissOnClose = false;
    rz.on("payment.failed", () => undefined);
    rz.open();
    return { rz, ondismiss, handler };
  }

  it("ONE failure on a selling page: the sheet stays open (Razorpay's own retry); `failed` is recorded and the order remembered", async () => {
    const { rz, ondismiss } = openSheet("/packs");
    rz.fail.forEach((cb) => cb({ error: { code: "BAD_REQUEST_ERROR" } }));
    expect(rz.closed).toBe(0);
    expect(ondismiss).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(outcomes()).toEqual(["opened", "failed"]));
    await vi.waitFor(() => expect(readRecentUnpaidOrder()).toMatchObject({ orderId: "order_S1", uid: "u1" }));
    rz.opts.modal.ondismiss(); // the buyer closes it: the watch ends
  });

  it("TWO failures in one sheet: it is closed, the caller's ondismiss runs (-> its rescue)", async () => {
    const { rz, ondismiss } = openSheet("/packs");
    rz.fail.forEach((cb) => cb({ error: { code: "BAD_REQUEST_ERROR" } }));
    rz.fail.forEach((cb) => cb({ error: { code: "BAD_REQUEST_ERROR" } }));
    expect(rz.closed).toBe(1);
    expect(ondismiss).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(outcomes()).toEqual(["opened", "failed", "dismissed"]));
  });

  it("if Razorpay does not report the close, our ondismiss runs once after the fallback wait", () => {
    vi.useFakeTimers();
    const { rz, ondismiss } = openSheet("/board-pass", { dismissOnClose: false });
    rz.fail.forEach((cb) => cb({}));
    rz.fail.forEach((cb) => cb({}));
    expect(ondismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(FAILED_CLOSE_FALLBACK_MS);
    expect(ondismiss).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(FAILED_CLOSE_FALLBACK_MS * 2);
    expect(ondismiss).toHaveBeenCalledTimes(1);
  });

  it("N2: after OUR fallback ran the caller's ondismiss, a late ondismiss from Razorpay does not run it again", () => {
    vi.useFakeTimers();
    const { rz, ondismiss } = openSheet("/packs", { dismissOnClose: false });
    rz.fail.forEach((cb) => cb({}));
    rz.fail.forEach((cb) => cb({}));
    vi.advanceTimersByTime(FAILED_CLOSE_FALLBACK_MS);
    expect(ondismiss).toHaveBeenCalledTimes(1);
    rz.opts.modal.ondismiss(); // Razorpay reports the close late
    expect(ondismiss).toHaveBeenCalledTimes(1);
  });

  it("N5: one failure, then a successful retry inside the sheet -> no close and no fallback dismiss, ever", async () => {
    vi.useFakeTimers();
    const { rz, ondismiss, handler } = openSheet("/packs", { dismissOnClose: false });
    rz.fail.forEach((cb) => cb({}));
    rz.opts.handler({ razorpay_payment_id: "pay_1" });
    vi.advanceTimersByTime(FAILED_CLOSE_FALLBACK_MS * 3);
    expect(rz.closed).toBe(0);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(ondismiss).not.toHaveBeenCalled();
    vi.useRealTimers();
    await vi.waitFor(() => expect(outcomes()).toEqual(["opened", "failed", "paid"]));
  });

  it("N5: two failures close the sheet, but a success that lands before the fallback keeps the fallback silent", () => {
    vi.useFakeTimers();
    const { rz, ondismiss, handler } = openSheet("/packs", { dismissOnClose: false });
    rz.fail.forEach((cb) => cb({}));
    rz.fail.forEach((cb) => cb({}));
    rz.opts.handler({ razorpay_payment_id: "pay_2" });
    vi.advanceTimersByTime(FAILED_CLOSE_FALLBACK_MS * 3);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(ondismiss).not.toHaveBeenCalled();
  });

  it("off a student selling page (a parent's link page) the sheet stays open for Razorpay's own retry", () => {
    const { rz, ondismiss } = openSheet("/pay");
    rz.fail.forEach((cb) => cb({}));
    rz.fail.forEach((cb) => cb({}));
    expect(rz.closed).toBe(0);
    expect(ondismiss).not.toHaveBeenCalled();
    rz.opts.modal.ondismiss(); // the buyer closes it: the watch ends
  });

  it("back to the tab with the sheet unpaid -> returned_unpaid once; paid -> the note is dropped", async () => {
    const { rz } = openSheet("/packs");
    const vis = (v: "hidden" | "visible") => {
      Object.defineProperty(document, "visibilityState", { value: v, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    };
    vis("hidden");
    vis("visible");
    vis("hidden");
    vis("visible");
    await vi.waitFor(() => expect(readRecentUnpaidOrder()?.orderId).toBe("order_S1"));
    rz.opts.handler({ razorpay_payment_id: "pay_1" });
    await vi.waitFor(() => expect(outcomes()).toEqual(["opened", "returned_unpaid", "paid"]));
    expect(readRecentUnpaidOrder()).toBeNull();
  });

  // C12-PAYFIRST-1: the owner's failure rule (1 Dec 2026) on the Class 12 selling pages - and never the Class 10 unpaid-order note there.
  for (const path of ["/class-12/maths/standard/test-series", "/class-12/maths/applied/test-series", "/class-12/pricing"]) {
    it(`C12 ${path}: one failure keeps the sheet; the SECOND closes it (-> the page's rescue); no Class 10 unpaid note`, async () => {
      const { rz, ondismiss } = openSheet(path);
      rz.fail.forEach((cb) => cb({ error: { code: "BAD_REQUEST_ERROR" } }));
      expect(rz.closed).toBe(0);
      rz.fail.forEach((cb) => cb({ error: { code: "BAD_REQUEST_ERROR" } }));
      expect(rz.closed).toBe(1);
      expect(ondismiss).toHaveBeenCalledTimes(1);
      await vi.waitFor(() => expect(outcomes()).toEqual(["opened", "failed", "dismissed"]));
      expect(readRecentUnpaidOrder()).toBeNull();
    });
  }
});
