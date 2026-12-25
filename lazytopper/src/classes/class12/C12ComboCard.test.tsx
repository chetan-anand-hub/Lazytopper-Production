/** C12-PCM-1 (owner ruling 25 Dec 2026) - the PCM pack on /class-12/pricing: what it says, what it sells, and who does not see it. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
import { C12_GUEST_COMBO_INR } from "../../components/guestPay/GuestPaySheet";
import { c12CheckoutDescription } from "../../lib/testSeriesC12/c12Checkout";
import { c12PayName, c12PayPath, isC12PaySku } from "../../lib/testSeriesC12/c12PayNames";
import { C12_COMBO_BASE_INR, C12_COMBO_INFO, C12_COMBO_SAVING_INR } from "../../lib/testSeriesC12/c12Products";

let owned: string[] = [];
const entry = (sku: string) => ({ owns: owned.includes(sku), active: owned.includes(sku) });
function open(url = "/class-12/pricing") {
  setMatchMediaMatches(true);
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
      </Routes>
    </MemoryRouter>,
  );
}
beforeEach(() => {
  for (const k of ["VITE_TS_C12_ENABLED", "VITE_C12_CHEM", "VITE_C12_PHYS"]) vi.stubEnv(k, "1");
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({ packs: [], c12: { std: entry("std"), app: entry("app"), chem: entry("chem"), phys: entry("phys") } }),
          { status: 200 },
        ),
    ),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  auth.user = null;
  owned = [];
  buy.calls.length = 0;
});

describe("the PCM pack card", () => {
  it("names the three subjects, 2,500 + GST (2,950 total) and the true saving", async () => {
    open();
    const card = await screen.findByTestId("c12-pcm-card");
    expect(card.textContent).toContain("Physics, Chemistry and Maths together");
    expect(card.textContent).toContain("90 chapter tests and 150 full papers");
    expect(screen.getByTestId("c12-pcm-price").textContent).toBe("₹2,500 + GST · valid till 31 Mar 2027");
    expect(screen.getByTestId("c12-pcm-buy").textContent).toBe("Get the PCM pack · ₹2,500 + GST (₹2,950 total)");
    expect(C12_COMBO_SAVING_INR).toBe(1997);
    expect(screen.getByTestId("c12-pcm-save").textContent).toBe("₹1,997 less than buying the three at ₹1,499 each");
  });

  it("sells the chosen Maths paper's combo", async () => {
    auth.user = { uid: "u1" };
    open();
    const btn = await screen.findByTestId("c12-pcm-buy");
    fireEvent.click(screen.getByTestId("c12-pcm-pick-pcm-applied"));
    await waitFor(() => expect((btn as HTMLButtonElement).disabled).toBe(false));
    expect(screen.getByTestId("c12-pcm-card").getAttribute("data-sku")).toBe("test_series_c12_pcm_app");
    fireEvent.click(screen.getByTestId("c12-pcm-buy"));
    await waitFor(() => expect(buy.calls).toEqual(["pcm-applied"]));
  });

  it("a ?buy= arrival resumes the combo it names, once", async () => {
    auth.user = { uid: "u1" };
    open("/class-12/pricing?buy=test_series_c12_pcm_app");
    await waitFor(() => expect(buy.calls).toEqual(["pcm-applied"]));
  });

  it("one series owned: still offered. Two owned: gone, and a ?buy= arrival charges nothing", async () => {
    auth.user = { uid: "u1" };
    owned = ["phys"];
    open();
    await waitFor(() => expect((screen.getByTestId("c12-pcm-buy") as HTMLButtonElement).disabled).toBe(false));
    expect(screen.queryByTestId("c12-pcm-save")).toBeNull();
    cleanup();
    owned = ["phys", "chem"];
    open("/class-12/pricing?buy=test_series_c12_pcm_std");
    await waitFor(() => expect(screen.queryByTestId("c12-pcm-card")).toBeNull());
    expect(buy.calls).toEqual([]);
  });

  it.each([["VITE_C12_PHYS", ""], ["VITE_C12_CHEM", ""], ["VITE_C12_PCM_DISABLED", "1"]])("not shown with %s=%s", async (k, v) => {
    vi.stubEnv(k, v);
    open();
    await screen.findByTestId("c12-pricing");
    expect(screen.queryByTestId("c12-pcm-card")).toBeNull();
  });
});

it("the pay screens know the combos: name, landing page, price and what the payment sheet says", () => {
  expect(C12_GUEST_COMBO_INR).toBe(C12_COMBO_BASE_INR);
  for (const c of Object.values(C12_COMBO_INFO)) {
    expect(isC12PaySku(c.sku)).toBe(true);
    expect(c12PayPath(c.sku)).toBe("/class-12/pricing");
  }
  expect(c12PayName("test_series_c12_pcm_app")).toBe("Class 12 PCM Test Series · Physics, Chemistry, Applied Maths");
  expect(c12CheckoutDescription("pcm-standard")).toBe(
    "Class 12 PCM Test Series · Physics, Chemistry, Standard Maths · 90 chapter tests + 150 full papers · valid till 31 Mar 2027",
  );
});
