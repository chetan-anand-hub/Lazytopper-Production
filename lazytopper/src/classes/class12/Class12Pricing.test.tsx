import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
const buy = vi.hoisted(() => ({ calls: [] as string[] }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../../services/checkout", async (orig) => ({ ...(await orig<typeof import("../../services/checkout")>()), authHeaders: async () => ({}) }));
vi.mock("../../lib/testSeriesC12/c12Checkout", async (orig) => ({
  ...(await orig<typeof import("../../lib/testSeriesC12/c12Checkout")>()),
  buyC12Series: async (product: string) => {
    buy.calls.push(product);
    return { status: "failed" };
  },
}));

import Class12App from "./Class12App";
import { C12_PRODUCT_INFO } from "../../lib/testSeriesC12/c12Products";
import { C12_SEO_HEADS } from "./class12Seo";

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
});

describe("C12-ANNOUNCE-1 · /class-12/pricing (the two Class 12 Maths Test Series plans)", () => {
  it("flag off: the Test Series pages' Coming soon - no price, no Buy", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "");
    const { container } = renderAt("/class-12/pricing");
    expect(await screen.findByTestId("c12-pricing-soon")).toBeTruthy();
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
    expect(container.textContent).not.toMatch(/₹|\+ GST/);
  });

  it("flag on: both cards, the Test Series page's own plan card (price, checks line, Buy), helper and See details links", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/pricing");
    const page = await screen.findByTestId("c12-pricing");
    expect(screen.getByTestId("c12-pricing-helper").textContent).toBe("Which one do I need? The one your school offers: 041 Standard or 241 Applied.");
    for (const [product, sku, code] of [
      ["standard", "test_series_c12_std", "041"],
      ["applied", "test_series_c12_app", "241"],
    ] as const) {
      const card = screen.getByTestId(`c12-pricing-card-${product}`);
      expect(card.getAttribute("data-sku")).toBe(sku);
      expect(card.textContent).toContain(`(${code})`);
      const w = within(card);
      expect(w.getByTestId("c12-ts-price").textContent).toBe("₹1,499 + GST · valid till 31 Mar 2027");
      expect(w.getByTestId("c12-ts-buy").textContent).toBe("Get the Test Series · ₹1,499 + GST (₹1,769 total)");
      expect(w.getByTestId("c12-ts-checks")).toBeTruthy();
      expect(card.textContent).toContain("30 chapter tests + 50 full-length board papers");
      expect(w.getByTestId(`c12-pricing-details-${product}`).getAttribute("href")).toBe(`/class-12/maths/${product}/test-series`);
    }
    expect(page.textContent).not.toMatch(/Board Pass|Class 10|₹999|₹1,?179|₹1,?917/);
  });

  it("each card's Buy buys ITS product (buyC12Series -> the card's SKU)", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false } };
    renderAt("/class-12/pricing");
    await screen.findByTestId("c12-pricing");
    for (const product of ["applied", "standard"] as const) {
      const card = screen.getByTestId(`c12-pricing-card-${product}`);
      fireEvent.click(await within(card).findByTestId("c12-ts-buy"));
      await waitFor(() => expect(buy.calls.at(-1)).toBe(product));
      expect(C12_PRODUCT_INFO[product].sku).toBe(card.getAttribute("data-sku"));
    }
    expect(buy.calls).toEqual(["applied", "standard"]);
  });

  it("signed out: Buy goes to sign-in, back to that product's Test Series", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/pricing");
    const card = await screen.findByTestId("c12-pricing-card-applied");
    fireEvent.click(within(card).getByTestId("c12-ts-buy"));
    await waitFor(() => expect(screen.getByTestId("outside")).toBeTruthy());
    expect(buy.calls).toEqual([]);
  });

  it("owned: that card says so and opens the tests; the other card still sells", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    auth.user = { uid: "u1" };
    mine.packs = [{ packId: "test_series_c12_app:all", sku: "test_series_c12_app" }];
    mine.c12 = { std: { owns: false }, app: { owns: true } };
    renderAt("/class-12/pricing");
    const app = await screen.findByTestId("c12-pricing-card-applied");
    await within(app).findByTestId("c12-ts-owned");
    expect(within(app).queryByTestId("c12-ts-buy")).toBeNull();
    expect(within(app).getByTestId("c12-pricing-details-applied").textContent).toContain("Open your tests");
    expect(await within(screen.getByTestId("c12-pricing-card-standard")).findByTestId("c12-ts-buy")).toBeTruthy();
  });
});

describe("C12-SEO-1 · /class-12/pricing head", () => {
  afterEach(() => {
    document.head.querySelectorAll('meta[name="robots"], link[rel="canonical"], meta[name="description"]').forEach((m) => m.remove());
  });

  it("flag on: index,follow, self-canonical, its search title", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/pricing");
    await waitFor(() =>
      expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://www.lazytopper.com/class-12/pricing"),
    );
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("index, follow");
    expect(document.title).toBe(C12_SEO_HEADS["/class-12/pricing"].title);
  });

  it("flag off: the coming-soon pricing page stays noindex", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "");
    renderAt("/class-12/pricing");
    await screen.findByTestId("c12-pricing-soon");
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, follow");
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
