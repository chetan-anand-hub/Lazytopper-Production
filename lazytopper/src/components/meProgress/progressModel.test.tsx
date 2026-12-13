// ME-PROGRESS-2 - the summary / trend / coverage / effort derivations use real records only and never invent a point.
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { coverageFor, lastTestOf, testPointsFor, weeklyEffort } from "./progressModel";
import { ChapterCoverage, ScoreTrend, SummaryCard, WeekEffort } from "./ProgressSections";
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
    expect(e.thisWeek).toEqual({ days: 2, tests: 1, answers: 2 });
    expect(e.lastWeek).toEqual({ days: 1, tests: 1, answers: 0 });
    expect(weeklyEffort([], NOW).thisWeek).toEqual({ days: 0, tests: 0, answers: 0 });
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

describe("ProgressSections", () => {
  it("shows honest empty states", () => {
    render(
      <>
        <SummaryCard paper="Maths" last={null} fixNext={[]} next={null} share={null} />
        <ScoreTrend paper="Maths" points={[]} />
        <WeekEffort thisWeek={{ days: 0, tests: 0, answers: 0 }} lastWeek={{ days: 0, tests: 0, answers: 0 }} />
        <ChapterCoverage paper="Maths" rows={coverageFor([], "Maths")} windowPhrase="the last month" />
      </>,
    );
    expect(screen.getByTestId("me-summary-empty").textContent).toContain("No graded Maths test yet");
    expect(screen.getByTestId("me-trend-empty")).toBeTruthy();
    expect(screen.getByTestId("me-coverage-count").textContent).toBe("0 of 13 practised");
  });

  it("draws the trend with a list fallback and names the last test's movement", () => {
    const pts = testPointsFor([row("fm1", "full-mock", 46, 80, 20), row("fm2", "full-mock", 52, 80, 2)], "maths");
    render(<ScoreTrend paper="Maths" points={pts} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain("57%, 65%");
  });
});
