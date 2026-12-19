/**
 * TS-STATE-COLOUR-1 (owner ruling 19 Dec 2026) - taken vs not taken, in colour AND words, on every Test Series tile and chapter row:
 * the Class 10 Practice-hub chooser (SeriesChooser) and the Class 12 picker (TestSeriesPaperPicker layout="tiles"). State comes only
 * from the student's records; signed out -> no state at all.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { paperStateOf, rowStateOf, stateClass, stateWords, tileStatusText } from "./paperState";
import TestSeriesPaperPicker from "./TestSeriesPaperPicker";
import { c12DifficultyKeyOf, c12SeriesItems } from "../../lib/testSeriesC12/c12SeriesModel";
import { C12_PAPER_DIFFICULTY } from "../../lib/testSeriesC12/c12Difficulty";
import type { SeriesProgress } from "../../lib/testSeries/testSeries";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe("paperState (pure)", () => {
  it("maps the record status to a state, a tile word and screen-reader words", () => {
    expect(paperStateOf(undefined)).toBe("new");
    expect(paperStateOf("not-started")).toBe("new");
    expect(paperStateOf("attempted")).toBe("prog");
    expect(paperStateOf("graded")).toBe("done");
    expect(stateClass("lt-tsc-tile", "new")).toBe("");
    expect(stateClass("lt-tsc-tile", "done")).toBe(" lt-tsc-tile--done");
    expect(tileStatusText("graded", { awarded: 62, total: 80 }, "New")).toBe("62/80");
    expect(tileStatusText("graded", null, "New")).toBe("Done");
    expect(tileStatusText("attempted", null, "New")).toBe("In progress");
    expect(tileStatusText("not-started", null, "Next")).toBe("Next");
    expect(stateWords("graded", { awarded: 14, total: 20 })).toBe("done, 14 of 20 marks");
    expect(stateWords("attempted", null)).toBe("in progress, awaiting marks");
    expect(stateWords(undefined, null)).toBe("not started");
  });
  it("a chapter row is done only when every paper is graded; any sitting -> in progress", () => {
    expect(rowStateOf(["graded", "graded", "graded"])).toBe("done");
    expect(rowStateOf(["graded", "not-started", "not-started"])).toBe("prog");
    expect(rowStateOf(["attempted", undefined])).toBe("prog");
    expect(rowStateOf([undefined, "not-started"])).toBe("new");
  });
});

function mountChem(progress: SeriesProgress | null) {
  const items = c12SeriesItems("chemistry");
  render(
    <MemoryRouter>
      <TestSeriesPaperPicker
        chapters={items.chapters}
        mocks={items.mocks}
        rounds={items.rounds}
        progress={progress}
        mocksPerSubject={items.mocks.length}
        subjects={["Chemistry"]}
        difficulty={C12_PAPER_DIFFICULTY}
        difficultyKeyOf={c12DifficultyKeyOf}
        memoryKey="t-chem"
        fullPaperMarks={70}
        layout="tiles"
        howHref="#how"
      />
    </MemoryRouter>,
  );
  return items;
}

describe("C12 tiles picker - colour + words from the student's records", () => {
  it("graded / in-progress / not started tiles and rows carry their class, word and aria-label", () => {
    const items = c12SeriesItems("chemistry");
    const byCode: SeriesProgress["byCode"] = {};
    for (const t of [...items.chapters, ...items.mocks]) byCode[t.code] = { status: "not-started", score: null };
    const ch1 = items.chapters.filter((c) => c.index === 1);
    const ch2 = items.chapters.filter((c) => c.index === 2);
    byCode[ch1[0].code] = { status: "graded", score: { awarded: 31, total: 40 } };
    byCode[ch1[1].code] = { status: "attempted", score: null };
    for (const c of ch2) byCode[c.code] = { status: "graded", score: { awarded: 35, total: 40 } };
    byCode[items.mocks[0].code] = { status: "graded", score: { awarded: 62, total: 70 } };
    // ch3 untouched; the "next test" seed opens ch1 (its paper 3 is the first not started)
    mountChem({ byCode, done: 0, total: 80, mockTrend: { Maths: [], Science: [] } });
    const p1 = screen.getByTestId("ts-pick-paper-1");
    expect(p1.className).toContain("lt-tsc-tile--done");
    expect(p1.textContent).toContain("31/40");
    expect(p1.getAttribute("aria-label")).toContain("done, 31 of 40 marks");
    const p2 = screen.getByTestId("ts-pick-paper-2");
    expect(p2.className).toContain("lt-tsc-tile--prog");
    expect(p2.textContent).toContain("In progress");
    const p3 = screen.getByTestId("ts-pick-paper-3");
    expect(p3.className).toBe("lt-tsc-tile");
    expect(p3.textContent).toContain("New");
    const row = (i: number) => screen.getByTestId(`ts-pick-chapter-${ch1[0].baseCode.replace(/01$/, String(i).padStart(2, "0"))}`);
    expect(row(1).className).toContain("lt-tsc-row--prog");
    expect(row(1).textContent).toContain("2 of 3 done");
    expect(row(2).className).toContain("lt-tsc-row--done");
    expect(row(2).getAttribute("aria-label")).toContain("done, 3 of 3 done");
    expect(row(3).className).toBe("lt-tsc-row");
    expect(row(3).textContent).toContain("Not started");
    fireEvent.click(screen.getByTestId("ts-pick-type-full"));
    const m1 = screen.getByTestId("ts-pick-mock-1");
    expect(m1.className).toContain("lt-tsc-tile--done");
    expect(m1.textContent).toContain("62/70");
    expect(screen.getByTestId("ts-pick-mock-2").textContent).toContain("Next");
  });

  it("signed out: no state classes, no status words (never invented progress)", () => {
    mountChem(null);
    for (const el of screen.getAllByTestId(/^ts-pick-(paper|chapter)-/)) expect(el.className).not.toMatch(/--(done|prog)/);
    // CHEM-PAPERS-1: with the Chemistry pins the tile also carries its difficulty label (c12PaperDifficulty), never a status word.
    expect(screen.getByTestId("ts-pick-paper-1").textContent).toMatch(/^1(Easier|Standard|Harder)?$/);
    expect(screen.getByTestId("ts-start").textContent).toBe(`Start ${c12SeriesItems("chemistry").chapters[0].label} · Paper 1 →`);
  });
});
