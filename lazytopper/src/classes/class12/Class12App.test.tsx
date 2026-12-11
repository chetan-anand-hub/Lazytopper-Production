import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import Class12App from "./Class12App";
import { CLASS12_ROBOTS } from "./Class12Page";
import { setMatchMediaMatches } from "../../test/setup";

function LocationProbe() {
  const loc = useLocation();
  return <p data-testid="loc">{loc.pathname}</p>;
}

function renderAt(url: string) {
  setMatchMediaMatches(true); // desktop: App's DesktopShell owns the chrome, the page renders its body only
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
        <Route path="*" element={<p data-testid="outside">outside</p>} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  document.head.querySelectorAll('meta[name="robots"]').forEach((m) => m.remove());
});

describe("C12 S1 · /class-12 subject picker", () => {
  it("lists PCMB as Class 10 Start-here tiles: Maths open, the other three coming soon", () => {
    renderAt("/class-12");
    const grid = screen.getByTestId("c12-subject-grid");
    const tiles = [...grid.querySelectorAll("a.lt-home-card[data-subject]")];
    expect(tiles.map((c) => [c.getAttribute("data-subject"), c.getAttribute("data-status"), c.getAttribute("href"), c.querySelector(".lt-go")?.textContent])).toEqual([
      ["maths", "live", "/class-12/maths", "Open →"],
      ["physics", "coming-soon", "/class-12/physics", "Coming soon"],
      ["chemistry", "coming-soon", "/class-12/chemistry", "Coming soon"],
      ["biology", "coming-soon", "/class-12/biology", "Coming soon"],
    ]);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Class 12");
  });

  it("shows no price, no trial and no rupee figure", () => {
    const { container } = renderAt("/class-12");
    expect(container.textContent).not.toMatch(/₹|rs\.?\s*\d|price|trial|buy|pay/i);
  });

  it("draws no chrome of its own (the shared DesktopShell does)", () => {
    const { container } = renderAt("/class-12");
    expect(container.querySelector("header nav, aside")).toBeNull();
    expect(container.querySelector(".lt-et")).not.toBeNull();
  });
});

describe("C12 S1 · subject pages", () => {
  for (const subject of ["physics", "chemistry", "biology"]) {
    it(`/class-12/${subject} is a visible, honest coming-soon page`, () => {
      const { container } = renderAt(`/class-12/${subject}`);
      const page = screen.getByTestId("c12-coming-soon");
      expect(page.getAttribute("data-subject")).toBe(subject);
      expect(page.textContent).toMatch(/coming soon/i);
      expect(container.textContent).not.toMatch(/₹|price|trial/i);
    });
  }

  it("/class-12/maths is the live Maths home", () => {
    renderAt("/class-12/maths");
    expect(screen.getByTestId("c12-subject-home").getAttribute("data-subject")).toBe("maths");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Class 12 Maths");
  });

  it("the Class 10 segmented toggle lists all four subjects and marks the current one", () => {
    renderAt("/class-12/chemistry");
    const seg = screen.getByTestId("c12-subject-switcher").querySelector(".lt-et-seg")!;
    const buttons = [...seg.querySelectorAll("button")];
    expect(buttons.map((b) => b.getAttribute("data-subject"))).toEqual(["maths", "physics", "chemistry", "biology"]);
    expect(buttons.find((b) => b.getAttribute("aria-pressed") === "true")?.getAttribute("data-subject")).toBe("chemistry");
    fireEvent.click(buttons[0]);
    expect(screen.getByTestId("loc").textContent).toBe("/class-12/maths");
  });
});

describe("C12 S1 · unknown addresses fall back inside Class 12", () => {
  it.each([
    ["/class-12/english", "/class-12"],
    ["/class-12/Maths", "/class-12"],
    ["/class-12/maths/not-a-surface", "/class-12/maths"],
    ["/class-12/physics/exam-trends", "/class-12/physics"],
    ["/class-12/english/exam-trends", "/class-12"],
  ])("%s -> %s", (from, to) => {
    renderAt(from);
    expect(screen.getByTestId("loc").textContent).toBe(to);
  });
});

describe("C12 S1 · head tags", () => {
  it("writes robots noindex,follow and restores the previous value on leaving", () => {
    const meta = document.createElement("meta");
    meta.setAttribute("name", "robots");
    meta.setAttribute("content", "index, follow");
    document.head.appendChild(meta);
    const view = renderAt("/class-12/maths");
    expect(document.head.querySelectorAll('meta[name="robots"]').length).toBe(1);
    expect(meta.getAttribute("content")).toBe(CLASS12_ROBOTS);
    expect(document.title).toBe("Class 12 Maths | LazyTopper");
    view.unmount();
    expect(meta.getAttribute("content")).toBe("index, follow");
  });

  it("a robots tag that had NO content attribute gets none back on leaving (not a left-over noindex)", () => {
    const meta = document.createElement("meta");
    meta.setAttribute("name", "robots");
    document.head.appendChild(meta);
    const view = renderAt("/class-12");
    expect(meta.getAttribute("content")).toBe(CLASS12_ROBOTS);
    view.unmount();
    expect(meta.hasAttribute("content")).toBe(false);
    expect(document.head.querySelectorAll('meta[name="robots"]').length).toBe(1);
  });

  it("creates the robots tag when the head has none, and removes it on leaving", () => {
    const view = renderAt("/class-12");
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, follow");
    view.unmount();
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });
});
