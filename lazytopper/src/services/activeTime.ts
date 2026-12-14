// src/services/activeTime.ts
//
// ME-PROGRESS-4 - HONEST study time. Nothing in the app measured how long a student worked, so Progress had no "study time". From now on the
// pages that run a graded session note ACTIVE time against the session's key, and the saved result record carries it (`durationSec`).
//   - ACTIVE, not elapsed: time counts only between interactions (pointer, key, scroll, touch) while the tab is visible. A gap longer than
//     IDLE_GAP_MS counts as idle - only IDLE_GAP_MS of it is kept - so a tab left open overnight, or a printed sheet written on paper
//     away from the screen, never inflates the figure. (Writing on paper is therefore NOT counted: only time on LazyTopper is.)
//   - CAPPED: one session never counts more than MAX_SESSION_SEC.
//   - NO ESTIMATES, NO BACKFILL: a record written before this, or by the grading server while the student was away, has no `durationSec`
//     and stays without one. Readers sum only what is recorded (see recordedStudySeconds).
export const MAX_SESSION_SEC = 3 * 60 * 60;
export const STORE_KEY = "lt.activeTime.v1";

export interface Clock { sec: number; last: number }
export type Store = Record<string, Clock>;

export function load(): Store {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(STORE_KEY) : null;
    const v = raw ? (JSON.parse(raw) as unknown) : null;
    return v && typeof v === "object" ? (v as Store) : {};
  } catch {
    return {};
  }
}

/** Whole seconds of active time recorded for `key`, or null when there is none (never 0 - "no time recorded" is not "0 minutes"). */
export function readActiveSeconds(key: string | null | undefined): number | null {
  if (!key) return null;
  const c = load()[key];
  if (!c) return null;
  const sec = Math.round(Math.min(MAX_SESSION_SEC, c.sec));
  return sec >= 1 ? sec : null;
}

/** The record with its recorded active time attached; the record untouched when none was recorded or it already carries one. */
export function withRecordedDuration<T extends { durationSec?: number }>(record: T, key: string | null | undefined): T {
  if (typeof record.durationSec === "number") return record;
  const sec = readActiveSeconds(key);
  return sec === null ? record : { ...record, durationSec: sec };
}

/** The clock key of a Quick Practice visit (its `startedAt`, the same value its record identity uses). */
export const quickPracticeActiveKey = (startedAt: number): string => `qpvisit:${startedAt}`;

