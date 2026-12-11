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
      expect(isRouteNavHidden(p), p).toBe(false);
    }
    for (const p of ["/class-120", "/class-12x", "/x/class-12"]) expect(isMobileSelfChromedRoute(p, false), p).toBe(false);
  });

  it("the Back row walks up the Class 12 tree", () => {
    expect(resolveBackTarget("/class-12", 0)).toMatchObject({ to: "/", label: "Home" });
    expect(resolveBackTarget("/class-12/maths", 0)).toMatchObject({ to: "/class-12", label: "Class 12" });
    expect(resolveBackTarget("/class-12/maths/standard", 0)).toMatchObject({ to: "/class-12/maths", label: "Maths" });
    expect(resolveBackTarget("/class-12/maths/standard/exam-trends", 0)).toMatchObject({ to: "/class-12/maths/standard", label: "Standard" });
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
    expect(tabs("/class-12/maths")).toEqual(["Class 12", "Exam Trends", "Class 10"]);
    expect(tabs("/exam-trends")).toEqual(["Home", "Exam Trends", "Practice", "Check", "Pricing"]);
  });

  it("below 1024px a Class 12 page draws the shared MobileShell header (the Class 10 one), above it none", () => {
    setMatchMediaMatches(false);
    const m = render(
      <MemoryRouter initialEntries={["/class-12"]}>
        <Routes>
          <Route path="/class-12/*" element={<Class12App />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(m.container.querySelector(".phone-shell header h1")?.textContent).toBe("Class 12");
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
});
