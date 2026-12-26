// @vitest-environment node
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getCurriculum } from "./index";
import { CLASS12_MATHS, SCOUT_SHA256 } from "./class12Maths";
import { CLASS12_MATHS_BANNED_SUBTOPICS } from "./class12MathsBanned";
import { CLASS12_CHEMISTRY_BANNED_SUBTOPICS } from "./class12ChemistryBanned";
import { CLASS12_PHYSICS_PRINTED_UNITS } from "./class12Physics";
import { CLASS12_PHYSICS_BANNED_SUBTOPICS } from "./class12PhysicsBanned";
import { CLASS12_BIOLOGY_BANNED_SUBTOPICS } from "./class12BiologyBanned";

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
    // Owner ruling 11 Dec 2026 ~07:55 IST: one-substitution inverse-trig simplification, triangle-by-integration and differentiation of an
    // inverse-trig expression after a substitution are IN (own `in` subtopics); proofs and area between two curves stay OUT.
    const inOf = (key: string) => CLASS12_MATHS.chapters.find((c) => c.key === key)!.syllabus.in;
    expect(inOf("c12-math-inverse-trigonometric-functions").some((s) => s.startsWith("Simplifying an inverse trigonometric expression by one substitution"))).toBe(true);
    expect(inOf("c12-math-application-of-integrals").some((s) => s.startsWith("Area of a triangle formed by three lines"))).toBe(true);
    expect(inOf("c12-math-continuity-and-differentiability").some((s) => s.startsWith("Differentiating an inverse trigonometric expression after a substitution"))).toBe(true);
    for (const s of [...inOf("c12-math-inverse-trigonometric-functions"), ...inOf("c12-math-application-of-integrals"), ...inOf("c12-math-continuity-and-differentiability")]) {
      expect(b.includes(s), s).toBe(false);
    }
  });
  it("syllabus names carry proper notation, not ASCII shorthand (C12-NOTATION-CONVERT-2)", () => {
    const all = c12.chapters.flatMap((c) => c.syllabus.in);
    expect(all).toContain("Determinant up to 3 × 3, minors, cofactors");
    expect(all).toContain("The listed standard forms (x² ± a², √ forms, ax² + bx + c, (px + q)/…, √(a² ± x²) …)");
    for (const s of all) expect(s, s).not.toMatch(/\^|\bsqrt\b|\.\.\.|[0-9]x[0-9]/);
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

describe("CHEM-INFRA-1 registry: Class 12 Chemistry (043)", () => {
  const chem = getCurriculum({ classLevel: "12", subject: "chemistry", session: "2026-27" });
  it("10 chapters in plan order with c12-chem-* keys and NCERT numbers 1–10", () => {
    expect(chem.chapters.map((c) => c.key)).toEqual([
      "c12-chem-solutions", "c12-chem-electrochemistry", "c12-chem-chemical-kinetics", "c12-chem-d-and-f-block",
      "c12-chem-coordination-compounds", "c12-chem-haloalkanes-and-haloarenes", "c12-chem-alcohols-phenols-ethers",
      "c12-chem-aldehydes-ketones-carboxylic-acids", "c12-chem-amines", "c12-chem-biomolecules",
    ]);
    expect(chem.chapters.map((c) => c.ncertChapter)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
  it("unit marks equal the plan's and sum to 70; each chapter's unit exists", () => {
    expect(chem.units.map((u) => u.marks)).toEqual([7, 9, 7, 7, 7, 6, 6, 8, 6, 7]);
    expect(chem.units.reduce((a, u) => a + u.marks, 0)).toBe(70);
    const units = new Set(chem.units.map((u) => u.unit));
    for (const c of chem.chapters) expect(units.has(c.unit), c.key).toBe(true);
  });
  it("banned list is wired in, names every OUT chapter, and never bans an IN sub-topic", () => {
    expect(chem.bannedSubtopics).toEqual([...CLASS12_CHEMISTRY_BANNED_SUBTOPICS]);
    for (const out of ["Solid State", "Surface Chemistry", "General Principles and Processes of Isolation of Elements", "p-Block Elements", "Polymers", "Chemistry in Everyday Life"])
      expect(chem.bannedSubtopics).toContain(out);
    const ins = chem.chapters.flatMap((c) => c.syllabus.in);
    expect(new Set(ins).size).toBe(ins.length);
    for (const s of ins) expect(chem.bannedSubtopics.includes(s), s).toBe(false);
    expect(ins).toContain("Polyhalogen compounds");
  });
  it("Class 12 Maths is unchanged by the new entry", () => {
    expect(getCurriculum({ classLevel: "12", subject: "maths", session: "2026-27" })).toBe(CLASS12_MATHS);
  });
});

describe("PHYS-INFRA-1 registry: Class 12 Physics (042)", () => {
  const phys = getCurriculum({ classLevel: "12", subject: "physics", session: "2026-27" });
  it("14 chapters in NCERT order with c12-phys-* keys and NCERT numbers 1-14", () => {
    expect(phys.chapters.map((c) => c.key)).toEqual([
      "c12-phys-electric-charges-and-fields", "c12-phys-electrostatic-potential-and-capacitance", "c12-phys-current-electricity",
      "c12-phys-moving-charges-and-magnetism", "c12-phys-magnetism-and-matter", "c12-phys-electromagnetic-induction",
      "c12-phys-alternating-current", "c12-phys-electromagnetic-waves", "c12-phys-ray-optics", "c12-phys-wave-optics",
      "c12-phys-dual-nature", "c12-phys-atoms", "c12-phys-nuclei", "c12-phys-semiconductor-electronics",
    ]);
    expect(phys.chapters.map((c) => c.ncertChapter)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  });
  it("unit marks are the curriculum's five bands (p.12: 16/17/18/12/7 = 70); every chapter's band exists; nine printed units", () => {
    expect(phys.units.map((u) => [u.unit, u.marks])).toEqual([["I-II", 16], ["III-IV", 17], ["V-VI", 18], ["VII-VIII", 12], ["IX", 7]]);
    expect(phys.units.reduce((a, u) => a + u.marks, 0)).toBe(70);
    const units = new Set(phys.units.map((u) => u.unit));
    for (const c of phys.chapters) expect(units.has(c.unit), c.key).toBe(true);
    expect(CLASS12_PHYSICS_PRINTED_UNITS.map((u) => u.unit)).toEqual(["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"]);
    for (const u of CLASS12_PHYSICS_PRINTED_UNITS) expect(units.has(u.band), u.unit).toBe(true);
  });
  it("paper design is the SQP 2026-27 pattern: 16 + 5 + 7 + 2 + 3 questions, 70 marks", () => {
    const d = phys.paperDesign as { marks: number; sections: { count: number; marks: number }[] };
    expect(d.marks).toBe(70);
    expect(d.sections.map((s) => [s.count, s.marks])).toEqual([[16, 1], [5, 2], [7, 3], [2, 4], [3, 5]]);
    expect(d.sections.reduce((a, s) => a + s.count * s.marks, 0)).toBe(70);
  });
  it("banned list is wired in and never bans an IN sub-topic; IN sub-topics are unique", () => {
    expect(phys.bannedSubtopics).toEqual([...CLASS12_PHYSICS_BANNED_SUBTOPICS]);
    const ins = phys.chapters.flatMap((c) => c.syllabus.in);
    expect(new Set(ins).size).toBe(ins.length);
    for (const s of ins) expect(phys.bannedSubtopics.includes(s), s).toBe(false);
    for (const out of ["Potentiometer", "Logic gates", "Polarisation", "Radioactivity"]) expect(phys.bannedSubtopics).toContain(out);
  });
  it("Class 12 Maths and Chemistry are unchanged by the new entry", () => {
    expect(getCurriculum({ classLevel: "12", subject: "maths", session: "2026-27" })).toBe(CLASS12_MATHS);
    expect(getCurriculum({ classLevel: "12", subject: "chemistry", session: "2026-27" }).bannedSubtopics).toEqual([...CLASS12_CHEMISTRY_BANNED_SUBTOPICS]);
  });
});

describe("BIO-INFRA-1 registry: Class 12 Biology (044)", () => {
  const bio = getCurriculum({ classLevel: "12", subject: "biology", session: "2026-27" });
  it("13 chapters in NCERT order with unique c12-bio-* keys, in the syllabus's units", () => {
    expect(bio.chapters.map((c) => c.ncertChapter)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    expect(new Set(bio.chapters.map((c) => c.key)).size).toBe(13);
    for (const c of bio.chapters) expect(c.key).toMatch(/^c12-bio-[a-z-]+$/);
    expect(bio.chapters.map((c) => c.unit)).toEqual(["VI", "VI", "VI", "VII", "VII", "VII", "VIII", "VIII", "IX", "IX", "X", "X", "X"]);
  });
  it("unit marks are the curriculum's (p.9: 16/20/12/12/10 = 70); paper design 16 + 5 + 7 + 2 + 3 questions, 70 marks", () => {
    expect(bio.units.map((u) => [u.unit, u.marks])).toEqual([["VI", 16], ["VII", 20], ["VIII", 12], ["IX", 12], ["X", 10]]);
    const d = bio.paperDesign as { marks: number; sections: { count: number; marks: number }[] };
    expect(d.sections.map((s) => [s.count, s.marks])).toEqual([[16, 1], [5, 2], [7, 3], [2, 4], [3, 5]]);
    expect(d.sections.reduce((a, s) => a + s.count * s.marks, 0)).toBe(70);
  });
  it("Environmental Issues are banned; Evolution, sex determination and heredity are IN; no IN sub-topic is banned", () => {
    expect(bio.bannedSubtopics).toEqual([...CLASS12_BIOLOGY_BANNED_SUBTOPICS]);
    const ins = bio.chapters.flatMap((c) => c.syllabus.in);
    expect(new Set(ins).size).toBe(ins.length);
    for (const s of ins) expect(bio.bannedSubtopics.includes(s), s).toBe(false);
    for (const out of ["Environmental issues", "Ozone depletion in the stratosphere", "Reproduction in organisms", "Ecological succession"]) expect(bio.bannedSubtopics).toContain(out);
    for (const s of ["Origin of life", "Human evolution", "Sex determination in humans, birds and honey bee", "Mendelian inheritance"]) expect(ins).toContain(s);
  });
});
