// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

let auth: { user: unknown; loading: boolean } = { user: null, loading: false };
vi.mock("../../context/AuthContext", () => ({ useAuth: () => auth }));
vi.mock("../../analytics/analytics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../analytics/analytics")>();
  return { ...actual, trackOnboardingEvent: vi.fn(), trackNamedEvent: vi.fn(), trackPaywallAction: vi.fn() };
});
// The signed-in card's own body is covered by PayRescueCard's tests; here only that it is the one shown.
vi.mock("./PayRescueCard", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./PayRescueCard")>();
  return {
    ...actual,
    default: (p: { kind: string; onRetry: () => void; onClose: () => void }) => (
      <div data-testid="pay-rescue" data-kind={p.kind}>
        <button onClick={p.onRetry}>retry</button>
        <button onClick={p.onClose}>close</button>
      </div>
    ),
  };
});

import UnpaidOrderNudge, { UNPAID_NUDGE_PAY_LABEL, resetUnpaidNudgeOwnerForTests } from "./UnpaidOrderNudge";
import { UNPAID_STORE_KEY, readRecentUnpaidOrder, rememberUnpaidOrder } from "../../services/checkoutLeak";
import { PENDING_STORE_KEY } from "../../services/payReturn";
import { PARENT_FORWARD_LABEL, PARENT_FORWARD_QR_LABEL } from "./parentForward";

/** CHECKOUT-LEAK-1 - the next visit after an unpaid order (<= 48 h): the existing parent hand-off, only when the SERVER says unpaid. */
beforeEach(() => {
  localStorage.clear();
  resetUnpaidNudgeOwnerForTests();
  auth = { user: null, loading: false };
  window.history.pushState({}, "", "/packs");
});
afterEach(() => cleanup());

describe("UnpaidOrderNudge", () => {
  it("nothing without a recent unpaid order (and the server is not asked)", async () => {
    const check = vi.fn(async () => true);
    const { container } = render(<UnpaidOrderNudge check={check} />);
    await Promise.resolve();
    expect(container.innerHTML).toBe("");
    expect(check).not.toHaveBeenCalled();
  });

  it("signed out + server says unpaid: forward link / QR, Pay reopens the same checkout via ?buy=", async () => {
    rememberUnpaidOrder("order_A1", { kind: "pack", sku: "pack_cbq", target: "maths" });
    const navigate = vi.fn();
    render(<UnpaidOrderNudge check={async () => true} navigate={navigate} />);
    await screen.findByTestId("unpaid-nudge");
    expect(screen.getByText(PARENT_FORWARD_LABEL)).toBeTruthy();
    expect(screen.getByText(PARENT_FORWARD_QR_LABEL)).toBeTruthy();
    expect(screen.queryByText(/ask/i)).toBeNull();
    fireEvent.click(screen.getByText(UNPAID_NUDGE_PAY_LABEL));
    expect(navigate).toHaveBeenCalledWith("/packs?buy=pack_cbq&t=maths");
    expect(readRecentUnpaidOrder()).toBeNull();
  });

  it("server says paid -> nothing shown and the note is dropped (never nudge a payer)", async () => {
    rememberUnpaidOrder("order_A1", { kind: "pass" });
    const { container } = render(<UnpaidOrderNudge check={async () => false} />);
    await waitFor(() => expect(localStorage.getItem(UNPAID_STORE_KEY)).toBeNull());
    expect(container.innerHTML).toBe("");
  });

  it("server cannot say -> nothing shown, note kept", async () => {
    rememberUnpaidOrder("order_A1", { kind: "pass" });
    const check = vi.fn(async () => null);
    const { container } = render(<UnpaidOrderNudge check={check} />);
    await waitFor(() => expect(check).toHaveBeenCalled());
    expect(container.innerHTML).toBe("");
    expect(readRecentUnpaidOrder()?.orderId).toBe("order_A1");
  });

  it("signed in -> the existing PayRescueCard; Not now drops the note", async () => {
    auth = { user: { uid: "u1" }, loading: false };
    rememberUnpaidOrder("order_A1", { kind: "pass" });
    render(<UnpaidOrderNudge check={async () => true} />);
    const card = await screen.findByTestId("pay-rescue");
    expect(card.getAttribute("data-kind")).toBe("pass");
    fireEvent.click(screen.getByText("close"));
    expect(screen.queryByTestId("unpaid-nudge")).toBeNull();
    expect(readRecentUnpaidOrder()).toBeNull();
  });

  it("only ONE instance on a page renders", async () => {
    rememberUnpaidOrder("order_A1", { kind: "pass" });
    render(
      <>
        <UnpaidOrderNudge check={async () => true} />
        <UnpaidOrderNudge check={async () => true} />
      </>,
    );
    await screen.findByTestId("unpaid-nudge");
    expect(screen.getAllByTestId("unpaid-nudge")).toHaveLength(1);
  });

  it("signed out, PayReturnResume already answering the same order -> stays silent", async () => {
    const at = Date.now();
    rememberUnpaidOrder("order_A1", { kind: "pass" }, at);
    localStorage.setItem(PENDING_STORE_KEY, JSON.stringify([{ orderId: "order_A1", proof: "p".repeat(24), host: "packs", startedAt: at }]));
    const check = vi.fn(async () => true);
    const { container } = render(<UnpaidOrderNudge check={check} />);
    await Promise.resolve();
    expect(check).not.toHaveBeenCalled();
    expect(container.innerHTML).toBe("");
  });
});

describe("UnpaidOrderNudgeSlot", () => {
  it("reads the same note key as the service (the slot keeps the nudge out of the entry chunk)", async () => {
    const { UNPAID_NOTE_KEY } = await import("./UnpaidOrderNudgeSlot");
    expect(UNPAID_NOTE_KEY).toBe(UNPAID_STORE_KEY);
  });
  it("no note -> renders nothing (the nudge chunk is never loaded)", async () => {
    const { default: Slot } = await import("./UnpaidOrderNudgeSlot");
    const { container } = render(<Slot />);
    expect(container.innerHTML).toBe("");
  });
});
