/**
 * checkoutLeak - CHECKOUT-LEAK-1 (1 Dec 2026). November: ~996 checkouts started, 55 paid; Razorpay logged only 13 real attempts.
 * People open the sheet and leave before trying (most students have no UPI of their own: a parent pays). The parent hand-off
 * (PAY-RESCUE-1 / PARENT-PAY-FIRST-1) existed but showed only after a same-tab sheet close. This module is the ONE shared trigger:
 *
 *   1. MEASURE every sheet per order: opened / dismissed / failed / paid / returned_unpaid, plus a coarse browser family. A GA4 event
 *      (`checkout_sheet_outcome`) and a fire-and-forget POST to the server, which stores it on the order record (additive fields).
 *      Called from services/checkoutTiming `instrumentRazorpay`, which already wraps EVERY Razorpay instance the app opens.
 *   2. REMEMBER, on this browser only, the last unpaid order a student left: `{ orderId, buy, at }` - an order id, the product and a
 *      time. Never premium / trial state, never a phone, email or payment id. Kept 48 h; dropped on "paid" and on "Not now".
 *      ./payRescue/UnpaidOrderNudge reads it on the next visit to a selling page and, if the SERVER says the order is still unpaid,
 *      shows the existing parent hand-off.
 *   3. CLOSE-ON-FAILED: on a student selling page, the SECOND Razorpay `payment.failed` (a UPI timeout included) in one sheet closes
 *      it so the page's existing rescue (Try again + the parent hand-off) shows. The first failure leaves the sheet open for
 *      Razorpay's own retry (owner ruling 1 Dec 2026).
 *
 * Nothing here decides money or access: the server's verify / webhook still do. Kill switch: VITE_CHECKOUT_LEAK_DISABLED=1 -> no
 * outcome is sent, nothing is remembered, the sheet is never closed by us (exactly the behaviour before this lane).
 */
import { trackOnboardingEvent } from "../analytics/analytics";
import type { InAppBuyTarget } from "../utils/inAppPay";

export const CHECKOUT_OUTCOME_ENDPOINT = "/api/pay/checkout-outcome";
export const ORDER_OPEN_ENDPOINT = "/api/pay/order-open";
export const UNPAID_STORE_KEY = "lt.unpaidOrder.v1";
/** The next-visit hand-off shows for this long after the student left the order. */
export const UNPAID_TTL_MS = 48 * 60 * 60 * 1000;

export const SHEET_OUTCOMES = ["opened", "dismissed", "failed", "paid", "returned_unpaid"] as const;
export type SheetOutcome = (typeof SHEET_OUTCOMES)[number];
export const BROWSER_FAMILIES = ["chrome", "instagram", "facebook", "safari", "other"] as const;
export type BrowserFamily = (typeof BROWSER_FAMILIES)[number];

/** The student selling pages: only here does a failed payment close the sheet (a parent's own checkout keeps Razorpay's retry). */
export const CLOSE_ON_FAILED_SURFACES: ReadonlySet<string> = new Set(["packs", "cbq_packs", "board_pass", "pricing", "test_series"]);

declare module "../analytics/analytics" {
  interface OnboardingEventParams {
    checkout_sheet_outcome: { surface: string; outcome: string; browser: string };
  }
}

export function isCheckoutLeakDisabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_CHECKOUT_LEAK_DISABLED;
    return /^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return false;
  }
}

/** A coarse browser family from the user agent. PURE. In-app browsers first (their UA also says Chrome / Safari). */
export function browserFamily(userAgent: string | null | undefined): BrowserFamily {
  const ua = typeof userAgent === "string" ? userAgent : "";
  if (!ua) return "other";
  if (/Instagram/i.test(ua)) return "instagram";
  if (/FBAN|FBAV|FB_IAB|FBIOS|\[FB/i.test(ua)) return "facebook";
  if (/EdgA?\/|EdgiOS|OPR\/|OPiOS|SamsungBrowser|UCBrowser|YaBrowser|MiuiBrowser|; wv\)/i.test(ua)) return "other";
  if (/CriOS\/|Chrome\/\d/i.test(ua)) return "chrome";
  if (/Safari\//i.test(ua) && /(iPhone|iPad|iPod|Macintosh)/i.test(ua)) return "safari";
  return "other";
}

export function currentBrowserFamily(): BrowserFamily {
  try {
    return browserFamily(typeof navigator !== "undefined" ? navigator.userAgent : "");
  } catch {
    return "other";
  }
}

const ID_RE = /^[A-Za-z0-9_]{1,64}$/;

/* ── which product an open order is for (told by the checkout, read by the instrumentation) ───────────────────────────────── */

type CheckoutItem = { kind: "pass" | "pack"; sku?: string; target?: string };
const items = new Map<string, InAppBuyTarget>();

function toBuy(item: CheckoutItem | undefined): InAppBuyTarget | undefined {
  if (!item) return undefined;
  if (item.kind === "pass") return { kind: "pass" };
  return item.sku ? { kind: "pack", sku: item.sku, ...(item.target ? { target: item.target } : {}) } : undefined;
}

/** Called by every student checkout (payReturn.watchSheetForHang) before its sheet opens. A parent's checkout passes no item. */
export function noteCheckoutItem(orderId: string, item: CheckoutItem | undefined): void {
  const buy = toBuy(item);
  if (!buy || !ID_RE.test(orderId)) return;
  items.set(orderId, buy);
  while (items.size > 20) items.delete(items.keys().next().value as string);
}

export function checkoutItemFor(orderId: string): InAppBuyTarget | undefined {
  return items.get(orderId);
}

/* ── the last unpaid order of THIS browser (48 h) ─────────────────────────────────────────────────────────────────────── */

export interface UnpaidOrder {
  orderId: string;
  buy: InAppBuyTarget;
  at: number;
}

function storage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

function parseUnpaid(raw: unknown): UnpaidOrder | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.orderId !== "string" || !ID_RE.test(r.orderId) || typeof r.at !== "number" || !Number.isFinite(r.at)) return null;
  const b = r.buy as { kind?: unknown; sku?: unknown; target?: unknown } | undefined;
  let buy: InAppBuyTarget | null = null;
  if (b && b.kind === "pass") buy = { kind: "pass" };
  else if (b && b.kind === "pack" && typeof b.sku === "string" && /^[a-z_]{1,32}$/.test(b.sku)) {
    buy = { kind: "pack", sku: b.sku, ...(typeof b.target === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(b.target) ? { target: b.target } : {}) };
  }
  return buy ? { orderId: r.orderId, buy, at: r.at } : null;
}

export function rememberUnpaidOrder(orderId: string, buy: InAppBuyTarget, now: number = Date.now(), store: Storage | null = storage()): void {
  if (isCheckoutLeakDisabled() || !store || !ID_RE.test(orderId)) return;
  try {
    const kept: InAppBuyTarget = buy.kind === "pass" ? { kind: "pass" } : { kind: "pack", sku: buy.sku, ...(buy.target ? { target: buy.target } : {}) };
    store.setItem(UNPAID_STORE_KEY, JSON.stringify({ orderId, buy: kept, at: now }));
  } catch {
    /* storage blocked or full: the next-visit hand-off simply does not exist */
  }
}

/** Drop the note: any order (no id), or only when it is this order. */
export function forgetUnpaidOrder(orderId?: string, store: Storage | null = storage()): void {
  if (!store) return;
  try {
    if (orderId) {
      const cur = parseUnpaid(JSON.parse(store.getItem(UNPAID_STORE_KEY) || "null"));
      if (cur && cur.orderId !== orderId) return;
    }
    store.removeItem(UNPAID_STORE_KEY);
  } catch {
    /* nothing to forget */
  }
}

/** The note, if it is at most 48 h old. An expired or malformed one is removed. Never throws. */
export function readRecentUnpaidOrder(nowMs?: number, store: Storage | null = storage()): UnpaidOrder | null {
  if (isCheckoutLeakDisabled() || !store) return null;
  try {
    const raw = store.getItem(UNPAID_STORE_KEY);
    if (!raw) return null; // no note: the clock is never read
    const now = nowMs ?? Date.now();
    const entry = parseUnpaid(JSON.parse(raw));
    if (!entry || now - entry.at < 0 || now - entry.at > UNPAID_TTL_MS) {
      store.removeItem(UNPAID_STORE_KEY);
      return null;
    }
    return entry;
  } catch {
    return null;
  }
}

/* ── outcomes ─────────────────────────────────────────────────────────────────────────────────────────────────────────── */

export interface OutcomeDeps {
  track?: (outcome: SheetOutcome, surface: string, browser: BrowserFamily) => void;
  send?: (url: string, body: string) => void;
  now?: () => number;
  store?: Storage | null;
}

function defaultSend(url: string, body: string): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const ok = navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
      if (ok) return;
    }
    if (typeof fetch === "function") void fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => undefined);
  } catch {
    /* measurement must never break a payment */
  }
}

function defaultTrack(outcome: SheetOutcome, surface: string, browser: BrowserFamily): void {
  trackOnboardingEvent("checkout_sheet_outcome", { surface, outcome, browser });
}

/**
 * One sheet outcome for one order: the GA4 event, the server record and the 48 h note. Never throws.
 *   paid            -> the note for this order is dropped
 *   dismissed / failed / returned_unpaid -> a STUDENT order (one a checkout told us the product of) is remembered
 */
export function reportSheetOutcome(orderId: string, outcome: SheetOutcome, surface: string, deps: OutcomeDeps = {}): void {
  if (isCheckoutLeakDisabled()) return;
  try {
    const browser = currentBrowserFamily();
    (deps.track ?? defaultTrack)(outcome, surface, browser);
    if (!ID_RE.test(orderId)) return;
    (deps.send ?? defaultSend)(CHECKOUT_OUTCOME_ENDPOINT, JSON.stringify({ orderId, outcome, browser }));
    const store = deps.store !== undefined ? deps.store : storage();
    if (outcome === "paid") {
      forgetUnpaidOrder(orderId, store);
      return;
    }
    if (outcome === "opened") return;
    const buy = checkoutItemFor(orderId);
    if (buy) rememberUnpaidOrder(orderId, buy, (deps.now ?? Date.now)(), store);
  } catch {
    /* measurement must never break a payment */
  }
}

/** Is this order still unpaid (server's stored status)? `null` when the server could not say: the caller then shows nothing. */
export async function checkOrderOpen(orderId: string, fetchImpl: typeof fetch | undefined = typeof fetch === "function" ? fetch : undefined): Promise<boolean | null> {
  if (!fetchImpl || !ID_RE.test(orderId)) return null;
  try {
    const res = await fetchImpl(ORDER_OPEN_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId }) });
    if (!res.ok) return null;
    const json = (await res.json()) as { open?: unknown };
    return typeof json.open === "boolean" ? json.open : null;
  } catch {
    return null;
  }
}

/** Test seam. */
export function resetCheckoutLeakForTests(): void {
  items.clear();
}
