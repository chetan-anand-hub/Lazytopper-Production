/**
 * checkout — the browser half of buying a pass (RAZORPAY-1).
 *
 * ★★ DARK BY DEFAULT (Z1). `isPaymentsClientEnabled()` is false unless the build env
 * `VITE_PAYMENTS_ENABLED` is on; while it is false nothing here runs and the pricing
 * page renders exactly as before.
 *
 * ★★ THE BROWSER DECIDES NOTHING ABOUT MONEY OR ACCESS. It asks the server for an
 * order (the server prices it), hands Razorpay's own checkout the order the server
 * created, and sends Razorpay's signed result back to the server to verify. Premium is
 * shown as active ONLY from the `passEnd` the server's grant returns — there is no
 * client-side activation anywhere in this file.
 *
 * ★ checkout.js is loaded from Razorpay's own origin, ONCE (one script tag, idempotent). Z3: on the Buy click. CHECKOUT-FAST-1: on a page
 *   that opens checkout it is also fetched EARLY, on INTENT only (the first touch / pointer press, or a buy button in view after the first
 *   scroll; never at first paint, never on idle) through `preloadCheckoutScript`, so a tap finds it already there. (/packs and /cbq-packs
 *   keep their older idle warm-up in PacksShop.) VITE_CHECKOUT_WARM_DISABLED=1 turns the early fetch off.
 */

import { VALIDITY_LABEL, VALIDITY_SHORT } from "../config/validity";
import { confirmServerPrice, serverPriceFields, type ServerGst, razorpaySheetDescription } from "./priceConfirm";
import { watchSheetForHang } from "./payReturn";
import { razorpayUpiFirstOption, type RazorpayDisplayConfig } from "./razorpayDisplay";
// GST-INVOICE-1: "Your state" before the order (off by default: the body is byte-identical).
import { gstBuyerOrderFields, gstStateFieldOn, isGstBuyerCancelled } from "./gstBuyerOrder";
import { waOptInOrderFields } from "./waOptIn";
import { adClickBody, hasAdClick, orderSourceFields } from "../analytics/visitSource";
import { adSignalFields, metaIcAfterOrder } from "../analytics/adSignals";
import { dedupeSignedInBuy } from "./orderInFlight";
// CHECKOUT-FAST-1: checkoutTiming.ts and packsMobilePreload.ts are loaded with dynamic import() - they stay OUT of the entry chunk (PERF-3 budget).

/** The two passes the server sells (server/services/passGrant.cjs PASS_TYPES). */
export type PassType = "month" | "till_boards";

/** Razorpay's hosted checkout script. The only third-party script this flow loads. */
export const CHECKOUT_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

export const PAY_ORDER_ENDPOINT = "/api/pay/order";
export const PAY_VERIFY_ENDPOINT = "/api/pay/verify";
/** PAY-STATUS-1 — "is my payment through?" for the caller's OWN order (auth required). */
export const PAY_STATUS_ENDPOINT = "/api/pay/status";

/** PRICING-1 — the server refused an order whose founding offer closed more than a day ago (`order_expired`). */
export const ORDER_EXPIRED_COPY = "This order expired — start again.";

/** Thrown by `postJson` for the server's `order_expired` refusal, so callers can tell it from a transient failure. */
export class PayOrderExpiredError extends Error {
  constructor() {
    super("order_expired");
    this.name = "PayOrderExpiredError";
  }
}

/**
 * PACKS-CLIENT-1 — the server refused a pack order because everything it would grant is already owned
 * (HTTP 409 `{ error: "already_owned" }`). Thrown by `postJson`, so a pass flow can never see it.
 */
export class PayAlreadyOwnedError extends Error {
  constructor() {
    super("already_owned");
    this.name = "PayAlreadyOwnedError";
  }
}

/**
 * MONEY-DUPGUARD-1 — the server refused a PASS order because the account's pass already runs to the boards
 * (HTTP 409 `{ error: "already_covered" }`). Nothing was ordered and Razorpay never opened. Distinct from
 * `PayAlreadyOwnedError` (packs only).
 */
export class PayAlreadyCoveredError extends Error {
  constructor() {
    super("already_covered");
    this.name = "PayAlreadyCoveredError";
  }
}

/** MONEY-DUPGUARD-1 — the calm line shown instead of a checkout when the server says the student is already covered. */
// Review F2: neutral "pass" - a month pass that runs past the board day covers the student too.
export const PASS_ALREADY_COVERED_COPY = `Your pass is already valid till ${VALIDITY_LABEL}. There's nothing more to pay.`;

// CHECKOUT-FAST-1: the wait copy (CHECKOUT_OPENING_COPY etc.) lives in checkoutTiming.ts, imported only by the checkout/buy chunks (not re-exported here: it would pull the module into the entry).

/** Z6 — the owner's failure sentence, word for word. */
export const PAYMENT_FAILED_COPY = "Payment didn't go through. You haven't been charged twice — try again.";

/** Z6 — shown after a verified grant, from the server's `passEnd`. */
export function premiumActiveUntilCopy(dateLabel: string): string {
  return `Premium is active until ${dateLabel}`;
}

/**
 * PAY-RECOVER-1 — shown while the server is asked about an order Razorpay already signed as
 * paid. Never the failure sentence once a signed success exists.
 */
export const PAYMENT_CHECKING_COPY = "Checking your payment…";

/**
 * PAY-RECOVER-1 (owner decision D4) — Razorpay signed a success but the server could not
 * confirm it yet. Premium still comes only from the server (verify, webhook or status).
 */
export const PAYMENT_STILL_CONFIRMING_COPY =
  "We're still confirming your payment with your bank. If money left your account, Premium turns on automatically — you won't be charged twice.";

/** Z10 — shown in the buy area first when a pass is already running. */
export function premiumAlreadyActiveCopy(dateLabel: string): string {
  return `Premium is already active until ${dateLabel}.`;
}

/**
 * ⚠ Read as a LITERAL `import.meta.env.VITE_…` expression, on purpose: Vite (build) and
 * Vitest (stubEnv) both rewrite that exact text; an aliased access would read undefined
 * in the production bundle. Under plain Node `import.meta.env` is undefined — "" here.
 */
function readPaymentsFlag(): string {
  try {
    const raw: unknown = import.meta.env.VITE_PAYMENTS_ENABLED;
    return raw === undefined || raw === null ? "" : String(raw).trim();
  } catch {
    return "";
  }
}

/** Z1 — the CLIENT switch. Same truthy grammar as the server's `PAYMENTS_ENABLED`. */
export function isPaymentsClientEnabled(): boolean {
  return /^(1|true|on|yes)$/i.test(readPaymentsFlag());
}

/** "27 October 2026" — the IST calendar date of an instant, or null if unreadable. */
export function formatPassDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export interface PayOrder {
  orderId: string;
  keyId: string;
  amountPaise: number;
  /** GST-EXCL-1 (G2): the server's breakup, on an order created at/after 00:00 IST 7 Nov 2026. */
  gst?: ServerGst;
  packCreditInr?: number;
}

export interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: "INR";
  order_id: string;
  name: string;
  description: string;
  handler: (response: RazorpaySuccess) => void;
  modal: { ondismiss: () => void };
  /** RZP-UPI-FIRST-1 - UPI block first, every method still shown; absent under the kill switch. */
  config?: RazorpayDisplayConfig;
  /** PAY-RESCUE-1 - only values we already hold for the signed-in user; absent when we hold none. */
  prefill?: CheckoutPrefill;
  /** PAY-HANG-1 - Razorpay's own sheet timeout (seconds); absent under VITE_PAY_HANG_DISABLED=1. */
  timeout?: number;
  /** PAY-PHONE-1 - Razorpay's own read-only lock: the guest's number is shown but cannot be changed in the sheet. */
  readonly?: { contact?: boolean; email?: boolean };
}

interface RazorpayInstance {
  open(): void;
  /** PAY-HANG-1 - Razorpay's own close(); optional so a fake / older instance never breaks checkout. */
  close?(): void;
  /** Razorpay's event hook; `payment.failed` fires while the sheet stays open for a retry. */
  on?(event: "payment.failed", callback: () => void): void;
}

/** PAY-RESCUE-1 - what we may hand Razorpay to skip one of its screens. Both fields are optional. */
export interface CheckoutPrefill {
  email?: string;
  contact?: string;
}

/**
 * PAY-RESCUE-1 - the signed-in user's email / phone, ONLY if the Firebase account already holds them.
 * Best effort and silent: signed-out, no field, or any error -> `{}` (no `prefill` is sent at all).
 */
export async function readCheckoutPrefill(): Promise<CheckoutPrefill> {
  try {
    const { authClient } = await import("./firebaseClient");
    const user = authClient?.currentUser ?? null;
    if (!user) return {};
    const email = typeof user.email === "string" ? user.email.trim() : "";
    const phone = typeof user.phoneNumber === "string" ? user.phoneNumber.trim() : "";
    return { ...(email ? { email } : {}), ...(phone ? { contact: phone } : {}) };
  } catch {
    return {};
  }
}

/** `prefill` option for Razorpay, or nothing when we hold neither value. */
export function prefillOption(prefill: CheckoutPrefill | undefined): { prefill?: CheckoutPrefill } {
  return prefill && (prefill.email || prefill.contact) ? { prefill } : {};
}

/**
 * PAY-RESCUE-1 - listen for Razorpay's `payment.failed` WITHOUT closing or resolving anything: the sheet
 * stays open so the student can retry inside it. We only remember that a failure happened, so a later
 * close can offer the parent hand-off. The failure REASON is recorded by the server from Razorpay's
 * signed `payment.failed` webhook (server/routes/payments.cjs), never sent from here.
 */
export function watchPaymentFailed(instance: RazorpayInstance, onFailed: () => void): void {
  try {
    if (typeof instance.on === "function") instance.on("payment.failed", onFailed);
  } catch {
    /* a missing / throwing hook must never break checkout */
  }
}

export type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayInstance;

/**
 * PAY-PHONE-1 (B) - what the Board Pass is, as Razorpay shows it inside the payment window. Taken from the existing
 * /pricing copy ("Checked answers, your personal tutor and Mistake Intelligence come with Premium"); no new claim.
 */
export const BOARD_PASS_CHECKOUT_DESCRIPTION = `Board Pass \u00b7 checked answers, your personal tutor and Mistake Intelligence, ${VALIDITY_SHORT}`;

type WindowWithRazorpay = Window & { Razorpay?: RazorpayConstructor };

let scriptPromise: Promise<RazorpayConstructor> | null = null;

/**
 * Inject checkout.js once and resolve Razorpay's constructor. ONE script tag: a second call (a warm-up, then a tap) shares the first's
 * promise; a failed load is forgotten so the next call can retry.
 */
function injectCheckoutScript(doc: Document): Promise<RazorpayConstructor> {
  const win = doc.defaultView as WindowWithRazorpay | null;
  if (win && typeof win.Razorpay === "function") return Promise.resolve(win.Razorpay);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<RazorpayConstructor>((resolve, reject) => {
    const existing = doc.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SCRIPT_URL}"]`);
    const script = existing ?? doc.createElement("script");
    const onLoad = () => {
      const ctor = (doc.defaultView as WindowWithRazorpay | null)?.Razorpay;
      if (typeof ctor === "function") resolve(ctor);
      else reject(new Error("checkout.js loaded without Razorpay"));
    };
    script.addEventListener("load", onLoad);
    script.addEventListener("error", () => {
      script.remove(); // a failed tag must not be found again by the retry (it would never fire load)
      reject(new Error("checkout.js failed to load"));
    });
    if (!existing) {
      script.src = CHECKOUT_SCRIPT_URL;
      script.async = true;
      doc.head.appendChild(script);
    }
  }).catch((e: unknown) => {
    scriptPromise = null;
    throw e;
  });
  return scriptPromise;
}

/**
 * Z3 — called by every buy flow AT THE BUY TAP (in parallel with the order call). Resolves Razorpay's constructor, instrumented
 * (CHECKOUT-FAST-1 part 4: tap -> sheet time, dismiss / failure / abandonment events), and starts the measured attempt.
 */
export function loadCheckoutScript(doc: Document = document): Promise<RazorpayConstructor> {
  const win = doc.defaultView as WindowWithRazorpay | null;
  const warm = Boolean(win && typeof win.Razorpay === "function");
  const tapAt = typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
  const injected = injectCheckoutScript(doc); // starts at the tap, exactly as before
  const timing = import("./checkoutTiming").catch(() => null); // measurement only: if it cannot load, the purchase goes on un-instrumented
  return Promise.all([injected, timing]).then(([ctor, t]) => {
    if (!t) return ctor;
    t.beginCheckoutAttempt(warm, tapAt);
    return t.instrumentRazorpay(ctor);
  });
}

/**
 * CHECKOUT-FAST-1 — fetch checkout.js WITHOUT a tap (the warm-up): the same single script tag, no measured attempt, failures swallowed.
 * Never called at first paint: `warmCheckoutOnPage` / PacksShop's warm-up call it after `load`, once idle or when a buy button is in view.
 */
export function preloadCheckoutScript(doc: Document = document): Promise<RazorpayConstructor> {
  void import("./checkoutTiming").then((t) => t.ensureTapTracking(doc)).catch(() => undefined);
  return injectCheckoutScript(doc);
}

/**
 * CHECKOUT-FAST-1 — a page that opens Razorpay but has no PacksShop warm-up of its own (/board-pass, /for-parents) calls this from an
 * effect: after `load`, on INTENT only (the first touch / pointer press, or a buy button scrolling into view - never on idle: Razorpay's
 * iframe bundle is a long task on a low-end phone) it opens Razorpay's connections and fetches checkout.js. Once per page load. No order, no server call. Off with VITE_CHECKOUT_WARM_DISABLED=1 (and with the packs preload switch).
 */
export function warmCheckoutOnPage(): void {
  if (!isPaymentsClientEnabled() || String(import.meta.env.VITE_CHECKOUT_WARM_DISABLED ?? "").trim() === "1") return;
  void import("../lib/packs/packsMobilePreload")
    .then((m) => m.schedulePacksWarmup({ key: "checkout", preloadChunks: () => undefined, loadScript: () => preloadCheckoutScript(), intentOnly: true }))
    .catch(() => undefined);
}

/** Test seam: forget a loaded script promise. */
export function resetCheckoutScriptForTests(): void {
  scriptPromise = null;
}

export async function authHeaders(): Promise<Record<string, string>> {
  const { authClient } = await import("./firebaseClient");
  const current = authClient?.currentUser ?? null;
  if (!current) throw new Error("signed-out");
  const token = await current.getIdToken().catch(() => null);
  if (!token) throw new Error("signed-out");
  return { Authorization: `Bearer ${token}` };
}

async function postJson(url: string, body: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await authHeaders()) },
    body: JSON.stringify(body),
  });
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = (await res.json()) as Record<string, unknown>;
  } catch {
    parsed = null;
  }
  if (!res.ok && parsed && parsed.reason === "order_expired") throw new PayOrderExpiredError();
  if (res.status === 409 && parsed && parsed.error === "already_owned") throw new PayAlreadyOwnedError();
  if (res.status === 409 && parsed && parsed.error === "already_covered") throw new PayAlreadyCoveredError();
  if (!res.ok || !parsed || parsed.ok !== true) throw new Error(`request failed: ${res.status}`);
  return parsed;
}

/** Z2 — the server prices and creates the order. Only the pass TYPE is sent. */
export async function createPayOrder(passType: PassType, opts: { postPay?: boolean } = {}): Promise<PayOrder> {
  const gst = gstStateFieldOn() ? await gstBuyerOrderFields(authHeaders, opts) : {};
  const signals = adSignalFields(); // META-IC-1: the attempt id rides the body and the InitiateCheckout below
  const json = await postJson(PAY_ORDER_ENDPOINT, { passType, ...gst, ...waOptInOrderFields(), ...orderSourceFields(), ...(hasAdClick() ? await adClickBody() : {}), ...signals }); // WHATSAPP-OPTIN-1: only a valid number + the tick
  const { orderId, keyId, amountPaise } = json;
  if (typeof orderId !== "string" || typeof keyId !== "string" || typeof amountPaise !== "number") {
    throw new Error("malformed order");
  }
  metaIcAfterOrder(signals, json, passType);
  return { orderId, keyId, amountPaise, ...serverPriceFields(json) };
}

/** Z4 — the server verifies and grants. Returns the grant's `passEnd`. */
export async function verifyPayment(success: RazorpaySuccess): Promise<{ passEnd: string }> {
  const json = await postJson(PAY_VERIFY_ENDPOINT, {
    orderId: success.razorpay_order_id,
    paymentId: success.razorpay_payment_id,
    signature: success.razorpay_signature,
  });
  if (typeof json.passEnd !== "string") throw new Error("verified without a passEnd");
  return { passEnd: json.passEnd };
}

/* ── PACKS-CLIENT-1 · the PDF-pack variants of order / verify / status ────────────
 * Same endpoints, same server-verified rule: a pack is shown as owned ONLY from the server's
 * `kind: "pack"` response. Pass behaviour above is untouched (createPayOrder / verifyPayment
 * still require a pass type and a `passEnd`).
 */

/** The pack the server confirmed (PACKS contract §1: `{ ok, kind: "pack", packId, sku, target }`). */
export interface PackGrant {
  packId: string;
  sku: string;
  target: string;
}

function readPackGrant(json: Record<string, unknown>): PackGrant | null {
  if (json.kind !== "pack") return null;
  const { packId, sku, target } = json;
  if (typeof packId !== "string" || !packId || typeof sku !== "string" || !sku) return null;
  return { packId, sku, target: typeof target === "string" ? target : "" };
}

/** The server prices and creates a pack order. Only the sku and (where the sku has one) the target are sent. */
export async function createPackOrder(sku: string, packTarget?: string, opts: { postPay?: boolean } = {}): Promise<PayOrder> {
  const gst = gstStateFieldOn() ? await gstBuyerOrderFields(authHeaders, opts) : {};
  const signals = adSignalFields(); // META-IC-1
  const json = await postJson(PAY_ORDER_ENDPOINT, {
    passType: sku,
    ...(packTarget !== undefined ? { packTarget } : {}),
    ...gst,
    ...waOptInOrderFields(), // WHATSAPP-OPTIN-1: only a valid number + the tick
    ...orderSourceFields(), ...(hasAdClick() ? await adClickBody() : {}), // ORDER-SOURCE-1
    ...signals, // SERVER-EVENTS-1
  });
  const { orderId, keyId, amountPaise } = json;
  if (typeof orderId !== "string" || typeof keyId !== "string" || typeof amountPaise !== "number") {
    throw new Error("malformed order");
  }
  metaIcAfterOrder(signals, json, sku);
  return { orderId, keyId, amountPaise, ...serverPriceFields(json) };
}

/** The server verifies and grants a pack. A pass-shaped response (or none) is an error, never a grant. */
export async function verifyPackPayment(success: RazorpaySuccess): Promise<PackGrant> {
  const json = await postJson(PAY_VERIFY_ENDPOINT, {
    orderId: success.razorpay_order_id,
    paymentId: success.razorpay_payment_id,
    signature: success.razorpay_signature,
  });
  const grant = readPackGrant(json);
  if (!grant) throw new Error("verified without a pack grant");
  return grant;
}

export type PackStatusResult =
  | { state: "paid"; grant: PackGrant; orderId?: string; paymentId?: string; amountInr?: number }
  | { state: "pending" }
  | { state: "expired" }
  | { state: "unknown" };

/**
 * "Is my pack payment through?" for the caller's OWN order. Spends one of the order's status calls
 * (the same per-tab cap as passes). Never throws.
 */
export async function checkPackPayStatus(orderId: string, deps: PayStatusDeps = DEFAULT_STATUS_DEPS): Promise<PackStatusResult> {
  if (!orderId || !takeStatusCheck(orderId)) return { state: "unknown" };
  let json: Record<string, unknown>;
  try {
    json = await deps.post(PAY_STATUS_ENDPOINT, { orderId });
  } catch (statusError) {
    return statusError instanceof PayOrderExpiredError ? { state: "expired" } : { state: "unknown" };
  }
  if (json.state === "paid") {
    const grant = readPackGrant(json);
    if (!grant) return { state: "unknown" };
    const paymentId = typeof json.paymentId === "string" && json.paymentId ? json.paymentId : undefined;
    const amountInr = typeof json.amountInr === "number" && Number.isFinite(json.amountInr) && json.amountInr > 0 ? json.amountInr : undefined;
    return { state: "paid", grant, orderId, ...(paymentId !== undefined ? { paymentId } : {}), ...(amountInr !== undefined ? { amountInr } : {}) };
  }
  return json.state === "pending" ? { state: "pending" } : { state: "unknown" };
}

export type BuyOutcome =
  | {
      status: "paid";
      passEnd: string;
      /** META-PURCHASE-DEDUP-1 — Razorpay's ORDER id: the one id of the sale for analytics. Analytics only. */
      orderId?: string;
      /** FOLLOWUPS-1 A4 — Razorpay's payment id (from its signed result). Analytics only. */
      paymentId?: string;
      /** FOLLOWUPS-1 A4 — the SERVER order's amount in rupees (amountPaise / 100). Analytics only. */
      amountInr?: number;
    }
  /** `afterFailure`: Razorpay reported a failed payment before the sheet was closed (PAY-RESCUE-1). */
  | { status: "dismissed"; afterFailure?: boolean }
  /** PRICING-1 — the server refused the order as expired (before capture): nothing was taken; start again. */
  | { status: "expired" }
  /** MONEY-DUPGUARD-1 — the server refused the order: the pass already runs to the boards. No order, no checkout, no charge. */
  | { status: "already_covered" }
  /**
   * PAY-RECOVER-1 — Razorpay's handler returned a SIGNED success but the server's verify
   * errored (network, timeout, 5xx, a rejection). The money may well have left the account,
   * so this is never `failed`: the caller asks `checkPayStatus(orderId)` instead.
   */
  | { status: "pending"; orderId: string; paymentId?: string }
  | { status: "failed" };

export interface BuyDeps {
  createOrder: typeof createPayOrder;
  loadScript: () => Promise<RazorpayConstructor>;
  verify: typeof verifyPayment;
  /** PAY-RESCUE-1 - optional; absent in injected test deps. */
  prefill?: () => Promise<CheckoutPrefill>;
}

const DEFAULT_DEPS: BuyDeps = {
  createOrder: createPayOrder,
  loadScript: () => loadCheckoutScript(),
  verify: verifyPayment,
  prefill: readCheckoutPrefill,
};

/**
 * The whole purchase: order -> Razorpay's checkout -> server verify. Never throws.
 * Order-creation / script-load failures are `{ status: "failed" }`; closing the checkout is
 * `dismissed`; a verify error AFTER Razorpay's signed success is `pending` (PAY-RECOVER-1).
 */
/** `opts.postPay`: the host mounts the paid-screen GST block (PaidSheet with an order id), so no state step comes before Razorpay. */
export function buyPass(passType: PassType, deps: BuyDeps = DEFAULT_DEPS, opts: { postPay?: boolean } = {}): Promise<BuyOutcome> {
  // ORDER-DEDUP-2: a second call for the same pass while this buy is pending (create-order in flight / Razorpay open) shares it: one order.
  return dedupeSignedInBuy(`pass|${passType}|${opts.postPay ? "post" : "pre"}`, deps, () => buyPassOnce(passType, deps, opts));
}

async function buyPassOnce(passType: PassType, deps: BuyDeps, opts: { postPay?: boolean }): Promise<BuyOutcome> {
  try {
    const [order, Razorpay, prefill] = await Promise.all([
      opts.postPay ? deps.createOrder(passType, opts) : deps.createOrder(passType),
      deps.loadScript(),
      deps.prefill ? deps.prefill().catch((): CheckoutPrefill => ({})) : Promise.resolve<CheckoutPrefill>({}),
    ]);
    // GST-EXCL-1 (review G2): the server's price differs from what this device showed -> confirm it before Razorpay opens.
    if (!(await confirmServerPrice(order))) return { status: "dismissed" };
    // PAY-RECOVER-1 — remember THIS tab's open order (an order id, never premium state).
    writePayPending(order.orderId);
    let sawFailure = false;
    let paidViaStatus = false;
    const success = await new Promise<RazorpaySuccess | null>((resolve) => {
      // PAY-HANG-1: a buyer back from the UPI app to a sheet that keeps "waiting" gets a way out (signed-in: the existing status call).
      const hang = watchSheetForHang({
        order: { orderId: order.orderId },
        item: { kind: "pass" },
        signedInStatus: async () => {
          const r = await checkPayStatus(order.orderId);
          // "No payment found yet" is said plainly; a signed-in status never invites a second payment.
          return r.state === "paid" ? "paid" : r.state === "pending" ? "pending" : "none";
        },
        // The server says it is paid: this flow continues as "pending" (the existing confirming / hold / poll path), never "dismissed".
        onPaid: () => {
          paidViaStatus = true;
          resolve(null);
          return true;
        },
        onClosed: () => resolve(null),
      });
      const checkout = new Razorpay({
        key: order.keyId,
        // The amount is the SERVER's order amount — the checkout charges the order.
        amount: order.amountPaise,
        currency: "INR",
        order_id: order.orderId,
        name: "LazyTopper",
        description: razorpaySheetDescription(passType === "month" ? "Premium pass for a month" : BOARD_PASS_CHECKOUT_DESCRIPTION, order),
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
    // PAY-RECOVER-1 — the marker is KEPT on dismiss: a UPI app can finish after the sheet closes.
    if (!success && paidViaStatus) return { status: "pending", orderId: order.orderId };
    if (!success) return sawFailure ? { status: "dismissed", afterFailure: true } : { status: "dismissed" };
    // FOLLOWUPS-1 A4 — additive, analytics only: Razorpay's payment id is read from its signed
    // result (before the verify, so a `pending` outcome can carry it) and the amount from the
    // SERVER order; neither value is sent anywhere by this function.
    const paymentId = typeof success.razorpay_payment_id === "string" && success.razorpay_payment_id ? success.razorpay_payment_id : undefined;
    let passEnd: string;
    try {
      ({ passEnd } = await deps.verify(success));
    } catch (verifyError) {
      if (verifyError instanceof PayOrderExpiredError) {
        clearPayPending(order.orderId);
        return { status: "expired" };
      }
      // PAY-RECOVER-1 — past this line Razorpay has SIGNED a success: whatever the verify
      // error, the honest state is "still checking", never "didn't go through".
      return { status: "pending", orderId: order.orderId, ...(paymentId !== undefined ? { paymentId } : {}) };
    }
    clearPayPending(order.orderId);
    const amountInr = Number.isFinite(order.amountPaise) && order.amountPaise > 0 ? order.amountPaise / 100 : undefined;
    return {
      status: "paid",
      passEnd,
      orderId: order.orderId,
      ...(paymentId !== undefined ? { paymentId } : {}),
      ...(amountInr !== undefined ? { amountInr } : {}),
    };
  } catch (e) {
    // GST-INVOICE-1: closing "Your state" is closing the checkout - nothing was ordered, nothing was charged.
    if (isGstBuyerCancelled(e)) return { status: "dismissed" };
    if (e instanceof PayAlreadyCoveredError) return { status: "already_covered" };
    return { status: "failed" };
  }
}

/* ── PAY-RECOVER-1 · the pending-order marker and the status check ───────────── */

/**
 * sessionStorage key: `{ orderId, at, checks }` for the order THIS tab last opened a checkout
 * for. An order id and a counter — never a tier, a trial or a passEnd. Registered in
 * studentDataMap.ts. Cleared on paid / a server `paid`, and ignored (and removed) after 30 min.
 */
export const PAY_PENDING_KEY = "lazytopper.payPending";

/** The marker is forgotten after this long. */
export const PAY_PENDING_TTL_MS = 30 * 60 * 1000;

/**
 * `/api/pay/status` shares the `payments` rate budget (20 soft / 60 hard a day) with order
 * and verify, so ONE order may cost at most this many status calls in this tab — across
 * the post-checkout polls, "Check again" and the return-to-tab refresh together.
 */
export const MAX_STATUS_CHECKS_PER_ORDER = 6;

export interface PayPendingMarker {
  orderId: string;
  at: number;
  checks: number;
}

function sessionStore(): Storage | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

function writeMarker(marker: PayPendingMarker): void {
  try {
    sessionStore()?.setItem(PAY_PENDING_KEY, JSON.stringify(marker));
  } catch {
    /* storage blocked: recovery falls back to the webhook + the next hydrate */
  }
}

export function writePayPending(orderId: string, now: number = Date.now()): void {
  writeMarker({ orderId, at: now, checks: 0 });
}

/** The live marker, or null. An expired or unreadable marker is removed. */
export function readPayPending(nowMs?: number): PayPendingMarker | null {
  const store = sessionStore();
  if (!store) return null;
  let raw: string | null = null;
  try {
    raw = store.getItem(PAY_PENDING_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  // The wall clock is read only when a marker exists (its expiry is a wall-clock 30 minutes).
  const now = nowMs ?? Date.now();
  try {
    const parsed = JSON.parse(raw) as Partial<PayPendingMarker>;
    const ok =
      typeof parsed.orderId === "string" &&
      parsed.orderId.length > 0 &&
      typeof parsed.at === "number" &&
      Number.isFinite(parsed.at) &&
      now - parsed.at <= PAY_PENDING_TTL_MS &&
      parsed.at <= now + 60_000;
    if (ok) {
      const checks = typeof parsed.checks === "number" && Number.isFinite(parsed.checks) ? parsed.checks : 0;
      return { orderId: parsed.orderId as string, at: parsed.at as number, checks };
    }
  } catch {
    /* fall through: remove */
  }
  clearPayPending();
  return null;
}

/** Remove the marker — only when it is for `orderId`, if one is given. */
export function clearPayPending(orderId?: string): void {
  const store = sessionStore();
  if (!store) return;
  try {
    if (orderId !== undefined) {
      const raw = store.getItem(PAY_PENDING_KEY);
      if (raw) {
        try {
          if ((JSON.parse(raw) as { orderId?: unknown }).orderId !== orderId) return;
        } catch {
          /* unreadable: remove it */
        }
      }
    }
    store.removeItem(PAY_PENDING_KEY);
  } catch {
    /* ignore */
  }
}

export type PayStatusResult =
  | { state: "paid"; passEnd: string; orderId?: string; paymentId?: string; amountInr?: number }
  | { state: "pending" }
  /** PRICING-1 — the server refused the order as expired; it will never be paid. */
  | { state: "expired" }
  /** Razorpay unreachable, the request failed, or this tab's status budget is spent. */
  | { state: "unknown" };

/**
 * Status calls spent per order in THIS tab's memory. The sessionStorage marker carries the
 * same count across a reload; this map keeps the cap when the marker is missing (storage
 * blocked, expired, cleared, or the order belongs to another tab), so the
 * MAX_STATUS_CHECKS_PER_ORDER cap holds regardless of storage.
 */
const statusChecksInMemory = new Map<string, number>();

/** Test seam: forget the in-memory status-call counts. */
export function resetPayStatusBudgetForTests(): void {
  statusChecksInMemory.clear();
}

function statusChecksUsed(orderId: string, marker: PayPendingMarker | null): number {
  const stored = marker && marker.orderId === orderId ? marker.checks : 0;
  return Math.max(stored, statusChecksInMemory.get(orderId) ?? 0);
}

/**
 * Spend one of the order's status calls. False once MAX_STATUS_CHECKS_PER_ORDER are spent —
 * counted as the larger of the marker's count and this tab's in-memory count.
 */
function takeStatusCheck(orderId: string): boolean {
  const marker = readPayPending();
  const used = statusChecksUsed(orderId, marker);
  if (used >= MAX_STATUS_CHECKS_PER_ORDER) return false;
  statusChecksInMemory.set(orderId, used + 1);
  if (marker && marker.orderId === orderId) writeMarker({ ...marker, checks: used + 1 });
  return true;
}

/** How many status calls this order still has in this tab. */
export function statusChecksLeft(orderId: string): number {
  return Math.max(0, MAX_STATUS_CHECKS_PER_ORDER - statusChecksUsed(orderId, readPayPending()));
}

/* ── PAY-RECOVER-1 · in-tab "order settled" emitter ────────────────────────────
 * A server `paid` can arrive through the buy area's own polls OR through the return-to-tab
 * refresh in useSubscription. Both go through checkPayStatus, which announces it here, so the
 * buy area settles (active copy + its one `purchase`) whichever path got the answer.
 */
export type PaySettledListener = (orderId: string, result: Extract<PayStatusResult, { state: "paid" }>) => void;

const paySettledListeners = new Set<PaySettledListener>();

export function onPaySettled(listener: PaySettledListener): () => void {
  paySettledListeners.add(listener);
  return () => {
    paySettledListeners.delete(listener);
  };
}

function emitPaySettled(orderId: string, result: Extract<PayStatusResult, { state: "paid" }>): void {
  for (const listener of Array.from(paySettledListeners)) {
    try {
      listener(orderId, result);
    } catch {
      /* one bad listener must not starve the others */
    }
  }
}

export interface PayStatusDeps {
  post: (url: string, body: unknown) => Promise<Record<string, unknown>>;
}

const DEFAULT_STATUS_DEPS: PayStatusDeps = { post: postJson };

/**
 * PAY-STATUS-1 route: `POST /api/pay/status { orderId }` ->
 * `{ ok, state: "paid", passEnd, paymentId, amountInr } | { ok, state: "pending" } | { ok, state: "unknown" }`.
 * Never throws. Premium is believed only from the server's `passEnd` (CLAUDE.md §5).
 */
export async function checkPayStatus(orderId: string, deps: PayStatusDeps = DEFAULT_STATUS_DEPS): Promise<PayStatusResult> {
  if (!orderId) return { state: "unknown" };
  if (!takeStatusCheck(orderId)) return { state: "unknown" };
  let json: Record<string, unknown>;
  try {
    json = await deps.post(PAY_STATUS_ENDPOINT, { orderId });
  } catch (statusError) {
    if (statusError instanceof PayOrderExpiredError) {
      clearPayPending(orderId);
      return { state: "expired" };
    }
    return { state: "unknown" };
  }
  if (json.state === "paid" && typeof json.passEnd === "string" && json.passEnd) {
    clearPayPending(orderId);
    const paymentId = typeof json.paymentId === "string" && json.paymentId ? json.paymentId : undefined;
    const amountInr = typeof json.amountInr === "number" && Number.isFinite(json.amountInr) && json.amountInr > 0 ? json.amountInr : undefined;
    const paid: Extract<PayStatusResult, { state: "paid" }> = {
      state: "paid",
      passEnd: json.passEnd,
      orderId,
      ...(paymentId !== undefined ? { paymentId } : {}),
      ...(amountInr !== undefined ? { amountInr } : {}),
    };
    emitPaySettled(orderId, paid);
    return paid;
  }
  if (json.state === "pending") return { state: "pending" };
  return { state: "unknown" };
}
