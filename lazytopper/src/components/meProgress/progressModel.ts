// src/components/meProgress/progressModel.ts
//
// ME-PROGRESS-2 - the PURE derivations behind Progress's summary card, score trend, chapter coverage and weekly effort.
// Every figure comes from a REAL saved record (the "My results" rows) or from the shared read model's chapter rungs; nothing
// here invents, projects or pads a number. A thin history gives fewer points, never made-up ones.
import { BOARD_CHAPTER_KEYS } from "../../config/syllabusUnits2026-27";
import { desktopTopicForWeakAreaKey } from "../../lib/desktop/topics";
import { boardChapterKey, type RungTrend } from "../../services/progressStore";
import type { SessionSubject } from "../../services/sessionRecords";
import type { MeResultRow } from "../meResults/meResultsModel";
import { recordNotAttemptedMarks } from "../results/scoreDelta";
import { BOARD_THEORY_TOTAL, BOARD_WINDOW, boardEstimate, fullTestScores, isMostlyNotAttempted } from "../../lib/fullmock/boardEstimate";

export type TestKind = "full-mock" | "chapter-test";

export interface TestPoint {
  id: string;
  kind: TestKind;
  /** ms epoch the paper was graded. */
  at: number;
  awarded: number;
  total: number;
  /** Whole-number percentage of the graded marks. */
  pct: number;
  /** ME-PROGRESS-3: most of the paper (more than half the marks) was not attempted - marked on the trend, known only when the record says so. */
  mostlyBlank?: boolean;
}

function isMostlyBlank(record: MeResultRow["record"]): boolean {
  const na = recordNotAttemptedMarks(record);
  return na !== null && record.marksTotal > 0 && na > record.marksTotal / 2;
}

/** Full papers and chapter tests of ONE paper, oldest first. A worksheet / Quick Practice / Answer Checker result is not a "test". */
export function testPointsFor(rows: readonly MeResultRow[], subject: SessionSubject): TestPoint[] {
  const out: TestPoint[] = [];
  for (const row of rows) {
    if (row.kind !== "full-mock" && row.kind !== "chapter-test") continue;
    if (!row.subjects.includes(subject)) continue;
    const { marksAwarded, marksTotal, gradedAt, id } = row.record;
    if (!(marksTotal > 0) || !Number.isFinite(marksAwarded) || !Number.isFinite(gradedAt)) continue;
    out.push({
      id,
      kind: row.kind,
      at: gradedAt,
      awarded: marksAwarded,
      total: marksTotal,
      pct: Math.round((marksAwarded / marksTotal) * 100),
      ...(isMostlyBlank(row.record) ? { mostlyBlank: true } : {}),
    });
  }
  return out.sort((a, b) => a.at - b.at);
}

export interface LastTest {
  test: TestPoint;
  /** Movement against the test before it OF THE SAME KIND; null when there is no earlier one. */
  change: { amount: number; unit: "marks" | "points"; direction: "up" | "down" | "same" } | null;
}

export function lastTestOf(points: readonly TestPoint[]): LastTest | null {
  const test = points[points.length - 1];
  if (!test) return null;
  let prev: TestPoint | undefined;
  for (let i = points.length - 2; i >= 0; i -= 1) {
    if (points[i].kind === test.kind) {
      prev = points[i];
      break;
    }
  }
  if (!prev) return { test, change: null };
  const sameTotal = prev.total === test.total;
  const raw = sameTotal ? test.awarded - prev.awarded : test.pct - prev.pct;
  const amount = Math.round(Math.abs(raw) * 10) / 10;
  return {
    test,
    change: { amount, unit: sameTotal ? "marks" : "points", direction: amount === 0 ? "same" : raw > 0 ? "up" : "down" },
  };
}

/* ----------------------------------------------------------- effort */

export interface Effort {
  days: number;
  tests: number;
  answers: number;
  /** Every question in a graded result of the span (any surface) - the "questions" stat. */
  questions: number;
  /** ME-PROGRESS-4 - ACTIVE seconds the span's records carry (`durationSec`). Only what was recorded: a record without one adds nothing. */
  studySeconds: number;
  /** Days of the span with at least one record that carries a recorded duration. 0 = no study time was recorded in the span. */
  recordedDays: number;
}

const DAY_MS = 86_400_000;
const istDay = (ms: number) => new Date(ms + 330 * 60_000).toISOString().slice(0, 10);

function effortBetween(rows: readonly MeResultRow[], from: number, to: number): Effort {
  const days = new Set<string>();
  const recorded = new Set<string>();
  let studySeconds = 0;
  let tests = 0;
  let answers = 0;
  let questions = 0;
  for (const row of rows) {
    const at = Number(row.record.gradedAt);
    if (!Number.isFinite(at) || at < from || at >= to) continue;
    days.add(istDay(at));
    const dur = Number((row.record as { durationSec?: unknown }).durationSec);
    if (Number.isFinite(dur) && dur > 0) {
      studySeconds += dur;
      recorded.add(istDay(at));
    }
    questions += Array.isArray(row.record.questionIds) ? row.record.questionIds.length : 0;
    if (row.kind === "full-mock" || row.kind === "chapter-test") tests += 1;
    if (row.kind === "check-improve" || row.kind === "important-questions") {
      answers += Array.isArray(row.record.questionIds) ? row.record.questionIds.length : 0;
    }
  }
  return { days: days.size, tests, answers, questions, studySeconds, recordedDays: recorded.size };
}

/** The last 7 days against the 7 before them, from graded records only. */
export function weeklyEffort(rows: readonly MeResultRow[], now: number): { thisWeek: Effort; lastWeek: Effort } {
  return {
    thisWeek: effortBetween(rows, now - 7 * DAY_MS, now + 1),
    lastWeek: effortBetween(rows, now - 14 * DAY_MS, now - 7 * DAY_MS),
  };
}

/* --------------------------------------------------------- coverage */

export interface CoverageRow {
  key: string;
  label: string;
  /** The chapter's practice slug (its tile opens that chapter's practice). */
  slug: string;
  practised: boolean;
  /** Whole-number % of ATTEMPTED marks secured; null when not practised. Not-attempted marks are never held against it. */
  pct: number | null;
  tone: "good" | "mid" | "low" | "none";
}

export function coverageFor(topics: readonly RungTrend[], paper: "Maths" | "Science"): CoverageRow[] {
  const rows: CoverageRow[] = [];
  for (const key of BOARD_CHAPTER_KEYS) {
    const meta = desktopTopicForWeakAreaKey(key);
    if (!meta || meta.subject !== paper) continue;
    let scored = 0;
    let available = 0;
    for (const rung of topics) {
      if (boardChapterKey(rung.key) !== key) continue;
      const a = Number(rung.marksAvailable) || 0;
      const notAttempted = Math.min(a, Number(rung.marksNotAttempted) || 0);
      scored += Number(rung.marksScored) || 0;
      available += a - notAttempted;
    }
    if (available > 0) {
      const pct = Math.max(0, Math.min(100, Math.round((scored / available) * 100)));
      rows.push({ key, label: meta.name, slug: meta.slug, practised: true, pct, tone: pct >= 70 ? "good" : pct >= 50 ? "mid" : "low" });
    } else {
      rows.push({ key, label: meta.name, slug: meta.slug, practised: false, pct: null, tone: "none" });
    }
  }
  // Practised first (weakest first, so the eye lands on what to work on), then the ones not practised.
  return rows.sort((a, b) => Number(b.practised) - Number(a.practised) || (a.pct ?? 0) - (b.pct ?? 0));
}

/* ------------------------------------------------------- daily bars */

/** ME-PROGRESS-3 - the three tones of a day's bar (owner colours): no study / light (1-9 questions) / active (10+). */
export type DayTone = "none" | "light" | "active";
export const DAY_TONE_COLOUR: Record<DayTone, string> = { none: "#dc2626", light: "#f59e0b", active: "#34b277" };
export const ACTIVE_DAY_QUESTIONS = 10;

export function dayTone(questions: number): DayTone {
  if (!(questions > 0)) return "none";
  return questions >= ACTIVE_DAY_QUESTIONS ? "active" : "light";
}

export interface DayBar {
  /** IST calendar day, YYYY-MM-DD. */
  day: string;
  /** Weekday initial, "M" / "T" / ... */
  label: string;
  questions: number;
  tone: DayTone;
}

const WEEKDAY_INITIAL = ["S", "M", "T", "W", "T", "F", "S"];

/** The last 7 IST days (today last): the questions in graded results of each day, from the saved records only. */
export function dailyQuestions(rows: readonly MeResultRow[], now: number): DayBar[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const at = Number(row.record.gradedAt);
    if (!Number.isFinite(at)) continue;
    const key = istDay(at);
    const n = Array.isArray(row.record.questionIds) ? row.record.questionIds.length : 0;
    counts.set(key, (counts.get(key) ?? 0) + n);
  }
  const out: DayBar[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const ms = now - i * DAY_MS;
    const day = istDay(ms);
    const questions = counts.get(day) ?? 0;
    out.push({ day, label: WEEKDAY_INITIAL[new Date(ms + 330 * 60_000).getUTCDay()], questions, tone: dayTone(questions) });
  }
  return out;
}

/** "2 days with no study this week" - null when every day had study. */
export function noStudyLine(bars: readonly DayBar[]): string | null {
  const n = bars.filter((b) => b.tone === "none").length;
  return n > 0 ? `${n} day${n === 1 ? "" : "s"} with no study this week` : null;
}

/* ----------------------------------------------------- board estimate */

export interface BoardPrediction {
  /** "ready" = the estimate; "locked" = fewer than 2 eligible full mocks; "off" = the kill switch hides it; "loading" = the saved results are still being read. */
  state: "ready" | "locked" | "off" | "loading";
  low: number;
  high: number;
  /** Full mocks the estimate used. */
  n: number;
  /** The newest fully graded full mock's score (any, even one the estimate skipped), or null. */
  lastMock: number | null;
  /** Mocks in the last window the estimate skipped (more than half left blank). */
  leftOut: number;
}

/** The ONE locked-estimate line (the page and the shared report both print it). Wording is the page's existing line, unchanged. */
export function boardEstimateLockedLine(_n?: number): string {
  return "1 more full mock unlocks your board estimate";
}

/** The Full Mock scorecard's OWN rules (lib/fullmock/boardEstimate): fully graded 80-mark full-syllabus papers of this paper,
 *  papers mostly left blank skipped, the last five, recent weighted more, at least two. */
export function boardPredictionFor(rows: readonly MeResultRow[], subject: SessionSubject, disabled: boolean): BoardPrediction {
  const none: BoardPrediction = { state: disabled ? "off" : "locked", low: 0, high: 0, n: 0, lastMock: null, leftOut: 0 };
  const records = rows.filter((r) => r.kind === "full-mock").map((r) => r.record);
  const scores = fullTestScores(records as never, subject);
  const lastMock = scores.length > 0 ? scores[scores.length - 1].score : null;
  if (disabled) return { ...none, lastMock };
  const eligible = scores.filter((s) => !isMostlyNotAttempted(s));
  const est = boardEstimate(eligible.map((s) => s.score));
  if (!est) return { ...none, lastMock };
  const leftOut = scores.slice(-BOARD_WINDOW).filter(isMostlyNotAttempted).length;
  return { state: "ready", low: est.low, high: est.high, n: est.n, lastMock, leftOut };
}

/** Where a 0-80 value sits on the bar, in percent. */
export const barPercent = (v: number): number => Math.max(0, Math.min(100, (v / BOARD_THEORY_TOTAL) * 100));

/* ------------------------------------------------- awaiting answer sheets */

export interface AwaitingCounts {
  total: number;
  worksheets: number;
  chapterTests: number;
  mocks: number;
  practiceSets: number;
}

/** The papers still waiting for an answer sheet (the Home strip's own read), counted per surface. */
export function awaitingCounts(papers: ReadonlyArray<{ surface: string }>): AwaitingCounts {
  const c: AwaitingCounts = { total: papers.length, worksheets: 0, chapterTests: 0, mocks: 0, practiceSets: 0 };
  for (const p of papers) {
    if (p.surface === "worksheet") c.worksheets += 1;
    else if (p.surface === "chapter-test") c.chapterTests += 1;
    else if (p.surface === "full-mock") c.mocks += 1;
    else if (p.surface === "quick-practice") c.practiceSets += 1;
  }
  return c;
}

/** "20 worksheets · 12 mocks · 5 practice sets" - only the parts above zero. */
export function awaitingParts(c: AwaitingCounts): string[] {
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const out: string[] = [];
  if (c.worksheets > 0) out.push(plural(c.worksheets, "worksheet", "worksheets"));
  if (c.chapterTests > 0) out.push(plural(c.chapterTests, "chapter test", "chapter tests"));
  if (c.mocks > 0) out.push(plural(c.mocks, "mock", "mocks"));
  if (c.practiceSets > 0) out.push(plural(c.practiceSets, "practice set", "practice sets"));
  return out;
}

/** "1.5 h" from recorded seconds; "<0.1 h" below six minutes. */
export function studyHoursText(seconds: number): string {
  const h = Math.round((seconds / 3600) * 10) / 10;
  return h < 0.1 ? "<0.1 h" : `${h} h`;
}
