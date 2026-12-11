// C12-TRENDS-PAGE-1: guards for the Class 12 Maths Exam Trends data.
//
// The tier lists below are an INDEPENDENT transcription of the owner's 11 Dec 2026 ruling, not derived from the data
// file: asserting the data against itself would stay green while someone re-tiers a chapter.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  CLASS12_TRENDS_EXAM_COUNT,
  CLASS12_TRENDS_EXAM_YEARS,
  class12ExpectedMarks,
  class12MathTopicTrends,
  class12TopicTrendList,
  class12UnitMarks,
} from "./class12MathTopicTrends";
import { CLASS12_MATHS } from "../curriculum/class12Maths";
import { CLASS12_MATHS_BANNED_SUBTOPICS } from "../curriculum/class12MathsBanned";

const OWNER_TIERS: Record<string, string[]> = {
  "must-crack": [
    "Integrals",
    "Application of Derivatives",
    "Three Dimensional Geometry",
    "Continuity and Differentiability",
  ],
  "high-roi": [
    "Probability",
    "Vector Algebra",
    "Differential Equations",
    "Determinants",
    "Application of Integrals",
    "Linear Programming",
    "Relations and Functions",
    "Matrices",
  ],
  "good-to-do": ["Inverse Trigonometric Functions"],
};

const chapterByKey = new Map(CLASS12_MATHS.chapters.map((c) => [c.key, c]));

describe("class12MathTopicTrends - tiers (owner ruling 11 Dec 2026)", () => {
  it("each band holds exactly the owner's chapters (Matrices moved UP to High-ROI)", () => {
    for (const [tier, names] of Object.entries(OWNER_TIERS)) {
      const got = class12TopicTrendList.filter((t) => t.tier === tier).map((t) => t.name);
      expect([...got].sort()).toEqual([...names].sort());
    }
    expect(class12TopicTrendList).toHaveLength(13);
  });
});

describe("class12MathTopicTrends - registry alignment", () => {
  it("covers all 13 registry chapters, once each, with the registry title and unit", () => {
    expect(CLASS12_MATHS.chapters).toHaveLength(13);
    const keys = class12TopicTrendList.map((t) => t.topicKey);
    expect(new Set(keys).size).toBe(13);
    for (const c of CLASS12_MATHS.chapters) expect(keys).toContain(c.key);
    for (const t of class12TopicTrendList) {
      const ch = chapterByKey.get(t.topicKey)!;
      expect(ch, t.topicKey).toBeTruthy();
      expect(t.name).toBe(ch.title);
      expect(t.unit).toBe(ch.unit);
    }
  });

  it("every subtopic key is an in-syllabus registry subtopic of its chapter and none is banned", () => {
    for (const t of class12TopicTrendList) {
      const inList = chapterByKey.get(t.topicKey)!.syllabus.in;
      for (const sub of Object.keys(t.conceptWeightage)) {
        expect(inList, `${t.name}: ${sub}`).toContain(sub);
        expect(CLASS12_MATHS_BANNED_SUBTOPICS).not.toContain(sub);
      }
      const sum = Object.values(t.conceptWeightage).reduce((a, b) => a + b, 0);
      expect(sum, t.name).toBe(100);
    }
  });
});

describe("class12MathTopicTrends - marks add up to CBSE's unit marks", () => {
  it("weightagePercent per unit x 80 / 100 equals the CBSE 2026-27 unit marks (WEIGHTAGE-1 rule)", () => {
    const units = Object.keys(class12UnitMarks) as (keyof typeof class12UnitMarks)[];
    expect(units).toHaveLength(6);
    for (const u of units) {
      const pct = class12TopicTrendList.filter((t) => t.unit === u).reduce((a, t) => a + t.weightagePercent, 0);
      expect((pct * 80) / 100, `unit ${u}`).toBeCloseTo(class12UnitMarks[u].cbseMarks, 0);
    }
    const total = class12TopicTrendList.reduce((a, t) => a + t.weightagePercent, 0);
    expect(total).toBeGreaterThan(99.5);
    expect(total).toBeLessThan(100.5);
  });

  it("unit marks match the registry", () => {
    for (const u of CLASS12_MATHS.units) {
      expect(class12UnitMarks[u.unit as keyof typeof class12UnitMarks].cbseMarks).toBe(u.marks);
    }
  });

  it("class12ExpectedMarks is the unit-scaled share of 80", () => {
    expect(class12ExpectedMarks({ weightagePercent: 10 })).toBe(8);
    expect(class12ExpectedMarks({ weightagePercent: 10.75 })).toBe(8.6);
  });
});

describe("class12MathTopicTrends - evidence is what the 10-exam analysis supports", () => {
  it("the 10-exam basis (2016-2026, no exam in 2021) is what the page's evidence chip counts", () => {
    // Owner ruling 11 Dec 2026 (21:01): the "What this is built from" sentence and footnote are gone from the page and
    // from this file; the hero chip ("10 CBSE board exams, 2016 to 2026") carries the basis.
    expect(CLASS12_TRENDS_EXAM_COUNT).toBe(10);
    expect(CLASS12_TRENDS_EXAM_YEARS).toHaveLength(10);
    expect(CLASS12_TRENDS_EXAM_YEARS).not.toContain("2021" as never);
  });

  it("every chapter has a value for each of the 10 exams (null only where 2022 Term II did not assess it)", () => {
    for (const t of class12TopicTrendList) {
      expect(Object.keys(t.evidence.perYear).sort()).toEqual([...CLASS12_TRENDS_EXAM_YEARS].sort());
      for (const [y, v] of Object.entries(t.evidence.perYear)) {
        if (v === null) expect(y, t.name).toBe("2022");
        else expect(v).toBeGreaterThanOrEqual(0);
      }
      const [lo, hi] = t.evidence.singlePaperRange;
      expect(lo).toBeLessThanOrEqual(hi);
      expect(t.evidence.papersWith5PlusMarksPct).toBeGreaterThanOrEqual(0);
      expect(t.evidence.papersWith5PlusMarksPct).toBeLessThanOrEqual(100);
    }
  });

  it("10-exam averages and per-year values match the analysis for spot-checked chapters", () => {
    const t = class12MathTopicTrends.topics;
    expect(t["integrals"].evidence.avgMarks10y).toBeCloseTo(9.94, 2);
    expect(t["integrals"].evidence.perYear["2023"]).toBeCloseTo(11.07, 2);
    expect(t["application-of-integrals"].weightagePercent).toBe(6.0);
    expect(class12ExpectedMarks(t["application-of-integrals"])).toBe(4.8);
  });

  it("Probability carries the random-variable removal note and 2026's 7.6", () => {
    const p = class12MathTopicTrends.topics["probability"];
    expect(p.evidence.note).toMatch(/Random variable/);
    expect(p.evidence.note).toMatch(/2025-26/);
    expect(p.evidence.perYear["2026"]).toBeCloseTo(7.6, 1);
  });

  it("chapters with a bank-incomplete caveat, and Probability, never claim High evidence", () => {
    for (const k of ["inverse-trigonometric-functions", "continuity-and-differentiability", "application-of-integrals", "probability"]) {
      expect(class12MathTopicTrends.topics[k].evidence.confidence, k).toBe("medium");
    }
    // C12 S2 review (coordinator, 11 Dec 2026): the three bank notes were removed; each moved a chapter by under a
    // mark a paper and gave a student nothing to act on. Their evidence stays Medium (asserted above).
    for (const k of ["inverse-trigonometric-functions", "continuity-and-differentiability", "application-of-integrals"]) {
      expect(class12MathTopicTrends.topics[k].evidence.bankIncompleteNote, k).toBeUndefined();
    }
  });

  it("volatile is flagged wherever single papers swing by 8 marks or more", () => {
    for (const t of class12TopicTrendList) {
      const [lo, hi] = t.evidence.singlePaperRange;
      if (hi - lo >= 8) expect(t.volatile, t.name).toBe(true);
    }
  });

  it("no four-year wording, no difficulty distribution, no competency-based share", () => {
    expect(class12MathTopicTrends.difficultyDistributionPercent).toBeNull();
    const src = readFileSync(resolve(__dirname, "class12MathTopicTrends.ts"), "utf8");
    expect(src).not.toMatch(/competency-based share:|competencyShare|competencyPercent/);
    const all = JSON.stringify(class12MathTopicTrends);
    expect(all).not.toMatch(/four exam years|21 (real )?(main )?(CBSE )?(board )?papers|Older papers/);
  });
});

describe("C12 parity · every chapter has one short Class 10-style description line", () => {
  it("present, one sentence, short, and not the paper-pattern summary", () => {
    for (const t of Object.values(class12MathTopicTrends.topics)) {
      expect(t.description, t.topicKey).toMatch(/^[A-Z].*\.$/);
      expect(t.description.length, t.topicKey).toBeLessThanOrEqual(120);
      expect(t.description, t.topicKey).not.toMatch(/current paper pattern|on average/);
    }
  });
});
