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
      expect(screen.getAllByTestId("c12-ts-price")[0].textContent).toBe("₹1,499 + GST · valid till 31 Mar 2027");
      // C12-TS-UI-REVAMP-1: a 2-line headline, the examiner promise said once (no repeated line under it)
      expect(container.querySelectorAll(".lt-ts-hero__h1 .lt-ts-hero__h1-l").length).toBe(2);
      expect(page.textContent).toContain("Get every step marked like a CBSE examiner.");
      expect(page.textContent).not.toContain("Your written answers marked step by step like a CBSE examiner");
      // ONE plan card, with Class 10's trust details: per-test chip, Razorpay + final-payment lines, total in the Buy, parent forward
      expect(container.querySelectorAll(".lt-ts-offer").length).toBe(1);
      expect(screen.getAllByTestId("c12-ts-price").length).toBe(1);
      expect(screen.getByTestId("c12-ts-per-test").textContent).toBe("₹19 per test");
      expect(screen.getByTestId("c12-ts-trust").textContent).toContain("Secured by Razorpay");
      expect(screen.getByTestId("c12-ts-buy").textContent).toBe("Get the Test Series · ₹1,499 + GST (₹1,769 total)");
      expect(screen.getByTestId("c12-ts-forward").textContent).toBe("Forward link to parents");
      expect(screen.getByTestId("c12-ts-signin").getAttribute("href")).toBe(`/login?redirect=${encodeURIComponent(`/class-12/maths/${slug}/test-series`)}`);
      // C12-PICKER-PARITY-1: the paper switch is the picker's FIRST segment (where Class 10 shows Maths | Science), the current paper pressed
      const seg = screen.getByTestId("c12-ts-paper-seg");
      expect(screen.getByTestId("ts-picker").querySelector(".lt-tsc-seg")).toBe(seg);
      expect(screen.getByTestId(`c12-ts-paper-${slug}`).getAttribute("aria-pressed")).toBe("true");
      // signed out: "Take 1 test free" with the first chapter test and full-length paper 1 of THIS paper
      expect(screen.getByTestId("c12-ts-free").textContent).toContain("Take 1 test free");
      expect(screen.getByTestId("c12-ts-free-ct").getAttribute("href")).toBe(`/class-12/maths/${slug}/test-series/ct/1`);
      expect(screen.getByTestId("c12-ts-free-fm").getAttribute("href")).toBe(`/class-12/maths/${slug}/test-series/fm/1`);
      // how-to-choose, Questions, the calendar ending at the board date, the Class 12 footer
      expect(screen.getByTestId("c12-ts-choose").textContent).toContain("At least 40 of the 80 marks");
      expect(screen.getByTestId("c12-ts-faq").textContent).toContain("Standard (041) or Applied (241): which one should I buy?");
      expect(screen.getByTestId("c12-ts-cal-final").textContent).toContain("Board exam on 9 Mar 2027");
      expect(screen.getByTestId("c12-ts-footer").textContent).not.toMatch(/Class 10/);
      expect(screen.getByTestId("c12-ts-contents").textContent).toContain("30 chapter tests + 50 full-length board papers");
      // C12-PICKER-PARITY-1: the Class 10 chooser's layout - "Test Series" + "How it works", a numbered chapter list, paper tiles,
      // "Start <Chapter> · Paper N →"; no subject segment (one subject)
      const picker = screen.getByTestId("ts-picker");
      expect(picker.getAttribute("data-layout")).toBe("tiles");
      expect(picker.classList.contains("lt-tsc-pop")).toBe(true);
      expect(picker.querySelector(".lt-tsc-title")?.textContent).toBe("Test Series");
      expect(screen.getByTestId("ts-pick-how").getAttribute("href")).toBe("#c12-ts-how-h");
      expect(screen.queryByTestId("ts-pick-subject")).toBeNull();
      expect(picker.querySelector("select")).toBeNull();
      expect(picker.querySelectorAll(".lt-tsc-row").length).toBeGreaterThan(10);
      expect(picker.querySelector(".lt-tsc-row .lt-tsc-num")?.textContent).toBe("01");
      expect(screen.getByTestId("ts-pick-chapter-C12" + (slug === "standard" ? "S" : "A") + "-CH01").getAttribute("aria-pressed")).toBe("true");
      // a chapter with several papers shows the paper tiles and "· Paper N"; a one-paper chapter shows neither (as Class 10 at P = 1)
      const tiles = screen.queryAllByTestId(/^ts-pick-paper-\d$/);
      const ch1 = picker.querySelector(".lt-tsc-row .lt-tsc-name")?.textContent ?? "";
      expect(screen.getByTestId("ts-start").textContent).toBe(tiles.length > 1 ? `Start ${ch1} · Paper 1 →` : `Start ${ch1} →`);
      expect(screen.getByTestId("ts-start").getAttribute("href")).toBe(`/class-12/maths/${slug}/test-series/ct/1`);
      fireEvent.click(screen.getByTestId("ts-pick-type-full"));
      expect(picker.querySelectorAll(".lt-tsc-tiles .lt-tsc-tile").length).toBe(50);
      expect(screen.getByTestId("ts-start").textContent).toBe("Start Maths · Full-Length Test 1 →");
      expect(screen.getByTestId("ts-start").getAttribute("href")).toBe(`/class-12/maths/${slug}/test-series/fm/1`);
      // TS-TILE-OPEN-1: a full-length tile opens its test (a link, same href Start would use).
      expect(screen.getByTestId("ts-pick-mock-7").tagName).toBe("A");
      expect(screen.getByTestId("ts-pick-mock-7").getAttribute("href")).toBe(`/class-12/maths/${slug}/test-series/fm/7`);
      expect(picker.textContent).toMatch(/Easier|Standard|Harder/);
      // never a Class 10 product or the Board Pass on this page
      // C12-PRICE-1499: ₹1,499 is now the Class 12 price itself, so the leak check names Class 10's figures instead (Test Series
      // ₹999 / ₹1,179 total, Board Pass ₹1,917).
      expect(page.textContent).not.toMatch(/Board Pass|Class 10|₹999|₹1,?179|₹1,?917/);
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

  it("C12-TS-UI-REVAMP-1: the picker's paper switch opens the other paper's Test Series", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/maths/standard/test-series");
    fireEvent.click(await screen.findByTestId("c12-ts-paper-applied"));
    expect((await screen.findByTestId("c12-test-series")).getAttribute("data-product")).toBe("applied");
  });

  it("C12-TS-UI-REVAMP-1: signed in without the series, the free box shows the server's pinned free test; an owner sees no Buy and no free box", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    auth.user = { uid: "u1" };
    mine.c12 = { std: { owns: false, freeTest: { paperKey: "TS12S-FM-03", checksPerPaper: 2, used: 1 } }, app: { owns: true } };
    renderAt("/class-12/maths/standard/test-series");
    expect((await screen.findByTestId("c12-ts-free")).textContent).toContain("Your free test");
    expect(screen.getByTestId("c12-ts-free-pinned").getAttribute("href")).toBe("/class-12/maths/standard/test-series/fm/3");
    expect(screen.getByTestId("c12-ts-free").textContent).toContain("1 of 2 checks used");
    // C12-MARKED-SAMPLE-1: the real marked answer is beside the price for a non-owner; its rows add up to its own score.
    const sample = screen.getByTestId("c12-marked-sample");
    const marks = [...sample.querySelectorAll(".lt-c12-sample__mark")].map((e) => e.textContent!.split("/").map(Number));
    expect(marks.reduce((t, [a, b]) => [t[0] + a, t[1] + b], [0, 0]).join("/")).toBe(sample.querySelector(".lt-c12-sample__score")!.textContent);
    expect(sample.textContent).toContain("our own test paper");
    cleanup();
    renderAt("/class-12/maths/applied/test-series");
    expect(await screen.findByTestId("c12-ts-owner-box")).toBeTruthy();
    expect(screen.queryByTestId("c12-ts-buy")).toBeNull();
    expect(screen.queryByTestId("c12-ts-free")).toBeNull();
    expect(screen.queryByTestId("c12-marked-sample")).toBeNull();
    expect(screen.getByTestId("c12-ts-sticky").hidden).toBe(true);
  });

  it("the paper home lists the Test Series card", () => {
    renderAt("/class-12/maths/standard");
    expect(document.querySelector('a[data-surface="test-series"]')?.getAttribute("href")).toBe("/class-12/maths/standard/test-series");
  });
});
