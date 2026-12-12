// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { buyRecheck, type RecheckBuyDeps } from "./recheckBuy";
import type { RazorpaySuccess } from "../../services/checkout";

// CHECKS-POLICY-1 - the ₹29 + GST re-check purchase: only the worksheet id is sent, the SERVER's order amount is charged, and the
// extra check is believed only from the server's verify / status (recheck: true). A double tap shares ONE order.
const ORDER = { orderId: "order_R1", keyId: "rzp_test_x", amountPaise: 3400, gst: { baseInr: 29, gstInr: 5, totalInr: 34 } };
const SUCCESS: RazorpaySuccess = { razorpay_payment_id: "pay_1", razorpay_order_id: "order_R1", razorpay_signature: "abc" };

function fakeRazorpay(mode: "pay" | "dismiss") {
  const seen: { options?: Record<string, unknown>; opened: number } = { opened: 0 };
  class Fake {
    options: Record<string, unknown>;
    constructor(options: Record<string, unknown>) {
      this.options = options;
      seen.options = options;
    }
    open() {
      seen.opened += 1;
      if (mode === "pay") (this.options.handler as (r: RazorpaySuccess) => void)(SUCCESS);
      else (this.options.modal as { ondismiss: () => void }).ondismiss();
    }
    on() {}
  }
  return { ctor: Fake as unknown as Awaited<ReturnType<RecheckBuyDeps["loadScript"]>>, seen };
}

function deps(over: Partial<RecheckBuyDeps> & { mode?: "pay" | "dismiss" } = {}) {
  const fake = fakeRazorpay(over.mode ?? "pay");
  const d: RecheckBuyDeps = {
    createOrder: vi.fn(async () => ORDER),
    loadScript: async () => fake.ctor,
    verify: vi.fn(async () => true),
    status: vi.fn(async () => false),
    prefill: async () => ({}),
    wait: async () => undefined,
    ...over,
  };
  return { d, fake };
}

beforeEach(() => sessionStorage.clear());

describe("CHECKS-POLICY-1 buyRecheck", () => {
  it("sends only the worksheet id, charges the SERVER's ₹34 order, and is paid only when the server verifies", async () => {
    const { d, fake } = deps();
    const out = await buyRecheck("fm-ts1-m1--mz1abc-7f3", d);
    expect(d.createOrder).toHaveBeenCalledWith("fm-ts1-m1--mz1abc-7f3");
    expect(fake.seen.options).toMatchObject({ amount: 3400, order_id: "order_R1", currency: "INR" });
    expect(out).toEqual({ status: "paid", orderId: "order_R1" });
  });

  it("a DOUBLE TAP on the same paper shares one order and one checkout", async () => {
    const { d, fake } = deps();
    const [a, b] = await Promise.all([buyRecheck("fm-x-1", d), buyRecheck("fm-x-1", d)]);
    expect(a).toEqual(b);
    expect(d.createOrder).toHaveBeenCalledTimes(1);
    expect(fake.seen.opened).toBe(1);
  });

  it("closing the checkout is 'dismissed'; a verify that errors falls back to status, then 'pending' - never 'failed'", async () => {
    expect(await buyRecheck("fm-x-2", deps({ mode: "dismiss" }).d)).toEqual({ status: "dismissed" });
    const p = deps({ verify: vi.fn(async () => false), status: vi.fn(async () => false) });
    expect(await buyRecheck("fm-x-3", p.d)).toEqual({ status: "pending", orderId: "order_R1" });
    const q = deps({ verify: vi.fn(async () => { throw new Error("net"); }), status: vi.fn(async () => true) });
    expect(await buyRecheck("fm-x-4", q.d)).toEqual({ status: "paid", orderId: "order_R1" });
  });

  it("an order the server refuses (checks left / not a full paper) is 'failed' and Razorpay never opens", async () => {
    const { d, fake } = deps({ createOrder: vi.fn(async () => { throw new Error("request failed: 409"); }) });
    expect(await buyRecheck("fm-x-5", d)).toEqual({ status: "failed" });
    expect(fake.seen.opened).toBe(0);
  });
});
