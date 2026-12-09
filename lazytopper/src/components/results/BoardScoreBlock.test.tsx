// TS-BOARDSCORE-1 - the board view block renders exactly the view it is given (score line, chips oldest -> newest with the
// latest marked, change line, estimate + small print, or the one-more-test hint) and nothing it is not given.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import BoardScoreBlock from "./BoardScoreBlock";
import { buildBoardScoreView } from "../../lib/fullmock/boardEstimate";

const scores = (xs: number[]) => xs.map((score, i) => ({ id: `FM-M-0${i + 1}`, score, gradedAt: i + 1 }));
const viewOf = (xs: number[]) =>
  buildBoardScoreView({ paper: { awarded: xs[xs.length - 1], total: 80, pendingCount: 0 }, scores: scores(xs) })!;

afterEach(cleanup);

describe("BoardScoreBlock", () => {
  it("2+ tests: line, chips (latest marked), change, estimate and its small print", () => {
    render(<BoardScoreBlock view={viewOf([52, 58, 61])} />);
    expect(screen.getByText("You scored 61 / 80 on a full CBSE-pattern paper.")).toBeTruthy();
    const chips = screen.getAllByRole("listitem");
    expect(chips.map((c) => c.textContent)).toEqual(["52", "58", "61"]);
    expect(chips[2].getAttribute("aria-current")).toBe("true");
    expect(chips[0].getAttribute("aria-current")).toBeNull();
    expect(screen.getByText("Up 9 since your first full test")).toBeTruthy();
    expect(screen.getByText(/^Board estimate \(theory\): \d+–\d+ \/ 80$/)).toBeTruthy();
    expect(screen.getByText(/An estimate, not a promise/)).toBeTruthy();
    expect(screen.queryByText(/Take one more full test/)).toBeNull();
  });

  it("1 test: the line and the honest hint only - no chart, no estimate", () => {
    render(<BoardScoreBlock view={viewOf([52])} />);
    expect(screen.getByText("You scored 52 / 80 on a full CBSE-pattern paper.")).toBeTruthy();
    expect(screen.getByText("Take one more full test to see your board estimate.")).toBeTruthy();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.queryByText(/Board estimate \(theory\)/)).toBeNull();
  });

  it("no inline styles", () => {
    const { container } = render(<BoardScoreBlock view={viewOf([52, 58])} />);
    expect(container.querySelectorAll("[style]")).toHaveLength(0);
  });

  it("FM-CUSTOM-1: a custom paper's chip carries a 'C' marker + its label, the legend explains it, the estimate says it reads full-syllabus papers only", () => {
    const view = buildBoardScoreView({
      paper: { awarded: 61, total: 80, pendingCount: 0 },
      scores: [
        { id: "FM-M-01", score: 52, gradedAt: 1 },
        { id: "FM-M-02", score: 70, gradedAt: 2, custom: "Custom: 4 chapters" },
        { id: "FM-M-03", score: 61, gradedAt: 3 },
      ],
    })!;
    render(<BoardScoreBlock view={view} />);
    const chips = screen.getAllByRole("listitem");
    expect(chips.map((c) => c.textContent)).toEqual(["52", "70C", "61"]);
    const custom = screen.getByTestId("board-chip-custom");
    expect(custom.getAttribute("title")).toBe("Custom: 4 chapters");
    expect(custom.getAttribute("aria-label")).toBe("70, Custom: 4 chapters");
    expect(custom.className).toContain("lt-bsb__chip--custom");
    expect(screen.getByTestId("board-custom-legend").textContent).toBe("C = a custom paper (chosen chapters)");
    expect(screen.getByText(/chosen-chapter \(custom\) papers are not counted/)).toBeTruthy();
  });
});
