/**
 * GOOGLE-NEW-ACCOUNT-1 (25 Dec 2026) — back from Google's page, auth state changes BEFORE AuthContext has read the
 * redirect result, and only that step marks a NEW account. Login used to leave at once, so most new Google accounts
 * were treated as returning ones: no first page recorded, and /pricing or /me instead of Home.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { AuthUser } from "../context/AuthContext";

const landing = vi.hoisted(() => vi.fn());
vi.mock("../analytics/analytics", async (orig) => ({
  ...(await orig<typeof import("../analytics/analytics")>()),
  trackOnboardingEvent: vi.fn(),
  trackNamedEvent: vi.fn(),
  trackPostSignupLanding: landing,
}));
vi.mock("../components/auth/OfferStrip", () => ({ default: () => null }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: vi.fn() }));
vi.mock("../services/studentClassNet", () => ({ recordPostSignupLanding: vi.fn(), recordSignupClass: vi.fn() }));
vi.mock("../hooks/useSubscription", () => ({
  useSubscription: () => ({ hydrated: true, status: { tier: "free", trialStartDate: null }, startTrial: vi.fn() }),
}));
const auth: { user: AuthUser | null } = { user: null };
vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, signInWithGoogle: vi.fn(), initPhoneRecaptcha: vi.fn() }) }));
vi.mock("../services/referralService", () => ({ creditPendingReferral: vi.fn() }));
vi.mock("firebase/auth", () => ({
  sendEmailVerification: vi.fn(async () => {}),
  reload: vi.fn(async () => {}),
  verifyBeforeUpdateEmail: vi.fn(async () => {}),
  reauthenticateWithCredential: vi.fn(async () => {}),
  EmailAuthProvider: { credential: vi.fn(() => ({})) },
}));

import Login, { REDIRECT_MARK_WAIT_MS } from "./Login";
import { markNewAccountLanding, takeNewAccountLanding } from "../services/newAccountLanding";
import { resetRedirectOutcome, saveSigninIntent, setRedirectOutcome } from "../services/signinIntent";

const USER: AuthUser = { uid: "g1", email: "s@x.com", phoneNumber: null, displayName: "S", providerIds: ["google.com"], emailVerified: true };
const C12 = "/class-12/maths/standard/test-series";

function mountBackFromGoogle(target: string) {
  saveSigninIntent({ target, explicitTarget: target, from: null, startTrial: false, guestPayClaim: false, guestPayExisting: false });
  setRedirectOutcome({ kind: "pending" });
  const tree = () => (
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<div>HOME</div>} />
        <Route path="/pricing" element={<div>PRICING</div>} />
        <Route path={C12} element={<div>C12 SERIES</div>} />
      </Routes>
    </MemoryRouter>
  );
  const view = render(tree());
  return async () => {
    auth.user = USER;
    await act(async () => view.rerender(tree()));
  };
}

beforeEach(() => {
  auth.user = null;
  sessionStorage.clear();
  localStorage.clear();
  resetRedirectOutcome();
  takeNewAccountLanding();
  landing.mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("GOOGLE-NEW-ACCOUNT-1", () => {
  it("a NEW Class 12 account: the mark arrives after the user, and the first page is still recorded", async () => {
    const userArrives = mountBackFromGoogle(C12);
    await userArrives();
    expect(screen.queryByText("C12 SERIES")).toBeNull();
    await act(async () => {
      markNewAccountLanding();
      setRedirectOutcome({ kind: "success" });
    });
    expect(screen.getByText("C12 SERIES")).toBeTruthy();
    expect(landing).toHaveBeenCalledTimes(1);
    expect(landing.mock.calls[0][0]).toBe(C12);
  });

  it("a NEW account that came from /pricing lands on Home (LOGIN-HOME-1), a returning one goes back to /pricing", async () => {
    const userArrives = mountBackFromGoogle("/pricing");
    await userArrives();
    await act(async () => {
      markNewAccountLanding();
      setRedirectOutcome({ kind: "success" });
    });
    expect(screen.getByText("HOME")).toBeTruthy();
    cleanup();
    auth.user = null;
    landing.mockClear();
    resetRedirectOutcome();
    const again = mountBackFromGoogle("/pricing");
    await again();
    await act(async () => setRedirectOutcome({ kind: "success" }));
    expect(screen.getByText("PRICING")).toBeTruthy();
    expect(landing).not.toHaveBeenCalled();
  });

  it("a result that never settles does not strand the student", async () => {
    vi.useFakeTimers();
    const userArrives = mountBackFromGoogle(C12);
    await userArrives();
    expect(screen.queryByText("C12 SERIES")).toBeNull();
    await act(async () => {
      vi.advanceTimersByTime(REDIRECT_MARK_WAIT_MS + 1);
    });
    expect(screen.getByText("C12 SERIES")).toBeTruthy();
  });

  it.each([["none"], ["error"]])("already signed in and the result is %s: moves on, no error on screen", async (kind) => {
    const userArrives = mountBackFromGoogle(C12);
    await userArrives();
    await act(async () => setRedirectOutcome(kind === "none" ? { kind: "none" } : { kind: "error", error: { code: "auth/x" } }));
    expect(screen.getByText("C12 SERIES")).toBeTruthy();
  });

  it("C12-LOGO-HOME-1: the Class 12 sign-in page's home links open Class 12; the ordinary one opens /", () => {
    const at = (entry: string) => render(<MemoryRouter initialEntries={[entry]}><Login /></MemoryRouter>);
    at(`/login?redirect=${encodeURIComponent(C12)}`);
    for (const l of screen.getAllByLabelText("Back to LazyTopper home")) expect(l.getAttribute("href")).toBe("/class-12");
    cleanup();
    at("/login");
    for (const l of screen.getAllByLabelText("Back to LazyTopper home")) expect(l.getAttribute("href")).toBe("/");
  });
});
