/**
 * unpaidNote - CHECKOUT-LEAK-1, the NEXT-VISIT side. ./checkoutLeak writes `{ orderId, at }` when a student leaves an order unpaid on a
 * selling page; this reads it (48 h), drops it, and asks the server (POST /api/pay/order-open) whether that order is still unpaid and
 * what it was for. Used only by components/payRescue/UnpaidOrderNudge (its own lazy chunk); it keeps its own copy of the key and the
 * kill switch so neither module pulls the other into a shared chunk (PERF-3 entry budget). checkoutLeak.test.ts pins the keys equal.
 */
import type { InAppBuyTarget } from "../utils/inAppPay";

export const ORDER_OPEN_ENDPOINT = "/api/pay/order-open";
export const UNPAID_STORE_KEY = "lt.unpaidOrder.v1";
/** The next-visit hand-off shows for this long after the student left the order. */
export const UNPAID_TTL_MS = 48 * 60 * 60 * 1000;

export function isUnpaidNudgeDisabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_CHECKOUT_LEAK_DISABLED;
    return /^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return false;
  }
}

export interface UnpaidNote {
  orderId: string;
  at: number;
  /** The account that left it (null: signed out). The nudge shows only to the same account, or signed out to signed out. */
  uid: string | null;
}

const ID_RE = /^[A-Za-z0-9_]{1,64}$/;

function storage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

/** The note, if it is at most 48 h old. An expired or malformed one is removed. The clock is read only when a note exists. */
export function readRecentUnpaidOrder(nowMs?: number, store: Storage | null = storage()): UnpaidNote | null {
  if (isUnpaidNudgeDisabled() || !store) return null;
  try {
    const raw = store.getItem(UNPAID_STORE_KEY);
    if (!raw) return null;
    const now = nowMs ?? Date.now();
    const r = JSON.parse(raw) as { orderId?: unknown; at?: unknown; uid?: unknown } | null;
    const ok = r && typeof r.orderId === "string" && ID_RE.test(r.orderId) && typeof r.at === "number" && Number.isFinite(r.at);
    if (!ok || now - (r.at as number) < 0 || now - (r.at as number) > UNPAID_TTL_MS) {
      store.removeItem(UNPAID_STORE_KEY);
      return null;
    }
    return { orderId: r.orderId as string, at: r.at as number, uid: typeof r.uid === "string" && r.uid ? r.uid : null };
  } catch {
    return null;
  }
}

/** Review N6: is this note for the visitor now on the page? The same account, or signed out on both sides. */
export function noteIsFor(note: UnpaidNote, uid: string | null | undefined): boolean {
  return (note.uid ?? null) === (uid || null);
}

/** Drop the note: any order (no id), or only when it is this order. */
export function forgetUnpaidOrder(orderId?: string, store: Storage | null = storage()): void {
  if (!store) return;
  try {
    if (orderId) {
      const cur = JSON.parse(store.getItem(UNPAID_STORE_KEY) || "null") as { orderId?: unknown } | null;
      if (cur && cur.orderId !== orderId) return;
    }
    store.removeItem(UNPAID_STORE_KEY);
  } catch {
    /* nothing to forget */
  }
}

/** The server's answer: still unpaid + what it is for; `{ open: false }`; or `null` when it could not say (the caller shows nothing). */
export type OrderOpenAnswer = { open: true; buy: InAppBuyTarget } | { open: false } | null;

export function parseOrderOpen(json: unknown): OrderOpenAnswer {
  const j = json as { open?: unknown; product?: { kind?: unknown; sku?: unknown; target?: unknown } } | null;
  if (!j || typeof j.open !== "boolean") return null;
  if (!j.open) return { open: false };
  const p = j.product;
  if (p && p.kind === "pass") return { open: true, buy: { kind: "pass" } };
  if (p && p.kind === "pack" && typeof p.sku === "string" && /^[a-z_]{1,32}$/.test(p.sku)) {
    return { open: true, buy: { kind: "pack", sku: p.sku, ...(typeof p.target === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(p.target) ? { target: p.target } : {}) } };
  }
  return null; // open, but nothing we know how to reopen: show nothing
}

export async function checkOrderOpen(orderId: string, fetchImpl: typeof fetch | undefined = typeof fetch === "function" ? fetch : undefined): Promise<OrderOpenAnswer> {
  if (!fetchImpl || !ID_RE.test(orderId)) return null;
  try {
    const res = await fetchImpl(ORDER_OPEN_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId }) });
    if (!res.ok) return null;
    return parseOrderOpen(await res.json());
  } catch {
    return null;
  }
}
