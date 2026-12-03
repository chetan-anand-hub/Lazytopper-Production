/** PARENT-BESIDE-PAY-1 - the signed-out "Forward link to parents" beside Pay. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const onboarding = vi.hoisted(() => vi.fn());
const paywall = vi.hoisted(() => vi.fn());
vi.mock("../../analytics/analytics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../analytics/analytics")>();
  return { ...actual, trackOnboardingEvent: onboarding, trackPaywallAction: paywall };
});
const attachOn = vi.hoisted(() => ({ value: true }));
vi.mock("../../services/checkoutWho", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/checkoutWho")>();
  return { ...actual, isSelfAttachClientEnabled: () => attachOn.value };
});

import ParentBesidePay, { PARENT_BESIDE_PAY_LABEL, PARENT_BESIDE_PAY_SURFACE_PASS, parentBesidePayOn } from "./ParentBesidePay";
import { PARENT_FORWARD_LABEL } from "./parentForward";

const PASS = { kind: "pass" as const, sku: "till_boards", label: "Board Pass" };

beforeEach(() => {
  onboarding.mockReset();
  paywall.mockReset();
  attachOn.value = true;
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("ParentBesidePay", () => {
  it("shows the owner's wording, closed by default, with nothing sent before a tap", () => {
    render(<ParentBesidePay item={PASS} surface={PARENT_BESIDE_PAY_SURFACE_PASS} />);
    const btn = screen.getByTestId("parent-beside-pay-btn");
    expect(btn.textContent).toBe("Forward link to parents");
    expect(PARENT_BESIDE_PAY_LABEL).not.toMatch(/\bask\b/i);
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByTestId("parent-beside-pay-panel")).toBeNull();
    expect(paywall).not.toHaveBeenCalled();
    expect(onboarding).not.toHaveBeenCalled();
  });

  it("the tap opens the guest panel (WhatsApp first) with the surface, and counts one ask; closing is not a second ask", async () => {
    render(<ParentBesidePay item={PASS} surface={PARENT_BESIDE_PAY_SURFACE_PASS} />);
    const btn = screen.getByTestId("parent-beside-pay-btn");
    fireEvent.click(btn);
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(paywall).toHaveBeenCalledTimes(1);
    expect(paywall).toHaveBeenCalledWith("ask", "beside_pay");
    expect((await screen.findByTestId("parent-forward-send")).textContent).toBe(PARENT_FORWARD_LABEL);
    expect(onboarding).toHaveBeenCalledWith("parent_forward_shown", { signed_in: "false", product: "board_pass", surface: PARENT_BESIDE_PAY_SURFACE_PASS });
    fireEvent.click(btn);
    expect(screen.queryByTestId("parent-beside-pay-panel")).toBeNull();
    expect(paywall).toHaveBeenCalledTimes(1);
  });

  it("renders nothing when its kill switch is on", () => {
    vi.stubEnv("VITE_PARENT_BESIDE_PAY_DISABLED", "1");
    const { container } = render(<ParentBesidePay item={PASS} surface={PARENT_BESIDE_PAY_SURFACE_PASS} />);
    expect(container.innerHTML).toBe("");
    expect(parentBesidePayOn()).toBe(false);
  });

  it("renders nothing when PARENT-PAY-FIRST-1 is off", () => {
    vi.stubEnv("VITE_PARENT_PAY_FIRST_DISABLED", "1");
    const { container } = render(<ParentBesidePay item={PASS} surface={PARENT_BESIDE_PAY_SURFACE_PASS} />);
    expect(container.innerHTML).toBe("");
  });

  it("renders nothing when pay-first attach is off (the parent's payment could not reach the child)", () => {
    attachOn.value = false;
    const { container } = render(<ParentBesidePay item={PASS} surface={PARENT_BESIDE_PAY_SURFACE_PASS} />);
    expect(container.innerHTML).toBe("");
  });
});
