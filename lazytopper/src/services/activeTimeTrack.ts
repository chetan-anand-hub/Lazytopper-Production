// src/services/activeTimeTrack.ts - the WRITE side of active study time (loaded with the pages that run a session; see activeTime.ts).
import { MAX_SESSION_SEC, STORE_KEY, load, type Clock, type Store } from "./activeTime";

const IDLE_GAP_MS = 90_000;
const MAX_KEYS = 24;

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
