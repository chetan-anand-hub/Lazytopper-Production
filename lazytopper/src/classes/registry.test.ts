import { describe, expect, it } from "vitest";

import {
  CLASS_SUBJECTS,
  CLASS12_SURFACES,
  findSubject,
  servesSurface,
  switchTargetPath,
  visibleSubjects,
} from "./registry";

describe("C12 S1 · the class subject registry", () => {
  it("Class 12 shows PCMB in order: Maths live, Physics / Chemistry / Biology coming soon", () => {
    expect(visibleSubjects("12").map((s) => [s.slug, s.status])).toEqual([
      ["maths", "live"],
      ["physics", "coming-soon"],
      ["chemistry", "coming-soon"],
      ["biology", "coming-soon"],
    ]);
  });

  it("slugs, id prefixes and topicKey prefixes are unique, and topicKey prefixes cannot collide with a Class 10 slug", () => {
    for (const key of ["slug", "idPrefix", "topicKeyPrefix"] as const) {
      const vals = CLASS_SUBJECTS.map((s) => s[key]);
      expect(new Set(vals).size, key).toBe(vals.length);
    }
    for (const s of CLASS_SUBJECTS) expect(s.topicKeyPrefix.startsWith("c12-")).toBe(true);
  });

  it("a coming-soon subject serves no surface, even one listed", () => {
    for (const s of CLASS_SUBJECTS.filter((e) => e.status !== "live")) {
      expect(s.surfaces).toEqual([]);
      for (const k of Object.keys(CLASS12_SURFACES)) expect(servesSurface(s, k)).toBe(false);
      expect(servesSurface({ ...s, surfaces: ["exam-trends"] }, "exam-trends")).toBe(false);
    }
  });

  it("findSubject resolves only visible registry slugs", () => {
    expect(findSubject("12", "maths")?.subject).toBe("maths");
    expect(findSubject("12", "physics")?.status).toBe("coming-soon");
    for (const bad of [undefined, "", "Maths", "english", "..", "maths/x"]) expect(findSubject("12", bad)).toBeNull();
    const hidden = { ...CLASS_SUBJECTS[0], status: "hidden" as const };
    expect(visibleSubjects("12").includes(hidden)).toBe(false);
  });

  it("the switcher keeps the surface only where the target serves it", () => {
    const maths = { ...findSubject("12", "maths")!, surfaces: ["exam-trends"] as const };
    const physics = findSubject("12", "physics")!;
    expect(switchTargetPath(maths, "exam-trends")).toBe("/class-12/maths/exam-trends");
    expect(switchTargetPath(maths, undefined)).toBe("/class-12/maths");
    expect(switchTargetPath(maths, "nope")).toBe("/class-12/maths");
    expect(switchTargetPath(physics, "exam-trends")).toBe("/class-12/physics");
  });
});
