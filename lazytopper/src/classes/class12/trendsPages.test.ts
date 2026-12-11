import { describe, expect, it } from "vitest";

import { CLASS_SUBJECTS, servesSurface } from "../registry";
import { CLASS12_TRENDS_PAGES, trendsKey } from "./trendsPages";

describe("C12 S2 · Exam Trends pages match the registry", () => {
  it("every trends page belongs to a live subject (and paper) that serves exam-trends", () => {
    for (const key of Object.keys(CLASS12_TRENDS_PAGES)) {
      const [subject, paper] = key.split("/");
      const entry = CLASS_SUBJECTS.find((s) => s.subject === subject)!;
      expect(entry, key).toBeTruthy();
      expect(servesSurface(entry, "exam-trends"), key).toBe(true);
      if (entry.papers) expect(entry.papers.map((p) => p.slug), key).toContain(paper);
      else expect(paper, key).toBeUndefined();
    }
  });

  it("Standard Mathematics has its dataset; Applied Mathematics does not yet (honest coming-soon); P/C/B serve none", () => {
    expect(Boolean(CLASS12_TRENDS_PAGES[trendsKey("maths", "standard")])).toBe(true);
    expect(Boolean(CLASS12_TRENDS_PAGES[trendsKey("maths", "applied")])).toBe(false);
    const by = Object.fromEntries(CLASS_SUBJECTS.map((s) => [s.subject, servesSurface(s, "exam-trends")]));
    expect(by).toEqual({ maths: true, physics: false, chemistry: false, biology: false });
  });
});
