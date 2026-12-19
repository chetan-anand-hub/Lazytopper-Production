// TUTOR-VISUAL-1 V6 — the drawing geometry is exact and refuses what it cannot draw.
import { describe, expect, it } from "vitest";
import { buildDrawing } from "./drawGeometry";

describe("buildDrawing", () => {
  it("quadratic y = x^2 - 5x + 6: roots 2 and 3, vertex (2.5, -0.25) are stated and marked", () => {
    const d = buildDrawing({ kind: "graph", fns: [{ type: "quadratic", a: 1, b: -5, c: 6 }] })!;
    expect(d.facts).toContain("Roots (x-intercepts): x = 2 and x = 3");
    expect(d.facts).toContain("Vertex: (2.5, -0.25); y-intercept: 6");
    expect(d.prims.some((p) => p.t === "text" && p.s === "(2.5, -0.25)")).toBe(true);
  });
  it("SSS triangle 3-4-5: the right angle comes out at B", () => {
    const d = buildDrawing({ kind: "triangle", labels: ["A", "B", "C"], a: 4, b: 5, c: 3 })!;
    expect(d.facts[1]).toContain("∠B = 90°");
  });
  it("circle with tangents: each tangent = √(d² − r²)", () => {
    const d = buildDrawing({ kind: "circle", r: 5, center: "O", tangentFrom: { d: 13, label: "P", length: 12 } })!;
    expect(d.facts[1]).toContain("= 12");
  });
  it("factor tree re-checks the product", () => {
    expect(buildDrawing({ kind: "factorTree", n: 3825, steps: [{ prime: 3, rest: 1275 }, { prime: 3, rest: 425 }, { prime: 5, rest: 85 }, { prime: 5, rest: 17 }] })!.facts[0]).toBe("3825 = 3^2 × 5^2 × 17");
    expect(buildDrawing({ kind: "factorTree", n: 100, steps: [{ prime: 3, rest: 7 }] })).toBeNull();
  });
  it("ray diagram: concave mirror, real inverted magnified image", () => {
    const d = buildDrawing({ kind: "ray", element: "concave-mirror", f: 15, u: 25, h: 2, hGiven: false, atInfinity: false, v: -37.5, m: -1.5, real: true, erect: false })!;
    expect(d.facts).toContain("Image: real, inverted, magnified");
    expect(d.facts.some((f) => f.includes("not from the question"))).toBe(true);
  });
  it("circuit, histogram, ogive, AP line, heights and prism all build", () => {
    for (const s of [
      { kind: "circuit", arrangement: "series", resistors: [2, 4], req: 6, voltage: 6, current: 1, ammeter: true, voltmeter: true },
      { kind: "histogram", classes: [[0, 10], [10, 20]], freq: [5, 8] },
      { kind: "ogive", type: "less", classes: [[0, 10], [10, 20]], freq: [5, 8], cumulative: [5, 13] },
      { kind: "apLine", a: 3, d: 4, n: 4, terms: [3, 7, 11, 15] },
      { kind: "heights", view: "elevation", height: 50, distance: 86.6025, angle: 30, unit: "m" },
      { kind: "prism", apex: 60, incidence: 48, bands: ["red", "orange", "yellow", "green", "blue", "indigo", "violet"].map((name, i) => ({ name, n: 1.513 + i * 0.003, r1: 29.4 - i * 0.1, e: 40 + i * 0.3, deviation: 28 + i * 0.3 })) },
    ]) expect(buildDrawing(s), s.kind).not.toBeNull();
  });
  it("TUTOR-FIX-1219b: a ladder (slant 10 m at 60°) labels the slant and states sin = height / slant", () => {
    const d = buildDrawing({ kind: "heights", view: "elevation", height: 8.6603, distance: 5, angle: 60, slant: 10, unit: "m" })!;
    expect(d.prims.some((p) => p.t === "text" && p.s === "10 m")).toBe(true);
    expect(d.facts[0]).toBe("sin 60° = height / slant = 8.66 / 10");
  });
  it("junk or non-finite -> null (nothing drawn)", () => {
    expect(buildDrawing({ kind: "graph", fns: [{ type: "quadratic", a: 0, b: 1, c: 1 }] })).toBeNull();
    expect(buildDrawing({ kind: "nephron" })).toBeNull();
    expect(buildDrawing(null)).toBeNull();
  });
});
