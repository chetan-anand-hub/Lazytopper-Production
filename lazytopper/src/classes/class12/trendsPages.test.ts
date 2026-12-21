import { afterEach, describe, expect, it, vi } from "vitest";

import { CLASS_SUBJECTS, servesSurface } from "../registry";
import { CLASS12_TRENDS_PAGES, trendsKey } from "./trendsPages";

describe("C12 S2 · Exam Trends pages match the registry", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("every trends page belongs to a live subject (and paper) that serves exam-trends", () => {
    // CHIPS-2027-1: Chemistry's page is served only with its launch flags on (as the rest of Chemistry).
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    vi.stubEnv("VITE_C12_PHYS", "1");
    for (const key of Object.keys(CLASS12_TRENDS_PAGES)) {
      const [subject, paper] = key.split("/");
      const entry = CLASS_SUBJECTS.find((s) => s.subject === subject)!;
      expect(entry, key).toBeTruthy();
      expect(servesSurface(entry, "exam-trends"), key).toBe(true);
      if (entry.papers) expect(entry.papers.map((p) => p.slug), key).toContain(paper);
      else expect(paper, key).toBeUndefined();
    }
  });

  it("Standard Mathematics has its dataset; Applied Mathematics does not yet (honest coming-soon); Physics/Chemistry/Biology serve none while dark", () => {
    expect(Boolean(CLASS12_TRENDS_PAGES[trendsKey("maths", "standard")])).toBe(true);
    expect(Boolean(CLASS12_TRENDS_PAGES[trendsKey("maths", "applied")])).toBe(false);
    const by = Object.fromEntries(CLASS_SUBJECTS.map((s) => [s.subject, servesSurface(s, "exam-trends")]));
    expect(by).toEqual({ maths: true, physics: false, chemistry: false, biology: false });
  });

  it("CHIPS-2027-1: Chemistry has its dataset and serves exam-trends only with VITE_C12_CHEM=1 (and VITE_TS_C12_ENABLED=1)", () => {
    expect(Boolean(CLASS12_TRENDS_PAGES[trendsKey("chemistry")])).toBe(true);
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    const by = Object.fromEntries(CLASS_SUBJECTS.map((s) => [s.subject, servesSurface(s, "exam-trends")]));
    expect(by).toEqual({ maths: true, physics: false, chemistry: true, biology: false });
  });

  it("PHYS-LAUNCH-1: Physics has its dataset and serves exam-trends only with VITE_C12_PHYS=1 (and VITE_TS_C12_ENABLED=1)", () => {
    expect(Boolean(CLASS12_TRENDS_PAGES[trendsKey("physics")])).toBe(true);
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_PHYS", "1");
    const by = Object.fromEntries(CLASS_SUBJECTS.map((s) => [s.subject, servesSurface(s, "exam-trends")]));
    expect(by).toEqual({ maths: true, physics: true, chemistry: false, biology: false });
  });
});
