/**
 * BIO-PRODUCT-1 (26 Dec 2026) - the Class 12 Biology Test Series (044) on the SAME pages as Physics (Class12Physics.test.tsx):
 * /class-12/biology (subject home), /class-12/biology/test-series, the Biology subject tab and a card on /class-12/pricing. Dark until
 * VITE_C12_BIO=1 (on top of VITE_TS_C12_ENABLED=1; NOT set on Vercel); with no papers pinned the page says they are arriving and sells nothing.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
const buy = vi.hoisted(() => ({ calls: [] as string[] }));
const ready = vi.hoisted(() => ({ biology: 0 as number }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../../services/checkout", async (orig) => ({ ...(await orig<typeof import("../../services/checkout")>()), authHeaders: async () => ({}) }));
vi.mock("../../lib/testSeriesC12/c12Checkout", async (orig) => ({
  ...(await orig<typeof import("../../lib/testSeriesC12/c12Checkout")>()),
  buyC12Series: async (product: string) => {
    buy.calls.push(product);
    return { status: "failed" };
  },
}));
vi.mock("../../lib/testSeriesC12/c12Paper", async (orig) => {
  const real = await orig<typeof import("../../lib/testSeriesC12/c12Paper")>();
  // No Biology pins exist on trunk; "papers ready" is simulated for the page-level checks only.
  return {
    ...real,
    c12ReadyCount: (p: string) => (p === "biology" ? ready.biology : real.c12ReadyCount(p as "standard")),
    c12PaperReady: (def: { key: string; family: string }) => (def.family === "c12-bio" ? ready.biology > 0 : real.c12PaperReady(def)),
  };
});

// The sign-in claim a signed-in ?buy= arrival waits for settles at once; the pay-first sheet is its own suite's (here: does it open?).
vi.mock("../../services/guestPay", async (orig) => ({ ...(await orig<typeof import("../../services/guestPay")>()), claimOncePerSession: async () => [] }));
vi.mock("../../components/checkoutWho/CheckoutSheet", () => ({
  default: (p: { item: { sku: string } }) => <div data-testid="stub-who-sheet" data-sku={p.item.sku} />,
}));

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

import { c12PaperReady, c12ReadyCount } from "../../lib/testSeriesC12/c12Paper";
import Class12App from "./Class12App";
import { c12TsTabs } from "./C12SubjectTabs";

const mine = { packs: [] as Array<{ packId: string; sku: string }>, c12: undefined as unknown };

function renderAt(url: string) {
  setMatchMediaMatches(true);
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
        <Route path="*" element={<p data-testid="outside">outside</p>} />
      </Routes>
    </MemoryRouter>,
  );
}
const on = () => {
  vi.stubEnv("VITE_TS_C12_ENABLED", "1");
  vi.stubEnv("VITE_C12_BIO", "1");
};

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
  ready.biology = 0;
  localStorage.clear();
  sessionStorage.clear();
});

describe("BIO-PRODUCT-1 · flag off (default): Biology stays coming soon; the other pages are as before", () => {
  it("/class-12/biology is the coming-soon page; /class-12/biology/test-series and a paper URL go back to it", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    renderAt("/class-12/biology/test-series");
    expect((await screen.findByTestId("c12-coming-soon")).getAttribute("data-subject")).toBe("biology");
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
    cleanup();
    renderAt("/class-12/biology/test-series/fm/1");
    expect((await screen.findByTestId("c12-coming-soon")).getAttribute("data-subject")).toBe("biology");
    expect(screen.queryByTestId("c12-runner")).toBeNull();
  });

  it("/class-12/pricing shows no Biology card (Maths only, or Maths + Chemistry with its own flag)", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/pricing");
    await screen.findByTestId("c12-pricing");
    expect(screen.queryByTestId("c12-pricing-card-biology")).toBeNull();
    expect(screen.getAllByTestId(/^c12-pricing-card-/)).toHaveLength(2);
    expect(screen.getByText("Choose your Maths paper")).toBeTruthy();
  });

  it("the Biology subject tab is \"Coming soon\", disabled, with no link", () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    expect(c12TsTabs("chemistry").find((t) => t.id === "biology")).toEqual({ id: "biology", label: "Biology", live: false, selected: false, to: null });
  });

  it("VITE_C12_BIO=1 without VITE_TS_C12_ENABLED keeps Biology dark", async () => {
    vi.stubEnv("VITE_C12_BIO", "1");
    renderAt("/class-12/biology");
    expect(await screen.findByTestId("c12-coming-soon")).toBeTruthy();
    expect(c12TsTabs("standard").find((t) => t.id === "biology")?.live).toBe(false);
  });

  it("no Biology paper is pinned on trunk: every one of the 80 is 'arriving' (never a made-up paper)", () => {
    expect(c12ReadyCount("biology")).toBe(0);
    expect(c12PaperReady({ key: "TS12B-FM-01", family: "c12-bio" })).toBe(false);
  });
});

describe("BIO-PRODUCT-1 · flag on", () => {
  it("/class-12/biology is a live subject home whose Test Series card opens /class-12/biology/test-series; the tab is live", async () => {
    on();
    renderAt("/class-12/biology");
    await screen.findByTestId("c12-subject-home");
    expect(document.querySelector('a[data-surface="test-series"]')?.getAttribute("href")).toBe("/class-12/biology/test-series");
    // No Biology Exam Trends page exists yet, so none is offered.
    expect(document.querySelector('a[data-surface="exam-trends"]')).toBeNull();
    expect(c12TsTabs("biology").find((t) => t.id === "biology")).toEqual({ id: "biology", label: "Biology", live: true, selected: true, to: "/class-12/biology/test-series" });
  });

  it("no papers yet: the Test Series page says they are arriving - no picker, no free test, no Buy", async () => {
    on();
    const { container } = renderAt("/class-12/biology/test-series");
    const page = await screen.findByTestId("c12-test-series");
    expect(page.getAttribute("data-product")).toBe("biology");
    expect(screen.getByTestId("c12-ts-eyebrow").textContent).toBe("CBSE Class 12 Biology Test Series (044)");
    expect(screen.getByTestId("c12-ts-arriving")).toBeTruthy();
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
    expect(screen.queryByTestId("c12-ts-free")).toBeNull();
    expect(screen.queryByTestId("c12-ts-paper-seg")).toBeNull();
    expect(container.querySelector('a[href^="/class-12/biology/test-series/"]')).toBeNull();
    expect(page.textContent).not.toMatch(/Board Pass|Class 10|Standard \(041\) or Applied|exam trends/i);
  });

  it("a paper URL before its paper exists goes back to the series page (never an empty runner)", async () => {
    on();
    renderAt("/class-12/biology/test-series/ct/1");
    expect(await screen.findByTestId("c12-test-series")).toBeTruthy();
    expect(screen.queryByTestId("c12-runner")).toBeNull();
  });

  it("?buy= while the papers are arriving opens no checkout, signed in or out, on the series page and the plans page; once ready it does", async () => {
    on();
    for (const k of ["VITE_PACKS_ENABLED", "VITE_PAYMENTS_ENABLED", "VITE_CHECKOUT_WHO_ENABLED"]) vi.stubEnv(k, "1");
    mine.c12 = { std: { owns: false }, app: { owns: false }, bio: { owns: false } };
    const settle = () => new Promise((res) => setTimeout(res, 150));
    for (const url of ["/class-12/biology/test-series?buy=test_series_c12_bio", "/class-12/pricing?buy=test_series_c12_bio"]) {
      for (const user of [null, { uid: "u1" }]) {
        auth.user = user;
        ready.biology = 0;
        renderAt(url);
        await screen.findAllByText(/being set/i);
        await settle();
        expect(buy.calls, `${url} ${user ? "in" : "out"}`).toEqual([]);
        expect(screen.queryByTestId("stub-who-sheet")).toBeNull();
        cleanup();
      }
      auth.user = { uid: "u1" };
      ready.biology = 80;
      renderAt(url);
      await waitFor(() => expect(buy.calls).toEqual(["biology"]));
      buy.calls.length = 0;
      cleanup();
      auth.user = null;
      renderAt(url);
      expect((await screen.findByTestId("stub-who-sheet")).getAttribute("data-sku")).toBe("test_series_c12_bio");
      cleanup();
    }
  });

  it("papers ready: the same plan card sells Biology (044) at Rs 1,499 + GST, 70-mark papers, and its Buy buys Biology", async () => {
    on();
    ready.biology = 80;
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false }, bio: { owns: false } };
    renderAt("/class-12/biology/test-series");
    await screen.findByTestId("c12-test-series");
    expect(screen.getByTestId("c12-ts-price").textContent).toBe("₹1,499 + GST · valid till 31 Mar 2027");
    expect(screen.getByTestId("c12-ts-picker-lede").textContent).toContain("(70 marks, 3 hours)");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    await waitFor(() => expect(buy.calls).toEqual(["biology"]));
  });

  it("/class-12/pricing gets a Biology (044) card on the same card system (five with Chemistry and Physics on); each Buy buys its own product", async () => {
    on();
    vi.stubEnv("VITE_C12_CHEM", "1");
    vi.stubEnv("VITE_C12_PHYS", "1");
    ready.biology = 80;
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false }, chem: { owns: false }, phys: { owns: false }, bio: { owns: false } };
    renderAt("/class-12/pricing");
    await screen.findByTestId("c12-pricing");
    expect(screen.getAllByTestId(/^c12-pricing-card-/)).toHaveLength(5);
    expect(screen.getByTestId("c12-pricing-helper-bio")).toBeTruthy();
    const card = screen.getByTestId("c12-pricing-card-biology");
    expect(card.getAttribute("data-sku")).toBe("test_series_c12_bio");
    expect(card.textContent).toContain("(044)");
    expect(within(card).getByTestId("c12-pricing-details-biology").getAttribute("href")).toBe("/class-12/biology/test-series");
    fireEvent.click(await within(card).findByTestId("c12-ts-buy"));
    await waitFor(() => expect(buy.calls.at(-1)).toBe("biology"));
  });

  it("a Chemistry owner does not own Biology: the Biology card still sells", async () => {
    on();
    vi.stubEnv("VITE_C12_CHEM", "1");
    ready.biology = 80;
    auth.user = { uid: "u1" };
    mine.packs = [{ packId: "test_series_c12_chem:all", sku: "test_series_c12_chem" }];
    mine.c12 = { std: { owns: false }, app: { owns: false }, chem: { owns: true }, bio: { owns: false } };
    renderAt("/class-12/pricing");
    const bio = await screen.findByTestId("c12-pricing-card-biology");
    expect(await within(bio).findByTestId("c12-ts-buy")).toBeTruthy();
    expect(within(bio).queryByTestId("c12-ts-owned")).toBeNull();
  });
});
