/**
 * parentPay — the browser half of parent pay (ASK-PARENTS-PAY-1): the link a student sends
 * with "Share QR code" / "Forward link to parents" (PAYWALL-PAY-1), and the parent's page.
 *
 * ★★ DARK BY DEFAULT. `isParentPayClientEnabled()` is false unless BOTH build flags
 * `VITE_PAYMENTS_ENABLED` and `VITE_PARENT_PAY_ENABLED` are on. The server has its own pair.
 *
 * ★★ THE BROWSER DECIDES NOTHING ABOUT MONEY, ACCESS OR WHOSE ACCOUNT IS PAID FOR.
 *   - The signed-in child asks the server for a link (`/api/pay/parent-link`). The server
 *     binds it to the child's VERIFIED uid and returns an opaque token plus the child's
 *     server prices, which the WhatsApp message quotes.
 *   - The parent's page sends only that token (and a pass TYPE). The server resolves the
 *     child from the token, prices the order from the child's record, and grants the pass
 *     to the child after verifying Razorpay's signed result. No uid is ever sent from here.
 *
 * PARENT-PACKS-1 (owner, 4 Nov 2026): a link may carry ONE PDF pack instead of the Board Pass. The CHILD fixes
 * the pack when the link is minted (parentPayPack `mintParentPackLink`); the server stores it on the link and
 * returns its price from the server table. The parent's page sends only the token (`product: "pack"`): it can
 * never pick a different pack, target, account or amount. Every parent-facing line names the "Board Pass" (or
 * the pack), never "Premium".
 *
 * ★ THE TOKEN TRAVELS IN THE URL FRAGMENT (`/pricing#pp=<token>`): a fragment is never sent
 * to a server, never appears in a Referer, and no analytics vendor receives it (GA4 and
 * Vercel get a redacted path; Meta sends nothing from an address with a hash).
 */
import { adClickBody, hasAdClick, orderSourceFields } from "../analytics/visitSource";
import { adSignalFields, metaIcAfterOrder } from "../analytics/adSignals";
import { loadCheckoutScript, watchPaymentFailed, type PassType, type RazorpayConstructor, type RazorpaySuccess } from "./checkout";
// PARENT-PACKS-1: the pack half lives in ./parentPayPack (a lazy chunk); only types are shared here (erased at build).
import type { ParentPackRef } from "./parentPayPack";
import { confirmServerPrice, serverPriceFields, razorpaySheetDescription } from "./priceConfirm";
import { watchSheetForHang } from "./payReturn";
import { razorpayUpiFirstOption } from "./razorpayDisplay";
import { gstBuyerOrderFields, gstStateFieldOn, isGstBuyerCancelled } from "./gstBuyerOrder";

export const PARENT_LINK_ENDPOINT = "/api/pay/parent-link";
export const PARENT_VIEW_ENDPOINT = "/api/pay/parent/view";
export const PARENT_ORDER_ENDPOINT = "/api/pay/parent/order";
export const PARENT_VERIFY_ENDPOINT = "/api/pay/parent/verify";

/** The fragment key the parent's link carries. */
export const PARENT_PAY_HASH_KEY = "pp";
/** Mirror of server/routes/parentPay.cjs TOKEN_PATTERN: 32 random bytes, base64url. */
export const PARENT_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export type ParentPayLang = "en" | "hi";

/** The child's SERVER prices in rupees, as the mint / view responses carry them. */
export interface ParentPrices {
  month: number | null;
  till_boards: number | null;
}

function readFlag(name: "payments" | "parent"): string {
  try {
    // Literal `import.meta.env.VITE_…` expressions, so Vite and Vitest both rewrite them.
    const raw: unknown =
      name === "payments" ? import.meta.env.VITE_PAYMENTS_ENABLED : import.meta.env.VITE_PARENT_PAY_ENABLED;
    return raw === undefined || raw === null ? "" : String(raw).trim();
  } catch {
    return "";
  }
}

export function isParentPayClientEnabled(): boolean {
  const on = (v: string) => /^(1|true|on|yes)$/i.test(v);
  return on(readFlag("payments")) && on(readFlag("parent"));
}

/** The token in a location hash (`#pp=<token>`), or null. Anything else is ignored. */
export function readParentPayToken(hash: string | null | undefined): string | null {
  const raw = String(hash || "").replace(/^#/, "");
  if (!raw) return null;
  for (const part of raw.split("&")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq) !== PARENT_PAY_HASH_KEY) continue;
    const value = part.slice(eq + 1);
    return PARENT_TOKEN_PATTERN.test(value) ? value : null;
  }
  return null;
}

/** The link a parent opens: this site's /pricing page with the token in the FRAGMENT. */
export function parentPayUrl(token: string, origin: string, base = "/"): string {
  const b = base.endsWith("/") ? base : `${base}/`;
  return `${origin}${b}pricing#${PARENT_PAY_HASH_KEY}=${token}`;
}

/** Whole days a link has left, at least 1 (the message says "works for N days"). */
export function daysLeft(expiresAtIso: string, nowMs: number): number {
  const exp = Date.parse(expiresAtIso);
  if (!Number.isFinite(exp)) return 1;
  return Math.max(1, Math.round((exp - nowMs) / (24 * 60 * 60 * 1000)));
}

/* The parent MESSAGE (buildAskParentMessage, the TRIAL-SELL-1 proof) lives in ./parentPayMessage (PARENT-PACKS-1): this
   module rides on the light paywall gate (entry chunk) and the message is needed only by the lazy share sheet. */

/* ── network ─────────────────────────────────────────────────────────────── */

export async function childAuthHeaders(): Promise<Record<string, string>> {
  const { authClient } = await import("./firebaseClient");
  const current = authClient?.currentUser ?? null;
  if (!current) throw new Error("signed-out");
  const token = await current.getIdToken().catch(() => null);
  if (!token) throw new Error("signed-out");
  return { Authorization: `Bearer ${token}` };
}

/** PARENT-PACKS-1: "owned" = the child already owns the link's pack (directly or through a Subject Pack / the Bundle). */
export type ParentLinkReason = "invalid" | "expired" | "used" | "covered" | "owned" | "failed";

export class ParentLinkError extends Error {
  readonly reason: ParentLinkReason;
  constructor(reason: ParentLinkReason) {
    super(reason);
    this.name = "ParentLinkError";
    this.reason = reason;
  }
}

export async function postJson(url: string, body: unknown, headers: Record<string, string> = {}): Promise<Record<string, unknown>> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = (await res.json()) as Record<string, unknown>;
  } catch {
    parsed = null;
  }
  if (res.ok && parsed && parsed.ok === true) return parsed;
  const reason = parsed && typeof parsed.reason === "string" ? parsed.reason : "";
  if (reason === "invalid" || reason === "expired" || reason === "used" || reason === "covered" || reason === "owned") throw new ParentLinkError(reason);
  throw new ParentLinkError("failed");
}

export function readPrices(v: unknown): ParentPrices {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? x : null);
  return { month: num(o.month), till_boards: num(o.till_boards) };
}

export interface MintedParentLink {
  token: string;
  expiresAt: string;
  prices: ParentPrices;
  /** PARENT-PACKS-1 - present on a pack link: the pack and its SERVER price. */
  pack?: ParentPackRef;
}

/** The signed-in child mints a link. Sends NOTHING but the child's own ID token. (A pack link: parentPayPack.) */
export async function mintParentLink(): Promise<MintedParentLink> {
  const json = await postJson(PARENT_LINK_ENDPOINT, { ...(hasAdClick() ? await adClickBody() : {}) }, await childAuthHeaders()); // CLICKID-1: the child's ad click rides on the link
  if (typeof json.token !== "string" || !PARENT_TOKEN_PATTERN.test(json.token) || typeof json.expiresAt !== "string") {
    throw new ParentLinkError("failed");
  }
  return { token: json.token, expiresAt: json.expiresAt, prices: readPrices(json.prices) };
}

export interface ParentLinkView {
  firstName: string;
  prices: ParentPrices;
  expiresAt: string;
  /** PARENT-PACKS-1 - a pack link: the pack and its SERVER price (then `prices` is empty). */
  pack?: ParentPackRef;
  /** GST-EXCL-1 - the SERVER's Board Pass GST breakup (from 7 Nov 2026); absent before it. */
  boardPassGst?: BoardPassGst;
}

/** GST-EXCL-1 - whole rupees, as the server stores them on the order. */
export interface BoardPassGst {
  baseInr: number;
  gstInr: number;
  totalInr: number;
}

/** The server's breakup, or undefined when it is missing or does not add up (never shown half-trusted). */
export function readBoardPassGst(v: unknown): BoardPassGst | undefined {
  if (!v || typeof v !== "object") return undefined;
  const o = v as Record<string, unknown>;
  const ok = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0;
  if (!ok(o.baseInr) || !ok(o.gstInr) || !ok(o.totalInr) || o.baseInr + o.gstInr !== o.totalInr) return undefined;
  return { baseInr: o.baseInr, gstInr: o.gstInr, totalInr: o.totalInr };
}

/** The parent's page: is the link live, whose first name, what the server charges. */
export async function viewParentLink(token: string): Promise<ParentLinkView> {
  const json = await postJson(PARENT_VIEW_ENDPOINT, { token });
  return {
    firstName: typeof json.firstName === "string" ? json.firstName : "",
    prices: readPrices(json.prices),
    expiresAt: typeof json.expiresAt === "string" ? json.expiresAt : "",
    ...(readBoardPassGst(json.boardPassGst) ? { boardPassGst: readBoardPassGst(json.boardPassGst) } : {}),
  };
}

/**
 * GST-PARENT-POSTPAY-1: Razorpay's signed proof of THIS payment (order id, payment id, checkout signature), kept in memory for the paid
 * screen's "For your GST invoice" block. The server re-checks the signature itself and decides by the stored order's payer type.
 */
export type ParentGstProof = { orderId: string; paymentId: string; signature: string };
export function parentGstProofOf(success: RazorpaySuccess): { gstProof?: ParentGstProof } {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = success;
  return typeof orderId === "string" && orderId && typeof paymentId === "string" && paymentId && typeof signature === "string" && signature ? { gstProof: { orderId, paymentId, signature } } : {};
}

export type ParentBuyOutcome =
  /** `duplicate` (PARENT-PACKS-1, pack links only - parentPayPack): the child already had the pack; nothing new was added. */
  | { status: "paid"; passEnd: string; firstName: string; orderId?: string; paymentId?: string; amountInr?: number; duplicate?: boolean; gstProof?: ParentGstProof }
  | { status: "dismissed" }
  /** PAY-RECOVER-1 — a verify error AFTER Razorpay's signed success. Never shown as a failure. */
  | { status: "pending"; gstProof?: ParentGstProof }
  | { status: "failed"; reason?: Exclude<ParentLinkReason, "failed"> };

export interface ParentBuyDeps {
  createOrder: (token: string, passType: PassType) => Promise<{ orderId: string; keyId: string; amountPaise: number }>;
  loadScript: () => Promise<RazorpayConstructor>;
  verify: (token: string, success: RazorpaySuccess) => Promise<{ passEnd: string; firstName: string }>;
}

export async function createParentOrder(token: string, passType: PassType) {
  // GST-INVOICE-1: the PARENT (the payer) confirms their state.
  const gst = gstStateFieldOn() ? await gstBuyerOrderFields(null, { postPay: true }) : {}; // host: ParentPayPanel's paid / pending screen mounts PostPayGst
  const signals = adSignalFields(); // META-IC-1
  const json = await postJson(PARENT_ORDER_ENDPOINT, { token, passType, ...gst, ...orderSourceFields(), ...(hasAdClick() ? await adClickBody() : {}), ...signals });
  const { orderId, keyId, amountPaise } = json;
  if (typeof orderId !== "string" || typeof keyId !== "string" || typeof amountPaise !== "number") {
    throw new ParentLinkError("failed");
  }
  metaIcAfterOrder(signals, json, passType);
  return { orderId, keyId, amountPaise, ...serverPriceFields(json) };
}

async function verifyParentPayment(token: string, success: RazorpaySuccess) {
  const json = await postJson(PARENT_VERIFY_ENDPOINT, {
    token,
    orderId: success.razorpay_order_id,
    paymentId: success.razorpay_payment_id,
    signature: success.razorpay_signature,
  });
  if (typeof json.passEnd !== "string") throw new ParentLinkError("failed");
  return { passEnd: json.passEnd, firstName: typeof json.firstName === "string" ? json.firstName : "" };
}

const DEFAULT_DEPS: ParentBuyDeps = {
  createOrder: createParentOrder,
  loadScript: () => loadCheckoutScript(),
  verify: verifyParentPayment,
};

/**
 * The parent's purchase: order (bound by the server to the child) -> Razorpay's checkout ->
 * server verify (grant to the child). Never throws.
 */
export async function buyPassAsParent(
  token: string,
  passType: PassType,
  deps: ParentBuyDeps = DEFAULT_DEPS,
): Promise<ParentBuyOutcome> {
  try {
    const [order, Razorpay] = await Promise.all([deps.createOrder(token, passType), deps.loadScript()]);
    // GST-EXCL-1 (review G2): the server's price differs from what this device showed -> confirm it before Razorpay opens.
    if (!(await confirmServerPrice(order))) return { status: "dismissed" };
    const success = await new Promise<RazorpaySuccess | null>((resolve) => {
      // PAY-HANG-1: the parent link has no status route and no ?buy= arrival -> the bar only says to finish or cancel in the UPI app (never a way to pay again).
      const hang = watchSheetForHang({ order: { orderId: order.orderId }, onClosed: () => resolve(null) });
      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: "INR",
        order_id: order.orderId,
        name: "LazyTopper",
        description: razorpaySheetDescription(`${passType === "month" ? "Monthly pass" : "Board Pass"} (for your child)`, order),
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
      });
      // PAY-RESCUE-1 - listen only: the sheet stays open for a retry and the server records the
      // reason from Razorpay's signed `payment.failed` webhook. Nothing is sent from here.
      watchPaymentFailed(checkout, () => undefined);
      hang.attach(checkout);
      checkout.open();
    });
    if (!success) return { status: "dismissed" };
    let verified: { passEnd: string; firstName: string };
    try {
      verified = await deps.verify(token, success);
    } catch {
      // PAY-RECOVER-1 — Razorpay has SIGNED a success: never "didn't go through" from here.
      // The webhook still grants the child's pass; the parent route has no auth, so no poll.
      return { status: "pending", ...parentGstProofOf(success) };
    }
    const { passEnd, firstName } = verified;
    const paymentId = typeof success.razorpay_payment_id === "string" && success.razorpay_payment_id ? success.razorpay_payment_id : undefined;
    const amountInr = Number.isFinite(order.amountPaise) && order.amountPaise > 0 ? order.amountPaise / 100 : undefined;
    return {
      status: "paid",
      passEnd,
      firstName,
      orderId: order.orderId, // META-PURCHASE-DEDUP-1: the one id of the sale (analytics only)
      ...(paymentId !== undefined ? { paymentId } : {}),
      ...(amountInr !== undefined ? { amountInr } : {}),
      ...parentGstProofOf(success),
    };
  } catch (e) {
    if (isGstBuyerCancelled(e)) return { status: "dismissed" };
    if (e instanceof ParentLinkError && e.reason !== "failed") return { status: "failed", reason: e.reason };
    return { status: "failed" };
  }
}
