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
  type SessionPerQuestionPayload,
  type SessionRecord,
  type SessionSubject,
  type SessionSurface,
} from "./sessionRecords";
import type { PersistedWorksheetQuestion } from "./worksheetSessionStore";
import type { ServerMiIntake } from "./durableRecordPlan";
import type { GradingJobOptions } from "../ai/gradingJobs";
import { getActiveProgressUser } from "./studentProgressStore";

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

// ── the notices the Home pages read — PER STUDENT (a shared family phone never shows A's paper to B) ──────────

/** The notices of ONE uid. A notice is only ever read for the uid it was found for. */
let noticeStore: { uid: string; list: AwayNotice[] } = { uid: "", list: [] };
const EMPTY: AwayNotice[] = [];
const listeners = new Set<() => void>();
function setNotices(uid: string, list: AwayNotice[]): void {
  noticeStore = { uid, list };
  for (const l of Array.from(listeners)) l();
}
export function subscribeAwayNotices(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
/** The notices for `uid` — never another student's. */
export function getAwayNotices(uid: string | null | undefined): AwayNotice[] {
  return uid && noticeStore.uid === uid ? noticeStore.list : EMPTY;
}
export function dismissAwayNotice(code: string): void {
  setNotices(noticeStore.uid, noticeStore.list.filter((n) => n.code !== code));
}
/** The signed-in student changed (sign-out, another account): drop every notice and stop any intake still running. */
export function clearGradedWhileAway(): void {
  generation += 1;
  setNotices("", []);
}

// ── MI intake: exactly ONE reader feeds a server-saved grade (the CLAIM) ────────────────

const recordPath = (uid: string, code: string) => ["sessionRecords", uid, "records", code.replace(/[/.#$[\]\s]/g, "_")] as const;

/** Who is claiming: the app-open check (claims only what it found "pending"), or the page that sent the grade — with its
 *  plan's key, or `null` when it RESUMED the job after a reload (it no longer holds the key). */
export type MiClaimant = "app-open" | { pageKey: string | null };

/**
 * CLAIM the MI intake of a grade the server may have saved — a Firestore TRANSACTION, so two readers (the page that sent the
 * grade and another device's app open; a frozen phone tab that resumes after the laptop fed it; this tab's own app-open check
 * racing its page) can never both win. true = the caller feeds MI; false = it must not.
 *   record "pending" (and, for a page with a key, carrying THAT key)  → it becomes "claimed"; true
 *   record "claimed" / "unrecoverable" (of this grade)                  → someone fed it, or nobody can; false
 *   app-open: anything not "pending"                                     → false
 *   page: no record, a record without the flag, or another grade's key  → the server did not save THIS grade: the page is
 *                                                                          the only reader; true
 * A claim that cannot be made (offline, an error) is not a win: false. The record then stays "pending" and the next app open
 * feeds it. (If the server did NOT save the grade AND the claim errors, that grade reaches MI only through a later re-grade:
 * the documented residue of choosing never-twice over always-once.)
 */
export async function claimMiIntake(uid: string, code: string, who: MiClaimant): Promise<boolean> {
  const page = who !== "app-open";
  if (!uid || !code || !isFirestoreEnabled()) return page; // no cloud: nothing else can have saved it
  try {
    return await withFirestore(({ fs, db }) =>
      fs.runTransaction(db, async (tx) => {
        const ref = fs.doc(db, ...recordPath(uid, code));
        const snap = await tx.get(ref);
        if (!snap.exists()) return page;
        const d = snap.data() as Partial<SessionRecord>;
        if (page && who.pageKey !== null && d.miIntakeKey !== who.pageKey) return true; // not the server's record of this grade
        if (d.miIntake === "pending") {
          tx.update(ref, { miIntake: "claimed" });
          return true;
        }
        if (d.miIntake === "claimed" || d.miIntake === "unrecoverable") return false;
        return page; // no flag: the server saved nothing to feed (a page-written record)
      }),
    );
  } catch (error) {
    console.warn("[gradedWhileAway] MI intake claim failed; the next app open feeds it", error);
    return false;
  }
}

/**
 * The page's gate before it feeds MI for a background grade: a grade sent WITH a record plan, or a resumed one, claims first;
 * any other grade (no job, a "grade the remaining N" subset, a signed-out session) is the page's alone.
 */
export async function pageOwnsMiIntake(
  user: AuthUser | null | undefined,
  code: string,
  job: GradingJobOptions | undefined,
  plan: { key: string } | undefined,
): Promise<boolean> {
  const uid = cloudUid(user);
  if (!uid) return true;
  if (plan) return claimMiIntake(uid, code, { pageKey: plan.key });
  if (job?.resumeOnly) return claimMiIntake(uid, code, { pageKey: null });
  return true;
}

/** Undo a claim that fed nothing ("claimed" -> "pending"), in a transaction. Best effort. */
async function releaseClaim(uid: string, code: string): Promise<void> {
  try {
    await withFirestore(({ fs, db }) =>
      fs.runTransaction(db, async (tx) => {
        const ref = fs.doc(db, ...recordPath(uid, code));
        const snap = await tx.get(ref);
        if (snap.exists() && (snap.data() as Partial<SessionRecord>).miIntake === "claimed") tx.update(ref, { miIntake: "pending" });
      }),
    );
  } catch {
    /* stays claimed: the residue of a sign-out in the same instant */
  }
}

/** A "pending" record whose payload cannot be read is settled as "unrecoverable" (never re-read forever). */
async function settleUnrecoverable(uid: string, code: string): Promise<void> {
  try {
    await withFirestore(({ fs, db }) =>
      fs.runTransaction(db, async (tx) => {
        const ref = fs.doc(db, ...recordPath(uid, code));
        const snap = await tx.get(ref);
        if (snap.exists() && (snap.data() as Partial<SessionRecord>).miIntake === "pending") tx.update(ref, { miIntake: "unrecoverable" });
      }),
    );
    console.warn("[gradedWhileAway] a saved paper's MI rows could not be read; marked unrecoverable", { code });
  } catch {
    /* stays pending: retried next open */
  }
}

type FeedOne = (user: AuthUser, worksheetId: string, q: PersistedWorksheetQuestion, g: ServerMiIntake["items"][number]["g"]) => Promise<unknown>;

async function feederFor(surface: AwaySurface): Promise<FeedOne> {
  if (surface === "worksheet") return (await import("./worksheetGradeService")).recordWorksheetQuestion as FeedOne;
  if (surface === "chapter-test") return (await import("./chapterTestGradeService")).recordChapterTestQuestion as FeedOne;
  return (await import("./fullMockGradeService")).recordFullMockQuestion as FeedOne;
}

function payloadFits(record: SessionRecord, payload: SessionPerQuestionPayload | null): payload is SessionPerQuestionPayload & { miIntake: ServerMiIntake } {
  const mi = payload?.miIntake;
  return !!mi && Array.isArray(mi.items) && mi.surface === record.surface && payload?.worksheetId === record.worksheetId;
}

/**
 * Feed one server-saved paper to MI — ONLY after winning its claim, and only while `stillCurrent()` (the same student is
 * signed in: checked before every write, so a sign-out mid-intake never writes A's mistakes into B's device stores). The
 * record itself is never rewritten here (the claim moved its flag), so a newer grade can never be replaced by this copy.
 * Returns "fed" | "not-claimed" | "unrecoverable" | "aborted".
 */
export async function ingestServerRecord(
  user: AuthUser,
  record: SessionRecord,
  payload: SessionPerQuestionPayload | null,
  stillCurrent: () => boolean = () => true,
): Promise<"fed" | "not-claimed" | "unrecoverable" | "aborted"> {
  if (!payloadFits(record, payload)) {
    await settleUnrecoverable(user.uid, record.id);
    return "unrecoverable";
  }
  if (!stillCurrent()) return "aborted";
  if (!(await claimMiIntake(user.uid, record.id, "app-open"))) return "not-claimed";
  const feed = await feederFor(payload.miIntake.surface);
  let fed = 0;
  for (const { q, g } of payload.miIntake.items) {
    if (!stillCurrent()) {
      // Nothing fed yet: hand the claim back, so this student's next open feeds it (never lost to a sign-out).
      if (fed === 0) await releaseClaim(user.uid, record.id);
      return "aborted";
    }
    fed += 1;
    // Sequential, like the services: recordMistake reads and writes the device-local dedup list.
    // eslint-disable-next-line no-await-in-loop
    await feed(user, payload.miIntake.worksheetId, q as PersistedWorksheetQuestion, g);
  }
  return "fed";
}

/** One run per uid; a run is abandoned (generation) when the signed-in student changes. */
const running = new Map<string, Promise<void>>();
let generation = 0;

/**
 * On app open for a signed-in student: feed MI for every record the server saved while no page was open, and publish the
 * notices for THIS uid. Safe to call repeatedly (one run per uid at a time). Never throws.
 */
export function reconcileGradedWhileAway(user: AuthUser | null | undefined, nowMs?: number): Promise<void> {
  const uid = cloudUid(user);
  if (!uid || !user || !isFirestoreEnabled()) return Promise.resolve();
  const inFlightRun = running.get(uid);
  if (inFlightRun) return inFlightRun;
  const myGen = generation;
  // the same student is still the active one (an unreadable active-uid store is not a switch)
  const stillCurrent = () => generation === myGen && (getActiveProgressUser() ?? uid) === uid;
  const run = (async () => {
    const found: AwayNotice[] = [];
    try {
      const snap = await withFirestore(({ fs, db }) =>
        fs.getDocs(fs.query(fs.collection(db, "sessionRecords", uid, "records"), fs.where("miIntake", "==", "pending"), fs.limit(20))),
      );
      // Offline the SDK may answer from its cache: only a server answer is acted on.
      if (!snap.metadata?.fromCache) {
        for (const d of snap.docs) {
          if (!stillCurrent()) return;
          const record = d.data() as SessionRecord;
          if (!record || typeof record.id !== "string" || typeof record.perQuestionRef !== "string") continue;
          try {
            const pay = await withFirestore(({ fs, db }) =>
              fs.getDoc(fs.doc(db, "sessionRecords", uid, "perQuestion", record.perQuestionRef.replace(/[/.#$[\]\s]/g, "_"))),
            );
            if (pay.metadata?.fromCache) continue; // never settle anything on a cached read
            const payload = pay.exists() ? (pay.data() as SessionPerQuestionPayload) : null;
            if ((await ingestServerRecord(user, record, payload, stillCurrent)) === "fed") {
              const n = noticeForRecord(record);
              if (n) found.push(n);
            }
          } catch (error) {
            console.warn("[gradedWhileAway] could not feed a saved paper to Mistake Intelligence", error);
          }
        }
      }
    } catch (error) {
      console.warn("[gradedWhileAway] saved-paper check failed", error);
    }
    if (!stillCurrent()) return;
    // Papers this device sent: graded since → notice (if not already found); still recent → "still being graded".
    const keep: InFlightGrade[] = [];
    const inFlight = readInFlight(uid);
    const now = inFlight.length > 0 ? nowMs ?? Date.now() : 0; // the clock is read only when there is a note to age
    for (const e of inFlight) {
      if (now - e.sentAt > NOTE_TTL_MS) continue;
      if (found.some((n) => n.code === e.code)) continue;
      let rec: SessionRecord | null = null;
      try {
        const snap = await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, ...recordPath(uid, e.code))));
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
    if (!stillCurrent()) return;
    if (inFlight.length > 0) writeInFlight(uid, keep);
    setNotices(uid, found);
  })().finally(() => {
    running.delete(uid);
  });
  running.set(uid, run);
  return run;
}

/** Test seam. */
export function __resetGradedWhileAwayForTests(): void {
  noticeStore = { uid: "", list: [] };
  listeners.clear();
  running.clear();
  generation = 0;
}
