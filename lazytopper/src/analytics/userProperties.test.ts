import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("firebase/auth", () => ({ getAdditionalUserInfo: vi.fn() }));
vi.mock("../services/activityClient", () => ({ recordActivity: vi.fn() }));
const sub = vi.hoisted(() => ({
  cached: { tier: "free", plan: "none", trialStartDate: null } as Record<string, unknown>,
  confirmed: false,
  listeners: new Set<(uid: string, status: Record<string, unknown>) => void>(),
}));
vi.mock("../services/subscriptionService", async (orig) => ({
  ...(await orig<typeof import("../services/subscriptionService")>()),
  loadSubscription: () => sub.cached,
  isCloudConfirmed: () => sub.confirmed,
  onSubscriptionHydrated: (l: (uid: string, status: Record<string, unknown>) => void) => {
    sub.listeners.add(l);
    return () => void sub.listeners.delete(l);
  },
}));

import { __resetUserPropertiesForTests, sendUserProperties, syncUserProperties, trialDayOf, userPropertiesFor } from "./userProperties";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse("2026-12-05T06:00:00.000Z");
const iso = (ms: number) => new Date(ms).toISOString();

describe("TRACK-1A user properties - the pure part", () => {
  it("signed out: signed_in false, plan none, no trial day", () => {
    expect(userPropertiesFor(false, null)).toEqual({ signed_in: false, plan: "none", trial_day: null });
  });
  it("signed in with an unreconciled record: plan is CLEARED (null), never guessed", () => {
    expect(userPropertiesFor(true, null)).toEqual({ signed_in: true, plan: null, trial_day: null });
  });
  it("Basic -> none; paid Premium -> paid", () => {
    expect(userPropertiesFor(true, { tier: "free", trialStartDate: null }, NOW)).toEqual({ signed_in: true, plan: "none", trial_day: null });
    expect(userPropertiesFor(true, { tier: "premium", trialStartDate: iso(NOW - 40 * DAY) }, NOW)).toEqual({ signed_in: true, plan: "paid", trial_day: null });
  });
  it("trial: plan trial and a 1-based trial_day from the pinned start", () => {
    expect(userPropertiesFor(true, { tier: "trial", trialStartDate: iso(NOW - 1000) }, NOW)).toEqual({ signed_in: true, plan: "trial", trial_day: 1 });
    expect(trialDayOf({ tier: "trial", trialStartDate: iso(NOW - 25 * 60 * 60 * 1000) }, NOW)).toBe(2);
    expect(trialDayOf({ tier: "trial", trialStartDate: iso(NOW - 2 * DAY - 1000) }, NOW)).toBe(3);
  });
  it("trial_day is capped at the trial's length (3 days from 30 Nov 2026, 7 for an older start) and unknown without a start", () => {
    expect(trialDayOf({ tier: "trial", trialStartDate: iso(NOW - 1 * DAY) }, NOW + 9 * DAY)).toBe(3);
    const legacy = Date.parse("2026-11-20T00:00:00+05:30");
    expect(trialDayOf({ tier: "trial", trialStartDate: iso(legacy) }, legacy + 20 * DAY)).toBe(7);
    expect(trialDayOf({ tier: "trial", trialStartDate: null }, NOW)).toBeNull();
    expect(trialDayOf({ tier: "trial", trialStartDate: "garbage" }, NOW)).toBeNull();
    expect(trialDayOf({ tier: "trial", trialStartDate: iso(NOW + DAY) }, NOW)).toBeNull(); // a start in the future proves nothing
    expect(trialDayOf({ tier: "free", trialStartDate: iso(NOW - 1000) }, NOW)).toBeNull();
  });
  it("never carries an identity: only signed_in, plan and trial_day", () => {
    const keys = Object.keys(userPropertiesFor(true, { tier: "trial", trialStartDate: iso(NOW - 1000) }, NOW)).sort();
    expect(keys).toEqual(["plan", "signed_in", "trial_day"]);
  });
});

describe("TRACK-1A user properties - sending", () => {
  type W = { gtag?: unknown };
  const w = window as unknown as W;
  const originalLocation = window.location;
  let calls: unknown[][];
  const at = (pathname: string, hostname = "www.lazytopper.com") =>
    Object.defineProperty(window, "location", { configurable: true, writable: true, value: { href: `https://${hostname}${pathname}`, origin: `https://${hostname}`, hostname, pathname, search: "", hash: "" } });
  beforeEach(() => {
    calls = [];
    w.gtag = (...a: unknown[]) => void calls.push(a);
    at("/pricing");
    __resetUserPropertiesForTests();
  });
  afterEach(() => {
    Object.defineProperty(window, "location", { configurable: true, writable: true, value: originalLocation });
    delete w.gtag;
  });

  it("sets user_properties through gtag, once; the same state again is silent; a change is sent", () => {
    sendUserProperties({ signed_in: false, plan: "none", trial_day: null });
    sendUserProperties({ signed_in: false, plan: "none", trial_day: null });
    expect(calls).toEqual([["set", "user_properties", { signed_in: false, plan: "none", trial_day: null }]]);
    sendUserProperties({ signed_in: true, plan: "trial", trial_day: 2 });
    expect(calls).toHaveLength(2);
    expect(calls[1]).toEqual(["set", "user_properties", { signed_in: true, plan: "trial", trial_day: 2 }]);
    sendUserProperties({ signed_in: true, plan: "paid", trial_day: null }); // a purchase
    expect(calls).toHaveLength(3);
  });
  it("sends nothing on /admin, on a loopback host, in an automated browser, or without gtag", () => {
    at("/admin/students");
    sendUserProperties({ signed_in: true, plan: "paid", trial_day: null });
    at("/pricing", "localhost");
    sendUserProperties({ signed_in: true, plan: "paid", trial_day: null });
    at("/pricing");
    Object.defineProperty(window.navigator, "webdriver", { configurable: true, get: () => true });
    sendUserProperties({ signed_in: true, plan: "paid", trial_day: null });
    Object.defineProperty(window.navigator, "webdriver", { configurable: true, get: () => false });
    delete w.gtag;
    sendUserProperties({ signed_in: true, plan: "paid", trial_day: null });
    expect(calls).toEqual([]);
  });
});

describe("TRACK-1A user properties - syncUserProperties (what AuthProvider calls)", () => {
  type W = { gtag?: unknown };
  const w = window as unknown as W;
  let calls: unknown[][];
  const props = () => calls.filter((c) => c[1] === "user_properties").map((c) => c[2]);
  const originalLocation = window.location;
  beforeEach(() => {
    Object.defineProperty(window, "location", { configurable: true, writable: true, value: { href: "https://www.lazytopper.com/pricing", origin: "https://www.lazytopper.com", hostname: "www.lazytopper.com", pathname: "/pricing", search: "", hash: "" } });
    calls = [];
    w.gtag = (...a: unknown[]) => void calls.push(a);
    sub.cached = { tier: "free", plan: "none", trialStartDate: null };
    sub.confirmed = false;
    sub.listeners.clear();
    __resetUserPropertiesForTests();
  });
  afterEach(() => {
    Object.defineProperty(window, "location", { configurable: true, writable: true, value: originalLocation });
    delete w.gtag;
  });

  it("signed out: signed_in false / plan none, and nothing is subscribed", () => {
    syncUserProperties(null);
    expect(props()).toEqual([{ signed_in: false, plan: "none", trial_day: null }]);
    expect(sub.listeners.size).toBe(0);
  });
  it("signed in on a fresh device (Basic default, not cloud-confirmed): plan is cleared, then the hydrated paid status updates it (a purchase)", () => {
    const off = syncUserProperties("uid-1");
    expect(props()).toEqual([{ signed_in: true, plan: null, trial_day: null }]);
    for (const l of sub.listeners) l("uid-1", { tier: "premium", trialStartDate: null });
    for (const l of sub.listeners) l("someone-else", { tier: "trial", trialStartDate: null }); // another uid is ignored
    expect(props()).toEqual([{ signed_in: true, plan: null, trial_day: null }, { signed_in: true, plan: "paid", trial_day: null }]);
    off();
    expect(sub.listeners.size).toBe(0);
  });
  it("signed in, cloud-confirmed Basic: plan none; a cached trial is trusted: plan trial with its day", () => {
    sub.confirmed = true;
    syncUserProperties("uid-1");
    expect(props()).toEqual([{ signed_in: true, plan: "none", trial_day: null }]);
    sub.confirmed = false;
    sub.cached = { tier: "trial", plan: "trial_7day", trialStartDate: null }; // (the day count is pinned above with an explicit clock; a trial with an unknown start has no day)
    syncUserProperties("uid-1");
    expect(props()[1]).toEqual({ signed_in: true, plan: "trial", trial_day: null });
  });
});
