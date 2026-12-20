// @vitest-environment node
/**
 * SOLUTION-DIAGRAMS-1 — the diagram kit: deterministic output, exact geometry, and every Physics symbol renders.
 */
import { describe, expect, it } from "vitest";
import { SvgDoc, n } from "./svgDoc";
import { Plot, niceStep } from "./plot";
import { feasiblePolygon, lppCorners, parseConstraint, parsePoints, renderLpp, touchesBox } from "./lpp";
import { axisMark, bulb, cell, endOn, fieldCircle, fieldLine, key, meter, mirror, objectArrow, principalAxis, ray, resistor, thinLens, wire } from "./physics";

describe("svgDoc", () => {
  it("prints numbers with a fixed precision and never -0", () => {
    expect(n(1.005)).toBe("1");
    expect(n(-0.001)).toBe("0");
    expect(n(12.345)).toBe("12.35");
    expect(n(3)).toBe("3");
  });
  it("is deterministic and well-formed: width, height, viewBox, title; text is escaped", () => {
    const a = new SvgDoc(100, 50, "T <1>", "D & d").text({ x: 1, y: 2 }, "a<b").toString();
    const b = new SvgDoc(100, 50, "T <1>", "D & d").text({ x: 1, y: 2 }, "a<b").toString();
    expect(a).toBe(b);
    expect(a).toMatch(/<svg [^>]*width="100" height="50" viewBox="0 0 100 50"/);
    expect(a).toContain("<title>T &lt;1&gt;</title>");
    expect(a).toContain(">a&lt;b</text>");
    expect(a).not.toMatch(/<script|href=/);
  });
});

describe("plot", () => {
  it("maps world to view exactly (both ends of each axis)", () => {
    const p = new Plot({ x: [0, 10], y: [0, 5], w: 300, h: 200 }, "t", "d");
    const o = p.v({ x: 0, y: 0 });
    const xEnd = p.v({ x: 10, y: 0 });
    const yEnd = p.v({ x: 0, y: 5 });
    expect(xEnd.y).toBe(o.y);
    expect(yEnd.x).toBe(o.x);
    expect((xEnd.x - o.x) / 10).toBeCloseTo(p.sx, 9);
    expect((o.y - yEnd.y) / 5).toBeCloseTo(p.sy, 9);
  });
  it("clips a line to the frame at its true intercepts", () => {
    const p = new Plot({ x: [0, 11], y: [0, 16], w: 300, h: 200 }, "t", "d");
    expect(p.clipLine(1, 2, 10)).toEqual([{ x: 0, y: 5 }, { x: 10, y: 0 }]);
    expect(p.clipLine(1, 0, 2)).toEqual([{ x: 2, y: 0 }, { x: 2, y: 16 }]);
    expect(p.clipLine(1, 1, 100)).toBeNull();
  });
  it("picks a 1-2-5 tick step", () => {
    expect(niceStep(10)).toBe(2);
    expect(niceStep(160)).toBe(50);
    expect(niceStep(2.5)).toBe(0.5);
  });
});

describe("lpp", () => {
  it("parses the row's constraint forms (unicode signs, the x, y pair, decimals)", () => {
    expect(parseConstraint("x + 2y ≤ 10")).toEqual([{ a: 1, b: 2, op: "<=", c: 10 }]);
    expect(parseConstraint("3x − 2y ≤ 6")).toEqual([{ a: 3, b: -2, op: "<=", c: 6 }]);
    expect(parseConstraint("x − y ≥ −100")).toEqual([{ a: 1, b: -1, op: ">=", c: -100 }]);
    expect(parseConstraint("3x + 1.5y ≥ 270")).toEqual([{ a: 3, b: 1.5, op: ">=", c: 270 }]);
    expect(parseConstraint("x, y ≥ 0")).toEqual([{ a: 1, b: 0, op: ">=", c: 0 }, { a: 0, b: 1, op: ">=", c: 0 }]);
    expect(parseConstraint("Z = 3x + 2y")).toBeNull();
    expect(parseConstraint("x² + y ≤ 4")).toBeNull();
  });
  it("parses named points with fractions and negatives", () => {
    expect(parsePoints("C(30/13, 6/13) and (0, −3)")).toEqual([
      { label: "C", p: { x: 30 / 13, y: 6 / 13 } },
      { label: "", p: { x: 0, y: -3 } },
    ]);
  });
  it("computes the feasible polygon's corners exactly (NCERT Ex 12.1 Q5: O, (5, 0), (4, 3), (0, 5))", () => {
    const corners = lppCorners({ constraints: ["x + 2y ≤ 10", "3x + y ≤ 15", "x, y ≥ 0"] });
    const want = [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 4, y: 3 }, { x: 0, y: 5 }];
    expect(corners).toHaveLength(4);
    for (const w of want) expect(corners.some((c) => Math.abs(c.x - w.x) < 1e-9 && Math.abs(c.y - w.y) < 1e-9)).toBe(true);
  });
  it("detects an empty and an unbounded region (and renderLpp refuses both)", () => {
    const box = { x: [-1e6, 1e6] as [number, number], y: [-1e6, 1e6] as [number, number] };
    expect(feasiblePolygon([{ a: 1, b: 0, op: ">=", c: 5 }, { a: 1, b: 0, op: "<=", c: 2 }], box)).toEqual([]);
    const cs = [{ a: 2, b: 1, op: ">=" as const, c: 8 }, { a: 1, b: 0, op: ">=" as const, c: 0 }, { a: 0, b: 1, op: ">=" as const, c: 0 }];
    expect(touchesBox(feasiblePolygon(cs, box), cs, box)).toBe(true);
    const frame = { x: [0, 10] as [number, number], y: [0, 10] as [number, number], w: 200, h: 200 };
    expect(() => renderLpp({ constraints: ["2x + y ≥ 8", "x, y ≥ 0"], corners: [], frame, title: "t", desc: "d" })).toThrow(/unbounded/);
    expect(() => renderLpp({ constraints: ["x ≥ 5", "x ≤ 2", "y ≥ 0", "y ≤ 1"], corners: [], frame, title: "t", desc: "d" })).toThrow(/empty/);
    expect(() => renderLpp({ constraints: ["x² ≤ 5"], corners: [], frame, title: "t", desc: "d" })).toThrow(/cannot parse/);
  });
});

describe("physics symbols", () => {
  it("every symbol renders deterministically into one valid document", () => {
    const draw = () => {
      const d = new SvgDoc(400, 300, "kit sampler", "every physics symbol");
      principalAxis(d, 150, 10, 390);
      thinLens(d, { x: 200, y: 150 }, 60, "convex");
      thinLens(d, { x: 300, y: 150 }, 60, "concave");
      mirror(d, { x: 100, y: 150 }, 60, "concave");
      mirror(d, { x: 350, y: 150 }, 60, "convex");
      ray(d, [{ x: 20, y: 110 }, { x: 200, y: 110 }, { x: 260, y: 150 }]);
      ray(d, [{ x: 200, y: 110 }, { x: 140, y: 70 }], true);
      objectArrow(d, 60, 150, 110, "AB");
      objectArrow(d, 260, 150, 190, "A′B′", "real-image");
      axisMark(d, 150, 150, "F");
      wire(d, [{ x: 20, y: 260 }, { x: 380, y: 260 }]);
      cell(d, { x: 60, y: 260 });
      resistor(d, { x: 100, y: 260 }, { x: 160, y: 260 }, "R");
      meter(d, { x: 200, y: 260 }, "A");
      meter(d, { x: 240, y: 260 }, "V");
      key(d, { x: 280, y: 260 }, true);
      bulb(d, { x: 320, y: 260 });
      fieldLine(d, { x: 20, y: 20 }, { x: 120, y: 20 });
      fieldCircle(d, { x: 200, y: 40 }, 20, "ccw");
      endOn(d, { x: 200, y: 40 }, "out");
      endOn(d, { x: 260, y: 40 }, "in");
      return d.toString();
    };
    const svg = draw();
    expect(svg).toBe(draw());
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    expect(svg.match(/<polygon /g)?.length ?? 0).toBeGreaterThan(5); // arrowheads
    expect(svg).toContain(">A</text>");
    expect(svg).toContain(">V</text>");
    expect(svg).toContain('stroke-dasharray="5 4"'); // the virtual ray
  });
});
