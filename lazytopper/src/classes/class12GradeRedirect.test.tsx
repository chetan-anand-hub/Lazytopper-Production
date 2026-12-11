import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import RouteCanonical from "../components/seo/RouteCanonical";
import { class12EquivalentPath } from "./class12GradeRedirect";

afterEach(cleanup);

describe("C12 S2 · class12EquivalentPath", () => {
  it.each([
    ["/chapter-test/12/maths/c12-math-matrices", "/class-12/maths"],
    ["/chapter-test/12/Maths/x", "/class-12/maths"],
    ["/practice/12/Maths", "/class-12/maths"],
    ["/full-mock/12/maths", "/class-12/maths"],
    ["/tutor/12/Maths", "/class-12/maths"],
    ["/tutor/12/Maths/x", "/class-12/maths"],
    ["/highly-probable/12/Maths", "/class-12/maths"],
    ["/topic-mock/12/Maths/x", "/class-12/maths"],
    ["/mock-builder/12/Maths", "/class-12/maths"],
    ["/mentor/12/Maths", "/class-12/maths"],
    ["/ai-mentor/12/Maths", "/class-12/maths"],
    ["/topic-hub/12/Maths", "/class-12/maths/exam-trends"],
    ["/topic-hub/12/Maths/x", "/class-12/maths"],
    ["/practice/12/Science", "/class-12/science"],
    ["/practice/12/%3Cx%3E", "/class-12"],
    ["/practice/12/%E0%A4", "/class-12"],
  ])("%s -> %s", (from, to) => {
    expect(class12EquivalentPath(from)).toBe(to);
  });

  it.each([
    "/chapter-test/10/maths/x",
    "/practice/10/Maths",
    "/practice/9/Maths",
    "/practice/11/Maths",
    "/practice/120/Maths",
    "/practice/worksheets/ready",
    "/practice/worksheets",
    "/topic-hub/12",
    "/topic-hub/triangles",
    "/highly-probable",
    "/exam-trends",
    "/class-12/maths",
    "/x/practice/12/Maths",
    "/practice/12/Maths/extra/deep",
  ])("leaves %s alone", (p) => {
    expect(class12EquivalentPath(p)).toBeNull();
  });
});

function LocationProbe() {
  return <p data-testid="loc">{useLocation().pathname}</p>;
}
function renderAt(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <RouteCanonical />
      <Routes>
        <Route path="*" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("C12 S2 · the guard is live at the router root (RouteCanonical)", () => {
  it("a grade-12 Chapter Test address lands on Class 12", async () => {
    renderAt("/chapter-test/12/maths/c12-math-matrices");
    await waitFor(() => expect(screen.getByTestId("loc").textContent).toBe("/class-12/maths"));
  });

  it("control: the grade-10 address is untouched", async () => {
    renderAt("/chapter-test/10/maths/quadratic-equations");
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByTestId("loc").textContent).toBe("/chapter-test/10/maths/quadratic-equations");
  });
});
