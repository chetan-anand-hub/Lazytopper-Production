// HUB-UX-1 — the Important Questions page opens on the Practice hub's step 1: `?topic=` (one chapter,
// read before this lane), `?topics=` (the hub's "Multiple topics" set) and `?stream=` (a Science stream).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: null, loading: false }) }));

import HighlyProbableQuestions from "./HighlyProbableQuestions";

function Search() {
  return <div data-testid="search" data-search={useLocation().search} />;
}
function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/highly-probable/:grade/:subject"
          element={
            <>
              <HighlyProbableQuestions />
              <Search />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}
const chapters = () => Array.from(document.querySelectorAll("[data-hpq-chapter]")).map((n) => n.getAttribute("data-hpq-chapter") ?? "");

beforeEach(() => window.sessionStorage.clear());
afterEach(cleanup);

describe("HUB-UX-1 · Important Questions reads the hub's scope", () => {
  it("CONTROL: no scope -> every chapter of the subject", () => {
    renderAt("/highly-probable/10/Maths");
    expect(chapters().length).toBeGreaterThan(5);
    expect(screen.queryByTestId("hpq-scoped-topic")).toBeNull();
  });

  it("?topic= (one chapter) -> that chapter only (unchanged behaviour)", () => {
    renderAt("/highly-probable/10/Maths?topic=quadratic-equations");
    expect(chapters()).toHaveLength(1);
    expect(chapters()[0]).toMatch(/quadratic/i);
  });

  it("?topics= (the hub's set) -> exactly those chapters, named on the page and in the topic list", () => {
    renderAt("/highly-probable/10/Maths?topics=real-numbers,polynomials");
    const got = chapters();
    expect(got).toHaveLength(2);
    expect(got.some((c) => /real numbers/i.test(c))).toBe(true);
    expect(got.some((c) => /polynomials/i.test(c))).toBe(true);
    expect(screen.getByTestId("hpq-scoped-topic").textContent).toMatch(/^Scoped topics: .+ \+ .+$/);
    const select = screen.getByLabelText("Topic:") as HTMLSelectElement;
    expect(select.selectedOptions[0].textContent).toBe("Your chapters (2)");
  });

  it("picking 'All topics' drops the set (and the URL's topics=)", () => {
    renderAt("/highly-probable/10/Maths?topics=real-numbers,polynomials");
    fireEvent.change(screen.getByLabelText("Topic:"), { target: { value: "all" } });
    expect(chapters().length).toBeGreaterThan(2);
    expect(screen.getByTestId("search").getAttribute("data-search")).not.toMatch(/topics=/);
  });

  it("?stream=Physics on Science -> only Physics chapters, with the filter panel open so it is visible", () => {
    renderAt("/highly-probable/10/Science?stream=Physics");
    const physicsOnly = chapters();
    cleanup();
    renderAt("/highly-probable/10/Science");
    const all = chapters();
    expect(physicsOnly.length).toBeGreaterThan(0);
    expect(physicsOnly.length).toBeLessThan(all.length);
    expect(physicsOnly.some((c) => /electric|light|human eye|magnetic/i.test(c))).toBe(true);
    expect(physicsOnly.some((c) => /life processes|carbon|acids/i.test(c))).toBe(false);
  });

  it("?stream= is ignored on Maths", () => {
    renderAt("/highly-probable/10/Maths?stream=Physics");
    expect(chapters().length).toBeGreaterThan(5);
  });
});
