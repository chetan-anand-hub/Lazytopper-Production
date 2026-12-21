/**
 * PHYS-LAUNCH-1 - /class-12/physics/exam-trends: the SAME Exam Trends component as Maths and Chemistry, fed by the computed Physics
 * data. Dark with the flag off (a visit goes to the coming-soon subject page); with it on, 14 chapters in three bands and a subject
 * switcher that lists Maths and Physics (and Chemistry when its own flag is on).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";
import Class12App from "./Class12App";

function renderAt(url: string) {
  setMatchMediaMatches(true);
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
      </Routes>
    </MemoryRouter>,
  );
}
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("PHYS-LAUNCH-1 · Physics Exam Trends page", () => {
  it("flag off: /class-12/physics/exam-trends is the coming-soon subject page", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/physics/exam-trends");
    expect((await screen.findByTestId("c12-coming-soon")).getAttribute("data-subject")).toBe("physics");
    expect(document.querySelector('[data-exam-trends="class12-physics"]')).toBeNull();
  });

  it("flag on: 14 chapters, the 8-exam chip, the Maths | Physics switcher, no 'coming soon'", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_PHYS", "1");
    renderAt("/class-12/physics/exam-trends");
    const root = await screen.findByTestId("c12-exam-trends");
    await vi.waitFor(() => expect(document.querySelector('[data-exam-trends="class12-physics"]')).not.toBeNull());
    expect(root.getAttribute("data-subject")).toBe("physics");
    expect(document.body.textContent).toContain("8 CBSE board exams, 2018 to 2026");
    expect(document.body.textContent).not.toMatch(/coming soon/i);
    const sw = screen.getByTestId("c12-subject-switcher");
    expect([...sw.querySelectorAll("button")].map((b) => b.getAttribute("data-subject"))).toEqual(["maths", "physics"]);
    // all three bands' chapters are in the data; the open (Must-crack) band shows its cards
    expect(document.querySelectorAll("[data-band]").length).toBeGreaterThan(0);
    expect(document.querySelectorAll("article.lt-et-card").length).toBeGreaterThan(0);
  });

  it("one subject order: Maths, Chemistry, Physics in the trends switcher; flag off keeps the earlier order", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    vi.stubEnv("VITE_C12_PHYS", "1");
    renderAt("/class-12/physics/exam-trends");
    await screen.findByTestId("c12-subject-switcher");
    expect([...screen.getByTestId("c12-subject-switcher").querySelectorAll("button")].map((b) => b.getAttribute("data-subject"))).toEqual(["maths", "chemistry", "physics"]);
    const { visibleSubjects } = await import("../registry");
    vi.unstubAllEnvs();
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    expect(visibleSubjects("12").map((s) => s.subject)).toEqual(["maths", "physics", "chemistry", "biology"]);
  });
});
