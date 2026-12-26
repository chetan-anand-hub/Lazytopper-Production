// @vitest-environment node
/** BIO-SOLUTION-FIGURES-1 - the drawings are laid out cleanly, and the crosses and strands they show are computed correctly. */
import { describe, expect, it } from "vitest";
import { BIOLOGY_DRAWING_KEYS, drawBiology } from "./biologyFigures";
import { LEADER, complement } from "./biologyFigures/bio";
import { BAMHI, ECORI, digest } from "./biologyFigures/biotech";
import { SQUARES, gametesOf, punnettCells } from "./biologyFigures/genetics";
import { BACTERIA, SEALS, monotone } from "./biologyFigures/graphs";
import { BIOLOGY_HELP_FIGURES, BIOLOGY_SOLUTION_FIGURES } from "./biologySolutionFigures";
import { layoutProblems } from "./biologyLabelCheck";

describe("Biology reference drawings", () => {
  it("every label is inside the figure, no two labels overlap and no leader line crosses another label", () => {
    expect(BIOLOGY_DRAWING_KEYS.flatMap((k) => layoutProblems(drawBiology(k, "t", "d").toString(), LEADER).map((p) => `${k}: ${p}`))).toEqual([]);
  });
  it("CONTROL: the layout check sees an overlap, a label outside and a crossed label", () => {
    const text = (x: number, y: number, s: string) => `<text x="${x}" y="${y}" font-size="13" text-anchor="start" fill="#111">${s}</text>`;
    const svg = (body: string) => `<svg width="420" height="100">${body}</svg>`;
    expect(layoutProblems(svg(text(10, 40, "Nucellus") + text(40, 44, "Hilum")), LEADER).join()).toMatch(/overlaps/);
    expect(layoutProblems(svg(text(390, 40, "Nucellus")), LEADER).join()).toMatch(/outside/);
    expect(layoutProblems(svg(text(100, 40, "Nucellus") + `<line x1="90" y1="20" x2="140" y2="60" stroke="#555555" stroke-width="${LEADER}" stroke-linecap="round"/>`), LEADER).join()).toMatch(/crosses/);
  });
  it("Punnett cells are the genotypes the rows give", () => {
    const cells = (k: string) => punnettCells(gametesOf(SQUARES[k].side[1]), gametesOf(SQUARES[k].top[1])).map((r) => r.join(" "));
    // C12B-SQP-2026-27-24: "Rb -> RRBb, RRbb, RrBb, Rrbb (twice); rb -> RrBb, Rrbb, rrBb, rrbb (twice)".
    expect(cells("punnett-mice")).toEqual(["RRBb RRbb RrBb Rrbb", "RRBb RRbb RrBb Rrbb", "RrBb Rrbb rrBb rrbb", "RrBb Rrbb rrBb rrbb"]);
    expect(cells("punnett-maize")).toEqual(["PP Pp", "Pp pp"]);
    expect(cells("punnett-abo")).toEqual(["I^AI^B I^Ai", "I^Bi ii"]);
    expect(cells("punnett-achoo")).toEqual(["Aa aa", "Aa aa"]);
  });
  it("strands are complementary and the cuts leave the fragments the rows give", () => {
    // C12B-PYQ-2026-57-4-1-23 (coding -> template) and C12B-SQP-2025-26-31 (coding -> template), written base under base.
    expect(complement("ATGCATGCATAG")).toBe("TACGTACGTATC");
    expect(complement("TACGTACGTATG")).toBe("ATGCATGCATAC");
    expect(digest(ECORI)).toEqual({ left: ["G", "CTTAA"], right: ["AATTC", "G"], sticky: "AATT" });
    expect(digest(BAMHI)).toEqual({ left: ["G", "CCTAG"], right: ["GATCC", "G"], sticky: "GATC" });
  });
  it("each tRNA drawn pairs with its codon, antiparallel", () => {
    const pair: Record<string, string> = { A: "U", U: "A", G: "C", C: "G" };
    for (const [k, codon] of [["met", "AUG"], ["tyr", "UAC"], ["phe", "UUU"], ["arg", "AGA"]] as const) {
      const labels = drawBiology(`trna-${k}`, "t", "d").labels;
      expect(labels, k).toContain(codon);
      expect(labels, k).toContain([...codon].map((c) => pair[c]).join(""));
    }
  });
  it("the plotted curves pass through every value of the tables and do not overshoot them", () => {
    for (const data of [BACTERIA, SEALS]) {
      const [xs, ys] = [data.map((p) => p[0]), data.map((p) => p[1])];
      const fn = monotone(xs, ys);
      for (const [x, y] of data) expect(fn(x)).toBeCloseTo(y, 9);
      for (let i = 0; i <= 200; i++) {
        const v = fn(xs[0] + ((xs[xs.length - 1] - xs[0]) * i) / 200);
        expect(v).toBeGreaterThanOrEqual(Math.min(...ys) - 1e-9);
        expect(v).toBeLessThanOrEqual(Math.max(...ys) + 1e-9);
      }
    }
  });
  it("every drawing is bound and every bound drawing exists", () => {
    const used = new Set([...BIOLOGY_SOLUTION_FIGURES, ...BIOLOGY_HELP_FIGURES].map((b) => b.drawing));
    expect(BIOLOGY_DRAWING_KEYS.filter((k) => !used.has(k))).toEqual([]);
    expect([...used].filter((k) => !BIOLOGY_DRAWING_KEYS.includes(k))).toEqual([]);
  });
});
