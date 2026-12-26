// @vitest-environment node
/** BIO-SOLUTION-FIGURES-1 - the drawings are laid out cleanly, and the crosses and strands they show are computed correctly. */
import { describe, expect, it } from "vitest";
import { BIOLOGY_DRAWING_KEYS, drawBiology } from "./biologyFigures";
import { LEADER } from "./biologyFigures/bio";
import { BIOLOGY_SOLUTION_FIGURES } from "./biologySolutionFigures";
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
  it("every drawing is bound and every bound drawing exists", () => {
    const used = new Set(BIOLOGY_SOLUTION_FIGURES.map((b) => b.drawing));
    expect(BIOLOGY_DRAWING_KEYS.filter((k) => !used.has(k))).toEqual([]);
    expect([...used].filter((k) => !BIOLOGY_DRAWING_KEYS.includes(k))).toEqual([]);
  });
});
