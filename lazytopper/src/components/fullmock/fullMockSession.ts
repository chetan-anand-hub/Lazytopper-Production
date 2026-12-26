// src/components/fullmock/fullMockSession.ts
//
// §8a INTERRUPTION-SAFETY — the device-local persistence that makes a 3-hour
// mobile mock survive calls, backgrounding, battery and back-swipes:
//
//   • TIMER = a persisted WALL-CLOCK deadline: `startedAt` + `durationMs` are
//     stored; remaining time is COMPUTED from Date.now() on every load/render.
//     Never a ticking counter that dies with the tab.
//   • ANSWERS autosave per interaction (the whole state re-persists — small).
//   • RESUME: an in-progress mock restores the SAME drawn paper, answers, flags,
//     clock and focus aggregates. A re-draw would be a fake resume — the paper is
//     persisted whole for exactly this reason.
//   • UPLOAD-LATER: after submit the state flips to "awaiting-upload" and KEEPS
//     the paper + frozen objective score, so the pending banner's "Upload now →"
//     can re-grade the ORIGINAL paper against the EXISTING record on this device.
//     (Cross-device / after eviction, the SAME paper is retrieved from the
//     server-side snapshot — services/fullMockPaperStore, closing
//     [FU-FM-CROSS-DEVICE-UPLOAD]; when even that is missing the re-open says
//     so plainly; we never fabricate a paper. Owner-ratified 2026-07-12.)
//
// localStorage only (keyed per uid + FM code), capped to the most recent few
// sessions — this is a device-local safety net, NOT the durable record store
// (sessionRecords is; nothing in THIS module reaches Firestore — the cross-
// device paper snapshot lives in services/fullMockPaperStore). Honest failure:
// any unreadable blob returns null and the caller offers the download path (§8a.4).

import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import type { SessionFocusAggregates } from "../../services/sessionRecords";
import type { ObjectiveScore } from "../../services/chapterTestGradeService";
import { isStoredGradingJob, type GradingJobStore, type StoredGradingJob } from "../../ai/gradingJobs";
import { recordsNamespaceOf, type RecordsNamespace } from "../../lib/testSeriesC12/c12RecordsNs";

export type FullMockSessionPhase = "taking" | "awaiting-upload";

export interface FullMockSessionState {
  /** The durable FM-{S}-{NN} code — the storage key and the record id. */
  code: string;
  name: string;
  subject: "Maths" | "Science" | "Chemistry" | "Physics" | "Biology"; // CHEM-PRODUCT-1: + a Class 12 Chemistry sitting; PHYS-PRODUCT-1: + Physics; BIO-PRODUCT-1: + Biology
  grade: string;
  /** The drawn paper, persisted WHOLE — resume restores the same questions. */
  paper: PersistedWorksheet;
  /** Wall-clock anchor: remaining = startedAt + durationMs − now. */
  startedAt: number;
  durationMs: number;
  answers: Record<number, string>;
  flags: number[];
  currentQNumber: number;
  /** §8b aggregates, carried across interruptions. */
  focus: SessionFocusAggregates;
  phase: FullMockSessionPhase;
  /** Frozen at submit (deterministic 0-or-full) so a later upload completes the
   *  score without re-scoring — the pick data is gone once the test closes. */
  objective?: ObjectiveScore | null;
  /** The draw's real mix — display only. */
  pyqCount?: number;
  freshCount?: number;
  /** AWAIT-1-PAPERS — a DOWNLOADED paper (sat on paper, Section A tapped in at upload): it has
   *  no in-app timer, so its `focus` is a placeholder that is never reported or recorded. */
  downloaded?: boolean;
  updatedAt: number;
  /** GRADING-JOBS-1 J2 (contract §11) — the background grade of this awaiting-upload mock,
   *  `{jobId, idempotencyKey, …}`, so a reload resumes the SAME job. Absent = none running. */
  gradingJob?: StoredGradingJob | null;
}

const KEY_PREFIX = "lazytopper.fm.session.v1";
// C12-TS-RUNNER-1: a Class 12 sitting (code `FM-C12S-01-S1`) is saved beside Class 10's, but every LIST read below is per class:
// a Class 10 page never offers a Class 12 sitting as "in progress" (and vice versa). Default "c10" = today's lists exactly.
/** Papers are ~50–100 KB; keep the safety net small and recent. */
const MAX_SESSIONS_PER_UID = 3;

function storageKey(uid: string, code: string): string {
  return `${KEY_PREFIX}.${uid}.${code}`;
}

function uidToken(uid: string | null | undefined): string {
  return uid && uid !== "anonymous" ? uid : "local";
}

function isSessionState(v: unknown): v is FullMockSessionState {
  if (!v || typeof v !== "object") return false;
  const s = v as Record<string, unknown>;
  return (
    typeof s.code === "string" &&
    typeof s.startedAt === "number" &&
    typeof s.durationMs === "number" &&
    !!s.paper &&
    typeof s.paper === "object" &&
    Array.isArray((s.paper as PersistedWorksheet).questions) &&
    (s.phase === "taking" || s.phase === "awaiting-upload")
  );
}

/** Persist (autosave) — best-effort; a quota miss never breaks the test, the
 *  wall-clock deadline still holds from the last good write. */
export function saveFullMockSession(uid: string | null | undefined, state: FullMockSessionState): void {
  if (typeof window === "undefined") return;
  const token = uidToken(uid);
  try {
    window.localStorage.setItem(
      storageKey(token, state.code),
      JSON.stringify({ ...state, updatedAt: Date.now() }),
    );
    evictOldest(token, recordsNamespaceOf(state.code));
  } catch {
    /* quota — best-effort */
  }
}

export function loadFullMockSession(
  uid: string | null | undefined,
  code: string,
): FullMockSessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey(uidToken(uid), code));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isSessionState(parsed) ? parsed : null;
  } catch {
    return null; // honest failure — the caller says so and offers the download path
  }
}

export function clearFullMockSession(uid: string | null | undefined, code: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(storageKey(uidToken(uid), code));
  } catch {
    /* best-effort */
  }
}

/**
 * J2 — the job store for ONE mock: its `gradingJob` field on the persisted awaiting-upload
 * session (the contract's "add jobId to the persisted awaiting-upload session"). A mock with no
 * saved session on this device holds nothing (the poll still runs; only a reload cannot resume).
 */
export function fullMockJobStore(uid: string | null | undefined, code: string): GradingJobStore {
  return {
    read() {
      const s = loadFullMockSession(uid, code);
      return s && isStoredGradingJob(s.gradingJob) ? s.gradingJob : null;
    },
    write(rec) {
      const s = loadFullMockSession(uid, code);
      if (s) saveFullMockSession(uid, { ...s, gradingJob: rec });
    },
    clear() {
      const s = loadFullMockSession(uid, code);
      if (s && s.gradingJob) saveFullMockSession(uid, { ...s, gradingJob: null });
    },
  };
}

/**
 * C12-RESUME-SCOPE-1 (live defect, 19 Dec 2026): a Class 12 paper page runs ONE paper, but every Class 12 sitting shares the "c12"
 * namespace - so the Chemistry FM-1 page auto-resumed (and graded) a Maths FM-02 sitting and offered it as "in progress". A Class 12
 * page passes its paper's worksheet-id prefix (`fm-c12c-01--`; the trailing `--` keeps paper 1 apart from paper 10); a sitting whose
 * paper does not carry it is not this page's. No prefix (every Class 10 page) = every sitting of the namespace, exactly as before.
 */
export function sessionIsOfPaper(s: Pick<FullMockSessionState, "paper">, paperPrefix?: string): boolean {
  if (!paperPrefix) return true;
  const wid = s.paper?.worksheetId;
  return typeof wid === "string" && wid.startsWith(paperPrefix);
}

/** All of this device's saved mock sessions for a uid (newest first). C12-RESUME-SCOPE-1: `paperPrefix` keeps only that paper's. */
export function listFullMockSessions(uid: string | null | undefined, ns: RecordsNamespace = "c10", paperPrefix?: string): FullMockSessionState[] {
  if (typeof window === "undefined") return [];
  const prefix = `${KEY_PREFIX}.${uidToken(uid)}.`;
  const out: FullMockSessionState[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(prefix)) continue;
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (isSessionState(parsed) && recordsNamespaceOf(parsed.code) === ns && sessionIsOfPaper(parsed, paperPrefix)) out.push(parsed);
      } catch {
        /* skip an unreadable blob */
      }
    }
  } catch {
    return [];
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt);
}

/** The IN-PROGRESS mock for a uid, if any — powers the resume card/strip. */
export function findInProgressSession(
  uid: string | null | undefined,
  /** MISSING-PAGE-1: codes the account holds as submitted (submittedSittingCodes) — never "in progress". */
  submitted?: ReadonlySet<string>,
  ns: RecordsNamespace = "c10",
  /** C12-RESUME-SCOPE-1: a Class 12 page's paper prefix - only THAT paper's sitting is "in progress" there. */
  paperPrefix?: string,
): FullMockSessionState | null {
  return listFullMockSessions(uid, ns, paperPrefix).find((s) => s.phase === "taking" && !submitted?.has(s.code)) ?? null;
}

/** Wall-clock remaining time — THE timer. ≤ 0 means the exam is over (the clock
 *  never paused while the tab was gone; that is the exam-hall rule). */
export function remainingMs(state: Pick<FullMockSessionState, "startedAt" | "durationMs">, now = Date.now()): number {
  return state.startedAt + state.durationMs - now;
}

/** mm:ss (or h:mm:ss over an hour) for the clock + the resume chip. */
export function formatRemaining(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

function evictOldest(token: string, ns: RecordsNamespace = "c10"): void {
  const all = listFullMockSessions(token, ns);
  for (const s of all.slice(MAX_SESSIONS_PER_UID)) {
    try {
      window.localStorage.removeItem(storageKey(token, s.code));
    } catch {
      /* best-effort */
    }
  }
}

/**
 * MISSING-PAGE-1 (live finding, #2009 test FM-M-07): a sitting whose tab closed right after submit can be left "taking" on this
 * device (a last autosave on pagehide), so the page showed "⏸ Mock #7 is in progress · 2:55:41 left — Resume" for a paper the account
 * already holds as SUBMITTED and graded. A record exists for a mock only once it was submitted, so a device "taking" sitting whose
 * code (and paper) the account's records hold is never offered as in progress. NOTHING is deleted here (the device copy still
 * carries the answers the submit used); it is only kept off the resume card. PURE apart from the device read.
 */
export function submittedSittingCodes(
  uid: string | null | undefined,
  records: ReadonlyArray<{ id: string; surface: string; worksheetId?: string }>,
  ns: RecordsNamespace = "c10",
): Set<string> {
  const held = new Map<string, string | undefined>();
  for (const r of records) if (r.surface === "full-mock") held.set(r.id, r.worksheetId);
  const out = new Set<string>();
  for (const s of listFullMockSessions(uid, ns)) {
    if (s.phase !== "taking" || !held.has(s.code)) continue;
    const wid = held.get(s.code);
    if (wid && s.paper?.worksheetId && wid !== s.paper.worksheetId) continue; // another paper under the code
    out.add(s.code);
  }
  return out;
}
