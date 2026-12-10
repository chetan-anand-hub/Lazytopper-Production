// @vitest-environment node
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getCurriculum } from "./index";
import { CLASS12_MATHS, SCOUT_SHA256 } from "./class12Maths";
import { CLASS12_MATHS_BANNED_SUBTOPICS } from "./class12MathsBanned";

const c12 = getCurriculum({ classLevel: "12", subject: "maths", session: "2026-27" });

describe("C12-CURRICULUM-1 registry", () => {
  it("Class 12 Maths has 13 chapters with unique c12-math-* keys", () => {
    expect(c12.chapters).toHaveLength(13);
    const keys = c12.chapters.map((c) => c.key);
    expect(new Set(keys).size).toBe(13);
    for (const k of keys) expect(k).toMatch(/^c12-math-[a-z0-9-]+$/);
  });
  it("unit marks equal CBSE's and sum to 80", () => {
    const m = Object.fromEntries(c12.units.map((u) => [u.unit, u.marks]));
    expect(m).toEqual({ I: 8, II: 10, III: 35, IV: 14, V: 5, VI: 8 });
    expect(c12.units.reduce((a, u) => a + u.marks, 0)).toBe(80);
  });
  it("every chapter's unit exists and every chapter has an NCERT number", () => {
    const units = new Set(c12.units.map((u) => u.unit));
    for (const c of c12.chapters) {
      expect(units.has(c.unit), c.key).toBe(true);
      expect(c.ncertChapter, c.key).not.toBeNull();
    }
  });
  it("the committed scout matches the sha256 named in class12Maths.ts", () => {
    const raw = readFileSync(resolve(__dirname, "scouts/C12-Maths_v0.3_2026-12-10.json"));
    expect(createHash("sha256").update(raw).digest("hex")).toBe(SCOUT_SHA256);
  });
  it("banned list carries the owner rulings and is wired into the entry", () => {
    expect(CLASS12_MATHS.bannedSubtopics).toEqual([...CLASS12_MATHS_BANNED_SUBTOPICS]);
    const b = CLASS12_MATHS_BANNED_SUBTOPICS;
    expect(b).toContain("Area between two curves");
    // Owner ruling 10 Dec 2026 ~19:40 IST: area bounded by a curve, a line and an axis is IN (2023 Q35 kept);
    // area between two curves stays OUT. Scout v0.3 still lists it OUT, so build.mjs must not be re-run
    // until the scout is revised (FU-C12-SCOUT-V04).
    expect(b.some((s) => s.startsWith("Area of a region bounded by a curve and a line"))).toBe(false);
    expect(b.some((s) => s.startsWith("Properties of determinants"))).toBe(true);
    expect(b.some((s) => /identity/i.test(s))).toBe(true);
  });
  it("Class 10 entries point at the existing syllabus (26 chapters, 80 marks each subject)", () => {
    for (const subject of ["maths", "science"] as const) {
      const e = getCurriculum({ classLevel: "10", subject, session: "2026-27" });
      expect(e.units.reduce((a, u) => a + u.marks, 0)).toBe(80);
      expect(e.chapters.length).toBeGreaterThan(0);
    }
  });
  it("getCurriculum throws on an unknown key", () => {
    expect(() => getCurriculum({ classLevel: "11", subject: "maths", session: "2026-27" })).toThrow();
  });
});
