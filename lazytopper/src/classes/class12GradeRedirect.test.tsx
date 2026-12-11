import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";

import RouteCanonical from "../components/seo/RouteCanonical";
import Class12App from "./class12/Class12App";
import { setMatchMediaMatches } from "../test/setup";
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
    ["/Chapter-Test/12/maths/x", "/class-12/maths"],
    ["/TOPIC-HUB/12/Maths", "/class-12/maths/exam-trends"],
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
    "/chapter-test/10/maths/12",
    "/practice/10/Maths/12",
    "/practice",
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
      <LocationProbe />
    </MemoryRouter>,
  );
}

/** Mirrors App.tsx MentorRedirect (`/topic-hub/${grade || "10"}/${subject || "Maths"}`), which
 *  src/class10Freeze/routes.freeze.test.tsx Part E pins on the REAL element (incl. /mentor/12/Maths -> /topic-hub/12/Maths). */
function MentorRedirectMirror() {
  const { grade, subject } = useParams();
  return <Navigate to={`/topic-hub/${grade || "10"}/${subject || "Maths"}`} replace />;
}
function renderMentorChain(url: string) {
  setMatchMediaMatches(true); // desktop: the page body only (App's DesktopShell owns the chrome)
  render(
    <MemoryRouter initialEntries={[url]}>
      <RouteCanonical />
      <Routes>
        <Route path="/mentor/:grade/:subject" element={<MentorRedirectMirror />} />
        <Route path="/class-12/*" element={<Class12App />} />
        <Route path="*" element={<p>other</p>} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe("C12 S2 · the guard is live at the router root (RouteCanonical)", () => {
  it("a grade-12 Chapter Test address lands on Class 12", async () => {
    renderAt("/chapter-test/12/maths/c12-math-matrices");
    await waitFor(() => expect(screen.getAllByTestId("loc")[0].textContent).toBe("/class-12/maths"));
  });

  it("control: the grade-10 address is untouched", async () => {
    renderAt("/chapter-test/10/maths/quadratic-equations");
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getAllByTestId("loc")[0].textContent).toBe("/chapter-test/10/maths/quadratic-equations");
  });
});

describe("C12 S2 · query strings never trigger the guard", () => {
  it("/practice/10/Maths?x=12 stays put", async () => {
    renderAt("/practice/10/Maths?x=12");
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getAllByTestId("loc")[0].textContent).toBe("/practice/10/Maths");
  });
  it("a case-variant family still redirects", async () => {
    renderAt("/Chapter-Test/12/maths/x");
    await waitFor(() => expect(screen.getAllByTestId("loc")[0].textContent).toBe("/class-12/maths"));
  });
});

describe("C12 S2 · /mentor/12/<subject> lands deterministically", () => {
  // Both redirects fire in one commit (the guard first, MentorRedirect's <Navigate> second, so the mentor hop wins),
  // then the guard sees /topic-hub/12/<subject> and sends it to Class 12, where Class12App settles the subject (Maths:
  // /class-12/maths/exam-trends -> the Standard paper's Exam Trends, owner ruling 11 Dec 2026).
  it.each([
    ["/mentor/12/Maths", "/class-12/maths/standard/exam-trends"],
    ["/mentor/12/X", "/class-12"],
  ])("%s -> %s", async (from, to) => {
    renderMentorChain(from);
    await waitFor(() => expect(screen.getByTestId("loc").textContent).toBe(to));
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.getByTestId("loc").textContent).toBe(to);
  });
});
