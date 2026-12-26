/**
 * C12-TS-UI-1 / C12-PAYFIRST-1 - the SIGNED-IN Class 12 buy, as a thin adapter over Class 10's own pack checkout plumbing (owner 13 Dec
 * 2026 07:50 IST: "I want the complete payment system to be simplified, like we have in class 10th products"). It is services/packs
 * `buyPack` step for step, with only the SKU / name / page Class 12's: `createPackOrder(sku, undefined, { postPay: true })` (GST-AFTER-PAY-1:
 * NO state / PIN dialog before Razorpay - the paid pop-up asks after paying, PostPayGst), the server's price confirm, the same Razorpay
 * options (UPI first, saved-contact prefill), PAY-HANG-1's sheet watch, payment-failed -> "dismissed after failure", the server verify that
 * must grant THIS product's `<sku>:all`. (buyPack itself is typed to Class 10's PackSku catalogue, which stays byte-identical.)
 * The amount charged is always the SERVER order's. Never throws. Signed-out buyers never come here: they use Class 10's CheckoutSheet.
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
import { confirmServerPrice, razorpaySheetDescription } from "../../services/priceConfirm";
import { razorpayUpiFirstOption } from "../../services/razorpayDisplay";
import { watchSheetForHang } from "../../services/payReturn";
import { isGstBuyerCancelled } from "../../services/gstBuyerOrder";
import { dedupeSignedInBuy } from "../../services/orderInFlight";
import { isPacksClientEnabled } from "../../services/packs";
import { isGuestPayClientEnabled } from "../../services/guestPay";
import { isCheckoutWhoClientEnabled } from "../../services/checkoutWhoFlag";
import { C12_COMBO_INFO, C12_PRODUCT_INFO, C12_SERIES_VALID_TILL, c12BuyInfo, isC12Combo, type C12Buyable } from "./c12Products";

export type C12BuyOutcome =
  /** C12-PAYFIRST-1: `amountInr` = the SERVER order's charged rupees (the purchase event's value). */
  | { status: "paid"; orderId: string; amountInr?: number }
  | { status: "dismissed"; afterFailure?: true }
  | { status: "already_owned" }
  | { status: "expired" }
  | { status: "pending"; orderId: string }
  | { status: "failed" };

export interface C12BuyDeps {
  /** `opts.postPay`: GST state + PIN come AFTER payment (the paid pop-up's PostPayGst; owner ruling 13 Nov 2026), as buyPack's. */
  createOrder: (sku: ReturnType<typeof c12BuyInfo>["sku"], opts?: { postPay: true }) => Promise<PayOrder>;
  loadScript: () => Promise<RazorpayConstructor>;
  verify: (success: RazorpaySuccess) => Promise<{ packId: string }>;
  prefill?: () => Promise<CheckoutPrefill>;
}

const DEFAULT_DEPS: C12BuyDeps = {
  createOrder: (sku, opts) => (opts ? createPackOrder(sku, undefined, opts) : createPackOrder(sku)),
  loadScript: () => loadCheckoutScript(),
  verify: verifyPackPayment,
  prefill: readCheckoutPrefill,
};

/** The Razorpay sheet's line for a product. */
export function c12CheckoutDescription(product: C12Buyable): string {
  if (isC12Combo(product)) return `Class 12 PCM Test Series · Physics, Chemistry, ${C12_COMBO_INFO[product].mathsLabel} · 90 chapter tests + 150 full papers · valid till ${C12_SERIES_VALID_TILL}`;
  const p = C12_PRODUCT_INFO[product];
  return `Class 12 ${p.subjectLabel} Test Series · ${p.shortLabel} · 30 chapter tests + 50 full papers · valid till ${C12_SERIES_VALID_TILL}`;
}

/**
 * `postPay` (default true): the host shows Class 10's paid pop-up (PaidSheet + PostPayGst), so NO state / PIN step runs before Razorpay.
 * false only when that pop-up is switched off (VITE_PAID_SHEET_DISABLED=1): then, exactly as Class 10, the state step stays before paying.
 */
export function buyC12Series(product: C12Buyable, deps: C12BuyDeps = DEFAULT_DEPS, opts: { postPay?: boolean } = {}): Promise<C12BuyOutcome> {
  const postPay = opts.postPay !== false;
  // ORDER-DEDUP-2 (as buyPack): a second tap while this buy is pending shares it - one order.
  return dedupeSignedInBuy(`c12|${c12BuyInfo(product).sku}|${postPay ? "post" : "pre"}`, deps, () => buyC12SeriesOnce(product, deps, postPay));
}

async function buyC12SeriesOnce(product: C12Buyable, deps: C12BuyDeps, postPay: boolean): Promise<C12BuyOutcome> {
  const info = c12BuyInfo(product);
  try {
    const [order, Razorpay, prefill] = await Promise.all([
      postPay ? deps.createOrder(info.sku, { postPay: true }) : deps.createOrder(info.sku),
      deps.loadScript(),
      deps.prefill ? deps.prefill().catch((): CheckoutPrefill => ({})) : Promise.resolve<CheckoutPrefill>({}),
    ]);
    let sawFailure = false;
    // The server's price differs from what this device showed -> the student confirms it first (Class 10's GST-EXCL-1 step).
    if (!(await confirmServerPrice(order))) return { status: "dismissed" };
    const success = await new Promise<RazorpaySuccess | null>((resolve) => {
      // PAY-HANG-1 (as buyPack): a buyer back from the UPI app to a sheet that keeps waiting is told to finish or cancel there.
      const hang = watchSheetForHang({ order: { orderId: order.orderId }, item: { kind: "pack", sku: info.sku }, onClosed: () => resolve(null) });
      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: "INR",
        order_id: order.orderId,
        name: "LazyTopper",
        description: razorpaySheetDescription(c12CheckoutDescription(product), order),
        handler: (response) => {
          hang.stop();
          resolve(response);
        },
        modal: {
          ondismiss: () => {
            hang.stop();
            resolve(null);
          },
        },
        ...razorpayUpiFirstOption(),
        ...prefillOption(prefill),
      });
      watchPaymentFailed(checkout, () => {
        sawFailure = true;
      });
      hang.attach(checkout);
      checkout.open();
    });
    if (!success) return sawFailure ? { status: "dismissed", afterFailure: true } : { status: "dismissed" };
    try {
      const grant = await deps.verify(success);
      if (grant.packId !== info.packId) return { status: "pending", orderId: order.orderId };
    } catch (e) {
      if (e instanceof PayOrderExpiredError) return { status: "expired" };
      return { status: "pending", orderId: order.orderId };
    }
    return { status: "paid", orderId: order.orderId, ...(order.amountPaise > 0 ? { amountInr: order.amountPaise / 100 } : {}) };
  } catch (e) {
    if (e instanceof PayAlreadyOwnedError) return { status: "already_owned" };
    if (isGstBuyerCancelled(e)) return { status: "dismissed" };
    return { status: "failed" };
  }
}

/**
 * C12-PAYFIRST-1 (owner 13 Dec 2026: "first purchases and then enters credentials", as Class 10) - how a SIGNED-OUT Class 12 Buy pays.
 * The Class 10 switches decide it, read the same way PacksShop reads them: packs on AND "Who will use it?" on -> "who" (the CheckoutSheet
 * pay-first flow: Razorpay first, then "who uses it", then sign in); packs on AND pay-by-phone on -> "phone" (GuestPaySheet); else null
 * -> the old sign-in redirect. VITE_C12_PAYFIRST_DISABLED=1 is a Class 12-only kill switch back to the sign-in redirect.
 * The server's own switches (PAYMENTS / GUEST_PAY / CHECKOUT_WHO / PACKS / TS_C12_ENABLED) still decide whether an order is made.
 */
export type C12PayFirstMode = "who" | "phone" | null;
export function c12PayFirstDisabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_C12_PAYFIRST_DISABLED;
    return /^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return false;
  }
}
export function c12PayFirstMode(): C12PayFirstMode {
  if (c12PayFirstDisabled() || !isPacksClientEnabled()) return null;
  if (isCheckoutWhoClientEnabled()) return "who";
  if (isGuestPayClientEnabled()) return "phone";
  return null;
}

/** The `?buy=` arrival (back from sign-in, the in-app hop, a parent's forwarded link, "Try again") for THIS product only. */
export function readC12BuyParam(search: string, product: C12Buyable): boolean {
  try {
    const all = new URLSearchParams(search).getAll("buy");
    return all.length === 1 && all[0] === c12BuyInfo(product).sku;
  } catch {
    return false;
  }
}

/** `<path>?buy=<sku>` - where sign-in returns a signed-out "Have an account? Sign in first" (an internal path: Login accepts it). */
export function c12ResumePath(product: C12Buyable, returnPath: string): string {
  return `${returnPath}?buy=${c12BuyInfo(product).sku}`;
}
