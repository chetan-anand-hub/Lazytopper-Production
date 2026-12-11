/**
 * C12 S1 · App-level chrome for /class-12: Class12Shell owns the viewport, so the Class 10 header, BottomNav and
 * Back/Home row stay off, while every Class 10 route keeps exactly the treatment it had.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";
import { isRouteNavHidden } from "../../lib/nav/routeNavHidden";

vi.mock("../../context/AuthContext", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../context/AuthContext")>();
  return { ...actual, useAuth: () => ({ user: { uid: "u1" }, loading: false }) as unknown as ReturnType<typeof actual.useAuth> };
});

const { BottomNav, isBareFullScreenRoute, isMobileSelfChromedRoute } = await import("../../App");

afterEach(cleanup);

describe("C12 S1 · App chrome predicates", () => {
  it("the Class 12 tree is a bare full-screen family; look-alikes are not", () => {
    for (const p of ["/class-12", "/class-12/", "/class-12/maths", "/class-12/maths/exam-trends"]) {
      expect(isBareFullScreenRoute(p), p).toBe(true);
      expect(isRouteNavHidden(p), p).toBe(true);
    }
    for (const p of ["/class-120", "/class-12x", "/cbse/class-10", "/class-10-crash-course-2027", "/practice/12/Maths"]) {
      expect(isBareFullScreenRoute(p), p).toBe(false);
      expect(isRouteNavHidden(p), p).toBe(false);
    }
  });

  it("Class 10 routes keep their existing chrome classification", () => {
    expect(isBareFullScreenRoute("/chapter-test/10/Maths/x")).toBe(true);
    expect(isBareFullScreenRoute("/exam-trends")).toBe(false);
    expect(isMobileSelfChromedRoute("/exam-trends", false)).toBe(true);
    expect(isMobileSelfChromedRoute("/class-12", false)).toBe(false);
    expect(isRouteNavHidden("/exam-trends")).toBe(false);
  });

  it("the mobile BottomNav does not render on /class-12, and still renders on /exam-trends", () => {
    setMatchMediaMatches(false);
    const c12 = render(
      <MemoryRouter initialEntries={["/class-12/maths"]}>
        <BottomNav />
      </MemoryRouter>,
    );
    expect(document.querySelector("[data-lt-bottomnav]")).toBeNull();
    c12.unmount();
    const c10 = render(
      <MemoryRouter initialEntries={["/exam-trends"]}>
        <BottomNav />
      </MemoryRouter>,
    );
    expect(document.querySelector("[data-lt-bottomnav]")).not.toBeNull();
  });
});
