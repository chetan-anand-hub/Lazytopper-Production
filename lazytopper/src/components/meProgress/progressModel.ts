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
}

const DAY_MS = 86_400_000;
const istDay = (ms: number) => new Date(ms + 330 * 60_000).toISOString().slice(0, 10);

function effortBetween(rows: readonly MeResultRow[], from: number, to: number): Effort {
  const days = new Set<string>();
  let tests = 0;
  let answers = 0;
  for (const row of rows) {
    const at = Number(row.record.gradedAt);
    if (!Number.isFinite(at) || at < from || at >= to) continue;
    days.add(istDay(at));
    if (row.kind === "full-mock" || row.kind === "chapter-test") tests += 1;
    if (row.kind === "check-improve" || row.kind === "important-questions") {
      answers += Array.isArray(row.record.questionIds) ? row.record.questionIds.length : 0;
    }
  }
  return { days: days.size, tests, answers };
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
      rows.push({ key, label: meta.name, practised: true, pct, tone: pct >= 70 ? "good" : pct >= 50 ? "mid" : "low" });
    } else {
      rows.push({ key, label: meta.name, practised: false, pct: null, tone: "none" });
    }
  }
  // Practised first (weakest first, so the eye lands on what to work on), then the ones not practised.
  return rows.sort((a, b) => Number(b.practised) - Number(a.practised) || (a.pct ?? 0) - (b.pct ?? 0));
}
