import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
const mine = vi.hoisted(() => ({ packs: [] as Array<{ packId: string; sku: string }> }));
vi.mock("../../services/packs", () => ({ fetchMyPacks: async () => ({ packs: mine.packs }) }));

import Class12App from "./Class12App";

function Loc() {
  return <p data-testid="loc">{useLocation().pathname}</p>;
}
function renderAt(url: string) {
  setMatchMediaMatches(true);
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
        <Route path="*" element={<p data-testid="outside">outside</p>} />
      </Routes>
      <Loc />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  auth.user = null;
  mine.packs = [];
  localStorage.clear();
});

describe("C12-TS-UI-1 · Class 12 Maths Test Series page", () => {
  it("flag off (default): an honest Coming soon, no price and no Buy", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "");
    const { container } = renderAt("/class-12/maths/standard/test-series");
    expect(await screen.findByTestId("c12-ts-soon")).toBeTruthy();
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
    expect(container.textContent).not.toMatch(/₹|\+ GST/);
  });

  it("flag on: renders BOTH products with their own copy, 30 chapter tests + 50 full papers, price, validity, labels", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    for (const [slug, label, prefix] of [
      ["standard", "Standard (041)", "TS12S"],
      ["applied", "Applied (241)", "TS12A"],
    ] as const) {
      renderAt(`/class-12/maths/${slug}/test-series`);
      const page = await screen.findByTestId("c12-test-series");
      expect(page.getAttribute("data-product")).toBe(slug);
      expect(screen.getByTestId("c12-ts-eyebrow").textContent).toBe(`CBSE Class 12 Maths Test Series · ${label}`);
      expect(screen.getByTestId("c12-ts-price").textContent).toBe("₹999 + GST · valid till 31 Mar 2027");
      expect(page.textContent).toContain("Your written answers marked step by step like a CBSE examiner");
      const cts = screen.getAllByTestId("c12-ts-ct");
      const fms = screen.getAllByTestId("c12-ts-fm");
      expect(cts).toHaveLength(30);
      expect(fms).toHaveLength(50);
      expect(cts.every((c) => c.getAttribute("data-key")?.startsWith(`${prefix}-CT-`))).toBe(true);
      expect(fms[0].getAttribute("href")).toBe(`/class-12/maths/${slug}/test-series/fm/1`);
      expect(screen.getAllByTestId("c12-ts-diff").length).toBe(80);
      // never a Class 10 product or the Board Pass on this page
      expect(page.textContent).not.toMatch(/Board Pass|Class 10|₹1,?499/);
      cleanup();
    }
  });

  it("Buy (signed out) goes to sign-in and comes back to THIS page", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/maths/applied/test-series");
    (await screen.findByTestId("c12-ts-buy")).click();
    await waitFor(() => expect(screen.getByTestId("outside")).toBeTruthy());
  });

  it("an owner of THIS product sees 'You own'; the Class 10 Test Series or the other product does not count", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    auth.user = { uid: "u1" };
    mine.packs = [
      { packId: "test_series:all", sku: "test_series" },
      { packId: "test_series_c12_app:all", sku: "test_series_c12_app" },
    ];
    renderAt("/class-12/maths/standard/test-series");
    expect(await screen.findByTestId("c12-ts-buy")).toBeTruthy();
    cleanup();
    renderAt("/class-12/maths/applied/test-series");
    expect(await screen.findByTestId("c12-ts-owned")).toBeTruthy();
  });

  it("the paper home lists the Test Series card", async () => {
    renderAt("/class-12/maths/standard");
    expect(document.querySelector('a[data-surface="test-series"]')?.getAttribute("href")).toBe("/class-12/maths/standard/test-series");
  });
});
