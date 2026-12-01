/**
 * TRACK-1A - GA4 USER PROPERTIES: `plan`, `trial_day`, `signed_in`. Owner-approved 1 Dec 2026.
 *
 * Three COARSE, non-identifying facts, so GA4 can split funnels by "who" (a visitor, a trial student, a paying student):
 *   signed_in  true | false                Firebase Auth has a real (non-local) account.
 *   plan       "none" | "trial" | "paid"   from the cached / cloud-reconciled subscription. Signed out and Basic = none.
 *   trial_day  1..N                        ONLY while the plan is `trial` and the server-pinned trial start is known; else cleared.
 *
 * ★ NOT AN IDENTITY. No user_id, no uid, no email, no phone, no name, no date, no device id: three small enums/ints that
 * thousands of students share. This is NOT `identify()` (analytics.ts forbids that) and links no visit to a person.
 *
 * ★ NEVER INVENTED. `plan` is read from the subscription record and never guessed: a signed-in student whose record is not yet
 * reconciled with the cloud (a fresh device, the Basic default) gets `signed_in` only (plan cleared), and `plan` follows once hydration lands.
 *
 * Sent through the same gtag as every GA4 hit, behind the same switches: `analyticsEnabled()` (loopback / automation off) and never
 * on /admin (the precedent: `trackGuideVariantAssigned`). Only a CHANGE is sent (a re-render or a repeated hydration is silent).
 * Callers: AuthProvider, on sign-in / sign-out and on every cloud-reconciled subscription (a purchase hydrates it).
 */
import { analyticsEnabled } from "./analytics";
import { isCloudConfirmed, loadSubscription, onSubscriptionHydrated, trialDaysForStartIso, type SubscriptionStatus } from "../services/subscriptionService";

export type UserPlan = "none" | "trial" | "paid";

export interface Ga4UserProperties {
  signed_in: boolean;
  /** `null` = not known yet: it CLEARS an earlier value (GA4 treats null as "unset") instead of leaving a stale one. */
  plan: UserPlan | null;
  /** A number while on trial; `null` clears an earlier value. */
  trial_day: number | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** 1-based day of the running trial (day 1 = the first 24 h), capped at the trial's length; null when unknown or not on trial. PURE. */
export function trialDayOf(status: Pick<SubscriptionStatus, "tier" | "trialStartDate">, nowMs?: number): number | null {
  if (status.tier !== "trial" || !status.trialStartDate) return null;
  const now = nowMs ?? Date.now(); // read only on a trial: every other state is clock-free
  const start = Date.parse(status.trialStartDate);
  if (!Number.isFinite(start) || start > now) return null;
  const day = Math.floor((now - start) / DAY_MS) + 1;
  return Math.max(1, Math.min(day, trialDaysForStartIso(status.trialStartDate)));
}

/**
 * The properties for a state. `status` null = a signed-in student whose subscription is not trustworthy yet (plan cleared, not guessed).
 * Signed out = { signed_in:"false", plan:"none" }. PURE.
 */
export function userPropertiesFor(signedIn: boolean, status: Pick<SubscriptionStatus, "tier" | "trialStartDate"> | null, now?: number): Ga4UserProperties {
  if (!signedIn) return { signed_in: false, plan: "none", trial_day: null };
  if (!status) return { signed_in: true, plan: null, trial_day: null };
  const plan: UserPlan = status.tier === "premium" ? "paid" : status.tier === "trial" ? "trial" : "none";
  return { signed_in: true, plan, trial_day: plan === "trial" ? trialDayOf(status, now) : null };
}

let lastSent = "";

/** Test seam. */
export function __resetUserPropertiesForTests(): void {
  lastSent = "";
}

/** `gtag('set','user_properties',…)` when something changed. Never throws; silent where analytics is off, on /admin, or with no gtag. */
export function sendUserProperties(props: Ga4UserProperties): void {
  try {
    if (!analyticsEnabled() || /^\/admin(?:\/|$)/.test(window.location.pathname)) return;
    const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
    if (typeof gtag !== "function") return;
    const key = JSON.stringify(props);
    if (key === lastSent) return;
    lastSent = key;
    gtag("set", "user_properties", props);
  } catch {
    /* analytics must never break the page */
  }
}

/**
 * What AuthProvider calls (through a lazy import, so none of this is in the entry chunk): report the state for `uid` (null = signed out),
 * and, for a signed-in student, again on every cloud-reconciled subscription. Returns the unsubscribe. Never throws.
 */
export function syncUserProperties(rawUid: string | null): () => void {
  try {
    const uid = rawUid && rawUid !== "anonymous" ? rawUid : null;
    if (!uid) {
      sendUserProperties(userPropertiesFor(false, null));
      return () => {};
    }
    const cached = loadSubscription(uid);
    // A fresh device holds only the Basic default until the cloud read lands: not evidence of "none", so plan is cleared, not guessed.
    const trusted = isCloudConfirmed(uid) || cached.tier !== "free" || Boolean(cached.trialStartDate);
    sendUserProperties(userPropertiesFor(true, trusted ? cached : null));
    return onSubscriptionHydrated((u, status) => {
      if (u === uid) sendUserProperties(userPropertiesFor(true, status));
    });
  } catch {
    return () => {};
  }
}
