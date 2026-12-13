/** C12-TS-UI-1 - the Class 12 buy: the C12 SKU goes to the server order, Razorpay opens with the SERVER amount, verify must grant THIS
 *  product's packId. */
import { describe, expect, it, vi } from "vitest";
import { buyC12Series, type C12BuyDeps } from "./c12Checkout";
import { PayAlreadyOwnedError } from "../../services/checkout";

function deps(result: "pay" | "dismiss", grantId = "test_series_c12_std:all") {
  const created: string[] = [];
  const opened: Array<{ amount: number; description: string }> = [];
  class FakeRazorpay {
    private o: { amount: number; description: string; handler: (r: unknown) => void; modal: { ondismiss: () => void } };
    constructor(o: { amount: number; description: string; handler: (r: unknown) => void; modal: { ondismiss: () => void } }) {
      this.o = o;
    }
    on() {}
    open() {
      opened.push({ amount: this.o.amount, description: this.o.description });
      if (result === "pay") this.o.handler({ razorpay_order_id: "o1", razorpay_payment_id: "p1", razorpay_signature: "s" });
      else this.o.modal.ondismiss();
    }
  }
  const d: C12BuyDeps = {
    createOrder: async (sku) => {
      created.push(sku);
      return { orderId: "o1", keyId: "k", amountPaise: 117882 };
    },
    loadScript: async () => FakeRazorpay as never,
    verify: async () => ({ packId: grantId }),
  };
  return { d, created, opened };
}

describe("buyC12Series", () => {
  it("Standard: orders test_series_c12_std at the server's amount and is paid only on its own grant", async () => {
    const { d, created, opened } = deps("pay");
    // C12-PAYFIRST-1: the SERVER order's charged rupees ride along (the purchase event's value).
    expect(await buyC12Series("standard", d)).toEqual({ status: "paid", orderId: "o1", amountInr: 1178.82 });
    expect(created).toEqual(["test_series_c12_std"]);
    expect(opened[0].amount).toBe(117882);
    expect(opened[0].description).toContain("Standard (041)");
  });
  it("Applied orders test_series_c12_app; a grant of another pack is not 'paid'", async () => {
    const { d, created } = deps("pay", "test_series:all");
    expect((await buyC12Series("applied", d)).status).toBe("pending");
    expect(created).toEqual(["test_series_c12_app"]);
  });
  it("dismissed / already owned / failed never throw", async () => {
    expect((await buyC12Series("standard", deps("dismiss").d)).status).toBe("dismissed");
    const owned = deps("pay").d;
    owned.createOrder = vi.fn(async () => {
      throw new PayAlreadyOwnedError();
    });
    expect((await buyC12Series("standard", owned)).status).toBe("already_owned");
    const bad = deps("pay").d;
    bad.createOrder = vi.fn(async () => {
      throw new Error("x");
    });
    expect((await buyC12Series("standard", bad)).status).toBe("failed");
  });
});

describe("C12-PAYFIRST-1 · GST state + PIN come AFTER payment (owner ruling 13 Nov 2026): nothing between Buy and Razorpay", () => {
  it("default: the order is created post-pay; only with the paid pop-up off (postPay false) is it the pre-pay order", async () => {
    const { d } = deps("pay");
    const seen: unknown[] = [];
    d.createOrder = async (_sku, opts) => {
      seen.push(opts);
      return { orderId: "o1", keyId: "k", amountPaise: 176882 };
    };
    await buyC12Series("applied", d);
    await buyC12Series("applied", d, { postPay: false });
    expect(seen).toEqual([{ postPay: true }, undefined]);
  });
});
