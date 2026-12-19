/**
 * C12-SIGNUP-FLOW-1 (owner ruling 19 Dec 2026 12:13) — Class 12 gets NO trial. A trial record on a Class 12 account (as
 * this device knows it) is SHOWN as plain free: no trial / premium UI, no "trial ended" — matching the server, which
 * serves it as free. View only. Mutation that turns this RED: drop the class override in useSubscription.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor, act, cleanup } from "@testing-library/react";

const USER = { uid: "u1" };
vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: USER }) }));
vi.mock("../services/subscriptionService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/subscriptionService")>();
  return { ...actual, hydrateSubscriptionFromCloud: vi.fn() };
});

import { useSubscription } from "./useSubscription";
import * as svc from "../services/subscriptionService";
import type { SubscriptionStatus } from "../services/subscriptionService";
import { cacheClass } from "../services/studentClass";

const hydrate = svc.hydrateSubscriptionFromCloud as unknown as ReturnType<typeof vi.fn>;
const TRIAL: SubscriptionStatus = { tier: "trial", plan: "trial_7day", trialStartDate: new Date().toISOString(), trialEndDate: null, premiumSince: null };

beforeEach(() => {
  localStorage.clear();
  hydrate.mockReset();
  hydrate.mockResolvedValue(TRIAL);
});
afterEach(() => cleanup());

describe("useSubscription — no trial UI for a Class 12 account", () => {
  it("a trial on a Class 12 account shows as plain free (not premium, not a running or ended trial)", async () => {
    cacheClass("u1", "12");
    const { result } = renderHook(() => useSubscription());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    await act(async () => {});
    expect(result.current.tier).toBe("free");
    expect(result.current.isPremium).toBe(false);
    expect(result.current.isTrialActive).toBe(false);
    expect(result.current.isTrialExpired).toBe(false);
  });

  it("a Class 10 account keeps its trial exactly as before", async () => {
    cacheClass("u1", "10");
    const { result } = renderHook(() => useSubscription());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    await act(async () => {});
    expect(result.current.tier).toBe("trial");
    expect(result.current.isPremium).toBe(true);
    expect(result.current.isTrialActive).toBe(true);
  });
});
