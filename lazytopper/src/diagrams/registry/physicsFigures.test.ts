// @vitest-environment node
/** PHYS-SOLUTION-FIGURES-1 - the geometry the ray drawings are built from obeys the laws they illustrate. */
import { describe, expect, it } from "vitest";
import { Fig, pt } from "./physicsFigures/draw";
import { FIELDS } from "./physicsFigures/fields";
import { PHYSICS_DRAWING_KEYS } from "./physicsFigures";
import { deviation, refract, trace, RAY } from "./physicsFigures/ray";
import { PHYSICS_SOLUTION_FIGURES } from "./physicsSolutionFigures";

const mk = (h: number, w?: number) => new Fig(h, "t", "d", w);

describe("Physics reference drawings - geometry", () => {
  it("refract() follows Snell's law and reflects totally beyond the critical angle", () => {
    const at = (deg: number, n1: number, n2: number) => refract(pt(Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)), pt(0, 1), n1, n2);
    const r = at(40, 1, 1.5);
    expect(Math.sin((r.r * Math.PI) / 180) * 1.5).toBeCloseTo(Math.sin((40 * Math.PI) / 180), 9);
    expect(r.d.x).toBeCloseTo(Math.sin((r.r * Math.PI) / 180), 9);
    expect(at(41, 1.5, 1).tir).toBe(false);
    expect(at(43, 1.5, 1).tir).toBe(true);
  });
  it("a slab sends the ray out parallel to itself", () => {
    const { pts, hits } = trace([{ v: [pt(0, 0), pt(500, 0), pt(500, 90), pt(0, 90)], n: 1.5 }], pt(100, -80), pt(1, 1));
    expect(hits).toHaveLength(2);
    const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
    expect((b.x - a.x) / (b.y - a.y)).toBeCloseTo(1, 9);
  });
  it("the deviation of a 60 degree prism (n = 1.5) is least where i = e", () => {
    const im = (Math.asin(0.75) * 180) / Math.PI;
    expect(deviation(im, 1.5)).toBeCloseTo(2 * im - 60, 9);
    expect(deviation(im - 3, 1.5)).toBeGreaterThan(deviation(im, 1.5));
    expect(deviation(im + 3, 1.5)).toBeGreaterThan(deviation(im, 1.5));
  });
  it("mirror images are at the row's distance, and the parallel ray (or its extension) passes through F", () => {
    // key, pole x, view units per cm, image distance in cm (+ in front, - behind the mirror)
    for (const [key, px, k, v] of [["convex-mirror-u15-f15", 150, 100 / 15, -7.5], ["lt-rop-049", 312, 5, -14.4], ["lt-rop-259", 372, 4.4, 72], ["lt-rop-262", 200, 4.6, -12], ["lt-rop-077", 220, 5, -9]] as const)
      expect((px - RAY[key](mk).at.I.x) / k, key).toBeCloseTo(v, 6);
    for (const key of Object.keys(RAY)) {
      const { F, crossing } = RAY[key](mk).at;
      if (F) expect(Math.abs(F.x - crossing.x), key).toBeLessThan(2.4); // inside the dot that marks F
    }
  });
  it("the charge leaves along v on the drawn helix, at the angle the row gives", () => {
    for (const [key, th] of [["helix-30", 30], ["helix-components", 55]] as const) {
      const { q, next, v } = FIELDS[key](mk).at;
      const a = (Math.atan2(q.y - next.y, next.x - q.x) * 180) / Math.PI;
      expect(Math.abs(a - th), key).toBeLessThan(1.5);
      expect((Math.atan2(q.y - v.y, v.x - q.x) * 180) / Math.PI, key).toBeCloseTo(th, 6);
    }
  });
  it("every drawing is bound and every bound drawing exists", () => {
    const used = new Set(PHYSICS_SOLUTION_FIGURES.map((b) => b.drawing));
    expect(PHYSICS_DRAWING_KEYS.filter((k) => !used.has(k))).toEqual([]);
    expect([...used].filter((k) => !PHYSICS_DRAWING_KEYS.includes(k))).toEqual([]);
  });
});
