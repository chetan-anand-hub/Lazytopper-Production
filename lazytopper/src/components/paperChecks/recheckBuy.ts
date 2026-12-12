/**
 * recheckBuy - CHECKS-POLICY-1 (owner ruling 5): buy ONE extra check on ONE full paper for ₹29 + GST: order -> Razorpay -> server verify.
 *
 * ★ NO SECOND RAZORPAY INTEGRATION. The same pay-first pieces the top-up uses (services/checkout.ts `createPackOrder`, the one
 *   checkout.js loader, the pending-order marker, the server-price confirm, UPI-first, prefill). Only the sitting's worksheet id is
 *   sent (`packTarget`); the SERVER decides which paper key it is, that its check is used, and the price.
 * ★ THE BROWSER DECIDES NOTHING ABOUT MONEY. The extra check is believed only from the server's verify / status answer
 *   (`recheck: true`), never from Razorpay's success callback alone. A double tap on the same paper shares ONE order (ORDER-DEDUP-2).
 * Never throws: the outcome is a value.
 */
import {
  authHeaders,
  clearPayPending,
  createPackOrder,
  loadCheckoutScript,
  PAY_STATUS_ENDPOINT,
  PAY_VERIFY_ENDPOINT,
  PayOrderExpiredError,
  prefillOption,
  readCheckoutPrefill,
  watchPaymentFailed,
  writePayPending,
  type CheckoutPrefill,
  type PayOrder,
  type RazorpayConstructor,
  type RazorpaySuccess,
} from "../../services/checkout";
import { confirmServerPrice, razorpaySheetDescription } from "../../services/priceConfirm";
import { isGstBuyerCancelled } from "../../services/gstBuyerOrder";
import { razorpayUpiFirstOption } from "../../services/razorpayDisplay";
import { dedupeSignedInBuy } from "../../services/orderInFlight";
import { RECHECK_SKU } from "../../lib/checksPolicy/checksPolicy";

export type RecheckOutcome =
  | { status: "paid"; orderId: string }
  | { status: "dismissed" }
  /** Razorpay signed a success but the server could not confirm it yet: never "failed", never a second charge. */
  | { status: "pending"; orderId: string }
  | { status: "failed" };

export interface RecheckBuyDeps {
  createOrder: (worksheetId: string) => Promise<PayOrder>;
  loadScript: () => Promise<RazorpayConstructor>;
  verify: (success: RazorpaySuccess) => Promise<boolean>;
  status: (orderId: string) => Promise<boolean>;
  prefill: () => Promise<CheckoutPrefill>;
  wait: (ms: number) => Promise<void>;
}

async function postJson(url: string, body: unknown): Promise<Record<string, unknown> | null> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(await authHeaders()) }, body: JSON.stringify(body) });
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = (await res.json()) as Record<string, unknown>;
  } catch {
    parsed = null;
  }
  if (!res.ok && parsed && parsed.reason === "order_expired") throw new PayOrderExpiredError();
  return res.ok && parsed && parsed.ok === true ? parsed : null;
}

const DEFAULT_DEPS: RecheckBuyDeps = {
  createOrder: (worksheetId) => createPackOrder(RECHECK_SKU, worksheetId),
  loadScript: () => loadCheckoutScript(),
  verify: async (success) => {
    const json = await postJson(PAY_VERIFY_ENDPOINT, { orderId: success.razorpay_order_id, paymentId: success.razorpay_payment_id, signature: success.razorpay_signature });
    return json !== null && json.recheck === true;
  },
  status: async (orderId) => {
    const json = await postJson(PAY_STATUS_ENDPOINT, { orderId });
    return json !== null && json.state === "paid" && json.recheck === true;
  },
  prefill: readCheckoutPrefill,
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

/** What Razorpay shows inside its window. ASCII-safe through razorpaySheetDescription. */
export const RECHECK_CHECKOUT_DESCRIPTION = "One more check of this full paper";

const STATUS_TRIES = 3;
const STATUS_GAP_MS = 2500;

export function buyRecheck(worksheetId: string, deps: RecheckBuyDeps = DEFAULT_DEPS): Promise<RecheckOutcome> {
  return dedupeSignedInBuy(`recheck|${worksheetId}`, deps, () => buyRecheckOnce(worksheetId, deps));
}

async function buyRecheckOnce(worksheetId: string, deps: RecheckBuyDeps): Promise<RecheckOutcome> {
  try {
    const [order, Razorpay, prefill] = await Promise.all([
      deps.createOrder(worksheetId),
      deps.loadScript(),
      deps.prefill().catch((): CheckoutPrefill => ({})),
    ]);
    if (!(await confirmServerPrice(order))) return { status: "dismissed" };
    writePayPending(order.orderId);
    const success = await new Promise<RazorpaySuccess | null>((resolve) => {
      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amountPaise, // the SERVER's order amount
        currency: "INR",
        order_id: order.orderId,
        name: "LazyTopper",
        description: razorpaySheetDescription(RECHECK_CHECKOUT_DESCRIPTION, order),
        handler: (response) => resolve(response),
        modal: { ondismiss: () => resolve(null) },
        ...razorpayUpiFirstOption(),
        ...prefillOption(prefill),
      });
      watchPaymentFailed(checkout, () => undefined);
      checkout.open();
    });
    if (!success) return { status: "dismissed" };
    let verified = false;
    try {
      verified = await deps.verify(success);
    } catch (e) {
      if (e instanceof PayOrderExpiredError) {
        clearPayPending(order.orderId);
        return { status: "failed" };
      }
    }
    for (let i = 0; i < STATUS_TRIES && !verified; i += 1) {
      await deps.wait(STATUS_GAP_MS);
      verified = await deps.status(order.orderId).catch(() => false);
    }
    if (!verified) return { status: "pending", orderId: order.orderId };
    clearPayPending(order.orderId);
    return { status: "paid", orderId: order.orderId };
  } catch (e) {
    if (isGstBuyerCancelled(e)) return { status: "dismissed" };
    return { status: "failed" };
  }
}
