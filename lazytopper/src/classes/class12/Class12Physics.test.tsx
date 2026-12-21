/**
 * PHYS-PRODUCT-1 (owner ruling 20 Dec 2026) - the Class 12 Physics Test Series (042) as a FOURTH Class 12 product, on the SAME pages as
 * Chemistry (Class12Chemistry.test.tsx): /class-12/physics (subject home), /class-12/physics/test-series, the Physics tab of the subject
 * tabs and a Physics card on /class-12/pricing. Dark until VITE_C12_PHYS=1 (on top of VITE_TS_C12_ENABLED=1; NOT set on Vercel); with
 * no papers pinned (PHYS-PAPERS-1 has not landed) the page says the papers are arriving and sells nothing.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
const buy = vi.hoisted(() => ({ calls: [] as string[] }));
const ready = vi.hoisted(() => ({ physics: 0 as number }));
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
  // No Physics pins exist on trunk; "papers ready" is simulated for the page-level checks only.
  return {
    ...real,
    c12ReadyCount: (p: string) => (p === "physics" ? ready.physics : real.c12ReadyCount(p as "standard")),
    c12PaperReady: (def: { key: string; family: string }) => (def.family === "c12-phys" ? ready.physics > 0 : real.c12PaperReady(def)),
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
  vi.stubEnv("VITE_C12_PHYS", "1");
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
  ready.physics = 0;
  localStorage.clear();
  sessionStorage.clear();
});

describe("PHYS-PRODUCT-1 · flag off (default): Physics stays coming soon; the other pages are as before", () => {
  it("/class-12/physics is the coming-soon page; /class-12/physics/test-series and a paper URL go back to it", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    renderAt("/class-12/physics/test-series");
    expect((await screen.findByTestId("c12-coming-soon")).getAttribute("data-subject")).toBe("physics");
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
    cleanup();
    renderAt("/class-12/physics/test-series/fm/1");
    expect((await screen.findByTestId("c12-coming-soon")).getAttribute("data-subject")).toBe("physics");
    expect(screen.queryByTestId("c12-runner")).toBeNull();
  });

  it("/class-12/pricing shows no Physics card (Maths only, or Maths + Chemistry with its own flag)", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/pricing");
    await screen.findByTestId("c12-pricing");
    expect(screen.queryByTestId("c12-pricing-card-physics")).toBeNull();
    expect(screen.getAllByTestId(/^c12-pricing-card-/)).toHaveLength(2);
    expect(screen.getByText("Choose your Maths paper")).toBeTruthy();
  });

  it("the Physics subject tab is \"Coming soon\", disabled, with no link", () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    expect(c12TsTabs("chemistry").find((t) => t.id === "physics")).toEqual({ id: "physics", label: "Physics", live: false, selected: false, to: null });
  });

  it("VITE_C12_PHYS=1 without VITE_TS_C12_ENABLED keeps Physics dark", async () => {
    vi.stubEnv("VITE_C12_PHYS", "1");
    renderAt("/class-12/physics");
    expect(await screen.findByTestId("c12-coming-soon")).toBeTruthy();
    expect(c12TsTabs("standard").find((t) => t.id === "physics")?.live).toBe(false);
  });

  it("no Physics paper is pinned on trunk: every one of the 80 is 'arriving' (never a made-up paper)", () => {
    expect(c12ReadyCount("physics")).toBe(0);
    expect(c12PaperReady({ key: "TS12P-FM-01", family: "c12-phys" })).toBe(false);
  });
});

describe("PHYS-PRODUCT-1 · flag on", () => {
  it("/class-12/physics is a live subject home whose Test Series card opens /class-12/physics/test-series; the tab is live", async () => {
    on();
    renderAt("/class-12/physics");
    await screen.findByTestId("c12-subject-home");
    expect(document.querySelector('a[data-surface="test-series"]')?.getAttribute("href")).toBe("/class-12/physics/test-series");
    // PHYS-LAUNCH-1: Physics has its Exam Trends page now, as Chemistry's subject home does.
    expect(document.querySelector('a[data-surface="exam-trends"]')?.getAttribute("href")).toBe("/class-12/physics/exam-trends");
    expect(c12TsTabs("physics").find((t) => t.id === "physics")).toEqual({ id: "physics", label: "Physics", live: true, selected: true, to: "/class-12/physics/test-series" });
  });

  it("no papers yet: the Test Series page says they are arriving - no picker, no free test, no Buy", async () => {
    on();
    const { container } = renderAt("/class-12/physics/test-series");
    const page = await screen.findByTestId("c12-test-series");
    expect(page.getAttribute("data-product")).toBe("physics");
    expect(screen.getByTestId("c12-ts-eyebrow").textContent).toBe("CBSE Class 12 Physics Test Series (042)");
    expect(screen.getByTestId("c12-ts-arriving")).toBeTruthy();
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
    expect(screen.queryByTestId("c12-ts-free")).toBeNull();
    expect(screen.queryByTestId("c12-ts-paper-seg")).toBeNull();
    expect(container.querySelector('a[href^="/class-12/physics/test-series/"]')).toBeNull();
    expect(page.textContent).not.toMatch(/Board Pass|Class 10|Standard \(041\) or Applied|Chemistry exam trends/);
  });

  it("a paper URL before its paper exists goes back to the series page (never an empty runner)", async () => {
    on();
    renderAt("/class-12/physics/test-series/ct/1");
    expect(await screen.findByTestId("c12-test-series")).toBeTruthy();
    expect(screen.queryByTestId("c12-runner")).toBeNull();
  });

  it("papers ready: the same plan card sells Physics (042) at Rs 1,499 + GST, 70-mark papers, and its Buy buys Physics", async () => {
    on();
    ready.physics = 80;
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false }, phys: { owns: false } };
    renderAt("/class-12/physics/test-series");
    await screen.findByTestId("c12-test-series");
    expect(screen.getByTestId("c12-ts-price").textContent).toBe("₹1,499 + GST · valid till 31 Mar 2027");
    expect(screen.getByTestId("c12-ts-picker-lede").textContent).toContain("(70 marks, 3 hours)");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    await waitFor(() => expect(buy.calls).toEqual(["physics"]));
  });

  it("/class-12/pricing gets a Physics (042) card on the same card system (four with Chemistry on); each Buy buys its own product", async () => {
    on();
    vi.stubEnv("VITE_C12_CHEM", "1");
    ready.physics = 80;
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false }, chem: { owns: false }, phys: { owns: false } };
    renderAt("/class-12/pricing");
    await screen.findByTestId("c12-pricing");
    expect(screen.getAllByTestId(/^c12-pricing-card-/)).toHaveLength(4);
    expect(screen.getByTestId("c12-pricing-helper-phys")).toBeTruthy();
    const card = screen.getByTestId("c12-pricing-card-physics");
    expect(card.getAttribute("data-sku")).toBe("test_series_c12_phys");
    expect(card.textContent).toContain("(042)");
    expect(within(card).getByTestId("c12-pricing-details-physics").getAttribute("href")).toBe("/class-12/physics/test-series");
    fireEvent.click(await within(card).findByTestId("c12-ts-buy"));
    await waitFor(() => expect(buy.calls.at(-1)).toBe("physics"));
  });

  it("a Chemistry owner does not own Physics: the Physics card still sells", async () => {
    on();
    vi.stubEnv("VITE_C12_CHEM", "1");
    ready.physics = 80;
    auth.user = { uid: "u1" };
    mine.packs = [{ packId: "test_series_c12_chem:all", sku: "test_series_c12_chem" }];
    mine.c12 = { std: { owns: false }, app: { owns: false }, chem: { owns: true }, phys: { owns: false } };
    renderAt("/class-12/pricing");
    const phys = await screen.findByTestId("c12-pricing-card-physics");
    expect(await within(phys).findByTestId("c12-ts-buy")).toBeTruthy();
    expect(within(phys).queryByTestId("c12-ts-owned")).toBeNull();
  });
});
