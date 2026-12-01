// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import PayTrustRow, { PAY_TRUST_LINE } from "./PayTrustRow";

/** CHECKOUT-LEAK-2 - one trust line above Pay: text only, true for every buyer, no price, no deadline, no "ask". */
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("PayTrustRow", () => {
  it("renders the one line, as text (no button, link or field)", () => {
    const { container } = render(<PayTrustRow />);
    expect(screen.getByTestId("pay-trust").textContent).toContain(PAY_TRUST_LINE);
    expect(container.querySelectorAll("button, a, input")).toHaveLength(0);
  });
  it("copy: Razorpay named; no price, trial, deadline, 'ask' or email promise", () => {
    expect(PAY_TRUST_LINE).toMatch(/Razorpay/);
    expect(PAY_TRUST_LINE).not.toMatch(/₹|trial|free|today|ends|ask|email/i);
    expect(PAY_TRUST_LINE.length).toBeLessThanOrEqual(40); // one line at 320-360 px
  });
  it("kill switch VITE_PAY_TRUST_ROW_DISABLED=1 renders nothing", () => {
    vi.stubEnv("VITE_PAY_TRUST_ROW_DISABLED", "1");
    const { container } = render(<PayTrustRow />);
    expect(container.innerHTML).toBe("");
  });
});
