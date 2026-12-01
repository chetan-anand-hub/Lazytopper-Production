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
import { UNPAID_STORE_KEY, readRecentUnpaidOrder } from "../../services/unpaidNote";

/** The note the sheet side writes: an order id, a time and the account's uid (null signed out), nothing else. */
const leaveUnpaid = (orderId: string, at = Date.now(), uid: string | null = null) => localStorage.setItem(UNPAID_STORE_KEY, JSON.stringify({ orderId, at, uid }));
const CBQ = { open: true as const, buy: { kind: "pack" as const, sku: "pack_cbq", target: "maths" } };
const PASS = { open: true as const, buy: { kind: "pass" as const } };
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
    const check = vi.fn(async () => PASS);
    const { container } = render(<UnpaidOrderNudge check={check} />);
    await Promise.resolve();
    expect(container.innerHTML).toBe("");
    expect(check).not.toHaveBeenCalled();
  });

  it("signed out + server says unpaid: forward link / QR, Pay reopens the same checkout via ?buy=", async () => {
    leaveUnpaid("order_A1");
    const navigate = vi.fn();
    const check = vi.fn(async () => CBQ);
    render(<UnpaidOrderNudge check={check} navigate={navigate} />);
    await screen.findByTestId("unpaid-nudge");
    expect(screen.getByText(PARENT_FORWARD_LABEL)).toBeTruthy();
    expect(screen.getByText(PARENT_FORWARD_QR_LABEL)).toBeTruthy();
    expect(screen.queryByText(/ask/i)).toBeNull();
    fireEvent.click(screen.getByText(UNPAID_NUDGE_PAY_LABEL));
    expect(check).toHaveBeenCalledWith("order_A1");
    expect(navigate).toHaveBeenCalledWith("/packs?buy=pack_cbq&t=maths");
    expect(readRecentUnpaidOrder()).toBeNull();
  });

  it("server says paid -> nothing shown and the note is dropped (never nudge a payer)", async () => {
    leaveUnpaid("order_A1");
    const { container } = render(<UnpaidOrderNudge check={async () => ({ open: false as const })} />);
    await waitFor(() => expect(localStorage.getItem(UNPAID_STORE_KEY)).toBeNull());
    expect(container.innerHTML).toBe("");
  });

  it("server cannot say -> nothing shown, note kept", async () => {
    leaveUnpaid("order_A1");
    const check = vi.fn(async () => null);
    const { container } = render(<UnpaidOrderNudge check={check} />);
    await waitFor(() => expect(check).toHaveBeenCalled());
    expect(container.innerHTML).toBe("");
    expect(readRecentUnpaidOrder()?.orderId).toBe("order_A1");
  });

  it("signed in -> the existing PayRescueCard; Not now drops the note", async () => {
    auth = { user: { uid: "u1" }, loading: false };
    leaveUnpaid("order_A1", Date.now(), "u1");
    render(<UnpaidOrderNudge check={async () => PASS} />);
    const card = await screen.findByTestId("pay-rescue");
    expect(card.getAttribute("data-kind")).toBe("pass");
    fireEvent.click(screen.getByText("close"));
    expect(screen.queryByTestId("unpaid-nudge")).toBeNull();
    expect(readRecentUnpaidOrder()).toBeNull();
  });

  it("N6: another account's note, or a signed-out note seen signed in, shows nothing and asks nothing (the note stays)", async () => {
    auth = { user: { uid: "u2" }, loading: false };
    leaveUnpaid("order_A1", Date.now(), "u1");
    const check = vi.fn(async () => PASS);
    const first = render(<UnpaidOrderNudge check={check} />);
    await Promise.resolve();
    expect(first.container.innerHTML).toBe("");
    first.unmount();
    resetUnpaidNudgeOwnerForTests();
    leaveUnpaid("order_A2", Date.now(), null);
    const second = render(<UnpaidOrderNudge check={check} />);
    await Promise.resolve();
    expect(second.container.innerHTML).toBe("");
    expect(check).not.toHaveBeenCalled();
    expect(readRecentUnpaidOrder()?.orderId).toBe("order_A2");
  });

  it("only ONE instance on a page renders", async () => {
    leaveUnpaid("order_A1");
    render(
      <>
        <UnpaidOrderNudge check={async () => PASS} />
        <UnpaidOrderNudge check={async () => PASS} />
      </>,
    );
    await screen.findByTestId("unpaid-nudge");
    expect(screen.getAllByTestId("unpaid-nudge")).toHaveLength(1);
  });

  it("signed out, PayReturnResume already answering the same order -> stays silent", async () => {
    const at = Date.now();
    leaveUnpaid("order_A1", at);
    localStorage.setItem(PENDING_STORE_KEY, JSON.stringify([{ orderId: "order_A1", proof: "p".repeat(24), host: "packs", startedAt: at }]));
    const check = vi.fn(async () => PASS);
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
