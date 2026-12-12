// @vitest-environment node
/**
 * C12-Q34-FIGURE-1 - a Class 12 Test Series paper never prints a stem that points at a picture it does not show.
 * Trigger: TS12S-FM-01 Q34 (C12M-CBSECB-46) read "The shaded region in the graph ..." with no graph bound (the booklet's figure was
 * never cropped). Every row used by ANY Test Series paper (c12PaperIds.json) whose stem refers to a shown figure / graph / diagram /
 * shaded region must have a bound source figure (getClass12FiguresForQuestion), or be reworded to be self-contained.
 * "Draw / sketch / plot ..." stems (the student draws) and data words ("the figures for ...") are not references to a shown picture.
 */
import { describe, expect, it } from "vitest";
import paperIds from "./c12PaperIds.json";
import { class12MathsBank } from "../../data/questionBanks/class12/maths";
import { class12AppliedMathsBank } from "../../data/questionBanks/class12/applied-maths";
import { getClass12FiguresForQuestion } from "../../data/figures/class12MathsFigureVisuals";

export const SHOWN_PICTURE =
  /\b(shaded (region|area|part|portion)|in the (graph|figure|diagram|picture)|(graph|figure|diagram|picture)s? (shown|below|drawn|given|above)|(shown|given|drawn) in the (graph|figure|diagram)|as in the figure|following (graph|figure|diagram)|adjoining (graph|figure|diagram))\b/i;

describe("C12 Test Series: no figure-dependent stem without its figure", () => {
  const used = new Set<string>();
  for (const p of Object.values(paperIds as Record<string, { ids: string[] }>)) for (const id of p.ids) used.add(id);
  const rows = [...class12MathsBank, ...class12AppliedMathsBank].filter((q) => used.has(q.id));

  it("every row used in a paper exists in a Class 12 bank", () => {
    expect(rows.length).toBe(used.size);
  });

  it("a stem that refers to a shown graph / figure / diagram / shaded region has a bound figure", () => {
    const missing = rows
      .filter((q) => SHOWN_PICTURE.test(String(q.questionText ?? "")) && getClass12FiguresForQuestion(q.id).length === 0)
      .map((q) => q.id);
    expect(missing).toEqual([]);
  });

  it("control: the pattern catches the old Q34 wording and passes the new one", () => {
    expect(SHOWN_PICTURE.test("The shaded region in the graph represents the area bounded by the graph of f(x) = x² − 4")).toBe(true);
    expect(SHOWN_PICTURE.test("A region is bounded by the graph of f(x) = x² − 4, the lines x = −3, x = 3 and the x-axis. Find the area of this region.")).toBe(false);
    expect(SHOWN_PICTURE.test("Draw a rough sketch of the parabola y² = 16x.")).toBe(false);
    expect(SHOWN_PICTURE.test("The figures for a bank branch's new accounts are: Year : 2013")).toBe(false);
  });
});
