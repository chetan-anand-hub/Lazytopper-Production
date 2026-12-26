/**
 * C12-PAYFIRST-1 (owner 13 Dec 2026: pay first, then sign in - as Class 10) - every Class 12 Buy surface, signed OUT, opens Class 10's
 * pay-first sheet with THIS product's SKU (never /login while the Class 10 switches are on); a `?buy=` arrival resumes; a claim makes the
 * page say "You own"; the signed-in Buy is unchanged and now reports the same purchase events.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
const buy = vi.hoisted(() => ({ calls: [] as string[], next: [] as Array<Record<string, unknown>> }));
const sheets = vi.hoisted(() => ({ who: [] as Array<Record<string, unknown>>, phone: [] as Array<Record<string, unknown>> }));
const analytics = vi.hoisted(() => ({ checkout: vi.fn(), purchase: vi.fn() }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../../services/checkout", async (orig) => ({ ...(await orig<typeof import("../../services/checkout")>()), authHeaders: async () => ({}) }));
vi.mock("../../lib/testSeriesC12/c12Checkout", async (orig) => ({
  ...(await orig<typeof import("../../lib/testSeriesC12/c12Checkout")>()),
  buyC12Series: async (product: string) => {
    buy.calls.push(product);
    return buy.next.shift() ?? { status: "paid", orderId: "order_S1", amountInr: 1768.82 };
  },
}));
vi.mock("../../lib/packs/packAnalytics", async (orig) => ({
  ...(await orig<typeof import("../../lib/packs/packAnalytics")>()),
  trackPackCheckout: analytics.checkout,
  trackPackPurchase: analytics.purchase,
}));
// The shared sheets themselves are covered by their own suites (checkoutWho/, guestPay/); here: WHICH sheet opens, with WHAT item.
vi.mock("../../components/checkoutWho/CheckoutSheet", () => ({
  default: (p: Record<string, unknown> & { item: { sku: string; label: string } }) => {
    sheets.who.push(p);
    return <div data-testid="stub-who-sheet" data-sku={p.item.sku} data-auto={String(p.autoPaySelf === true)} />;
  },
}));
vi.mock("../../components/guestPay/GuestPaySheet", async (orig) => ({
  ...(await orig<typeof import("../../components/guestPay/GuestPaySheet")>()),
  default: (p: Record<string, unknown> & { item: { sku: string } }) => {
    sheets.phone.push(p);
    return <div data-testid="stub-phone-sheet" data-sku={p.item.sku} />;
  },
}));

// Review fix 1: the sign-in claim a signed-in ?buy= arrival waits for (deferred per test; default: settles at once, nothing claimed).
const claimCtl = vi.hoisted(() => ({ calls: 0, next: null as null | Promise<unknown> }));
vi.mock("../../services/guestPay", async (orig) => ({
  ...(await orig<typeof import("../../services/guestPay")>()),
  claimOncePerSession: () => {
    claimCtl.calls += 1;
    return claimCtl.next ?? Promise.resolve([]);
  },
}));
vi.mock("../../components/signinLink/SigninLinkCardLazy", () => ({ default: () => <div data-testid="stub-signin-link-card" /> }));
vi.mock("../../components/gstInvoice/PostPayGstLazy", () => ({ default: ({ orderId }: { orderId: string }) => <div data-testid="stub-postpay-gst" data-order={orderId} /> }));

// Ownership reads take `mine` directly. The page's own reader loads services/checkout dynamically, once per plan card, and vitest hands some
// of several concurrent dynamic imports the UNMOCKED module ("signed-out"), so a five-card page would fail at random.
vi.mock("../../lib/testSeriesC12/c12Ownership", async (orig) => {
  const real = await orig<typeof import("../../lib/testSeriesC12/c12Ownership")>();
  const read = async () => ({ packs: mine.packs, c12: mine.c12 });
  return {
    ...real,
    readC12Ownership: ((product) => real.readC12Ownership(product, read)) as typeof real.readC12Ownership,
    useC12Ownership: ((uid, product) => real.useC12Ownership(uid, product, read)) as typeof real.useC12Ownership,
  };
});

import Class12App from "./Class12App";
import { GUEST_CLAIMED_EVENT } from "../../services/guestPay";

const mine = { packs: [] as Array<{ packId: string; sku: string }>, c12: undefined as unknown };

function Where() {
  const l = useLocation();
  return <p data-testid="outside">{`${l.pathname}${l.search}`}</p>;
}
function Here() {
  const l = useLocation();
  return <p data-testid="here" data-search={l.search} />;
}
function renderAt(url: string) {
  setMatchMediaMatches(true);
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route
          path="/class-12/*"
          element={
            <>
              <Class12App />
              <Here />
            </>
          }
        />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
}
function payFirstWho() {
  vi.stubEnv("VITE_TS_C12_ENABLED", "1");
  vi.stubEnv("VITE_PACKS_ENABLED", "1");
  vi.stubEnv("VITE_PAYMENTS_ENABLED", "1");
  vi.stubEnv("VITE_CHECKOUT_WHO_ENABLED", "1");
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ packs: mine.packs, licensee: { name: "", email: "" }, ...(mine.c12 ? { c12: mine.c12 } : {}) }), { status: 200 })),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  auth.user = null;
  mine.packs = [];
  mine.c12 = undefined;
  buy.calls.length = 0;
  buy.next.length = 0;
  sheets.who.length = 0;
  sheets.phone.length = 0;
  analytics.checkout.mockClear();
  analytics.purchase.mockClear();
  localStorage.clear();
  sessionStorage.clear();
  claimCtl.calls = 0;
  claimCtl.next = null;
});

describe("signed out: every Class 12 Buy opens the pay-first sheet (not /login)", () => {
  for (const [product, sku] of [
    ["standard", "test_series_c12_std"],
    ["applied", "test_series_c12_app"],
  ] as const) {
    it(`Test Series page (${product}): the plan card's Buy -> CheckoutSheet with ${sku}, Razorpay at once (one tap); checkout event`, async () => {
      payFirstWho();
      renderAt(`/class-12/maths/${product}/test-series`);
      fireEvent.click(await screen.findByTestId("c12-ts-buy"));
      const sheet = await screen.findByTestId("stub-who-sheet");
      expect(sheet.getAttribute("data-sku")).toBe(sku);
      expect(sheet.getAttribute("data-auto")).toBe("true");
      expect(screen.queryByTestId("outside")).toBeNull();
      expect(buy.calls).toEqual([]);
      const props = sheets.who.at(-1)!;
      expect(props.signedIn).toBe(false);
      expect((props.item as { label: string }).label).toBe(`Class 12 Maths Test Series · ${product === "standard" ? "Standard (041)" : "Applied (241)"}`);
      expect((props.item as { priceDisplay: string }).priceDisplay).toBe("₹1,769");
      expect(analytics.checkout).toHaveBeenCalledWith(expect.objectContaining({ sku, valueInr: 1499 }), { signedIn: false });
    });
  }

  it("the phone's sticky Buy opens the same sheet", async () => {
    payFirstWho();
    renderAt("/class-12/maths/applied/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-sticky-buy"));
    expect((await screen.findByTestId("stub-who-sheet")).getAttribute("data-sku")).toBe("test_series_c12_app");
  });

  it("/class-12/pricing: each card opens the sheet for ITS product", async () => {
    payFirstWho();
    renderAt("/class-12/pricing");
    for (const [product, sku] of [
      ["applied", "test_series_c12_app"],
      ["standard", "test_series_c12_std"],
    ] as const) {
      const card = await screen.findByTestId(`c12-pricing-card-${product}`);
      fireEvent.click(within(card).getByTestId("c12-ts-buy"));
      await waitFor(() => expect(within(card).getByTestId("stub-who-sheet").getAttribute("data-sku")).toBe(sku));
    }
    expect(screen.queryByTestId("outside")).toBeNull();
  });

  it("'Have an account? Sign in first' returns to this page with ?buy= (Test Series page and pricing)", async () => {
    payFirstWho();
    renderAt("/class-12/maths/standard/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    await screen.findByTestId("stub-who-sheet");
    act(() => (sheets.who.at(-1)!.onSignIn as () => void)());
    expect((await screen.findByTestId("outside")).textContent).toBe(
      `/login?redirect=${encodeURIComponent("/class-12/maths/standard/test-series?buy=test_series_c12_std")}`,
    );
    cleanup();
    renderAt("/class-12/pricing");
    fireEvent.click(within(await screen.findByTestId("c12-pricing-card-applied")).getByTestId("c12-ts-buy"));
    await screen.findByTestId("stub-who-sheet");
    act(() => (sheets.who.at(-1)!.onSignIn as () => void)());
    expect((await screen.findByTestId("outside")).textContent).toBe(`/login?redirect=${encodeURIComponent("/class-12/pricing?buy=test_series_c12_app")}`);
  });

  it("after paying, sign-in with the paid-with number comes back to the product's page", async () => {
    payFirstWho();
    renderAt("/class-12/pricing");
    fireEvent.click(within(await screen.findByTestId("c12-pricing-card-standard")).getByTestId("c12-ts-buy"));
    await screen.findByTestId("stub-who-sheet");
    act(() => (sheets.who.at(-1)!.onSignInWithNumber as (d: string) => void)("9876543210"));
    expect((await screen.findByTestId("outside")).textContent).toBe(`/login?redirect=${encodeURIComponent("/class-12/maths/standard/test-series")}`);
  });

  it("pay-by-phone on (checkout-who off): GuestPaySheet with the Class 12 SKU", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_PACKS_ENABLED", "1");
    vi.stubEnv("VITE_PAYMENTS_ENABLED", "1");
    vi.stubEnv("VITE_GUEST_PAY_ENABLED", "1");
    renderAt("/class-12/maths/standard/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    expect((await screen.findByTestId("stub-phone-sheet")).getAttribute("data-sku")).toBe("test_series_c12_std");
  });

  it("kill switches: Class 10's switches off, or VITE_C12_PAYFIRST_DISABLED=1 -> the old sign-in redirect", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/maths/standard/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    expect((await screen.findByTestId("outside")).textContent).toBe(`/login?redirect=${encodeURIComponent("/class-12/maths/standard/test-series")}`);
    cleanup();
    payFirstWho();
    vi.stubEnv("VITE_C12_PAYFIRST_DISABLED", "1");
    renderAt("/class-12/maths/applied/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    expect((await screen.findByTestId("outside")).textContent).toBe(`/login?redirect=${encodeURIComponent("/class-12/maths/applied/test-series")}`);
    expect(sheets.who).toEqual([]);
  });

  it("a ?buy=<this sku> arrival opens the Pay step (no auto-pay), strips the param; another product's sku is ignored", async () => {
    payFirstWho();
    renderAt("/class-12/maths/standard/test-series?buy=test_series_c12_std&utm_source=x");
    const sheet = await screen.findByTestId("stub-who-sheet");
    expect(sheet.getAttribute("data-auto")).toBe("false");
    await waitFor(() => expect(screen.getByTestId("here").getAttribute("data-search")).toBe("?utm_source=x"));
    expect(analytics.checkout).not.toHaveBeenCalled();
    cleanup();
    renderAt("/class-12/maths/standard/test-series?buy=test_series_c12_app");
    await screen.findByTestId("c12-ts-buy");
    expect(screen.queryByTestId("stub-who-sheet")).toBeNull();
  });

  it.each([
    ["standard", "test_series_c12_std", "/class-12/maths/standard/test-series"],
    ["applied", "test_series_c12_app", "/class-12/maths/applied/test-series"],
    ["chemistry", "test_series_c12_chem", "/class-12/chemistry/test-series"],
    ["physics", "test_series_c12_phys", "/class-12/physics/test-series"],
  ])("a ?buy= arrival for %s (papers pinned) still opens the pay sheet signed out and the checkout signed in, on both pages", async (product, sku, page) => {
    payFirstWho();
    vi.stubEnv("VITE_C12_CHEM", "1");
    vi.stubEnv("VITE_C12_PHYS", "1");
    mine.c12 = { std: { owns: false }, app: { owns: false }, chem: { owns: false }, phys: { owns: false } };
    for (const url of [`${page}?buy=${sku}`, `/class-12/pricing?buy=${sku}`]) {
      auth.user = null;
      renderAt(url);
      expect((await screen.findByTestId("stub-who-sheet")).getAttribute("data-sku")).toBe(sku);
      cleanup();
      auth.user = { uid: "u1" };
      renderAt(url);
      await waitFor(() => expect(buy.calls).toEqual([product]));
      buy.calls.length = 0;
      cleanup();
    }
  });

  it("'Forward link to parents' opens Class 10's parent panel (WhatsApp, then QR) with the Class 12 product", async () => {
    payFirstWho();
    renderAt("/class-12/maths/standard/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-forward"));
    const panel = await screen.findByTestId("c12-ts-parent-panel");
    expect(await within(panel).findByTestId("parent-forward")).toBeTruthy();
    expect(within(panel).getByTestId("parent-forward-send")).toBeTruthy();
  });

  it("inside Instagram (iOS): the Buy shows Class 10's in-app guard first, never Razorpay in the webview", async () => {
    payFirstWho();
    const ua = vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0",
    );
    try {
      renderAt("/class-12/maths/standard/test-series");
      fireEvent.click(await screen.findByTestId("c12-ts-buy"));
      expect(await screen.findByText("Pay in your phone's browser")).toBeTruthy();
      expect(screen.queryByTestId("stub-who-sheet")).toBeNull();
    } finally {
      ua.mockRestore();
    }
  });
});

describe("signed in", () => {
  it("the Buy is unchanged (buyC12Series) and reports the SAME checkout + purchase events as a Class 10 pack", async () => {
    payFirstWho();
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false } };
    renderAt("/class-12/maths/standard/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    await waitFor(() => expect(buy.calls).toEqual(["standard"]));
    expect(sheets.who).toEqual([]);
    expect(analytics.checkout).toHaveBeenCalledWith(expect.objectContaining({ sku: "test_series_c12_std" }), expect.objectContaining({ signedIn: true }));
    await waitFor(() =>
      expect(analytics.purchase).toHaveBeenCalledWith(expect.objectContaining({ sku: "test_series_c12_std", valueInr: 1768.82, transactionId: "order_S1" })),
    );
  });

  it("paid: Class 10's 'Payment received' pop-up with the Class 12 name, the after-payment GST state + PIN for THIS order, no Class 10 offer", async () => {
    payFirstWho();
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false } };
    renderAt("/class-12/maths/applied/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    const sheet = await screen.findByTestId("paid-sheet");
    expect(within(sheet).getByTestId("paid-sheet-item").textContent).toBe("Class 12 Maths Test Series · Applied (241)");
    expect(within(sheet).getByTestId("paid-sheet-primary").textContent).toBe("Start your Test Series →");
    expect(within(sheet).getByTestId("stub-postpay-gst").getAttribute("data-order")).toBe("order_S1");
    expect(sheet.textContent).not.toMatch(/Board Pass|CBQ|Class 10|PDF pack/);
    fireEvent.click(within(sheet).getByTestId("paid-sheet-close"));
    await waitFor(() => expect(screen.queryByTestId("paid-sheet")).toBeNull());
  });

  for (const url of ["/class-12/maths/standard/test-series", "/class-12/pricing"]) {
    it(`${url}: a payment that FAILED and closed the sheet shows Class 10's rescue (Try again -> Razorpay; parent link -> the Class 12 page); a plain close stays quiet`, async () => {
      payFirstWho();
      auth.user = { uid: "u1" };
      mine.c12 = { std: { owns: false }, app: { owns: false } };
      buy.next.push({ status: "dismissed" }, { status: "dismissed", afterFailure: true });
      renderAt(url);
      const scope = url === "/class-12/pricing" ? within(await screen.findByTestId("c12-pricing-card-standard")) : screen;
      fireEvent.click(await scope.findByTestId("c12-ts-buy"));
      await waitFor(() => expect(buy.calls).toEqual(["standard"]));
      expect(scope.queryByTestId("pay-rescue")).toBeNull(); // a plain close: quiet, as on Class 10
      fireEvent.click(scope.getByTestId("c12-ts-buy"));
      const card = await scope.findByTestId("pay-rescue");
      const shared: string[] = [];
      vi.stubGlobal("navigator", { ...window.navigator, userAgent: window.navigator.userAgent, share: async (d: { text: string }) => void shared.push(d.text) });
      fireEvent.click(within(card).getByTestId("pay-rescue-ask-pack"));
      await waitFor(() => expect(shared).toHaveLength(1));
      expect(shared[0]).toContain("Class 12 Maths Test Series · Standard (041)");
      expect(shared[0]).toContain("/class-12/maths/standard/test-series?buy=test_series_c12_std");
      expect(shared[0]).not.toMatch(/Class 10|\/pricing/);
      fireEvent.click(within(card).getByTestId("pay-rescue-retry"));
      await waitFor(() => expect(buy.calls).toEqual(["standard", "standard", "standard"]));
      await waitFor(() => expect(scope.queryByTestId("pay-rescue")).toBeNull());
    });
  }

  it("back from sign-in with ?buy=: the checkout resumes once ownership is known; an owner is never charged", async () => {
    payFirstWho();
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false } };
    renderAt("/class-12/pricing?buy=test_series_c12_app");
    await waitFor(() => expect(buy.calls).toEqual(["applied"]));
    expect(analytics.checkout).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ signedIn: true, resumed: true }));
    cleanup();
    buy.calls.length = 0;
    mine.c12 = { std: { owns: true }, app: { owns: false } };
    renderAt("/class-12/maths/standard/test-series?buy=test_series_c12_std");
    await screen.findByTestId("c12-ts-owner-box");
    await waitFor(() => expect(screen.getByTestId("here").getAttribute("data-search")).toBe(""));
    expect(buy.calls).toEqual([]);
  });

  it("review fix 1 (money): ?buy= while the sign-in claim is still attaching a guest purchase -> no Razorpay; the owner sees 'You own'", async () => {
    payFirstWho();
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false } };
    let settle: (v: unknown) => void = () => undefined;
    claimCtl.next = new Promise((r) => (settle = r));
    renderAt("/class-12/maths/standard/test-series?buy=test_series_c12_std");
    await waitFor(() => expect(claimCtl.calls).toBe(1));
    // The first ownership read said "not owned" - still no payment while the claim runs; the Buy is busy (no second order from a tap).
    await waitFor(() => expect(screen.getByTestId("c12-ts-buy").hasAttribute("disabled")).toBe(true));
    expect(buy.calls).toEqual([]);
    // The claim attaches the guest purchase; the server now says owned.
    mine.packs = [{ packId: "test_series_c12_std:all", sku: "test_series_c12_std" }];
    mine.c12 = { std: { owns: true }, app: { owns: false } };
    await act(async () => settle([{ orderId: "o", kind: "pack", sku: "test_series_c12_std", target: "all" }]));
    const owned = await screen.findByTestId("c12-ts-owner-box");
    expect(owned.textContent).toContain("You own the Standard (041) Test Series, valid till 31 Mar 2027.");
    expect(buy.calls).toEqual([]);
  });

  it("review fix 1: ?buy= and the claim settles with nothing -> the checkout opens once (resumed)", async () => {
    payFirstWho();
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false } };
    renderAt("/class-12/maths/standard/test-series?buy=test_series_c12_std");
    await waitFor(() => expect(buy.calls).toEqual(["standard"]));
    expect(claimCtl.calls).toBe(1);
  });

  it("a claim that attached THIS product re-reads ownership: 'You own the Standard (041) Test Series, valid till 31 Mar 2027'", async () => {
    payFirstWho();
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false } };
    renderAt("/class-12/maths/standard/test-series");
    await screen.findByTestId("c12-ts-buy");
    mine.packs = [{ packId: "test_series_c12_std:all", sku: "test_series_c12_std" }];
    mine.c12 = { std: { owns: true }, app: { owns: false } };
    // Another product's claim does not refresh; this product's does.
    act(() => {
      window.dispatchEvent(new CustomEvent(GUEST_CLAIMED_EVENT, { detail: { count: 1, items: [{ kind: "pack", sku: "test_series_c12_app", target: "all", name: "x" }] } }));
      window.dispatchEvent(new CustomEvent(GUEST_CLAIMED_EVENT, { detail: { count: 1, items: [{ kind: "pack", sku: "test_series_c12_std", target: "all", name: "x" }] } }));
    });
    const owned = await screen.findByTestId("c12-ts-owner-box");
    expect(owned.textContent).toContain("You own the Standard (041) Test Series, valid till 31 Mar 2027.");
  });
});
