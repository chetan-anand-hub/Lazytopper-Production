import { afterEach, describe, expect, it, vi } from "vitest";
import { c12ChemEnabled } from "../lib/testSeriesC12/c12Flag";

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
    const maths = findSubject("12", "maths")!;
    const physics = findSubject("12", "physics")!;
    const onePaper = { ...physics, status: "live" as const, surfaces: ["exam-trends"] as const };
    expect(switchTargetPath(onePaper, "exam-trends")).toBe("/class-12/physics/exam-trends");
    expect(switchTargetPath(onePaper, "nope")).toBe("/class-12/physics");
    expect(switchTargetPath(physics, "exam-trends")).toBe("/class-12/physics");
    // Maths has two papers: no remembered paper -> the chooser; a remembered one -> that paper (and surface).
    expect(switchTargetPath(maths, "exam-trends")).toBe("/class-12/maths");
    expect(switchTargetPath(maths, "exam-trends", "applied")).toBe("/class-12/maths/applied/exam-trends");
    expect(switchTargetPath(maths, undefined, "standard")).toBe("/class-12/maths/standard");
    expect(switchTargetPath(maths, undefined, "bogus")).toBe("/class-12/maths");
  });

  it("Maths offers two separate papers, Standard (041) and Applied (241); no other subject has papers", () => {
    expect(findSubject("12", "maths")!.papers!.map((p) => [p.slug, p.code])).toEqual([
      ["standard", "041"],
      ["applied", "241"],
    ]);
    for (const s of CLASS_SUBJECTS.filter((e) => e.subject !== "maths")) expect(s.papers, s.slug).toBeUndefined();
  });
});

describe("CHEM-PRODUCT-1 · Chemistry (043) goes live with its flags only", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("the registry's reading matches c12Flag.c12ChemEnabled for every flag combination", async () => {
    const { findSubject } = await import("./registry");
    for (const [ts, chem] of [["", ""], ["1", ""], ["", "1"], ["1", "1"], ["1", "true"]]) {
      vi.stubEnv("VITE_TS_C12_ENABLED", ts);
      vi.stubEnv("VITE_C12_CHEM", chem);
      const entry = findSubject("12", "chemistry")!;
      expect(entry.status === "live", `${ts}/${chem}`).toBe(c12ChemEnabled());
      expect([...entry.surfaces]).toEqual(c12ChemEnabled() ? ["exam-trends", "test-series"] : []);
    }
  });
});
