/**
 * C12-PAYFIRST-1 - live 13 Dec 07:46 IST: a signed-in Applied Buy showed "Your state / PIN code" BEFORE Razorpay. The real order call the
 * Class 12 buy now makes (createPackOrder(sku, undefined, { postPay: true }), as Class 10's buyPack with the paid pop-up) asks for no state:
 * with the GST state field ON, the state dialog module is never reached and the body carries no gstBuyer.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

const gst = vi.hoisted(() => ({ forOrder: vi.fn(async () => ({ stateCode: "29" })) }));
vi.mock("../../services/gstBuyer", async (orig) => ({ ...(await orig<typeof import("../../services/gstBuyer")>()), gstBuyerForOrder: gst.forOrder }));
// A signed-in account (the order call reads its Firebase token).
vi.mock("../../services/firebaseClient", () => ({ authClient: { currentUser: { uid: "u1", getIdToken: async () => "tok" } } }));
const rzp = vi.hoisted(() => ({ opened: 0 }));
vi.mock("../../services/checkout", async (orig) => {
  class FakeRazorpay {
    private o: { modal: { ondismiss: () => void } };
    constructor(o: { modal: { ondismiss: () => void } }) {
      this.o = o;
    }
    on() {}
    open() {
      rzp.opened += 1;
      this.o.modal.ondismiss();
    }
  }
  return {
    ...(await orig<typeof import("../../services/checkout")>()),
    authHeaders: async () => ({}),
    readCheckoutPrefill: async () => ({}),
    loadCheckoutScript: async () => FakeRazorpay,
  };
});

import { buyC12Series } from "./c12Checkout";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  gst.forOrder.mockClear();
});

describe("signed-in Class 12 Buy: no state / PIN dialog before Razorpay", () => {
  it("GST state field on: the order body has no gstBuyer and the state dialog is never asked; Razorpay opens", async () => {
    vi.stubEnv("VITE_GST_STATE_FIELD", "1");
    const bodies: Array<Record<string, unknown>> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_u: string, init: RequestInit) => {
        bodies.push(JSON.parse(String(init.body)));
        return new Response(JSON.stringify({ ok: true, orderId: "order_A1", keyId: "k", amountPaise: 176882 }), { status: 200 });
      }),
    );
    rzp.opened = 0;
    // The DEFAULT deps: the real createPackOrder the live Buy calls.
    const out = await buyC12Series("applied");
    expect(out.status).toBe("dismissed");
    expect(rzp.opened).toBe(1);
    expect(gst.forOrder).not.toHaveBeenCalled();
    expect(bodies[0].passType).toBe("test_series_c12_app");
    expect(bodies[0]).not.toHaveProperty("gstBuyer");
  });

  it("CONTROL: the pre-pay order (paid pop-up switched off) DOES ask the state first - so the test above can fail", async () => {
    vi.stubEnv("VITE_GST_STATE_FIELD", "1");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: true, orderId: "order_A2", keyId: "k", amountPaise: 176882 }), { status: 200 })));
    await buyC12Series("standard", undefined, { postPay: false });
    expect(gst.forOrder).toHaveBeenCalledTimes(1);
  });
});
