/**
 * checkoutLeak - CHECKOUT-LEAK-1 (1 Dec 2026). November: ~996 checkouts started, 55 paid; Razorpay logged only 13 real attempts.
 * People open the sheet and leave before trying (most students have no UPI of their own: a parent pays). The parent hand-off
 * (PAY-RESCUE-1 / PARENT-PAY-FIRST-1) existed but showed only after a same-tab sheet close. This is the SHEET side of the lane:
 *
 *   1. MEASURE every sheet per order: opened / dismissed / failed / paid / returned_unpaid, plus a coarse browser family. A GA4 event
 *      (`checkout_sheet_outcome`) and a fire-and-forget POST to the server, which stores it on the order record (additive fields).
 *   2. REMEMBER, on this browser only, the last order a student left unpaid on a selling page: `{ orderId, at, uid }` - an order id,
 *      a time and the signed-in account's uid (null when signed out; review N6: a shared phone never shows one student's order to
 *      another), nothing else (never premium / trial state, a phone, an email or a payment id). Dropped on "paid". The next-visit hand-off
 *      (./unpaidNote + components/payRescue/UnpaidOrderNudge) reads it and asks the SERVER whether the order is still unpaid and what it
 *      was for.
 *   3. CLOSE-ON-FAILED (in ./checkoutTiming): the SECOND `payment.failed` in one sheet on a student selling page closes it, so the
 *      page's existing rescue shows (owner ruling 1 Dec 2026: the first failure keeps Razorpay's own retry).
 *
 * ★ CHUNKS: imported ONLY by ./checkoutTiming (itself loaded lazily at the first Buy tap), so none of this is in the entry chunk
 * (PERF-3 budget). The nudge side keeps its own copy of the note key and kill switch in ./unpaidNote for the same reason; a test pins
 * the two equal. Kill switch: VITE_CHECKOUT_LEAK_DISABLED=1 -> nothing sent, nothing remembered, the sheet never closed by us.
 */
import { trackOnboardingEvent } from "../analytics/analytics";
// Static: firebaseClient is already in the entry chunk, and this module loads only after a Buy tap (in ./checkoutTiming's chunk).
import { authClient } from "./firebaseClient";

export const CHECKOUT_OUTCOME_ENDPOINT = "/api/pay/checkout-outcome";
/** Same value as ./unpaidNote UNPAID_STORE_KEY (pinned by checkoutLeak.test.ts). */
export const UNPAID_NOTE_KEY = "lt.unpaidOrder.v1";

export const SHEET_OUTCOMES = ["opened", "dismissed", "failed", "paid", "returned_unpaid"] as const;
export type SheetOutcome = (typeof SHEET_OUTCOMES)[number];
export const BROWSER_FAMILIES = ["chrome", "instagram", "facebook", "safari", "other"] as const;
export type BrowserFamily = (typeof BROWSER_FAMILIES)[number];

/** The student selling pages: only here is an unpaid order remembered, and only here does a failed payment close the sheet. */
export const STUDENT_SELLING_SURFACES: ReadonlySet<string> = new Set(["packs", "cbq_packs", "board_pass", "pricing", "test_series"]);
/**
 * C12-PAYFIRST-1: the Class 12 Maths Test Series selling pages (checkoutTiming SURFACES). A failed payment closes the sheet on the second
 * failure there too (owner ruling 1 Dec 2026), but they are deliberately NOT in STUDENT_SELLING_SURFACES: that set also writes the
 * next-visit "unpaid order" note, whose nudge is shown on Class 10 pages with Class 10 names - Class 10 and Class 12 never mix.
 */
export const C12_SELLING_SURFACES: ReadonlySet<string> = new Set(["c12_test_series_std", "c12_test_series_app", "c12_test_series_chem", "c12_test_series_phys", "c12_test_series_bio", "c12_pricing"]);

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

function currentBrowserFamily(): BrowserFamily {
  try {
    return browserFamily(typeof navigator !== "undefined" ? navigator.userAgent : "");
  } catch {
    return "other";
  }
}

const ID_RE = /^[A-Za-z0-9_]{1,64}$/;

function storage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export interface OutcomeDeps {
  track?: (outcome: SheetOutcome, surface: string, browser: BrowserFamily) => void;
  send?: (url: string, body: string) => void;
  now?: () => number;
  store?: Storage | null;
  /** The signed-in account's uid, or null (signed out / unknown). Default: Firebase Auth's current user. */
  uid?: () => Promise<string | null>;
}

async function currentUid(): Promise<string | null> {
  try {
    const uid = authClient?.currentUser?.uid;
    return typeof uid === "string" && uid ? uid : null;
  } catch {
    return null;
  }
}

function defaultSend(url: string, body: string): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      if (navigator.sendBeacon(url, new Blob([body], { type: "application/json" }))) return;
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
 *   paid -> the note for this order is dropped
 *   dismissed / failed / returned_unpaid on a STUDENT selling page -> `{ orderId, at, uid }` is remembered (written once the uid is read)
 */
export function reportSheetOutcome(orderId: string, outcome: SheetOutcome, surface: string, deps: OutcomeDeps = {}): void {
  if (isCheckoutLeakDisabled()) return;
  try {
    const browser = currentBrowserFamily();
    (deps.track ?? defaultTrack)(outcome, surface, browser);
    if (!ID_RE.test(orderId)) return;
    (deps.send ?? defaultSend)(CHECKOUT_OUTCOME_ENDPOINT, JSON.stringify({ orderId, outcome, browser }));
    const store = deps.store !== undefined ? deps.store : storage();
    if (!store) return;
    if (outcome === "paid") {
      const cur = JSON.parse(store.getItem(UNPAID_NOTE_KEY) || "null") as { orderId?: unknown } | null;
      if (cur && cur.orderId === orderId) store.removeItem(UNPAID_NOTE_KEY);
      return;
    }
    if (outcome === "opened" || !STUDENT_SELLING_SURFACES.has(surface)) return;
    const at = (deps.now ?? Date.now)();
    void (deps.uid ?? currentUid)()
      .catch(() => null)
      .then((uid) => {
        try {
          store.setItem(UNPAID_NOTE_KEY, JSON.stringify({ orderId, at, uid: uid ?? null }));
        } catch {
          /* blocked storage: no next-visit hand-off */
        }
      });
  } catch {
    /* measurement must never break a payment; blocked storage simply means no next-visit hand-off */
  }
}
