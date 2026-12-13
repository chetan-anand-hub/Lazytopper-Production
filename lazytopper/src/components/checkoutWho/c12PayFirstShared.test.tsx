/**
 * C12-PAYFIRST-1 - the SHARED pay-first screens with a Class 12 Maths Test Series item: each names the Class 12 product and points at
 * ITS page, and every Class 10 SKU gets exactly what it got before (the additive branch is keyed on the two Class 12 SKUs only).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const auth = vi.hoisted(() => ({ sendPhoneOtp: vi.fn(async () => undefined), verifyPhoneOtp: vi.fn(async () => undefined) }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => auth }));
const build = vi.hoisted(() => ({ buildPackFiles: vi.fn(async () => []) }));
vi.mock("../../lib/packs/buildPackFiles", async (orig) => ({
  ...(await orig<typeof import("../../lib/packs/buildPackFiles")>()),
  buildPackFiles: (...a: unknown[]) => (build.buildPackFiles as (...x: unknown[]) => unknown)(...a),
}));
const analytics = vi.hoisted(() => ({ trackPackPurchase: vi.fn(), trackPackEvent: vi.fn() }));
vi.mock("../../lib/packs/packAnalytics", async (orig) => ({
  ...(await orig<typeof import("../../lib/packs/packAnalytics")>()),
  trackPackPurchase: analytics.trackPackPurchase,
  trackPackEvent: analytics.trackPackEvent,
}));

import AccountReadyPanel from "./AccountReadyPanel";
import PurchaseCard from "./PurchaseCard";
import type { ReceiptOutcome } from "../../services/checkoutWho";
import { guestPaidLine, trackGuestPurchase } from "../guestPay/GuestPaySheet";
import { paidLine, receiptSavedTo, receiptSavedToPending } from "../../services/checkoutWho";

const RECIPIENT = { phone: "+919876543210", first: "phone" as const };
const C12 = { kind: "pack" as const, sku: "test_series_c12_std", label: "Class 12 Maths Test Series · Standard (041)", description: "x" };
const C12_APP = { ...C12, sku: "test_series_c12_app", label: "Class 12 Maths Test Series · Applied (241)" };
const PROOF = { orderId: "order_1", paymentId: "pay_1", signature: "ab".repeat(32) };
const receiptOf = (sku: string): ReceiptOutcome => ({
  status: "ok",
  kind: "pack",
  attached: true,
  savedTo: "+91 98•••••210",
  pack: { packId: `${sku}:all`, sku, target: "all", paidAt: 1, orderId: "order_1" },
  licensee: { name: "", email: "", phone: "+91 98•••••210" },
});

beforeEach(() => vi.clearAllMocks());
afterEach(() => cleanup());

describe("AccountReadyPanel: after paying, the Class 12 buyer lands on THEIR Test Series page", () => {
  for (const [item, path] of [
    [C12, "/class-12/maths/standard/test-series"],
    [C12_APP, "/class-12/maths/applied/test-series"],
  ] as const) {
    it(`${item.sku}: "Me" (attach) -> code -> ${path} (never /packs)`, async () => {
      const go = vi.fn();
      render(<AccountReadyPanel item={item} recipient={RECIPIENT} payerSignedIn={false} onClose={vi.fn()} go={go} attachMe />);
      fireEvent.change(await screen.findByTestId("who-otp"), { target: { value: "123456" } });
      fireEvent.click(screen.getByTestId("who-otp-verify"));
      await waitFor(() => expect(go).toHaveBeenCalledWith(path));
    });
  }
  it("without attach too (the account-ready screen)", async () => {
    const go = vi.fn();
    render(<AccountReadyPanel item={C12} recipient={RECIPIENT} payerSignedIn={false} onClose={vi.fn()} go={go} />);
    fireEvent.click(screen.getByTestId("who-open-me"));
    fireEvent.change(await screen.findByTestId("who-otp"), { target: { value: "123456" } });
    fireEvent.click(screen.getByTestId("who-otp-verify"));
    await waitFor(() => expect(go).toHaveBeenCalledWith("/class-12/maths/standard/test-series"));
  });
  it("Class 10 unchanged: a Test Series / pack still lands on My packs with its welcome flag", async () => {
    const go = vi.fn();
    const ts = { kind: "pack" as const, sku: "test_series", label: "Test Series", description: "x" };
    render(<AccountReadyPanel item={ts} recipient={RECIPIENT} payerSignedIn={false} onClose={vi.fn()} go={go} attachMe />);
    fireEvent.change(await screen.findByTestId("who-otp"), { target: { value: "123456" } });
    fireEvent.click(screen.getByTestId("who-otp-verify"));
    await waitFor(() => expect(go).toHaveBeenCalledWith("/packs?from=pay&welcome=pack&pack=test_series%3Aall#my-packs"));
  });
});

describe("PurchaseCard: a Class 12 Test Series is online (no files) and links to its own page with its validity", () => {
  it("Standard: title, valid till 31 Mar 2027, Start -> the Class 12 page; no PDF build, no ZIP", async () => {
    render(<PurchaseCard proof={PROOF} fetchReceiptImpl={vi.fn(async () => receiptOf("test_series_c12_std"))} />);
    expect((await screen.findByTestId("receipt-title")).textContent).toBe("Your Class 12 Maths Test Series · Standard (041)");
    expect(screen.getByTestId("receipt-series-line").textContent).toContain("valid till 31 Mar 2027");
    expect(screen.getByTestId("receipt-series-start").getAttribute("href")).toBe("/class-12/maths/standard/test-series");
    expect(build.buildPackFiles).not.toHaveBeenCalled();
    expect(screen.queryByTestId("receipt-zip")).toBeNull();
    expect(document.body.textContent).not.toMatch(/PDF pack|My packs|Board Pass/);
  });
  it("Applied links to the Applied page", async () => {
    render(<PurchaseCard proof={PROOF} fetchReceiptImpl={vi.fn(async () => receiptOf("test_series_c12_app"))} />);
    expect((await screen.findByTestId("receipt-series-start")).getAttribute("href")).toBe("/class-12/maths/applied/test-series");
  });
  it("Class 10 Test Series unchanged: /test-series", async () => {
    render(<PurchaseCard proof={PROOF} fetchReceiptImpl={vi.fn(async () => receiptOf("test_series"))} />);
    expect((await screen.findByTestId("receipt-series-start")).getAttribute("href")).toBe("/test-series");
    expect(screen.getByTestId("receipt-series-line").textContent).toBe("Your Test Series is ready. Sign in with the number or email you paid with to start.");
  });
});

describe("GuestPaySheet helpers", () => {
  it("a verified signed-out Class 12 purchase fires the SAME pack purchase event with its own sku and the charged value", () => {
    trackGuestPurchase(C12, { amountInr: 1768.82, orderId: "order_9" }, "att_1");
    expect(analytics.trackPackPurchase).toHaveBeenCalledWith({ sku: "test_series_c12_std", itemName: C12.label, valueInr: 1768.82, transactionId: "order_9" });
    trackGuestPurchase(C12_APP, { amountInr: 1768.82 }, "att_2");
    expect(analytics.trackPackPurchase).toHaveBeenLastCalledWith(expect.objectContaining({ sku: "test_series_c12_app", transactionId: "att_2" }));
  });
  it("Class 10 unchanged; an unknown sku still sends nothing", () => {
    trackGuestPurchase({ kind: "pack", sku: "test_series", label: "Test Series", description: "x" }, { amountInr: 1178, orderId: "o" }, "a");
    expect(analytics.trackPackPurchase).toHaveBeenCalledWith({ sku: "test_series", itemName: "Test Series", valueInr: 1178, transactionId: "o" });
    analytics.trackPackPurchase.mockClear();
    trackGuestPurchase({ kind: "pack", sku: "nope", label: "x", description: "x" }, { amountInr: 1 }, "a");
    expect(analytics.trackPackPurchase).not.toHaveBeenCalled();
  });
  it("the paid line: Class 12 'start', Class 10 / no sku byte-identical", () => {
    expect(guestPaidLine("pack", "+91 98•••••210", "test_series_c12_std")).toBe("Now sign in with +91 98•••••210 to start your Test Series.");
    expect(guestPaidLine("pack", "+91 98•••••210")).toBe("Now sign in with +91 98•••••210 to download it.");
    expect(guestPaidLine("pack", "+91 98•••••210", "test_series")).toBe("Now sign in with +91 98•••••210 to download it.");
    expect(guestPaidLine("pass", "+91 98•••••210")).toBe("Now sign in with +91 98•••••210 to switch on Premium.");
  });
});

describe("review fix 2: unconfirmed-payment and 'saved to' lines", () => {
  it("paidLine: Class 12 'start your Class 12 Test Series'; Class 10 / no sku byte-identical", () => {
    expect(paidLine("pack", ["+91 98•••••210"], "test_series_c12_app")).toBe("Sign in with +91 98•••••210 and start your Class 12 Test Series.");
    expect(paidLine("pack", ["+91 98•••••210"])).toBe("Sign in with +91 98•••••210 and open My packs to download.");
    expect(paidLine("pack", ["+91 98•••••210"], "test_series")).toBe("Sign in with +91 98•••••210 and open My packs to download.");
    expect(paidLine("pass", ["a••••@gmail.com"], "till_boards")).toBe("Sign in with a••••@gmail.com — the Board Pass is already there.");
  });
  it("the receipt's saved line: Class 12 says start, never download; Class 10 unchanged", async () => {
    render(<PurchaseCard proof={PROOF} fetchReceiptImpl={vi.fn(async () => receiptOf("test_series_c12_std"))} />);
    expect((await screen.findByTestId("receipt-saved")).textContent).toBe("Saved to +91 98•••••210. Sign in with it any time to start your Test Series.");
    cleanup();
    render(<PurchaseCard proof={PROOF} fetchReceiptImpl={vi.fn(async () => ({ ...receiptOf("test_series_c12_std"), attached: false }))} />);
    expect((await screen.findByTestId("receipt-saved")).textContent).not.toMatch(/download/);
    expect(receiptSavedTo("X")).toBe("Saved to X. Sign in with it any time to download again.");
    expect(receiptSavedToPending("X")).toBe("For now it's saved to X, the one you paid with. If you choose someone else below, it moves to them. Sign in with it any time to download again.");
  });
});
