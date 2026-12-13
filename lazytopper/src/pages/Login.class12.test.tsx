import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

/** C12-SIGNIN-1 - /login from a /class-12 redirect: Class 12 framing, existing-account copy, email fallback when the SMS code stalls. */
vi.mock("../services/guestPay", () => ({ claimOncePerSession: vi.fn(async () => []) }));
const signUpWithEmailPassword = vi.fn(async (_e: string, _p: string, _n?: string) => {
  throw Object.assign(new Error("exists"), { code: "auth/email-already-in-use" });
});
const sendPhoneOtp = vi.fn(async (_p: string, _c: string) => {});
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: null,
    signInWithGoogle: vi.fn(),
    signInWithEmailPassword: vi.fn(),
    signUpWithEmailPassword,
    sendPasswordReset: vi.fn(),
    initPhoneRecaptcha: vi.fn(async () => {}),
    sendPhoneOtp,
    verifyPhoneOtp: vi.fn(),
    logout: vi.fn(),
  }),
}));
vi.mock("../services/referralService", () => ({ creditPendingReferral: vi.fn() }));
// Stubbed (it reads the clock for the founding label); a sentinel proves the Class 10 offer is/was not rendered.
vi.mock("../components/auth/OfferStrip", () => ({ default: () => <p data-testid="class10-offer">Board Pass</p> }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: vi.fn() }));

import Login from "./Login";

const page = (entry: string) => (
  <MemoryRouter initialEntries={[entry]}>
    <Routes>
      <Route path="/login" element={<Login />} />
    </Routes>
  </MemoryRouter>
);
const C12 = "/login?redirect=%2Fclass-12%2Ftest-series";

beforeEach(() => {
  vi.stubEnv("VITE_EMAIL_CODE_SIGNIN_ENABLED", "true");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("C12-SIGNIN-1", () => {
  it("Class 12 redirect: Class 12 framing, no Class 10 tagline or offers, one-account line", () => {
    render(page(C12));
    expect(screen.getAllByText(/CBSE Class 12/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Class 10 study cockpit/)).toBeNull();
    expect(screen.queryByText(/Class 10 Board Exam Prep/)).toBeNull();
    expect(screen.queryByTestId("class10-offer")).toBeNull();
    expect(screen.getAllByTestId("c12-signin-note")[0].textContent).toMatch(
      /One LazyTopper account works for Class 10 and Class 12/,
    );
  });

  it("no redirect, or an unsafe/non-class-12 redirect: unchanged Class 10 door", () => {
    for (const entry of ["/login", "/login?redirect=%2Fpacks", "/login?redirect=https%3A%2F%2Fevil.com%2Fclass-12", "/login?redirect=%2Fclass-120"]) {
      render(page(entry));
      expect(screen.getAllByText(/Class 10 study cockpit/).length).toBeGreaterThan(0);
      expect(screen.queryByTestId("c12-signin-note")).toBeNull();
      expect(screen.getAllByTestId("class10-offer").length).toBeGreaterThan(0);
      cleanup();
    }
  });

  it("existing email on sign-up (Class 12): plain copy with a sign-in action right there", async () => {
    const u = userEvent.setup({ delay: null });
    render(page(C12));
    await u.click(screen.getByRole("button", { name: /Continue with email/ }));
    await u.type(screen.getByLabelText("Your name"), "Asha");
    await u.type(screen.getByLabelText("Email address"), "a@b.co");
    await u.type(screen.getByLabelText("Create a password"), "secret12");
    await u.click(screen.getByRole("button", { name: /Create my account/ }));
    expect((await screen.findByRole("alert")).textContent).toBe(
      "You already have a LazyTopper account — sign in to continue to Class 12.",
    );
    await u.click(screen.getByTestId("c12-existing-signin"));
    expect(screen.queryByTestId("c12-existing-signin")).toBeNull();
    expect(screen.getByLabelText("Password")).toBeTruthy();
  });

  it("phone code step: no code for 30 s offers 'Use email instead', which returns to the email doors", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(page(C12));
    fireEvent.click(screen.getByRole("button", { name: /phone|mobile/i }));
    fireEvent.click(screen.getByRole("button", { name: "Already have an account" }));
    fireEvent.change(screen.getByLabelText("Mobile number"), { target: { value: "9876543210" } });
    await act(async () => {
      fireEvent.submit(screen.getByLabelText("Mobile number").closest("form")!);
    });
    expect(screen.getByText("Enter the code")).toBeTruthy();
    expect(screen.queryByTestId("phone-use-email")).toBeNull();
    await act(async () => {
      vi.advanceTimersByTime(30_500);
    });
    fireEvent.click(screen.getByTestId("phone-use-email"));
    expect(screen.getByTestId("lt-email-code-door")).toBeTruthy();
  });

  it("reCAPTCHA failure on send offers the email route at once", async () => {
    sendPhoneOtp.mockRejectedValueOnce(Object.assign(new Error("x"), { code: "auth/captcha-check-failed" }));
    render(page(C12));
    fireEvent.click(screen.getByRole("button", { name: /phone|mobile/i }));
    fireEvent.click(screen.getByRole("button", { name: "Already have an account" }));
    fireEvent.change(screen.getByLabelText("Mobile number"), { target: { value: "9876543210" } });
    await act(async () => {
      fireEvent.submit(screen.getByLabelText("Mobile number").closest("form")!);
    });
    expect(screen.getByTestId("phone-use-email")).toBeTruthy();
  });
});
