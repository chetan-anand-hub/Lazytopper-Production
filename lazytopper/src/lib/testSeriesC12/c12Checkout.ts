/**
 * C12-TS-UI-1 - buying a Class 12 Maths Test Series (Standard or Applied) with the EXISTING pack checkout plumbing: the server prices
 * and creates the order (`createPackOrder`, POST /api/pay/order with passType = the C12 SKU), Razorpay takes the payment, the server
 * verifies and grants `<sku>:all` (`verifyPackPayment`). The amount charged is always the SERVER order's. Never throws.
 * Deliberately NOT through PacksShop / PackSku: those are Class 10's catalogue and stay byte-identical.
 */
import {
  createPackOrder,
  loadCheckoutScript,
  prefillOption,
  readCheckoutPrefill,
  verifyPackPayment,
  watchPaymentFailed,
  PayAlreadyOwnedError,
  PayOrderExpiredError,
  type CheckoutPrefill,
  type PayOrder,
  type RazorpayConstructor,
  type RazorpaySuccess,
} from "../../services/checkout";
import { confirmServerPrice } from "../../services/priceConfirm";
import { razorpayUpiFirstOption } from "../../services/razorpayDisplay";
import { C12_PRODUCT_INFO, C12_SERIES_VALID_TILL, type C12SeriesSku } from "./c12Products";
import type { C12Product } from "./c12Catalogue";

export type C12BuyOutcome =
  | { status: "paid"; orderId: string }
  | { status: "dismissed" }
  | { status: "already_owned" }
  | { status: "expired" }
  | { status: "pending"; orderId: string }
  | { status: "failed" };

export interface C12BuyDeps {
  createOrder: (sku: C12SeriesSku) => Promise<PayOrder>;
  loadScript: () => Promise<RazorpayConstructor>;
  verify: (success: RazorpaySuccess) => Promise<{ packId: string }>;
  prefill?: () => Promise<CheckoutPrefill>;
}

const DEFAULT_DEPS: C12BuyDeps = {
  createOrder: (sku) => createPackOrder(sku),
  loadScript: () => loadCheckoutScript(),
  verify: verifyPackPayment,
  prefill: readCheckoutPrefill,
};

/** The Razorpay sheet's line for a product. */
export function c12CheckoutDescription(product: C12Product): string {
  const p = C12_PRODUCT_INFO[product];
  return `Class 12 Maths Test Series · ${p.shortLabel} · 30 chapter tests + 50 full papers · valid till ${C12_SERIES_VALID_TILL}`;
}

export async function buyC12Series(product: C12Product, deps: C12BuyDeps = DEFAULT_DEPS): Promise<C12BuyOutcome> {
  const info = C12_PRODUCT_INFO[product];
  try {
    const [order, Razorpay, prefill] = await Promise.all([
      deps.createOrder(info.sku),
      deps.loadScript(),
      deps.prefill ? deps.prefill().catch((): CheckoutPrefill => ({})) : Promise.resolve<CheckoutPrefill>({}),
    ]);
    // The server's price differs from what this device showed -> the student confirms it first (Class 10's GST-EXCL-1 step).
    if (!(await confirmServerPrice(order))) return { status: "dismissed" };
    const success = await new Promise<RazorpaySuccess | null>((resolve) => {
      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: "INR",
        order_id: order.orderId,
        name: "LazyTopper",
        description: c12CheckoutDescription(product),
        handler: (response) => resolve(response),
        modal: { ondismiss: () => resolve(null) },
        ...razorpayUpiFirstOption(),
        ...prefillOption(prefill),
      });
      watchPaymentFailed(checkout, () => undefined);
      checkout.open();
    });
    if (!success) return { status: "dismissed" };
    try {
      const grant = await deps.verify(success);
      if (grant.packId !== info.packId) return { status: "pending", orderId: order.orderId };
    } catch (e) {
      if (e instanceof PayOrderExpiredError) return { status: "expired" };
      return { status: "pending", orderId: order.orderId };
    }
    return { status: "paid", orderId: order.orderId };
  } catch (e) {
    if (e instanceof PayAlreadyOwnedError) return { status: "already_owned" };
    return { status: "failed" };
  }
}
