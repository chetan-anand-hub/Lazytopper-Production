// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import PayTrustRow, { PAY_FINAL_LINE, PAY_TRUST_LINE } from "./PayTrustRow";

/** CHECKOUT-LEAK-2 - one trust line above Pay: text only, true for every buyer, no price, no deadline, no "ask". */
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("PayTrustRow", () => {
  it("renders the trust line as text (no button, field) and the no-refund line with ONE link, to the Cancellation Policy page", () => {
    const { container } = render(<PayTrustRow />);
    expect(screen.getByTestId("pay-trust").textContent).toContain(PAY_TRUST_LINE);
    expect(screen.getByTestId("pay-trust").querySelectorAll("button, a, input")).toHaveLength(0);
    // SELL-FIX-1 (owner 3 Dec 2026): seen BEFORE paying; "all payments final" is the link.
    expect(screen.getByTestId("pay-trust-final").textContent).toBe(PAY_FINAL_LINE);
    expect(PAY_FINAL_LINE).toBe("One-time payment \u00b7 nothing renews \u00b7 all payments final");
    expect(container.querySelectorAll("button, input")).toHaveLength(0);
    const links = container.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0].textContent).toBe("all payments final");
    expect(links[0].getAttribute("href")).toBe("/legal/refund");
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
