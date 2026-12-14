// ME-PROGRESS-2 - the summary / trend / coverage / effort derivations use real records only and never invent a point.
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { awaitingCounts, awaitingParts, boardPredictionFor, coverageFor, dayTone, lastTestOf, noStudyLine, testPointsFor, weeklyEffort } from "./progressModel";
import { ChapterCoverage, WeekEffort } from "./ProgressSections";
import { MemoryRouter } from "react-router-dom";
import type { MeResultRow } from "../meResults/meResultsModel";
import type { RungTrend } from "../../services/progressStore";

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 13, 6, 0, 0);

function row(id: string, kind: MeResultRow["kind"], awarded: number, total: number, ago: number, extra: Record<string, unknown> = {}): MeResultRow {
  return {
    kind,
    subjects: ["maths"],
    href: "/x",
    record: { id, surface: kind, subject: "maths", marksAwarded: awarded, marksTotal: total, gradedAt: NOW - ago * DAY, questionIds: ["a", "b"], ...extra },
  } as unknown as MeResultRow;
}

describe("progressModel", () => {
  const rows = [
    row("fm1", "full-mock", 46, 80, 20),
    row("ct1", "chapter-test", 15, 20, 10),
    row("fm2", "full-mock", 52, 80, 2),
    row("ws1", "worksheet", 9, 10, 1),
    row("ci1", "check-improve", 3, 4, 1),
  ];

  it("charts only full papers and chapter tests of the chosen paper, oldest first", () => {
    const pts = testPointsFor(rows, "maths");
    expect(pts.map((p) => p.id)).toEqual(["fm1", "ct1", "fm2"]);
    expect(pts[2].pct).toBe(65);
    expect(testPointsFor(rows, "science")).toEqual([]);
  });

  it("the last test moves against the previous test of the SAME kind", () => {
    const last = lastTestOf(testPointsFor(rows, "maths"))!;
    expect(last.test.id).toBe("fm2");
    expect(last.change).toEqual({ amount: 6, unit: "marks", direction: "up" });
    expect(lastTestOf(testPointsFor(rows.slice(1, 2), "maths"))!.change).toBeNull();
    expect(lastTestOf([])).toBeNull();
  });

  it("effort counts days, tests and answers from the last 7 days against the 7 before", () => {
    const e = weeklyEffort(rows, NOW);
    expect(e.thisWeek).toEqual({ days: 2, tests: 1, answers: 2, questions: 6, studySeconds: 0, recordedDays: 0 });
    expect(e.lastWeek).toEqual({ days: 1, tests: 1, answers: 0, questions: 2, studySeconds: 0, recordedDays: 0 });
    expect(weeklyEffort([], NOW).thisWeek).toEqual({ days: 0, tests: 0, answers: 0, questions: 0, studySeconds: 0, recordedDays: 0 });
  });

  it("coverage lists every chapter of the paper; not-attempted marks are not held against a chapter", () => {
    const topics = [{ key: "triangles", label: "Triangles", marksScored: 4, marksAvailable: 10, marksNotAttempted: 2 }] as unknown as RungTrend[];
    const cov = coverageFor(topics, "Maths");
    expect(cov).toHaveLength(13);
    const tri = cov.find((c) => c.key === "triangles")!;
    expect(tri).toMatchObject({ practised: true, pct: 50, tone: "mid" });
    expect(cov.find((c) => c.key === "circles")).toMatchObject({ practised: false, pct: null, tone: "none" });
    expect(coverageFor(topics, "Science").some((c) => c.key === "triangles")).toBe(false);
  });
});

describe("board prediction (the Full Mock scorecard's own rules)", () => {
  const g = { status: "graded", worksheetId: "ws-x" };
  const fm = [row("fm1", "full-mock", 46, 80, 20, g), row("fm2", "full-mock", 52, 80, 2, g)];
  it("locks with fewer than 2 eligible full mocks and keeps the last mock", () => {
    expect(boardPredictionFor([], "maths", false)).toMatchObject({ state: "locked", lastMock: null });
    expect(boardPredictionFor(fm.slice(1), "maths", false)).toMatchObject({ state: "locked", lastMock: 52 });
  });
  it("is ready from 2, off when the kill switch is on, and ignores the other paper", () => {
    expect(boardPredictionFor(fm, "maths", false)).toMatchObject({ state: "ready", n: 2, lastMock: 52 });
    expect(boardPredictionFor(fm, "maths", true).state).toBe("off");
    expect(boardPredictionFor(fm, "science", false).state).toBe("locked");
  });
});

describe("week bars and the awaiting strip", () => {
  it("colours: 0 red, 1-9 amber, 10+ green", () => {
    expect([0, 1, 9, 10, 25].map(dayTone)).toEqual(["none", "light", "light", "active", "active"]);
  });
  it("names the days with no study", () => {
    const bar = (tone: "none" | "light" | "active") => ({ day: "d", label: "M", questions: 0, tone }) as never;
    expect(noStudyLine([bar("active")])).toBeNull();
    expect(noStudyLine([bar("none"), bar("active")])).toBe("1 day with no study this week");
    expect(noStudyLine([bar("none"), bar("none"), bar("light")])).toBe("2 days with no study this week");
  });
  it("counts waiting papers per surface", () => {
    const c = awaitingCounts([{ surface: "worksheet" }, { surface: "worksheet" }, { surface: "full-mock" }, { surface: "chapter-test" }]);
    expect(c).toMatchObject({ total: 4, worksheets: 2, mocks: 1, chapterTests: 1 });
    expect(awaitingParts(c).join("|")).toContain("2 worksheets");
  });
});

describe("ProgressSections", () => {
  it("shows honest empty states", () => {
    render(
      <MemoryRouter>
        <WeekEffort thisWeek={{ days: 0, tests: 0, answers: 0, questions: 0, studySeconds: 0, recordedDays: 0 }} lastWeek={{ days: 0, tests: 0, answers: 0, questions: 0, studySeconds: 0, recordedDays: 0 }} bars={[]} />
        <ChapterCoverage rows={coverageFor([], "Maths")} hrefFor={() => "/x"} state={{ back: "/me", backLabel: "Back to Progress" }} />
      </MemoryRouter>,
    );
    expect(screen.getByTestId("me-coverage-count").textContent).toBe("0 of 13 practised");
  });
});
