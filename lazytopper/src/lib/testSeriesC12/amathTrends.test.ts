// @vitest-environment node
import { describe, expect, it } from "vitest";

import { AMATH_UNITS, buildAmathTrends } from "../../../scripts/c12amath/buildExamTrends";
import { C12_AMATH_CHAPTERS } from "../../data/questionBanks/class12/applied-maths/chapters";
import trends from "./c12AmathTopicTrends.json";

type T = { topicKey: string; unit: string; weightagePercent: number; conceptWeightage: Record<string, number>; evidence: { perYear: Record<string, number>; term2_2022_of40: number | null } };
const topics = Object.values(trends.topics) as unknown as T[];

describe("C12-AMATH-TRENDS-1 · Applied Maths trends are computed, not typed", () => {
  it("the committed JSON equals the script's output (re-run: npx tsx scripts/c12amath/buildExamTrends.ts)", () => {
    expect(JSON.parse(JSON.stringify(buildAmathTrends()))).toEqual(trends);
  });

  it("all 23 chapters; each unit's chapters sum to CBSE's unit marks and the units to 80", () => {
    expect(topics.map((t) => t.topicKey)).toEqual(Object.keys(C12_AMATH_CHAPTERS));
    expect(topics).toHaveLength(23);
    expect(Object.values(AMATH_UNITS).reduce((s, u) => s + u.marks, 0)).toBe(80);
    for (const [unit, u] of Object.entries(AMATH_UNITS)) {
      const sum = topics.filter((t) => t.unit === unit).reduce((s, t) => s + t.weightagePercent * 0.8, 0);
      expect(Math.abs(sum - u.marks), unit).toBeLessThan(0.05);
    }
  });

  it("2022 is the 40-mark Term II paper: shown on its own, never in the per-exam figures", () => {
    expect(trends.examYears).toEqual(["2022", "2023", "2024", "2025", "2026"]);
    for (const t of topics) expect(t.evidence.perYear["2022"]).toBeNull();
    expect(topics.reduce((s, t) => s + (t.evidence.term2_2022_of40 ?? 0), 0)).toBeCloseTo(40, 0);
  });

  it("every paper's chapters sum to 80; sub-topics are syllabus sub-topics summing to 100", () => {
    for (const y of ["2023", "2024", "2025", "2026"]) expect(topics.reduce((s, t) => s + t.evidence.perYear[y], 0)).toBeCloseTo(80, 0);
    for (const t of topics) {
      for (const name of Object.keys(t.conceptWeightage)) expect(C12_AMATH_CHAPTERS[t.topicKey].subtopics).toContain(name);
      expect(Object.values(t.conceptWeightage).reduce((s, x) => s + x, 0)).toBe(100);
    }
  });
});
