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
const IDLE_GAP_MS = 90_000;
export const MAX_SESSION_SEC = 3 * 60 * 60;
const STORE_KEY = "lt.activeTime.v1";
const MAX_KEYS = 24;

interface Clock { sec: number; last: number }
type Store = Record<string, Clock>;

function load(): Store {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(STORE_KEY) : null;
    const v = raw ? (JSON.parse(raw) as unknown) : null;
    return v && typeof v === "object" ? (v as Store) : {};
  } catch {
    return {};
  }
}
function save(s: Store): void {
  try {
    const keys = Object.keys(s);
    if (keys.length > MAX_KEYS) {
      keys.sort((a, b) => (s[a].last ?? 0) - (s[b].last ?? 0)).slice(0, keys.length - MAX_KEYS).forEach((k) => delete s[k]);
    }
    window.localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: the session simply has no recorded time */
  }
}

/** Pure: the clock after an interaction at `now`. The gap since the last one counts up to IDLE_GAP_MS; the total is capped. */
export function tickClock(c: Clock | undefined, now: number): Clock {
  if (!c) return { sec: 0, last: now };
  const gap = Math.max(0, now - c.last);
  const sec = Math.min(MAX_SESSION_SEC, c.sec + Math.min(gap, IDLE_GAP_MS) / 1000);
  return { sec, last: now };
}

/** Note one interaction on `key` (also starts it). */
export function noteActive(key: string, now: number = Date.now()): void {
  if (!key) return;
  const s = load();
  s[key] = tickClock(s[key], now);
  save(s);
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

/** Sum of the RECORDED durations (seconds) - records without one add nothing and are never estimated. */
export function recordedStudySeconds(records: ReadonlyArray<{ durationSec?: number }>): number | null {
  let total = 0;
  let any = false;
  for (const r of records) {
    if (typeof r.durationSec === "number" && r.durationSec > 0) {
      total += Math.min(MAX_SESSION_SEC, r.durationSec);
      any = true;
    }
  }
  return any ? total : null;
}

/** The clock key of a Quick Practice visit (its `startedAt`, the same value its record identity uses). */
export const quickPracticeActiveKey = (startedAt: number): string => `qpvisit:${startedAt}`;

const EVENTS = ["pointerdown", "keydown", "scroll", "touchstart", "input"] as const;

/** Start noting active time for `key` while this page is open and visible. Returns the stop function. */
export function startActiveTracking(key: string, now: () => number = Date.now): () => void {
  if (!key || typeof window === "undefined") return () => undefined;
  let lastNoted = 0;
  const onEvt = () => {
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    const t = now();
    if (t - lastNoted < 1000) return; // throttle: one write a second
    lastNoted = t;
    noteActive(key, t);
  };
  noteActive(key, now());
  EVENTS.forEach((e) => window.addEventListener(e, onEvt, { passive: true, capture: true }));
  return () => EVENTS.forEach((e) => window.removeEventListener(e, onEvt, { capture: true } as EventListenerOptions));
}
