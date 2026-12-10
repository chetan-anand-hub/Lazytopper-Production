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

export type AwaySurface = Extract<SessionSurface, "worksheet" | "chapter-test" | "full-mock" | "check-improve">;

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
    (e.surface === "worksheet" || e.surface === "chapter-test" || e.surface === "full-mock" || e.surface === "check-improve");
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

/** Should this grade carry a record plan? A signed-in student's background job that SENDS something: never a resume (nothing is
 *  sent). MISSING-PAGE-1 (owner ruling D): a "grade the remaining N" subset carries it too — the job client adds the rows already
 *  final (services/planCarry.ts), so the server saves the MERGED paper, never the interrupted partial. PURE. */
export function durablePlanWanted(user: AuthUser | null | undefined, job: GradingJobOptions | undefined): boolean {
  return !!cloudUid(user) && !!job && !job.resumeOnly;
}

/** DURABLE-RESULTS-1 (review N-b) — the plan key of the job a page is about to RESUME, read from its job store before the
 *  resume clears it; null when it is not a resume or the job was sent without a plan. */
export function resumedPlanKey(job: GradingJobOptions | undefined): string | null {
  if (!job?.resumeOnly) return null;
  try {
    return job.store.read()?.planKey ?? null;
  } catch {
    return null;
  }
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
  // DURABLE-CI-1: the Answer Checker re-opens a saved check from `review=<code>` (CI-TUTOR-RETURN-1).
  if (e.surface === "check-improve") return `/check-improve?review=${code}`;
  if (e.surface === "full-mock") return `/full-mock/10/${subject}?review=${code}`;
  const chapter = e.topicKey || (e.topicKeys || []).find((k) => !!k && !k.startsWith("mixed:"));
  return chapter ? `/chapter-test/10/${subject}/${encodeURIComponent(chapter)}?review=${code}` : "/practice-hub";
}

/** The notice for a record the account holds (graded / partly) — null when it is not a graded paper. PURE. */
export function noticeForRecord(r: SessionRecord): AwayNotice | null {
  if (r.surface !== "worksheet" && r.surface !== "chapter-test" && r.surface !== "full-mock" && r.surface !== "check-improve") return null;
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

/** Who is claiming: the app-open check (claims what is "pending", or a "claimed" whose lease ran out), or the page that sent the
 *  grade — with the plan key it sent (or found again in its job store after a reload), or `null` when it has none. */
export type MiClaimant = "app-open" | { pageKey: string | null };

/**
 * The result of a claim (REVIEW R1: tri-state — an ERROR is never read as "someone else has it"):
 *   won   — feed MI from item `from` (0, or where an earlier reader stopped);
 *   lost  — another reader has fed / is feeding it, or nobody can ("unrecoverable"): do not feed;
 *   own   — the server saved nothing to feed for THIS grade: the page is the only reader (page claimants only);
 *   error — the claim could not be made (offline, an error): do not feed, and KEEP the flag pending (the next open feeds it).
 */
export type MiClaim = { state: "won"; from: number; token: string } | { state: "lost" } | { state: "own" } | { state: "error" };

/** A fresh claim token (REVIEW L1): 32 hex from the platform CSPRNG. Only the holder of the CURRENT token may write progress. */
function newClaimToken(): string {
  const b = new Uint8Array(16);
  globalThis.crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

/** A claim whose claimer vanished (tab closed mid-intake) can be taken over after this long; feeding resumes at `miIntakeFed`. */
export const MI_CLAIM_LEASE_MS = 15 * 60 * 1000;

function claimable(d: Partial<SessionRecord>, nowMs: number): boolean {
  if (d.miIntake === "pending") return true;
  return d.miIntake === "claimed" && nowMs - (Number(d.miIntakeClaimedAt) || 0) > MI_CLAIM_LEASE_MS;
}

/**
 * CLAIM the MI intake of a grade the server may have saved — a Firestore TRANSACTION, so two readers (the page that sent the
 * grade and another device's app open; a frozen phone tab that resumes after the laptop fed it; this tab's own app-open check
 * racing its page) can never both win.
 *   claimable (pending, or a claim whose lease ran out) and — for a page with a key — of THIS grade → claimed: won(from)
 *   of this grade but claimed / done / unrecoverable                                                → lost
 *   page: no record, another grade's key, or a page-written record (no flag)                      → own
 *   app-open: anything not claimable                                                               → lost
 *   an error (offline, a failed transaction)                                                       → error
 */
export async function claimMiIntake(uid: string, code: string, who: MiClaimant, nowMs?: number): Promise<MiClaim> {
  const page = who !== "app-open";
  if (!uid || !code || !isFirestoreEnabled()) return page ? { state: "own" } : { state: "lost" };
  try {
    return await withFirestore(({ fs, db }) =>
      fs.runTransaction(db, async (tx): Promise<MiClaim> => {
        const ref = fs.doc(db, ...recordPath(uid, code));
        const snap = await tx.get(ref);
        if (!snap.exists()) return page ? { state: "own" } : { state: "lost" };
        const d = snap.data() as Partial<SessionRecord>;
        if (page && who.pageKey !== null && d.miIntakeKey !== who.pageKey) return { state: "own" }; // not the server's record of this grade
        if (!d.miIntake) return page ? { state: "own" } : { state: "lost" }; // a page-written record: nothing to feed from it
        const now = d.miIntake === "claimed" ? nowMs ?? Date.now() : 0; // the clock is read only to age a claim
        if (!claimable(d, now)) return { state: "lost" };
        const from = Math.max(0, Math.floor(Number(d.miIntakeFed) || 0));
        const token = newClaimToken();
        tx.update(ref, { miIntake: "claimed", miIntakeClaimedAt: nowMs ?? Date.now(), miIntakeFed: from, miIntakeClaimId: token });
        return { state: "won", from, token };
      }),
    );
  } catch (error) {
    console.warn("[gradedWhileAway] MI intake claim could not be made; the flag stays for the next app open", error);
    return { state: "error" };
  }
}

/**
 * A record field write in a transaction, only while the record is still in `expect` state — and, with `token`, only while THIS
 * reader still holds the claim (REVIEW L1: a reader that stalled past the lease and was taken over can never write progress,
 * finish or hand back over the new holder's claim). Best effort; false on failure or on a lost claim.
 */
async function setIntakeFields(
  uid: string,
  code: string,
  expect: SessionRecord["miIntake"][],
  fields: Record<string, unknown>,
  token?: string,
): Promise<boolean> {
  try {
    return await withFirestore(({ fs, db }) =>
      fs.runTransaction(db, async (tx) => {
        const ref = fs.doc(db, ...recordPath(uid, code));
        const snap = await tx.get(ref);
        const d = snap.exists() ? (snap.data() as Partial<SessionRecord>) : null;
        if (!d || !expect.includes(d.miIntake)) return false;
        if (token !== undefined && d.miIntakeClaimId !== token) return false;
        tx.update(ref, fields);
        return true;
      }),
    );
  } catch {
    return false;
  }
}

/** A "pending" record whose payload cannot be read is settled as "unrecoverable" (never re-read forever). */
async function settleUnrecoverable(uid: string, code: string): Promise<void> {
  if (await setIntakeFields(uid, code, ["pending", "claimed"], { miIntake: "unrecoverable" })) {
    console.warn("[gradedWhileAway] a saved paper's MI rows could not be read; marked unrecoverable", { code });
  }
}

/**
 * Feed the items of a WON claim, from `from`, PROGRESS BEFORE FEED (REVIEW N-a): row i is marked taken (`miIntakeFed = i+1`) in
 * the record before it is fed, so no row is ever fed twice — a reader that stops (sign-out, closed tab, a lost network) leaves
 * the record saying exactly where to resume, and the next claim resumes there. On a sign-out the claim is handed back
 * ("pending", progress kept). At the end: "done".
 * REVIEW L1: every write carries the claim `token` (a reader taken over after the lease writes nothing more and feeds nothing
 * more), and each progress write refreshes `miIntakeClaimedAt` (a heartbeat: a LIVE reader is never taken over).
 * Returns how many items were fed by this call.
 */
export async function feedClaimed<T>(
  uid: string,
  code: string,
  items: readonly T[],
  from: number,
  token: string,
  feedOne: (item: T) => Promise<unknown>,
  stillCurrent: () => boolean = () => true,
  nowFn: () => number = () => Date.now(),
): Promise<number> {
  let fed = 0;
  for (let i = from; i < items.length; i++) {
    if (!stillCurrent()) {
      await setIntakeFields(uid, code, ["claimed"], { miIntake: "pending", miIntakeFed: i }, token);
      return fed;
    }
    if (!(await setIntakeFields(uid, code, ["claimed"], { miIntakeFed: i + 1, miIntakeClaimedAt: nowFn() }, token))) return fed;
    // Sequential, like the services: recordMistake reads and writes the device-local dedup list.
    // eslint-disable-next-line no-await-in-loop
    await feedOne(items[i]);
    fed += 1;
  }
  await setIntakeFields(uid, code, ["claimed"], { miIntake: "done", miIntakeFed: items.length }, token);
  return fed;
}

/**
 * The PAGE's MI intake for a background grade (REVIEW B1 / R1). A grade sent WITH a record plan, or resumed after a reload,
 * claims first; any other grade is the page's alone (`legacyFeed`, exactly as before).
 *   won   → feeds the plan's MI items (the server's own list, same order) through `feedOne`, with progress;
 *   own   → the server recorded nothing for this grade: `legacyFeed`;
 *   lost  → nothing;
 *   error → nothing, and the result asks the caller to KEEP the intake pending in its own record + payload writes
 *           (`keepPending`), so the next app open feeds it exactly once — never twice, always eventually.
 */
export async function pageMiIntake<T>(args: {
  user: AuthUser | null | undefined;
  code: string;
  job: GradingJobOptions | undefined;
  /** The plan key this grade was sent with: from the plan, or (a resumed job) from the job store. */
  key: string | null;
  sentPlan: boolean;
  items: readonly T[] | null;
  feedOne: (item: T) => Promise<unknown>;
  legacyFeed: () => Promise<void>;
}): Promise<{ keepPending: boolean }> {
  const uid = cloudUid(args.user);
  // REVIEW C3: a resumed job with no stored plan key was sent WITHOUT a plan — the server records no such grade: the page's alone.
  if (!uid || (!args.sentPlan && !(args.job?.resumeOnly && args.key))) {
    await args.legacyFeed();
    return { keepPending: false };
  }
  const claim = await claimMiIntake(uid, args.code, { pageKey: args.key });
  if (claim.state === "own") {
    await args.legacyFeed();
    return { keepPending: false };
  }
  if (claim.state === "won") {
    if (args.items) await feedClaimed(uid, args.code, args.items, claim.from, claim.token, args.feedOne, () => cloudUid(args.user) === uid);
    else {
      await args.legacyFeed();
      await setIntakeFields(uid, args.code, ["claimed"], { miIntake: "done" }, claim.token);
    }
    return { keepPending: false };
  }
  return { keepPending: claim.state === "error" };
}

type FeedOne = (user: AuthUser, worksheetId: string, q: PersistedWorksheetQuestion, g: ServerMiIntake["items"][number]["g"]) => Promise<unknown>;

/** The list a reader feeds, in order (`miIntakeFed` indexes it) — durableRecordPlan.intakeFeedList, kept here type-only (this module
 *  loads on app open; the plan builders do not come with it). A test pins the two equal. */
export function intakeFeedList(mi: ServerMiIntake): ReadonlyArray<unknown> {
  if (Array.isArray(mi.ci)) return mi.ci;
  if (mi.ciSingle) return [mi.ciSingle];
  return mi.items;
}

/** Feed ONE item of a saved grade's MI list through the surface's OWN per-question path (stable ids: a repeat replaces). */
async function itemFeederFor(user: AuthUser, code: string, mi: ServerMiIntake): Promise<(item: unknown) => Promise<unknown>> {
  if (mi.surface === "check-improve") {
    // DURABLE-CI-1: an Answer Checker paper (each question under its own filing) or single check — the page's own MI calls.
    const ci = await import("./checkImproveGradeService");
    if (mi.ciSingle) return (it) => ci.recordCiSingleMi(user, code, it as NonNullable<ServerMiIntake["ciSingle"]>);
    return (it) => ci.recordCiMiItem(user, code, it as NonNullable<ServerMiIntake["ci"]>[number]);
  }
  const feed: FeedOne =
    mi.surface === "worksheet"
      ? ((await import("./worksheetGradeService")).recordWorksheetQuestion as FeedOne)
      : mi.surface === "chapter-test"
        ? ((await import("./chapterTestGradeService")).recordChapterTestQuestion as FeedOne)
        : ((await import("./fullMockGradeService")).recordFullMockQuestion as FeedOne);
  return (it) => {
    const { q, g } = it as ServerMiIntake["items"][number];
    return feed(user, mi.worksheetId, q as PersistedWorksheetQuestion, g);
  };
}

function payloadFits(record: SessionRecord, payload: SessionPerQuestionPayload | null): payload is SessionPerQuestionPayload & { miIntake: ServerMiIntake } {
  const mi = payload?.miIntake;
  return !!mi && Array.isArray(mi.items) && mi.surface === record.surface && payload?.worksheetId === record.worksheetId;
}

/**
 * Feed one server-saved paper to MI — ONLY after winning its claim, resuming where an earlier reader stopped, and only while
 * `stillCurrent()` (the same student is signed in: checked before every write). The record itself is never rewritten here
 * (only its intake fields move, each in a transaction). Returns "fed" | "not-claimed" | "unrecoverable" | "aborted".
 */
export async function ingestServerRecord(
  user: AuthUser,
  record: SessionRecord,
  payload: SessionPerQuestionPayload | null,
  stillCurrent: () => boolean = () => true,
  nowMs?: number,
): Promise<"fed" | "not-claimed" | "unrecoverable" | "aborted"> {
  if (!payloadFits(record, payload)) {
    await settleUnrecoverable(user.uid, record.id);
    return "unrecoverable";
  }
  if (!stillCurrent()) return "aborted";
  const claim = await claimMiIntake(user.uid, record.id, "app-open", nowMs);
  if (claim.state !== "won") return "not-claimed";
  const feed = await itemFeederFor(user, record.id, payload.miIntake);
  const items = intakeFeedList(payload.miIntake);
  await feedClaimed(user.uid, record.id, items, claim.from, claim.token, feed, stillCurrent, () => nowMs ?? Date.now());
  return stillCurrent() ? "fed" : "aborted";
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
        fs.getDocs(fs.query(fs.collection(db, "sessionRecords", uid, "records"), fs.where("miIntake", "in", ["pending", "claimed"]), fs.limit(20))),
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
            if (record.miIntake === "claimed" && !claimable(record, nowMs ?? Date.now())) continue; // another reader holds it
            if ((await ingestServerRecord(user, record, payload, stillCurrent, nowMs)) === "fed") {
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
