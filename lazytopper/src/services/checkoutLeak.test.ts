// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const track = vi.hoisted(() => vi.fn());
vi.mock("../analytics/analytics", () => ({ trackOnboardingEvent: track }));

import {
  CHECKOUT_OUTCOME_ENDPOINT,
  UNPAID_STORE_KEY,
  UNPAID_TTL_MS,
  browserFamily,
  forgetUnpaidOrder,
  noteCheckoutItem,
  readRecentUnpaidOrder,
  rememberUnpaidOrder,
  reportSheetOutcome,
  resetCheckoutLeakForTests,
} from "./checkoutLeak";
import { FAILED_CLOSE_FALLBACK_MS, instrumentRazorpay, resetCheckoutTimingForTests } from "./checkoutTiming";

/**
 * CHECKOUT-LEAK-1 - the shared trigger: browser family, the 48 h unpaid note (order id + product + time only), one outcome per sheet,
 * and on a student selling page a failed payment closes the sheet so the page's existing rescue shows.
 */
const T0 = Date.parse("2026-12-01T10:00:00+05:30");

beforeEach(() => {
  localStorage.clear();
  resetCheckoutLeakForTests();
  track.mockReset();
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

describe("the 48 h unpaid note", () => {
  it("keeps only order id + product + time, and expires after 48 h", () => {
    rememberUnpaidOrder("order_A1", { kind: "pack", sku: "pack_cbq", target: "maths" }, T0);
    expect(JSON.parse(localStorage.getItem(UNPAID_STORE_KEY) as string)).toEqual({ orderId: "order_A1", buy: { kind: "pack", sku: "pack_cbq", target: "maths" }, at: T0 });
    expect(readRecentUnpaidOrder(T0 + UNPAID_TTL_MS)?.orderId).toBe("order_A1");
    expect(readRecentUnpaidOrder(T0 + UNPAID_TTL_MS + 1)).toBeNull();
    expect(localStorage.getItem(UNPAID_STORE_KEY)).toBeNull();
  });
  it("forget(orderId) only drops that order", () => {
    rememberUnpaidOrder("order_A1", { kind: "pass" }, T0);
    forgetUnpaidOrder("order_OTHER");
    expect(readRecentUnpaidOrder(T0)?.orderId).toBe("order_A1");
    forgetUnpaidOrder("order_A1");
    expect(readRecentUnpaidOrder(T0)).toBeNull();
  });
  it("malformed notes are ignored", () => {
    localStorage.setItem(UNPAID_STORE_KEY, JSON.stringify({ orderId: "x y", buy: { kind: "pass" }, at: T0 }));
    expect(readRecentUnpaidOrder(T0)).toBeNull();
  });
});

describe("reportSheetOutcome", () => {
  const deps = () => {
    const sent: Array<[string, unknown]> = [];
    const tracked: string[] = [];
    return { sent, tracked, d: { send: (u: string, b: string) => void sent.push([u, JSON.parse(b)]), track: (o: string) => void tracked.push(o), now: () => T0 } };
  };
  it("sends the outcome + browser for the order; remembers a STUDENT order on dismiss; paid drops it", () => {
    noteCheckoutItem("order_A1", { kind: "pass" });
    const { sent, tracked, d } = deps();
    reportSheetOutcome("order_A1", "opened", "board_pass", d);
    expect(readRecentUnpaidOrder(T0)).toBeNull();
    reportSheetOutcome("order_A1", "dismissed", "board_pass", d);
    expect(readRecentUnpaidOrder(T0)).toEqual({ orderId: "order_A1", buy: { kind: "pass" }, at: T0 });
    reportSheetOutcome("order_A1", "paid", "board_pass", d);
    expect(readRecentUnpaidOrder(T0)).toBeNull();
    expect(tracked).toEqual(["opened", "dismissed", "paid"]);
    expect(sent[0]).toEqual([CHECKOUT_OUTCOME_ENDPOINT, { orderId: "order_A1", outcome: "opened", browser: expect.any(String) }]);
  });
  it("a parent's order (no product told) is never remembered", () => {
    const { d } = deps();
    reportSheetOutcome("order_P1", "failed", "other", d);
    expect(readRecentUnpaidOrder(T0)).toBeNull();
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
    noteCheckoutItem("order_S1", { kind: "pack", sku: "pack_cbq", target: "maths" });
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
    expect(readRecentUnpaidOrder()?.buy).toEqual({ kind: "pack", sku: "pack_cbq", target: "maths" });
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
    expect(readRecentUnpaidOrder()?.orderId).toBe("order_S1");
    rz.opts.handler({ razorpay_payment_id: "pay_1" });
    await vi.waitFor(() => expect(outcomes()).toEqual(["opened", "returned_unpaid", "paid"]));
    expect(readRecentUnpaidOrder()).toBeNull();
  });
});
