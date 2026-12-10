// src/services/gradedWhileAway.ts
//
// DURABLE-RESULTS-1 (owner request 10 Dec 2026) — "even if he can't get scores right away he can come back later and see
// his results." The page side of a paper that finished grading while no page was open.
//
//   1. IN FLIGHT. When a page sends a paper to be graded as a background job (with a record plan), it notes the paper here
//      (this device, text only: code, surface, title, when). When the page itself saves the result, the note goes.
//   2. FEED MI ONCE. The grading server saves such a paper into the student's account (server/grading/durableRecord.cjs)
//      with `miIntake: "pending"`. On the next app open — ANY device — `reconcileGradedWhileAway` feeds each of its
//      questions to Mistake Intelligence through the surface's OWN per-question path (recordWorksheetQuestion /
//      recordChapterTestQuestion / recordFullMockQuestion — the stable ids, so a repeat replaces and never adds), then
//      rewrites the record without the flag. A page that saved the grade itself wrote the record without it, so nothing
//      is fed twice.
//   3. RETURN NOTICE. What it found is told honestly on Home: "Your Maths · Mock #2 is graded — see results" for a paper
//      graded while away, "… is still being graded" for one sent from this device that has no grade yet. Nothing else.
//
// Never fabricates: a notice names only a record the student's account actually holds, or a paper this device sent.

import type { AuthUser } from "../context/AuthContext";
import { isFirestoreEnabled, withFirestore } from "./firestoreSdk";
import {
  isGradedPaperRecord,
  writeSessionRecord,
  type SessionPerQuestionPayload,
  type SessionRecord,
  type SessionSubject,
  type SessionSurface,
} from "./sessionRecords";
import type { PersistedWorksheetQuestion } from "./worksheetSessionStore";
import type { ServerMiIntake } from "./durableRecordPlan";
import type { GradingJobOptions } from "../ai/gradingJobs";

export type AwaySurface = Extract<SessionSurface, "worksheet" | "chapter-test" | "full-mock">;

export interface InFlightGrade {
  code: string;
  surface: AwaySurface;
  title: string;
  subject: SessionSubject;
  /** The chapter (Chapter Test link). */
  topicKey?: string;
  /** ms epoch the grade was sent. */
  sentAt: number;
}

export interface AwayNotice {
  code: string;
  surface: AwaySurface;
  title: string;
  /** graded: the whole paper was marked · partly: marked, some questions not graded · grading: still being graded. */
  state: "graded" | "partly" | "grading";
  href: string;
}

const KEY = "lazytopper.gradesInFlight.v1:";
const MAX_ENTRIES = 20;
/** A paper still un-graded this long after it was sent is no longer called "still being graded" (the job is over). */
export const STILL_GRADING_MS = 30 * 60 * 1000;
/** A note older than the job record's life (24 h) is dropped. */
const NOTE_TTL_MS = 24 * 60 * 60 * 1000;
/** Clock tolerance between this device and the server when matching a grade to the note. */
const SKEW_MS = 10 * 60 * 1000;

function cloudUid(user: AuthUser | null | undefined): string | null {
  const uid = user?.uid;
  return uid && !user?.isLocalSession && uid !== "anonymous" ? uid : null;
}

function isEntry(v: unknown): v is InFlightGrade {
  const e = v as InFlightGrade;
  return !!e && typeof e.code === "string" && typeof e.title === "string" && typeof e.sentAt === "number" &&
    (e.surface === "worksheet" || e.surface === "chapter-test" || e.surface === "full-mock");
}

export function readInFlight(uid: string): InFlightGrade[] {
  if (typeof window === "undefined" || !uid) return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY + uid) || "[]");
    return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
  } catch {
    return [];
  }
}
function writeInFlight(uid: string, list: InFlightGrade[]): void {
  if (typeof window === "undefined") return;
  try {
    if (list.length === 0) window.localStorage.removeItem(KEY + uid);
    else window.localStorage.setItem(KEY + uid, JSON.stringify(list.slice(-MAX_ENTRIES)));
  } catch {
    /* best-effort: the record itself is in the account either way */
  }
}

/** Should this grade carry a record plan? A signed-in student's FRESH background job only: never a resume (nothing is
 *  sent) and never a "grade the remaining N" subset (its rows are not the whole paper). PURE. */
export function durablePlanWanted(user: AuthUser | null | undefined, job: GradingJobOptions | undefined): boolean {
  return !!cloudUid(user) && !!job && !job.continueFrom && !job.resumeOnly;
}

/** A paper was sent to be graded as a background job (with a record plan). */
export function noteGradeSent(user: AuthUser | null | undefined, entry: Omit<InFlightGrade, "sentAt">, now = Date.now()): void {
  const uid = cloudUid(user);
  if (!uid) return;
  writeInFlight(uid, [...readInFlight(uid).filter((e) => e.code !== entry.code), { ...entry, sentAt: now }]);
}

/** The page saved this paper's result itself: no notice is needed. */
export function noteGradeSaved(user: AuthUser | null | undefined, code: string): void {
  const uid = cloudUid(user);
  if (!uid) return;
  const list = readInFlight(uid);
  if (list.some((e) => e.code === code)) writeInFlight(uid, list.filter((e) => e.code !== code));
}

function subjectLabel(s: SessionSubject): "Maths" | "Science" {
  return s === "science" ? "Science" : "Maths";
}

/** Where the paper's result opens — each surface's own existing `review=` entry. PURE. */
export function awayResultHref(e: { code: string; surface: AwaySurface; subject: SessionSubject; topicKey?: string; topicKeys?: string[] }): string {
  const subject = subjectLabel(e.subject);
  const code = encodeURIComponent(e.code);
  if (e.surface === "worksheet") return `/practice/worksheets?subject=${subject}&scope=full-subject&review=${code}`;
  if (e.surface === "full-mock") return `/full-mock/10/${subject}?review=${code}`;
  const chapter = e.topicKey || (e.topicKeys || []).find((k) => !!k && !k.startsWith("mixed:"));
  return chapter ? `/chapter-test/10/${subject}/${encodeURIComponent(chapter)}?review=${code}` : "/practice-hub";
}

/** The notice for a record the account holds (graded / partly) — null when it is not a graded paper. PURE. */
export function noticeForRecord(r: SessionRecord): AwayNotice | null {
  if (r.surface !== "worksheet" && r.surface !== "chapter-test" && r.surface !== "full-mock") return null;
  if (!isGradedPaperRecord(r)) return null;
  return {
    code: r.id,
    surface: r.surface,
    title: r.title,
    state: r.status === "graded" ? "graded" : "partly",
    href: awayResultHref({ code: r.id, surface: r.surface, subject: r.subject, topicKeys: r.topicKeys }),
  };
}

/** The sentence a notice shows. PURE. */
export function awayNoticeLine(n: Pick<AwayNotice, "title" | "state">): string {
  if (n.state === "graded") return `Your ${n.title} is graded — see results`;
  if (n.state === "partly") return `Your ${n.title} is marked (some questions still need grading) — see results`;
  return `Your ${n.title} is still being graded — check back in a few minutes`;
}

// ── the notices the Home pages read ────────────────────────────────────────────────────

let notices: AwayNotice[] = [];
const listeners = new Set<() => void>();
function setNotices(next: AwayNotice[]): void {
  notices = next;
  for (const l of Array.from(listeners)) l();
}
export function subscribeAwayNotices(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
export function getAwayNotices(): AwayNotice[] {
  return notices;
}
export function dismissAwayNotice(code: string): void {
  setNotices(notices.filter((n) => n.code !== code));
}

// ── MI intake for a record the server saved ───────────────────────────────────────────

type FeedOne = (user: AuthUser, worksheetId: string, q: PersistedWorksheetQuestion, g: ServerMiIntake["items"][number]["g"]) => Promise<unknown>;

async function feederFor(surface: AwaySurface): Promise<FeedOne> {
  if (surface === "worksheet") return (await import("./worksheetGradeService")).recordWorksheetQuestion as FeedOne;
  if (surface === "chapter-test") return (await import("./chapterTestGradeService")).recordChapterTestQuestion as FeedOne;
  return (await import("./fullMockGradeService")).recordFullMockQuestion as FeedOne;
}

/** Feed one server-saved paper to MI (the surface's own per-question path, in order), then clear its flag. */
export async function ingestServerRecord(user: AuthUser, record: SessionRecord, payload: SessionPerQuestionPayload | null): Promise<boolean> {
  const mi = payload?.miIntake;
  if (!mi || !Array.isArray(mi.items) || mi.surface !== record.surface || payload?.worksheetId !== record.worksheetId) return false;
  const feed = await feederFor(mi.surface);
  for (const { q, g } of mi.items) {
    // Sequential, like the services: recordMistake reads and writes the device-local dedup list.
    // eslint-disable-next-line no-await-in-loop
    await feed(user, mi.worksheetId, q as PersistedWorksheetQuestion, g);
  }
  const { miIntake: _done, ...rest } = record;
  void _done;
  delete (rest as { updatedAt?: unknown }).updatedAt;
  writeSessionRecord(user, rest as SessionRecord);
  return true;
}

let running: Promise<void> | null = null;

/**
 * On app open for a signed-in student: feed MI for every record the server saved while no page was open, and publish the
 * notices. Safe to call repeatedly (one run at a time). Never throws.
 */
export function reconcileGradedWhileAway(user: AuthUser | null | undefined, nowMs?: number): Promise<void> {
  const uid = cloudUid(user);
  if (!uid || !user || !isFirestoreEnabled()) return Promise.resolve();
  if (running) return running;
  running = (async () => {
    const found: AwayNotice[] = [];
    try {
      const snap = await withFirestore(({ fs, db }) =>
        fs.getDocs(fs.query(fs.collection(db, "sessionRecords", uid, "records"), fs.where("miIntake", "==", "pending"), fs.limit(20))),
      );
      // Offline the SDK may answer from its cache: only a server answer is acted on.
      if (!snap.metadata?.fromCache) {
        for (const d of snap.docs) {
          const record = d.data() as SessionRecord;
          if (!record || typeof record.id !== "string") continue;
          try {
            const pay = await withFirestore(({ fs, db }) =>
              fs.getDoc(fs.doc(db, "sessionRecords", uid, "perQuestion", record.perQuestionRef.replace(/[/.#$[\]\s]/g, "_"))),
            );
            const payload = pay.exists() ? (pay.data() as SessionPerQuestionPayload) : null;
            if (await ingestServerRecord(user, record, payload)) {
              const n = noticeForRecord(record);
              if (n) found.push(n);
            }
          } catch (error) {
            console.warn("[gradedWhileAway] could not feed a saved paper to Mistake Intelligence; will retry next open", error);
          }
        }
      }
    } catch (error) {
      console.warn("[gradedWhileAway] saved-paper check failed", error);
    }
    // Papers this device sent: graded since → notice (if not already found); still recent → "still being graded".
    const keep: InFlightGrade[] = [];
    const inFlight = readInFlight(uid);
    const now = inFlight.length > 0 ? nowMs ?? Date.now() : 0; // the clock is read only when there is a note to age
    for (const e of inFlight) {
      if (now - e.sentAt > NOTE_TTL_MS) continue;
      if (found.some((n) => n.code === e.code)) continue;
      let rec: SessionRecord | null = null;
      try {
        const snap = await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, "sessionRecords", uid, "records", e.code.replace(/[/.#$[\]\s]/g, "_"))));
        rec = snap.exists() && !snap.metadata?.fromCache ? (snap.data() as SessionRecord) : null;
      } catch {
        rec = null;
      }
      const graded = rec && rec.gradedAt >= e.sentAt - SKEW_MS ? noticeForRecord(rec) : null;
      if (graded) {
        found.push(graded);
        continue;
      }
      if (now - e.sentAt <= STILL_GRADING_MS) {
        keep.push(e);
        found.push({ code: e.code, surface: e.surface, title: e.title, state: "grading", href: awayResultHref(e) });
      }
    }
    if (inFlight.length > 0) writeInFlight(uid, keep);
    setNotices(found);
  })().finally(() => {
    running = null;
  });
  return running;
}

/** Test seam. */
export function __resetGradedWhileAwayForTests(): void {
  notices = [];
  listeners.clear();
  running = null;
}
