// ME-PROGRESS-5 - the phone audit fixes: swipe rows keep their own height, day bars are proportional, coverage is a 2-column
// grid under 640px, the trend label clears the point, and the share copy names the window.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { PROGRESS_CSS, EasyMarks, WeekEffort, dayBarHeightPct, nowLabelY, DAY_BAR_STUB_PCT } from "./ProgressSections";
import ParentReportCard from "../parentReport/ParentReportCard";
import { boardEstimateLockedLine } from "./progressModel";
import { fullReportTitle, parentReportShareText, type ParentFullReport, type ParentReport } from "../parentReport/parentReportModel";

const mobileCss = (() => {
  const i = PROGRESS_CSS.indexOf("@media (max-width: 640px)");
  const j = PROGRESS_CSS.indexOf("@media (min-width: 641px)");
  return PROGRESS_CSS.slice(i, j);
})();

describe("phone layout CSS", () => {
  it("swipe rows, stacks and concept carousels use flex-start (no stretching to the tallest sibling)", () => {
    expect(mobileCss).toMatch(/\.lt-pr__rows, \.lt-pr__stack, \.lt-pr__concepts \{ align-items: flex-start; \}/);
    expect(mobileCss).toMatch(/\.lt-pr__concept \{ align-self: flex-start; \}/);
    // the filler rules live only in the >=641px block
    expect(mobileCss).not.toMatch(/> \* \{ flex: 1; \}/);
  });
  it("chapter coverage is a 2-column grid under 640px, tiles keep a 44px tap height", () => {
    expect(mobileCss).toMatch(/\.lt-pr__tiles \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
    expect(PROGRESS_CSS).toMatch(/\.lt-pr__covtile \{[^}]*min-height: 44px/);
  });
  it("in-text links are 44px tap targets", () => {
    expect(PROGRESS_CSS).toMatch(/\.lt-pr__inlink \{[^}]*min-height: 44px/);
  });
  it("the day-bar track has a fixed height", () => {
    expect(PROGRESS_CSS).toMatch(/\.lt-pr__daytrack \{ height: 80px/);
  });
});

describe("day bars", () => {
  it("height is proportional to the day's questions, with a visible stub for zero", () => {
    expect(dayBarHeightPct(20, 20)).toBe(100);
    expect(dayBarHeightPct(10, 20)).toBe(50);
    expect(dayBarHeightPct(0, 20)).toBe(DAY_BAR_STUB_PCT);
    expect(dayBarHeightPct(1, 100)).toBe(DAY_BAR_STUB_PCT);
    expect(DAY_BAR_STUB_PCT).toBeGreaterThan(0);
  });
  it("renders count, label, red stub and the no-study line", () => {
    const eff = { questions: 12, tests: 1, days: 1, studySeconds: 0, recordedDays: 0 } as never;
    const bars = [
      { day: "d1", label: "M", questions: 0, tone: "none" as const },
      { day: "d2", label: "T", questions: 10, tone: "active" as const },
    ];
    const html = renderToStaticMarkup(<WeekEffort thisWeek={eff} lastWeek={eff} bars={bars} />);
    expect(html).toContain('data-testid="me-day-d1"');
    expect(html).toContain("height:8%");
    expect(html).toContain("height:100%");
    expect(html).toContain("#dc2626");
    expect(html).toContain('lt-pr__daylabel">M<');
    expect(html).toContain("1 day with no study this week");
  });
});

describe("easy marks headline", () => {
  it("is '9 marks' with the split on its own line", () => {
    const plan = { path: null, included: [], marks: 0, fallbacks: [] } as never;
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <EasyMarks marks={9} calculation={5.5} silly={3.5} plan={plan} state={{} as never} />
      </MemoryRouter>,
    );
    expect(html).toContain('lt-pr__bignum2">9 marks</div>');
    expect(html).toContain("5.5 calculation · 3.5 silly");
  });
});

describe("trend 'now' label", () => {
  it("sits above a rising/single point, below a falling one, and flips at the chart edge", () => {
    expect(nowLabelY([{ y: 80 }])).toBeLessThan(80);
    expect(nowLabelY([{ y: 100 }, { y: 60 }])).toBeLessThan(60);
    expect(nowLabelY([{ y: 40 }, { y: 100 }])).toBeGreaterThan(100);
    expect(nowLabelY([{ y: 20 }])).toBeGreaterThan(20);
  });
});

describe("share copy names the window", () => {
  const full = (windowLabel: string): ParentFullReport => ({
    title: `Maths · ${windowLabel}`, windowLabel, estimate: null, lastMock: null, tests: [], fix: [], easyMarks: null, leftBlank: null, coverage: null,
    week: { questions: 0, tests: 0, days: 0, bars: [], noStudyDays: 0 },
  });
  const base = { firstName: null, weekLabel: "12 – 18 Oct 2026", state: "empty", answersMarked: 0, testsTaken: 0, marksLost: null, typeRows: [], chapters: [], wonBack: null, nextSteps: [] } as unknown as ParentReport;
  it.each(["this week", "last 2 weeks", "this month"])("full report for %s", (w) => {
    const html = renderToStaticMarkup(<ParentReportCard report={{ ...base, full: full(w) }} />);
    expect(html).toContain(`My progress ${w}`);
    expect(html).not.toContain("week in 20 seconds");
    expect(html).not.toContain("Weekly report");
  });
  it("names the student only when chosen", () => {
    expect(fullReportTitle("Aarav", "this month").en).toBe("Aarav’s progress this month");
  });
});

describe("shared report matches the page", () => {
  it("locked-estimate line comes from one helper", () => {
    expect(boardEstimateLockedLine(1)).toBe("1 more full mock unlocks your board estimate");
    const f = { title: "Maths · this month", windowLabel: "this month", estimateLockedLine: boardEstimateLockedLine(1), estimate: null, lastMock: null, tests: [], fix: [], easyMarks: null, leftBlank: null, coverage: null, week: { questions: 0, tests: 0, days: 0, bars: [], noStudyDays: 0 } } as ParentFullReport;
    const base = { firstName: null, weekLabel: "x", state: "empty", answersMarked: 0, testsTaken: 0, marksLost: null, typeRows: [], chapters: [], wonBack: null, nextSteps: [], full: f } as unknown as ParentReport;
    const html = renderToStaticMarkup(<ParentReportCard report={base} />);
    expect(html).toContain("1 more full mock unlocks your board estimate");
    expect(html).not.toContain("unlocks after 2 full mocks");
  });
  it("share text does not imply the link shows the report", () => {
    const t = parentReportShareText({ firstName: "Aarav", weekLabel: "x", state: "empty", full: { title: "Maths · this month" } as ParentFullReport });
    expect(t).toMatch(/^Aarav's LazyTopper progress report — Maths · this month\. LazyTopper: https?:/);
  });
});
