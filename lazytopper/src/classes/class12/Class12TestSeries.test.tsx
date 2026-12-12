import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../../services/checkout", async (orig) => ({ ...(await orig<typeof import("../../services/checkout")>()), authHeaders: async () => ({}) }));

import Class12App from "./Class12App";

const mine = { packs: [] as Array<{ packId: string; sku: string }>, c12: undefined as unknown };
const fetchCalls: string[] = [];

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
  fetchCalls.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      fetchCalls.push(String(url));
      return new Response(JSON.stringify({ packs: mine.packs, licensee: { name: "", email: "" }, ...(mine.c12 ? { c12: mine.c12 } : {}) }), { status: 200 });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  auth.user = null;
  mine.packs = [];
  mine.c12 = undefined;
  localStorage.clear();
  sessionStorage.clear();
});

describe("C12-TS-RUNNER-1 · Class 12 Maths Test Series page (the Class 10 /test-series design)", () => {
  it("flag off (default): an honest Coming soon, no price and no Buy", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "");
    const { container } = renderAt("/class-12/maths/standard/test-series");
    expect(await screen.findByTestId("c12-ts-soon")).toBeTruthy();
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
    expect(container.textContent).not.toMatch(/₹|\+ GST/);
  });

  it("flag on: BOTH products, in the Class 10 page's own markup (.lt-ts hero, offer card, the Class 10 picker), with Class 12 content only", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    for (const [slug, label] of [
      ["standard", "Standard (041)"],
      ["applied", "Applied (241)"],
    ] as const) {
      const { container } = renderAt(`/class-12/maths/${slug}/test-series`);
      const page = await screen.findByTestId("c12-test-series");
      expect(page.getAttribute("data-product")).toBe(slug);
      expect(page.classList.contains("lt-ts")).toBe(true);
      expect(container.querySelector("header.lt-ts-hero .lt-ts-hero__h1")).not.toBeNull();
      expect(container.querySelector(".lt-ts-offer.lt-ts-offer--hero")).not.toBeNull();
      expect(screen.getByTestId("c12-ts-eyebrow").textContent).toBe(`CBSE Class 12 Maths Test Series · ${label}`);
      expect(screen.getAllByTestId("c12-ts-price")[0].textContent).toBe("₹999 + GST · valid till 31 Mar 2027");
      expect(page.textContent).toContain("Your written answers marked step by step like a CBSE examiner");
      expect(screen.getByTestId("c12-ts-contents").textContent).toContain("30 chapter tests + 50 full-length board papers");
      // the Class 10 picker itself: no subject segment (one subject), chapters and the full-length list
      const picker = screen.getByTestId("ts-picker");
      expect(screen.queryByTestId("ts-pick-subject")).toBeNull();
      expect((screen.getByTestId("ts-pick-chapter") as HTMLSelectElement).options.length).toBeGreaterThan(10);
      fireEvent.click(screen.getByTestId("ts-pick-type-full"));
      expect((screen.getByTestId("ts-pick-full") as HTMLSelectElement).options.length).toBe(50);
      expect(screen.getByTestId("ts-start").getAttribute("href")).toBe(`/class-12/maths/${slug}/test-series/fm/1`);
      expect(picker.textContent).toMatch(/Easier|Standard|Harder/);
      // never a Class 10 product or the Board Pass on this page
      expect(page.textContent).not.toMatch(/Board Pass|Class 10|₹1,?499/);
      cleanup();
    }
  });

  it("the picker remembers its choice under its OWN key, never Class 10's lt-ts-picker", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/maths/applied/test-series");
    fireEvent.click(await screen.findByTestId("ts-pick-type-full"));
    expect(sessionStorage.getItem("lt-ts-picker")).toBeNull();
    expect(sessionStorage.getItem("lt-ts-picker-c12-applied")).toContain('"type":"full"');
  });

  it("Buy (signed out) goes to sign-in", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/maths/applied/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-buy"));
    await waitFor(() => expect(screen.getByTestId("outside")).toBeTruthy());
  });

  it("ownership is the server's c12 field for THIS product; the Class 10 series or the other product never counts", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    auth.user = { uid: "u1" };
    mine.packs = [
      { packId: "test_series:all", sku: "test_series" },
      { packId: "test_series_c12_app:all", sku: "test_series_c12_app" },
    ];
    mine.c12 = { std: { owns: false, freeTest: { paperKey: null, checksPerPaper: 2, used: 0 } }, app: { owns: true } };
    renderAt("/class-12/maths/standard/test-series");
    expect(await screen.findByTestId("c12-ts-buy")).toBeTruthy();
    expect(fetchCalls.some((u) => u.endsWith("/api/packs/mine?c12=1"))).toBe(true);
    cleanup();
    renderAt("/class-12/maths/applied/test-series");
    expect((await screen.findAllByTestId("c12-ts-owned")).length).toBeGreaterThan(0);
  });

  it("the paper home lists the Test Series card", () => {
    renderAt("/class-12/maths/standard");
    expect(document.querySelector('a[data-surface="test-series"]')?.getAttribute("href")).toBe("/class-12/maths/standard/test-series");
  });
});
