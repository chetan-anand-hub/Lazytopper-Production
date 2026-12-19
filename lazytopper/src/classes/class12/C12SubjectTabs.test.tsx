/**
 * C12-TS-SUBJECT-TABS-1 (owner ruling 19 Dec 2026): one Class 12 Test Series page with subject tabs - Maths (Standard | Applied) ·
 * Chemistry · Physics (Coming soon) · Biology (Coming soon). Each live tab is its product's existing URL; a flag-off product is never live.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../../services/checkout", async (orig) => ({ ...(await orig<typeof import("../../services/checkout")>()), authHeaders: async () => ({}) }));

import Class12App from "./Class12App";
import { c12TsTabs } from "./C12SubjectTabs";
import { TS_SUBJECT_KEY } from "./paperPref";
import { C12_TS_SUBJECT_KEY, CLASS12_NAV_ITEMS, class12TestSeriesPath } from "../../lib/nav/class12Nav";

function Where() {
  const loc = useLocation();
  return <p data-testid="where">{loc.pathname}</p>;
}

function renderAt(url: string) {
  setMatchMediaMatches(true);
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Where />
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
        <Route path="*" element={<p data-testid="outside">outside</p>} />
      </Routes>
    </MemoryRouter>,
  );
}
const mathsOn = () => vi.stubEnv("VITE_TS_C12_ENABLED", "1");
const allOn = () => {
  mathsOn();
  vi.stubEnv("VITE_C12_CHEM", "1");
};

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ packs: [], licensee: { name: "", email: "" } }), { status: 200 })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  auth.user = null;
  localStorage.clear();
  sessionStorage.clear();
});

describe("C12-TS-SUBJECT-TABS-1 · tab model", () => {
  it("Maths and Chemistry live with both flags; Physics and Biology always Coming soon with no destination", () => {
    allOn();
    const tabs = c12TsTabs("chemistry");
    expect(tabs.map((t) => t.id)).toEqual(["maths", "chemistry", "physics", "biology"]);
    expect(tabs.map((t) => t.live)).toEqual([true, true, false, false]);
    expect(tabs.map((t) => t.selected)).toEqual([false, true, false, false]);
    expect(tabs.map((t) => t.to)).toEqual(["/class-12/maths/standard/test-series", "/class-12/chemistry/test-series", null, null]);
  });

  it("the Maths tab opens the current paper on a Maths page, else the remembered paper", () => {
    allOn();
    expect(c12TsTabs("applied")[0]).toMatchObject({ selected: true, to: "/class-12/maths/applied/test-series" });
    localStorage.setItem("lt.c12.mathsPaper", "applied");
    expect(c12TsTabs("chemistry")[0].to).toBe("/class-12/maths/applied/test-series");
  });

  it("a flag-off product is never live (Chemistry without VITE_C12_CHEM)", () => {
    mathsOn();
    const chem = c12TsTabs("standard")[1];
    expect(chem).toMatchObject({ id: "chemistry", live: false, to: null });
  });
});

describe("C12-TS-SUBJECT-TABS-1 · the page", () => {
  it("each existing URL is its own tab: the right tab selected, the tablist accessible, URLs unchanged", async () => {
    allOn();
    for (const [url, tab, product] of [
      ["/class-12/maths/standard/test-series", "maths", "standard"],
      ["/class-12/maths/applied/test-series", "maths", "applied"],
      ["/class-12/chemistry/test-series", "chemistry", "chemistry"],
    ] as const) {
      renderAt(url);
      expect((await screen.findByTestId("c12-test-series")).getAttribute("data-product")).toBe(product);
      const list = screen.getByRole("tablist", { name: "Class 12 Test Series subject" });
      expect(list.querySelectorAll('[role="tab"]').length).toBe(4);
      const sel = screen.getByTestId(`c12-ts-tab-${tab}`);
      expect(sel.getAttribute("aria-selected")).toBe("true");
      expect(sel.getAttribute("tabindex")).toBe("0");
      expect(screen.getByTestId("where").textContent).toBe(url);
      cleanup();
    }
  });

  it("Maths keeps the Standard (041) | Applied (241) toggle; Chemistry has none", async () => {
    allOn();
    renderAt("/class-12/maths/standard/test-series");
    await screen.findByTestId("c12-test-series");
    expect(screen.getByTestId("c12-ts-paper-standard").textContent).toBe("Standard (041)");
    expect(screen.getByTestId("c12-ts-paper-applied").textContent).toBe("Applied (241)");
    fireEvent.click(screen.getByTestId("c12-ts-paper-applied"));
    expect((await screen.findByTestId("c12-test-series")).getAttribute("data-product")).toBe("applied");
    expect(screen.getByTestId("c12-ts-tab-maths").getAttribute("aria-selected")).toBe("true");
    cleanup();
    renderAt("/class-12/chemistry/test-series");
    await screen.findByTestId("c12-test-series");
    expect(screen.queryByTestId("c12-ts-paper-seg")).toBeNull();
  });

  it("tapping a tab navigates client-side to that product's URL, and the sidebar Test Series then opens that subject", async () => {
    allOn();
    renderAt("/class-12/maths/standard/test-series");
    await screen.findByTestId("c12-test-series");
    fireEvent.click(screen.getByTestId("c12-ts-tab-chemistry"));
    expect((await screen.findByTestId("where")).textContent).toBe("/class-12/chemistry/test-series");
    expect((await screen.findByTestId("c12-test-series")).getAttribute("data-product")).toBe("chemistry");
    expect(localStorage.getItem(TS_SUBJECT_KEY)).toBe("chemistry");
    expect(class12TestSeriesPath()).toBe("/class-12/chemistry/test-series");
    expect(CLASS12_NAV_ITEMS.find((n) => n.label === "Test Series")?.to).toBe("/class-12/chemistry/test-series");
    fireEvent.click(screen.getByTestId("c12-ts-tab-maths"));
    expect((await screen.findByTestId("where")).textContent).toBe("/class-12/maths/standard/test-series");
    expect(localStorage.getItem(TS_SUBJECT_KEY)).toBe("maths");
    expect(class12TestSeriesPath()).toBe("/class-12/maths/standard/test-series");
  });

  it("C12-TS-NAV-CURRENT-1: on a Test Series page (or its paper) the sidebar Test Series is THAT page, whatever is remembered", () => {
    allOn();
    try {
      localStorage.setItem(TS_SUBJECT_KEY, "maths"); // stale: e.g. a student who just landed on Chemistry from an ad
      window.history.pushState({}, "", "/class-12/chemistry/test-series");
      expect(class12TestSeriesPath()).toBe("/class-12/chemistry/test-series");
      window.history.pushState({}, "", "/class-12/chemistry/test-series/fm/1");
      expect(class12TestSeriesPath()).toBe("/class-12/chemistry/test-series");
      localStorage.setItem(TS_SUBJECT_KEY, "chemistry");
      window.history.pushState({}, "", "/class-12/maths/applied/test-series/ct/3");
      expect(class12TestSeriesPath()).toBe("/class-12/maths/applied/test-series");
      // Off a Test Series page the remembered subject still decides.
      window.history.pushState({}, "", "/class-12");
      expect(class12TestSeriesPath()).toBe("/class-12/chemistry/test-series");
      // Chemistry flag off: a Chemistry URL never makes the sidebar point at Chemistry.
      vi.stubEnv("VITE_C12_CHEM", "");
      window.history.pushState({}, "", "/class-12/chemistry/test-series");
      expect(class12TestSeriesPath()).toBe("/class-12/maths/standard/test-series");
    } finally {
      window.history.pushState({}, "", "/");
    }
  });

  it("Coming soon tabs are visibly disabled, inert, with no link", async () => {
    allOn();
    renderAt("/class-12/maths/standard/test-series");
    await screen.findByTestId("c12-test-series");
    for (const id of ["physics", "biology"]) {
      const t = screen.getByTestId(`c12-ts-tab-${id}`);
      expect(t.getAttribute("aria-disabled")).toBe("true");
      expect(t.getAttribute("aria-selected")).toBe("false");
      expect(t.getAttribute("tabindex")).toBe("-1");
      expect(t.textContent).toContain("Coming soon");
      expect(t.closest("a")).toBeNull();
      expect(t.hasAttribute("data-to")).toBe(false);
      fireEvent.click(t);
      expect(screen.getByTestId("where").textContent).toBe("/class-12/maths/standard/test-series");
    }
  });

  it("Chemistry flag off: its tab is Coming soon and not live; the sidebar never sends a remembered Chemistry there", async () => {
    mathsOn();
    localStorage.setItem(TS_SUBJECT_KEY, "chemistry");
    expect(class12TestSeriesPath()).toBe("/class-12/maths/standard/test-series");
    renderAt("/class-12/maths/standard/test-series");
    await screen.findByTestId("c12-test-series");
    const chem = screen.getByTestId("c12-ts-tab-chemistry");
    expect(chem.getAttribute("aria-disabled")).toBe("true");
    expect(chem.getAttribute("data-live")).toBe("0");
    expect(chem.textContent).toContain("Coming soon");
    fireEvent.click(chem);
    expect(screen.getByTestId("where").textContent).toBe("/class-12/maths/standard/test-series");
  });

  it("Test Series flag off: the honest Coming soon page, no tabs", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "");
    renderAt("/class-12/maths/standard/test-series");
    await screen.findByTestId("c12-ts-soon");
    expect(screen.queryByTestId("c12-ts-subject-tabs")).toBeNull();
  });

  it("keyboard: arrows move focus between live tabs only, Enter opens", async () => {
    allOn();
    renderAt("/class-12/maths/standard/test-series");
    await screen.findByTestId("c12-test-series");
    const maths = screen.getByTestId("c12-ts-tab-maths");
    maths.focus();
    fireEvent.keyDown(maths, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByTestId("c12-ts-tab-chemistry"));
    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowRight" });
    expect(document.activeElement).toBe(maths); // Physics / Biology are skipped
    fireEvent.keyDown(maths, { key: "End" });
    expect(document.activeElement).toBe(screen.getByTestId("c12-ts-tab-chemistry"));
  });

  it("/class-12/test-series opens the last subject tab (Maths Standard by default)", async () => {
    allOn();
    renderAt("/class-12/test-series");
    expect((await screen.findByTestId("c12-test-series")).getAttribute("data-product")).toBe("standard");
    cleanup();
    localStorage.setItem(TS_SUBJECT_KEY, "chemistry");
    renderAt("/class-12/test-series");
    expect((await screen.findByTestId("c12-test-series")).getAttribute("data-product")).toBe("chemistry");
  });

  it("the nav reads the same subject key the page writes", () => {
    expect(C12_TS_SUBJECT_KEY).toBe(TS_SUBJECT_KEY);
  });
});
