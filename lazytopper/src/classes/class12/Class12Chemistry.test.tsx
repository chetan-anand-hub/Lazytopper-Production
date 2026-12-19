/**
 * CHEM-PRODUCT-1 (owner ruling 19 Dec 2026) - the Class 12 Chemistry Test Series (043) as a THIRD Class 12 product, on the SAME pages
 * as Maths: /class-12/chemistry (subject home), /class-12/chemistry/test-series (the Maths Test Series page component) and a Chemistry
 * card on /class-12/pricing. Dark until VITE_C12_CHEM=1 (on top of VITE_TS_C12_ENABLED=1); with no papers pinned yet the page says the
 * papers are arriving and sells nothing; the Maths pages are unchanged either way.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
const buy = vi.hoisted(() => ({ calls: [] as string[] }));
const ready = vi.hoisted(() => ({ chemistry: 0 as number }));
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
  // CHEM-PAPERS-1: the Chemistry pins now exist, so "not ready yet" is simulated for the runner's per-paper check too.
  return {
    ...real,
    c12ReadyCount: (p: string) => (p === "chemistry" ? ready.chemistry : real.c12ReadyCount(p as "standard")),
    c12PaperReady: (def: { key: string; family: string }) => (def.family === "c12-chem" && ready.chemistry === 0 ? false : real.c12PaperReady(def)),
  };
});

import Class12App from "./Class12App";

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
  vi.stubEnv("VITE_C12_CHEM", "1");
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
  ready.chemistry = 0;
  localStorage.clear();
  sessionStorage.clear();
});

describe("CHEM-PRODUCT-1 · flag off (default): Chemistry stays coming soon; the Maths pages are as before", () => {
  it("/class-12/chemistry is the coming-soon page; /class-12/chemistry/test-series goes back to it", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/chemistry/test-series");
    expect((await screen.findByTestId("c12-coming-soon")).getAttribute("data-subject")).toBe("chemistry");
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
  });

  it("/class-12/pricing shows the two Maths cards only, with the Maths heading", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/pricing");
    await screen.findByTestId("c12-pricing");
    expect(screen.queryByTestId("c12-pricing-card-chemistry")).toBeNull();
    expect(screen.getByText("Choose your Maths paper")).toBeTruthy();
    expect(screen.getAllByTestId(/^c12-pricing-card-/)).toHaveLength(2);
  });

  it("VITE_C12_CHEM=1 without VITE_TS_C12_ENABLED keeps Chemistry dark", async () => {
    vi.stubEnv("VITE_C12_CHEM", "1");
    renderAt("/class-12/chemistry");
    expect(await screen.findByTestId("c12-coming-soon")).toBeTruthy();
  });
});

describe("CHEM-PRODUCT-1 · flag on", () => {
  it("/class-12/chemistry is a live subject home whose Test Series card opens /class-12/chemistry/test-series", async () => {
    on();
    renderAt("/class-12/chemistry");
    await screen.findByTestId("c12-subject-home");
    const open = document.querySelector('a[data-surface="test-series"]');
    expect(open?.getAttribute("href")).toBe("/class-12/chemistry/test-series");
  });

  it("no papers yet: the Test Series page says they are arriving - no picker, no free test, no Buy, no made-up paper", async () => {
    on();
    const { container } = renderAt("/class-12/chemistry/test-series");
    const page = await screen.findByTestId("c12-test-series");
    expect(page.getAttribute("data-product")).toBe("chemistry");
    expect(screen.getByTestId("c12-ts-eyebrow").textContent).toBe("CBSE Class 12 Chemistry Test Series (043)");
    expect(screen.getByTestId("c12-ts-arriving")).toBeTruthy();
    expect(screen.getByTestId("c12-ts-arriving-buy")).toBeTruthy();
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
    expect(screen.queryByTestId("c12-ts-free")).toBeNull();
    expect(screen.queryByTestId("c12-ts-paper-seg")).toBeNull();
    expect(container.querySelector('a[href^="/class-12/chemistry/test-series/"]')).toBeNull();
    expect(page.textContent).not.toMatch(/Board Pass|Class 10|Standard \(041\) or Applied/);
    expect(screen.queryByTestId("c12-ts-schedule")).toBeNull();
  });

  it("a paper URL before its paper exists goes back to the series page (never an empty runner)", async () => {
    on();
    renderAt("/class-12/chemistry/test-series/fm/1");
    expect(await screen.findByTestId("c12-test-series")).toBeTruthy();
    expect(screen.queryByTestId("c12-runner")).toBeNull();
  });

  it("papers ready: the same plan card sells Chemistry (043) at Rs 1,499 + GST and its Buy buys Chemistry", async () => {
    on();
    ready.chemistry = 80;
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false }, chem: { owns: false } };
    renderAt("/class-12/chemistry/test-series");
    await screen.findByTestId("c12-test-series");
    expect(screen.getByTestId("c12-ts-price").textContent).toBe("₹1,499 + GST · valid till 31 Mar 2027");
    expect(screen.getByTestId("c12-ts-picker-lede").textContent).toContain("(70 marks, 3 hours)");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    await waitFor(() => expect(buy.calls).toEqual(["chemistry"]));
  });

  it("C12-PICKER-PARITY-1: papers ready -> the Class 10 chooser layout: no paper segment, 3 paper tiles a chapter, 70-mark full papers", async () => {
    on();
    ready.chemistry = 80;
    renderAt("/class-12/chemistry/test-series");
    const picker = await screen.findByTestId("ts-picker");
    expect(picker.getAttribute("data-layout")).toBe("tiles");
    expect(screen.queryByTestId("c12-ts-paper-seg")).toBeNull();
    expect(screen.queryByTestId("ts-pick-subject")).toBeNull();
    expect(picker.querySelector("select")).toBeNull();
    expect(screen.getAllByTestId(/^ts-pick-paper-\d$/)).toHaveLength(3);
    const ch1 = picker.querySelector(".lt-tsc-row .lt-tsc-name")?.textContent ?? "";
    expect(screen.getByTestId("ts-start").textContent).toBe(`Start ${ch1} · Paper 1 →`);
    fireEvent.click(screen.getByTestId("ts-pick-paper-3"));
    expect(screen.getByTestId("ts-start").textContent).toBe(`Start ${ch1} · Paper 3 →`);
    expect(screen.getByTestId("ts-start").getAttribute("href")).toBe("/class-12/chemistry/test-series/ct/3");
    fireEvent.click(screen.getByTestId("ts-pick-type-full"));
    expect(screen.getByTestId("ts-start").textContent).toBe("Start Chemistry · Full-Length Test 1 →");
    expect(screen.getByTestId("ts-pick-mock-1").getAttribute("aria-label")).toContain("70 marks");
    expect(picker.textContent).not.toMatch(/fresh practice test/i);
  });

  it("/class-12/pricing gets a third card, Chemistry (043), on the same card system; each Buy buys its own product", async () => {
    on();
    ready.chemistry = 80;
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false }, app: { owns: false }, chem: { owns: false } };
    renderAt("/class-12/pricing");
    await screen.findByTestId("c12-pricing");
    expect(screen.getAllByTestId(/^c12-pricing-card-/)).toHaveLength(3);
    const card = screen.getByTestId("c12-pricing-card-chemistry");
    expect(card.getAttribute("data-sku")).toBe("test_series_c12_chem");
    expect(card.textContent).toContain("(043)");
    expect(within(card).getByTestId("c12-pricing-details-chemistry").getAttribute("href")).toBe("/class-12/chemistry/test-series");
    fireEvent.click(await within(card).findByTestId("c12-ts-buy"));
    await waitFor(() => expect(buy.calls.at(-1)).toBe("chemistry"));
    fireEvent.click(await within(screen.getByTestId("c12-pricing-card-standard")).findByTestId("c12-ts-buy"));
    await waitFor(() => expect(buy.calls.at(-1)).toBe("standard"));
  });

  it("a Maths owner does not own Chemistry: the Chemistry card still sells", async () => {
    on();
    ready.chemistry = 80;
    auth.user = { uid: "u1" };
    mine.packs = [{ packId: "test_series_c12_std:all", sku: "test_series_c12_std" }];
    mine.c12 = { std: { owns: true }, app: { owns: false }, chem: { owns: false } };
    renderAt("/class-12/pricing");
    const chem = await screen.findByTestId("c12-pricing-card-chemistry");
    expect(await within(chem).findByTestId("c12-ts-buy")).toBeTruthy();
    expect(within(chem).queryByTestId("c12-ts-owned")).toBeNull();
  });
});
