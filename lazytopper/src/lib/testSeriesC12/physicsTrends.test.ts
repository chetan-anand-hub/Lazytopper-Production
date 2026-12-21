// @vitest-environment node
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { buildPhysicsTrends } from "../../../scripts/c12phys/buildExamTrends";
import { class12PhysicsBank } from "../../data/questionBanks/class12/physics/index";
import { CLASS12_PHYSICS } from "../../curriculum/class12Physics";
import { CLASS12_PHYSICS_BANNED_SUBTOPICS } from "../../curriculum/class12PhysicsBanned";

/**
 * PHYS-LAUNCH-1 - the committed Physics Exam Trends data and chip tags are exactly what scripts/c12phys/buildExamTrends.ts computes
 * from the bank today (a bank change without a re-run fails here), and they obey the page's own rules.
 */
const LIB = resolve(__dirname);
const built = buildPhysicsTrends();
const trends = JSON.parse(readFileSync(join(LIB, "c12PhysTopicTrends.json"), "utf8"));
const tags = JSON.parse(readFileSync(join(LIB, "trendTags/physics.json"), "utf8"));

describe("PHYS-LAUNCH-1 · Physics trends are computed, not typed", () => {
  it("the committed JSON equals the script's output (re-run: npx tsx scripts/c12phys/buildExamTrends.ts)", () => {
    expect(JSON.parse(JSON.stringify(built.trends))).toEqual(trends);
    expect(JSON.parse(JSON.stringify(built.tags))).toEqual(tags);
  });

  it("14 chapters, in syllabus order, each band's chapters sum to the marks CBSE prints for the band", () => {
    const topics = Object.values(trends.topics) as Array<{ topicKey: string; unit: string; weightagePercent: number }>;
    expect(topics.map((t) => t.topicKey)).toEqual(CLASS12_PHYSICS.chapters.map((c) => c.key));
    for (const u of CLASS12_PHYSICS.units) {
      const sum = topics.filter((t) => t.unit === u.unit).reduce((s, t) => s + (t.weightagePercent / 100) * 70, 0);
      expect(Math.abs(sum - u.marks)).toBeLessThan(0.1);
    }
    expect(topics.reduce((s, t) => s + t.weightagePercent, 0)).toBeCloseTo(100, 0);
  });

  it("never names a sub-topic outside the 2026-27 syllabus; sub-topic shares sum to 100", () => {
    const banned = new Set<string>(CLASS12_PHYSICS_BANNED_SUBTOPICS);
    for (const t of Object.values(trends.topics) as Array<{ topicKey: string; conceptWeightage: Record<string, number> }>) {
      const inList = new Set(CLASS12_PHYSICS.chapters.find((c) => c.key === t.topicKey)!.syllabus.in);
      for (const name of Object.keys(t.conceptWeightage)) {
        expect(banned.has(name), name).toBe(false);
        expect(inList.has(name), name).toBe(true);
      }
      expect(Object.values(t.conceptWeightage).reduce((s, x) => s + x, 0)).toBe(100);
    }
  });

  it("8 board exams 2018-2026 (no 2021); 2022 is Term II (35 marks) and never in a per-exam average", () => {
    expect(trends.examYears).toEqual(["2018", "2019", "2020", "2022", "2023", "2024", "2025", "2026"]);
    for (const t of Object.values(trends.topics) as Array<{ evidence: { perYear: Record<string, number | null> } }>) expect(t.evidence.perYear["2022"]).toBeNull();
  });

  it("chip tags are Physics ids only, in the c12TrendTags row shape, with the stated reasons", () => {
    const rows = Object.entries(tags.rows) as Array<[string, [string[]] | [string[], string]]>;
    expect(rows.length).toBeGreaterThan(1000);
    for (const [id, row] of rows) {
      expect(id.startsWith("C12P-")).toBe(true);
      expect(row[0].length).toBeGreaterThan(0);
      if (row[1]) expect(row[1]).toMatch(/^(This question asked in .+ board papers|Top-10% sub-topic \(.+, ~[\d.]+ mk expected\) and in SQP (2025-26|2026-27)( & 2026-27)?)$/);
    }
    expect(rows.some(([, r]) => r[1])).toBe(true);
  });

  it("every current-pattern (2023-26) paper counted holds 65-70 raw in-syllabus marks (internal-choice alternatives counted once), independent of the builder", () => {
    // Own parse: every row printed in a Board paper's first set; rows sharing a base question number are alternatives (mean).
    const byPaper = new Map<string, Map<string, Map<string, number>>>();
    for (const r of class12PhysicsBank as unknown as Array<{ id: string; marks: number; sourcePaper?: string; alsoIn?: string[] }>) {
      for (const ref of [r.sourcePaper, ...(r.alsoIn ?? [])]) {
        const m = /^CBSE Board (\d{4}) \u00b7 55\/(\d+)\/1 \u00b7 Q(\d+)/.exec(ref ?? "");
        if (!m || Number(m[1]) < 2023) continue;
        const paper = `${m[1]} 55/${m[2]}/1`;
        const qs = byPaper.get(paper) ?? new Map<string, Map<string, number>>();
        const alts = qs.get(m[3]) ?? new Map<string, number>();
        alts.set(r.id, r.marks);
        qs.set(m[3], alts);
        byPaper.set(paper, qs);
      }
    }
    expect(byPaper.size).toBe(21);
    for (const [paper, qs] of byPaper) {
      let raw = 0;
      for (const alts of qs.values()) raw += [...alts.values()].reduce((s, x) => s + x, 0) / alts.size;
      expect(raw, paper).toBeLessThanOrEqual(70.0001);
      expect(raw, paper).toBeGreaterThanOrEqual(65);
    }
  });
});
