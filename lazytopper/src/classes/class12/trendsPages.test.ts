import { describe, expect, it } from "vitest";

import { CLASS_SUBJECTS, servesSurface } from "../registry";
import { CLASS12_TRENDS_PAGES } from "./trendsPages";

describe("C12 S2 · Exam Trends pages match the registry", () => {
  it("a subject lists exam-trends exactly when it has a trends page", () => {
    for (const s of CLASS_SUBJECTS) {
      expect(s.surfaces.includes("exam-trends"), s.slug).toBe(Boolean(CLASS12_TRENDS_PAGES[s.subject]));
    }
  });

  it("Maths serves exam-trends; Physics, Chemistry and Biology do not", () => {
    const by = Object.fromEntries(CLASS_SUBJECTS.map((s) => [s.subject, servesSurface(s, "exam-trends")]));
    expect(by).toEqual({ maths: true, physics: false, chemistry: false, biology: false });
  });
});
