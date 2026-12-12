/**
 * C12 design parity · App-level chrome for /class-12: the Class 10 shells serve Class 12. At desktop width /class-12
 * is a DesktopShell route; below 1024px it is a self-chromed route (the page draws MobileShell) with the BottomNav under
 * it, showing the Class 12 tabs. Class 10 routes keep exactly their classification (class10Freeze Part F pins the
 * shells' Class 10 contents).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";
import { isRouteNavHidden } from "../../lib/nav/routeNavHidden";
import { resolveBackTarget } from "../../lib/nav/routeParents";
import { C12_MATHS_PAPER_KEY, CLASS12_NAV_ITEMS, class12TrendsPath } from "../../lib/nav/class12Nav";
import { MATHS_PAPER_KEY } from "./paperPref";

vi.mock("../../context/AuthContext", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../context/AuthContext")>();
  return { ...actual, useAuth: () => ({ user: { uid: "u1" }, loading: false }) as unknown as ReturnType<typeof actual.useAuth> };
});

const { BottomNav, isBareFullScreenRoute, isMobileSelfChromedRoute } = await import("../../App");
const { default: Class12App } = await import("./Class12App");
const { Routes, Route } = await import("react-router-dom");

afterEach(cleanup);

describe("C12 parity · App chrome predicates", () => {
  it("the Class 12 tree is a self-chromed mobile route with the Back row, not a bare full-screen one", () => {
    for (const p of ["/class-12", "/class-12/maths", "/class-12/maths/exam-trends"]) {
      expect(isBareFullScreenRoute(p), p).toBe(false);
      expect(isMobileSelfChromedRoute(p, false), p).toBe(true);
      expect(isMobileSelfChromedRoute(p, true), p).toBe(false);
      // The Class 12 home has no Back row (it is a home, as /browse is); every page under it has one.
      expect(isRouteNavHidden(p), p).toBe(p === "/class-12");
    }
    for (const p of ["/class-120", "/class-12x", "/x/class-12"]) expect(isMobileSelfChromedRoute(p, false), p).toBe(false);
  });

  it("the Back row walks up the Class 12 tree", () => {
    expect(resolveBackTarget("/class-12", 0)).toBeNull();
    // ONE pill: never the extra "Home" pill, and never a Class 10 target.
    expect(resolveBackTarget("/class-12/maths", 0)).toEqual({ kind: "parent", to: "/class-12", label: "Class 12", showHome: false });
    expect(resolveBackTarget("/class-12/physics", 3)).toEqual({ kind: "history", to: "/class-12", label: "Back", showHome: false });
    expect(resolveBackTarget("/class-12/maths/standard", 0)).toMatchObject({ to: "/class-12/maths", label: "Maths", showHome: false });
    expect(resolveBackTarget("/class-12/maths/standard/exam-trends", 0)).toMatchObject({ to: "/class-12/maths/standard", label: "Standard", showHome: false });
  });

  it("Class 10 routes keep their existing classification", () => {
    expect(isBareFullScreenRoute("/chapter-test/10/Maths/x")).toBe(true);
    expect(isBareFullScreenRoute("/exam-trends")).toBe(false);
    expect(isMobileSelfChromedRoute("/exam-trends", false)).toBe(true);
    expect(isRouteNavHidden("/exam-trends")).toBe(false);
  });

  it("the mobile BottomNav shows the Class 12 tabs on /class-12 and the Class 10 tabs on /exam-trends", () => {
    setMatchMediaMatches(false);
    const tabs = (path: string) => {
      const v = render(
        <MemoryRouter initialEntries={[path]}>
          <BottomNav />
        </MemoryRouter>,
      );
      const out = [...document.querySelectorAll("[data-lt-bottomnav] button")].map((b) => b.textContent);
      v.unmount();
      return out;
    };
    // C12-TS-RUNNER-1: the Test Series tab joins the Class 12 bar (the Class 10 bar below is unchanged).
    expect(tabs("/class-12/maths")).toEqual(["Class 12", "Exam Trends", "Test Series", "Class 10"]);
    expect(tabs("/exam-trends")).toEqual(["Home", "Exam Trends", "Practice", "Check", "Pricing"]);
  });

  it("below 1024px: the Class 12 home wears the Class 10 /browse brand bar, inner pages the shared MobileShell header; above it neither", () => {
    setMatchMediaMatches(false);
    const at = (path: string) =>
      render(
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/class-12/*" element={<Class12App />} />
          </Routes>
        </MemoryRouter>,
      );
    const home = at("/class-12");
    expect(home.container.querySelector('[data-testid="c12-brandbar"]')?.textContent).toContain("LazyTopper");
    expect(home.container.querySelector(".phone-shell")).toBeNull();
    home.unmount();
    const m = at("/class-12/physics");
    expect(m.container.querySelector(".phone-shell header h1")?.textContent).toBe("Class 12 Physics");
    m.unmount();
    setMatchMediaMatches(true);
    const d = render(
      <MemoryRouter initialEntries={["/class-12"]}>
        <Routes>
          <Route path="/class-12/*" element={<Class12App />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(d.container.querySelector(".phone-shell")).toBeNull();
    expect(d.container.querySelector(".lt-et-hero h1")?.textContent).toBe("Class 12");
  });

  it("the Exam Trends nav entries follow the remembered paper (Standard when none)", () => {
    expect(C12_MATHS_PAPER_KEY).toBe(MATHS_PAPER_KEY);
    localStorage.removeItem("lt.c12.mathsPaper");
    expect(class12TrendsPath()).toBe("/class-12/maths/standard/exam-trends");
    localStorage.setItem("lt.c12.mathsPaper", "applied");
    expect(class12TrendsPath()).toBe("/class-12/maths/applied/exam-trends");
    expect(CLASS12_NAV_ITEMS.find((n) => n.label === "Exam Trends")?.to).toBe("/class-12/maths/applied/exam-trends");
    expect(CLASS12_NAV_ITEMS.find((n) => n.label === "Test Series")?.to).toBe("/class-12/maths/applied/test-series");
    localStorage.setItem("lt.c12.mathsPaper", "bogus");
    expect(class12TrendsPath()).toBe("/class-12/maths/standard/exam-trends");
    localStorage.removeItem("lt.c12.mathsPaper");
  });
});
