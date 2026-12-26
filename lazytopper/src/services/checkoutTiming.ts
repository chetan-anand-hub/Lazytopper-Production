/**
 * CHECKOUT-FAST-1 (part 4) - measure how long a Buy tap takes to reach Razorpay's sheet, and how a checkout ends.
 *
 * Four client events through the EXISTING onboarding/funnel sender (`trackOnboardingEvent`: GA4 + Vercel, coarse slugs and small
 * integers only - no id, no text, no phone, no email, no order id):
 *   checkout_open_ms         { ds, surface, warm }   tap -> Razorpay's sheet shown (ds = tenths of a second; the sender caps a number at
 *                                                    1000, so 100 s). warm: 1 when checkout.js was already loaded at the tap.
 *   checkout_dismissed       { surface, ds }         the sheet was closed without paying (Razorpay `modal.ondismiss`); ds = open time.
 *   checkout_payment_failed  { surface, code }       Razorpay `payment.failed`; `code` is Razorpay's error CODE only (e.g. bad_request_error).
 *   checkout_open_abandoned  { surface, ds, stage }  the page was hidden / closed before the sheet opened; stage: order | sheet.
 * Each fires at most once per checkout attempt. Where to read them: GA4 -> Events -> <name> (custom parameters ds / surface / warm), or the
 * Vercel Analytics custom-events table. They are vendor events only (not in the first-party activity allow-list): nothing is stored on a student.
 *
 * HOW IT HOOKS IN WITHOUT TOUCHING THE SIX BUY FLOWS: every flow gets Razorpay's constructor from `loadCheckoutScript()` at the Buy tap
 * (in parallel with the order call). That call starts the attempt (`beginCheckoutAttempt`) and hands back an instrumented constructor
 * (`instrumentRazorpay`) that wraps `modal.ondismiss`, the success handler, `on("payment.failed")` and `open()`.
 */

import { trackOnboardingEvent } from "../analytics/analytics";
import { C12_SELLING_SURFACES, STUDENT_SELLING_SURFACES, isCheckoutLeakDisabled, reportSheetOutcome, type SheetOutcome } from "./checkoutLeak";

declare module "../analytics/analytics" {
  interface OnboardingEventParams {
    checkout_open_ms: { ds: number; surface: string; warm: number };
    checkout_dismissed: { surface: string; ds: number };
    checkout_payment_failed: { surface: string; code: string };
    checkout_open_abandoned: { surface: string; ds: number; stage: string };
  }
}

/** The pages that open a checkout, as a closed list of slugs (anything else is "other"). */
const SURFACES: Readonly<Record<string, string>> = {
  "/test-series": "test_series",
  "/packs": "packs",
  "/cbq-packs": "cbq_packs",
  "/board-pass": "board_pass",
  "/for-parents": "for_parents",
  "/pricing": "pricing",
  // C12-PAYFIRST-1: the Class 12 Maths Test Series selling pages, each its own name (Class 10 entries above unchanged).
  "/class-12/maths/standard/test-series": "c12_test_series_std",
  "/class-12/maths/applied/test-series": "c12_test_series_app",
  // PHYS-LAUNCH-1: Chemistry and Physics are Test Series selling pages too.
  "/class-12/chemistry/test-series": "c12_test_series_chem",
  "/class-12/physics/test-series": "c12_test_series_phys",
  "/class-12/biology/test-series": "c12_test_series_bio", // BIO-PRODUCT-1
  "/class-12/pricing": "c12_pricing",
};

export function checkoutSurface(pathname: string): string {
  const p = pathname.replace(/\/+$/, "") || "/";
  return SURFACES[p] ?? "other";
}

/** An attempt older than this is not "waiting for the sheet" any more (a failed order is not an abandonment an hour later). */
export const ATTEMPT_WINDOW_MS = 60_000;
/** A click within this long before the loader call is the tap that started the attempt. */
const TAP_LOOKBACK_MS = 1_500;
/** Stop looking for the sheet this long after open(). */
const SHEET_WATCH_MS = 45_000;
const SAFE_CODE = /^[a-z0-9_]{1,40}$/;

interface Attempt {
  startedAt: number;
  warm: boolean;
  surface: string;
  opened: boolean;
  openedAt: number;
  shown: boolean;
  done: boolean;
  failedSent: boolean;
  stopWatching: (() => void) | null;
}

let current: Attempt | null = null;
const shownListeners = new Set<() => void>();

/** CHECKOUT-FAST-1 (part 3): told when Razorpay's sheet is visible, so the "Still connecting" line stops. Returns the unsubscribe. */
export function onCheckoutSheetShown(listener: () => void): () => void {
  shownListeners.add(listener);
  return () => {
    shownListeners.delete(listener);
  };
}
let lastClickAt = -Infinity;
let clickTracking = false;
let cleanupLifecycle: (() => void) | null = null;

const clock = (): number => (typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now());

function emitSafe(fn: () => void): void {
  try {
    fn();
  } catch {
    /* measurement must never break a payment */
  }
}

/** Remember the time of the last click (capture phase, passive): the tap that starts an attempt. Installed once, by the first warm / tap. */
export function ensureTapTracking(doc: Document = document): void {
  if (clickTracking || typeof doc.addEventListener !== "function") return;
  clickTracking = true;
  doc.addEventListener("click", () => { lastClickAt = clock(); }, { capture: true, passive: true });
}

function finish(a: Attempt): void {
  a.done = true;
  a.stopWatching?.();
  a.stopWatching = null;
  cleanupLifecycle?.();
  cleanupLifecycle = null;
}

function ds(ms: number): number {
  return Math.max(0, Math.min(1000, Math.round(ms / 100)));
}

function watchLifecycle(a: Attempt): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const onLeave = () => {
    if (a.done || a.shown) return;
    const waited = clock() - a.startedAt;
    finish(a);
    if (waited > ATTEMPT_WINDOW_MS) return;
    emitSafe(() => trackOnboardingEvent("checkout_open_abandoned", { surface: a.surface, ds: ds(waited), stage: a.opened ? "sheet" : "order" }));
  };
  const onVis = () => {
    if (document.visibilityState === "hidden") onLeave();
  };
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pagehide", onLeave);
  cleanupLifecycle = () => {
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pagehide", onLeave);
  };
}

/**
 * The Buy tap: called by `loadCheckoutScript()` (every buy flow calls it at the tap). Starts a fresh attempt unless one is already
 * waiting for its sheet. `warm`: checkout.js was already on the page.
 */
export function beginCheckoutAttempt(warm: boolean, tapAtMs?: number): void {
  emitSafe(() => {
    ensureTapTracking();
    const now = clock();
    if (current && !current.done && !current.shown && now - current.startedAt < ATTEMPT_WINDOW_MS) return;
    // The tap time: the click we saw, else the moment loadCheckoutScript was called (this module loads lazily, so a click listener may not have existed yet).
    const tapAt = now - lastClickAt <= TAP_LOOKBACK_MS ? lastClickAt : tapAtMs !== undefined && tapAtMs <= now ? tapAtMs : now;
    const a: Attempt = {
      startedAt: tapAt,
      warm,
      surface: typeof window !== "undefined" ? checkoutSurface(window.location.pathname) : "other",
      opened: false,
      openedAt: 0,
      shown: false,
      done: false,
      failedSent: false,
      stopWatching: null,
    };
    cleanupLifecycle?.();
    current = a;
    watchLifecycle(a);
  });
}

/**
 * Is Razorpay's checkout container on screen? Real checkout.js creates (and loads) its single iframe at SCRIPT LOAD and reuses it for every
 * open(), so an iframe `load` after open() never comes. What changes on open() is the `.razorpay-container` going from display:none to shown.
 */
export function razorpaySheetVisible(doc: Document = document): boolean {
  const container = doc.querySelector<HTMLElement>(".razorpay-container");
  if (!container || !container.querySelector("iframe")) return false;
  const win = doc.defaultView;
  if (!win) return false;
  const style = win.getComputedStyle(container);
  return style.display !== "none" && style.visibility !== "hidden";
}

/** How often the (bounded) watch looks for the sheet after open(). */
export const SHEET_POLL_MS = 100;

/** After open(): the sheet is "visible" the moment its container is displayed. Polled (cheap, bounded), checked once straight away. */
function watchForSheet(a: Attempt): void {
  if (typeof document === "undefined") return;
  let timer: ReturnType<typeof setInterval> | null = null;
  let giveUp: ReturnType<typeof setTimeout> | null = null;
  const stop = () => {
    if (timer !== null) clearInterval(timer);
    if (giveUp !== null) clearTimeout(giveUp);
    timer = null;
    giveUp = null;
  };
  a.stopWatching = stop;
  const check = (): boolean => {
    if (a.shown || a.done) {
      stop();
      return true;
    }
    if (!razorpaySheetVisible()) return false;
    a.shown = true;
    const ms = clock() - a.startedAt;
    stop();
    cleanupLifecycle?.();
    cleanupLifecycle = null;
    emitSafe(() => trackOnboardingEvent("checkout_open_ms", { ds: ds(ms), surface: a.surface, warm: a.warm ? 1 : 0 }));
    for (const l of Array.from(shownListeners)) emitSafe(l);
    return true;
  };
  if (check()) return;
  timer = setInterval(check, SHEET_POLL_MS);
  giveUp = setTimeout(stop, SHEET_WATCH_MS);
}

type AnyOptions = {
  handler?: (response: unknown) => void;
  modal?: { ondismiss?: () => void } & Record<string, unknown>;
} & Record<string, unknown>;
type AnyInstance = { open: () => void; on?: (event: string, cb: (response: unknown) => void) => void };
type AnyCtor = new (options: never) => AnyInstance;

const wrapped = new WeakMap<object, unknown>();

/** Razorpay's `payment.failed` payload -> its error CODE only, as a lowercase slug (never the description, source or metadata). */
function failureCode(response: unknown): string {
  const code = (response as { error?: { code?: unknown } } | null)?.error?.code;
  const slug = typeof code === "string" ? code.trim().toLowerCase() : "";
  return SAFE_CODE.test(slug) ? slug : "unknown";
}

/**
 * Wrap Razorpay's constructor: same options in, same instance out, with the four measurements hooked on. Memoised per constructor, so
 * the same one comes back every time. Nothing in the options is read except `handler` / `modal.ondismiss`, which are wrapped to still run.
 */
export function instrumentRazorpay<C>(Ctor: C): C {
  const cached = wrapped.get(Ctor as unknown as object);
  if (cached) return cached as C;
  const Raw = Ctor as unknown as AnyCtor;
  const Wrapped = function (this: unknown, options: AnyOptions): AnyInstance {
    let a = current && !current.done ? current : null;
    if (!a) {
      beginCheckoutAttempt(true);
      a = current;
    }
    const attempt = a as Attempt | null;
    const patched: AnyOptions = { ...options };
    // CHECKOUT-LEAK-1: one outcome record per sheet (see ./checkoutLeak). `orderId` is the server order the sheet charges.
    const orderId = typeof options.order_id === "string" ? options.order_id : "";
    const leak = attempt && !isCheckoutLeakDisabled() ? createLeakWatch(orderId, attempt.surface) : null;
    if (attempt) {
      const userHandler = options.handler;
      patched.handler = (response: unknown) => {
        finish(attempt);
        leak?.settle("paid");
        userHandler?.(response);
      };
      const userDismiss = options.modal?.ondismiss;
      // CHECKOUT-LEAK-1 (review N2): once OUR fallback has run the caller's ondismiss (Razorpay did not report the close we asked
      // for), a late ondismiss from Razorpay must not run it a second time. Razorpay's own repeated calls pass through as before.
      let fallbackRan = false;
      const runDismiss = (fromFallback = false) => {
        if (fallbackRan) return;
        if (fromFallback) fallbackRan = true;
        if (!attempt.done) {
          const openMs = attempt.openedAt ? clock() - attempt.openedAt : 0;
          finish(attempt);
          emitSafe(() => trackOnboardingEvent("checkout_dismissed", { surface: attempt.surface, ds: ds(openMs) }));
        }
        leak?.settle("dismissed");
        userDismiss?.();
      };
      patched.modal = { ...(options.modal ?? {}), ondismiss: () => runDismiss(false) };
      if (leak) leak.runDismiss = () => runDismiss(true);
    }
    const instance = new Raw(patched as never);
    if (leak) leak.instance = instance as unknown as { close?: () => void };
    if (attempt) {
      const callbacks: Array<(r: unknown) => void> = [];
      let registered = false;
      const fan = (response: unknown) => {
        if (!attempt.failedSent) {
          attempt.failedSent = true;
          emitSafe(() => trackOnboardingEvent("checkout_payment_failed", { surface: attempt.surface, code: failureCode(response) }));
        }
        for (const cb of callbacks) {
          try {
            cb(response);
          } catch {
            /* one listener must not starve the others */
          }
        }
        leak?.failed();
      };
      const originalOn = typeof instance.on === "function" ? instance.on.bind(instance) : null;
      const register = () => {
        if (registered || !originalOn) return;
        registered = true;
        try {
          originalOn("payment.failed", fan);
        } catch {
          /* a missing / throwing hook must never break checkout */
        }
      };
      if (originalOn) {
        try {
          instance.on = (event: string, cb: (response: unknown) => void) => {
            if (event === "payment.failed") {
              callbacks.push(cb);
              register();
            } else originalOn(event, cb);
          };
        } catch {
          /* a frozen instance: the failure event is simply not measured */
        }
      }
      const originalOpen = instance.open.bind(instance);
      instance.open = () => {
        register();
        attempt.opened = true;
        attempt.openedAt = clock();
        originalOpen();
        leak?.opened();
        emitSafe(() => watchForSheet(attempt));
      };
    }
    return instance;
  } as unknown as C;
  wrapped.set(Ctor as unknown as object, Wrapped);
  return Wrapped;
}

/** CHECKOUT-LEAK-1: after we close a failed sheet, Razorpay's own ondismiss is waited for this long before we run it ourselves. */
export const FAILED_CLOSE_FALLBACK_MS = 1500;
/** CHECKOUT-LEAK-1 (owner ruling 1 Dec 2026): a sheet is closed on its SECOND `payment.failed`, never the first. */
export const CLOSE_AFTER_FAILURES = 2;

interface LeakWatch {
  instance: { close?: () => void } | null;
  runDismiss: (() => void) | null;
  opened: () => void;
  failed: () => void;
  settle: (outcome: "paid" | "dismissed") => void;
}

/**
 * CHECKOUT-LEAK-1 - the per-sheet outcome watch: opened / failed / returned_unpaid / dismissed / paid, each reported ONCE per sheet
 * (paid and dismissed end it). On a student selling page the SECOND `payment.failed` in one sheet CLOSES it (the first keeps
 * Razorpay's own retry), so the page's existing rescue
 * (Try again + the parent hand-off) shows at once; if Razorpay's own ondismiss does not follow, ours runs (once) after a short wait.
 */
function createLeakWatch(orderId: string, surface: string): LeakWatch {
  const sent = new Set<SheetOutcome>();
  let ended = false;
  let wentAway = false;
  let failures = 0;
  const report = (o: SheetOutcome) => {
    if (sent.has(o)) return;
    sent.add(o);
    emitSafe(() => reportSheetOutcome(orderId, o, surface));
  };
  const onVis = () => {
    if (ended || typeof document === "undefined") return;
    if (document.visibilityState === "hidden") wentAway = true;
    else if (wentAway) report("returned_unpaid"); // back from the UPI app (or anywhere) with the sheet still not paid
  };
  const stop = () => {
    ended = true;
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVis);
  };
  const w: LeakWatch = {
    instance: null,
    runDismiss: null,
    opened: () => {
      report("opened");
      if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVis);
    },
    failed: () => {
      if (ended) return;
      report("failed"); // the outcome is sent once per sheet; every failure is still counted below
      failures += 1;
      // Owner ruling (1 Dec 2026): the FIRST failure keeps the sheet open (Razorpay's own retry); the SECOND closes it.
      // C12-PAYFIRST-1: the Class 12 selling pages follow the same second-failure close (owner ruling 1 Dec 2026).
      if (failures < CLOSE_AFTER_FAILURES || !(STUDENT_SELLING_SURFACES.has(surface) || C12_SELLING_SURFACES.has(surface))) return;
      try {
        w.instance?.close?.();
      } catch {
        /* the sheet may already be gone */
      }
      setTimeout(() => {
        if (!ended) w.runDismiss?.();
      }, FAILED_CLOSE_FALLBACK_MS);
    },
    settle: (outcome) => {
      if (ended) return;
      stop();
      report(outcome);
    },
  };
  return w;
}

/** Test seam: forget the current attempt and click tracking state. */
export function resetCheckoutTimingForTests(): void {
  current?.stopWatching?.();
  cleanupLifecycle?.();
  cleanupLifecycle = null;
  current = null;
  lastClickAt = -Infinity;
}

/**
 * CHECKOUT-FAST-1 — the Buy button's label from the tap until Razorpay's sheet is visible, and the second line added when it is slow.
 * Honest: it says what is happening (a secure payment window is opening) and, if it drags, that we are still waiting on Razorpay.
 */
export const CHECKOUT_OPENING_COPY = "\u{1F512} Opening secure payment\u2026";
export const CHECKOUT_SLOW_COPY = "Still connecting to Razorpay \u2014 please don't close this page";
/** How long the opening state may last before the second line shows. */
export const CHECKOUT_SLOW_AFTER_MS = 6_000;
