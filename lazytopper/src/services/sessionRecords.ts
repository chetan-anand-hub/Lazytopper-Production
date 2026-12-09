// src/services/sessionRecords.ts
//
// Progress-Journey PR-1 — the per-completed-SESSION record store: the connectivity
// spine the scorecard → histories → Me → Home arc reads. ONE durable record per
// COMPLETED graded session (worksheet / chapter-test / full-mock / check-improve /
// quick-practice). Build exactly to the LOCKED
// `LazyTopper_Progress_Journey_Design_Package_LOCKED_2026-07-03` §1 data contract.
//
// ── LOCKED §1a — NARROW AMENDMENT (owner-ratified 2026-07-15) ────────────────
// §1a originally read: "Quick Practice writes NO session record — it is exploratory,
// its attempts already persist via recordAttempt." Its RATIONALE was protecting the
// counting invariant: QP's per-question work ALREADY streams through recordAttempt,
// so counting a QP record too would DOUBLE every QP mark and mistake.
//
// THE COUNTING RULE STANDS, UNTOUCHED: Quick Practice contributes to progress/MI
// ONLY via recordAttempt. QP ADDITIONALLY writes a NON-COUNTING session artifact —
// a seen-set + history + tutor-read anchor. The counting exclusion is enforced
// STRUCTURALLY, not by convention: `PROGRESS_COUNTING_SURFACES` in progressStore.ts
// gates the two `winRecords` boundaries (the only places a cloud record enters
// aggregation), so no current OR FUTURE rung can count a QP record. Pinned by the
// "QP's record is skipped — its attempts stay" test (progressStore.test.ts), which
// mirrors the ratified C&I "dual write counts ONCE" property.
//
// A QP record therefore: feeds NO rung · always writes `status: "graded"` (QP has no
// upload-grade cycle — see SessionStatus) · is read by getSurfaceHistory /
// getRecentSessions (display) and, later, the tutor.
//
// Persistence mirrors the PR-B pattern (mockScoreHistory / practiceInsights):
//   • a localStorage blob per uid  →  fast, offline, synchronous reads;
//   • a durable Firestore subcollection `sessionRecords/{uid}/records/{id}`  →
//     queryable + cross-device. The doc id IS the surface CODE, so a re-open /
//     re-grade OVERWRITES the same doc (idempotent — never double-counts). Writes
//     go through the SHARED firestoreDb (D32: initialised with
//     ignoreUndefinedProperties). Fire-and-forget with a LOGGED catch.
//
// HONEST-FAILURE (product doctrine): NEVER persists for a signed-out, local/browse,
// or anonymous session — no fabricated history. A pending (couldNotRead) question is
// never scored 0; the whole-session `status` stays honest (graded/partial/pending).
//
// This module is the STORE + durable #NN + per-question payload only. Reading it at
// altitudes (recent strip, per-surface history, rolled-up progress) is progressStore.

// PERF-3 (owner ruling 18 Oct 2026): Firestore is obtained through the on-demand facade — the
// SAME single instance (D32), loaded on the first call. Only HOW this module reaches the SDK
// changed; every path, id, record shape and write is byte-identical.
import { isFirestoreEnabled, withFirestore } from "./firestoreSdk";
import { paperSessionSubject, repairRecordSubject } from "../lib/paperSubject";
import { trackCloudWrite, readOutbox, type OutboxEntry, type ResendOutcome } from "./sessionRecordsOutbox";
import { getActiveProgressUser } from "./studentProgressStore";
import { resolveCanonicalSlug } from "../data/syllabus/canonicalTopicSlug";
import type { AuthUser } from "../context/AuthContext";
import type { WorksheetGradeResponse } from "../ai/aiClient";
// BANK-LEAN-1 (C1): from the bank-free naming module, NOT worksheetModel — worksheetModel
// imports the bank-backed generator, and this one import put the question bank on every
// page that reads a session record (signed-in Home, Check & Improve, Topic Hub).
import {
  worksheetNomenclature,
  topicAbbr,
  type StoredWorksheetLite,
  type WorksheetNomenclature,
} from "../components/worksheet/worksheetNaming";
import {
  updateStoredWorksheetCode,
  getWorksheetSession,
  type PersistedWorksheet,
} from "./worksheetSessionStore";
import {
  MARKS_LOST_BY_TYPE_VERSION,
  effectiveTypeCounts,
  gradeStateOf,
  isGradedQuestion,
  isLossOnlyNotAttempted,
  paperMarksLost,
  type MarksLostByType,
} from "../lib/mistakeDisplay";
import { noteStudyDataChanged } from "./studyDataSignal";

// ── The LOCKED §1 data contract ──────────────────────────────────────────────

export type SessionSurface =
  | "worksheet"
  | "chapter-test"
  | "full-mock"
  | "check-improve"
  /** NON-COUNTING (LOCKED §1a as amended — see the header). A QP record is a session
   *  artifact only; its marks/mistakes reach progress via recordAttempt, never here. */
  | "quick-practice";
/** graded (all read) · pending-upload (nothing graded yet) · partial (some pending). Never a fake 0.
 *  This ladder describes the UPLOAD-GRADE cycle. Quick Practice has no upload cycle —
 *  every QP question is answered-and-graded inline or not attempted, so there is no
 *  "pending" state and a finished QP session is ALWAYS "graded". ("3 of 10 attempted"
 *  is a different axis, carried by the scorecard's attempts model — never by status.
 *  A QP record with `partial` would surface in the Home "awaiting your answer sheet"
 *  nudge for a session with nothing to upload.) */
export type SessionStatus = "graded" | "pending-upload" | "partial";
export type SessionSubject = "maths" | "science";

/** Check & Improve topic PROVENANCE (locked C&I spec 2026-07-10 §1) — mirrors the
 *  detect step's `marksSource`. `bank-matched` = the question resolved to a
 *  canonicalQuestionBank row; `confirmed` = the AI inferred it and the student
 *  confirmed/corrected it; `inferred` = the AI chose it from topics.ts, unconfirmed;
 *  `mixed` = a multi-topic paper where no single topic resolved (the MIX code) —
 *  feeds marks + four-type only, NEVER single-topic progress by majority guess.
 *  NOTE: `bank-matched` is intentionally RESERVED, not broken — C&I has no
 *  bank-match path yet (external uploads carry no questionId), so no writer emits
 *  it in PR-1; it exists so a future real matcher needs no schema change. */
export type SessionTopicSource = "bank-matched" | "confirmed" | "inferred" | "mixed";

/** The four-type breakdown, from per-question mistakeSummary (server-reconciled). */
export interface SessionFourType {
  conceptual: number;
  calculation: number;
  silly: number;
  presentation: number;
}

/** Full-mock-only examiner lens: per-section {awarded, total}. null for other surfaces. */
export type SessionSectionBreakdown = Record<string, { a: number; t: number }>;

/** Full Mock §8b FOCUS aggregates — a measurement of on-screen exam time, NOT
 *  anti-cheat: `visibilitychange`/blur can't see a second device or a book and we
 *  never claim they can. AGGREGATES ONLY (no event log, no keystrokes, no
 *  screenshots — these are minors); student-facing; timed test surfaces only. */
export interface SessionFocusAggregates {
  activeMs: number;
  awayMs: number;
  awayEventCount: number;
  longestAwayMs: number;
}

/** One durable record per completed graded session. Fields per the §1 contract, plus
 *  ONE additive internal anchor (`worksheetId`) documented below. */
export interface SessionRecord {
  /** The surface CODE = the record id (idempotent; a re-open overwrites, never dups). */
  id: string;
  /** The physical worksheet id (`ws-...`) this record came from. NOT in the LOCKED §1
   *  field list — an additive internal anchor so re-grading the SAME worksheet is
   *  recognised (and its code reused) even if the localStorage code-freeze was lost
   *  (ring-buffer eviction / a failed write). Never surfaced to the student. */
  worksheetId: string;
  surface: SessionSurface;
  title: string;
  subject: SessionSubject;
  /** One or many; matches topics.ts slugs. Union across records = the seen-set (follow-on). */
  topicKeys: string[];
  /** The questions in this session — powers the uniqueness seen-set (§1c). */
  questionIds: string[];
  /** Graded portion (excludes pending) — honest, never inflated by unreadable pages. */
  marksAwarded: number;
  marksTotal: number;
  status: SessionStatus;
  /** From per-question mistakeSummary. */
  fourType: SessionFourType;
  /** Full Mock only; null for worksheet / chapter-test. */
  sectionBreakdown: SessionSectionBreakdown | null;
  /** ms epoch. */
  gradedAt: number;
  /** Key to "review my answers": points at the stored per-question grade payload (§1b). */
  perQuestionRef: string;
  /** Idempotent write key (mirrors recordAttempt dedup). */
  dedupKey: string;
  /** Full Mock §8b focus aggregates — ADDITIVE OPTIONAL (the worksheetId-anchor
   *  precedent, owner-ratified 2026-07-12): absent on every pre-existing record and
   *  on surfaces that don't measure it; readers that don't use it ignore it. */
  focus?: SessionFocusAggregates;
  /** Check & Improve topic provenance — ADDITIVE OPTIONAL (same precedent). NEVER
   *  backfilled onto pre-spec records: absent means "written before provenance
   *  existed", NOT "inferred" (C&I spec §4.3). Readers must treat absent ≠ inferred. */
  topicSource?: SessionTopicSource;
  /** Check & Improve PR-2 — the count of DISTINCT per-question topics resolved on a
   *  multi-topic (`mixed`) paper (item A/B). ADDITIVE OPTIONAL: absent on every
   *  pre-PR-2 record and on any session where per-question topics weren't resolved
   *  → the history chip falls back to the plain "Mixed topics" label. Present (≥2)
   *  → the chip shows "N topics". A DISPLAY count only — it NEVER feeds single-topic
   *  progress (topicKeys stays [] for mixed; spec §4.1). */
  topicCount?: number;
  /** SCORECARD-MI-1 PR-2 (H10, B7) — ADDITIVE OPTIONAL, VERSIONED. The paper's marks lost per
   *  bucket over its GRADED questions (`paperMarksLost`), written ONLY from a response that
   *  carries GRADER-CORE-1 v2 `marksLostByType`, and read only with `marksLostByTypeVersion`.
   *  Every record written before PR-2, and every count-only grade, has neither: it stays
   *  count-only (`fourType`), is never converted and is never given invented marks (G5). */
  marksLostByType?: MarksLostByType;
  marksLostByTypeVersion?: typeof MARKS_LOST_BY_TYPE_VERSION;
  /** SCORECARD-MI-1 PR-2 (H5, B2/A3) — ADDITIVE OPTIONAL. Check & Improve only: each
   *  question's OWN subject and chapter, so a mixed Maths + Science paper is listed under
   *  both subjects (`sessionRecordSubjects`) instead of under the paper's single `subject`.
   *  Absent on every pre-PR-2 record → readers fall back to `subject`, exactly as before. */
  questionTopics?: SessionQuestionTopic[];
  /** SCORECARD-MI-1 PR-2 (controller ruling W2) — ADDITIVE OPTIONAL. Check & Improve only, and
   *  only on a paper with questions that were NOT graded: true when EVERY one of them was an
   *  unreadable page (could not be read); false when any was not graded for another reason
   *  (the answer does not match, its option could not be read, the server did not grade it).
   *  Absent on every older record (before PR-2 an unreadable page was the only not-graded
   *  state) → the history card reads exactly as before. */
  notGradedAllUnread?: boolean;
  /** RESULT-LIST-HONEST-1 - ADDITIVE OPTIONAL. Chapter Test / Full Mock only: true when the paper has
   *  at least one GRADED question that is not an objective (Section A) item, i.e. the written sheet
   *  WAS graded (even if some questions are still not graded). It is data, never a status: a
   *  `partial` record with this set is a graded paper with questions left, NOT "awaiting a sheet".
   *  false = only objective items are graded. Absent on every older record -> read as before. */
  writtenGraded?: boolean;
  /** IQ-RESULTS-1 - ADDITIVE OPTIONAL. Quick Practice only: "important-questions" when the set was
   *  started from an Important Questions "practise more like this" link. A tag for display only (the
   *  Important Questions "My results" points to such sets); it changes no count. Absent on every
   *  other record and on every record written before IQ-RESULTS-1. */
  practiceSource?: "important-questions";
}

/** RESULT-LIST-HONEST-1 - a Chapter Test / Full Mock record that reads as a GRADED paper: `graded`, or
 *  `partial` whose written sheet WAS graded (`writtenGraded === true`). A `partial` without the flag
 *  (objective only, or a record written before the field) stays "awaiting a sheet". Pure. */
export function isGradedPaperRecord(r: Pick<SessionRecord, "status" | "writtenGraded">): boolean {
  return r.status === "graded" || (r.status === "partial" && r.writtenGraded === true);
}

/** RESULT-LIST-HONEST-1 - the honest line under a graded-with-questions-left card. The record does
 *  not store how many questions were not graded, so the line is the generic one. */
export const PAPER_NOT_GRADED_LINE = "Some questions not graded";

/** RESULT-LIST-HONEST-1 - true when the response has >=1 GRADED question that is not an objective
 *  item. Objective = Section A (the paper's own section for that qNumber, else the stamped
 *  `section`), the same predicate objectiveQuestions / subjectiveQuestions use. Pure. */
export function responseHasGradedWritten(
  paper: Pick<PersistedWorksheet, "questions">,
  response: Pick<WorksheetGradeResponse, "results">,
): boolean {
  const results = Array.isArray(response?.results) ? response.results : [];
  return results.some((r) => {
    if (!isGradedQuestion(r)) return false;
    const section = paper.questions[r.qNumber - 1]?.section ?? r.section;
    return String(section ?? "").toUpperCase() !== "A";
  });
}

/** One question's own subject and chapter on a Check & Improve paper (H5). `null` = the
 *  per-question read did not resolve it (an honest unknown, never the paper's guess). */
export interface SessionQuestionTopic {
  qNumber: number;
  subject: SessionSubject | null;
  topicSlug: string | null;
}

/**
 * SCORECARD-MI-1 PR-2 (H5, A3) — every subject a session record's questions belong to. A
 * Check & Improve paper written since PR-2 answers from its per-question breakdown, so a
 * Maths + Science paper is listed under BOTH; every other record (and every pre-PR-2 record)
 * answers `[record.subject]`, exactly as before.
 */
export function sessionRecordSubjects(record: Pick<SessionRecord, "subject" | "questionTopics">): SessionSubject[] {
  const own = new Set<SessionSubject>();
  for (const q of record.questionTopics ?? []) {
    if (q && (q.subject === "maths" || q.subject === "science")) own.add(q.subject);
  }
  return own.size > 0 ? Array.from(own) : [record.subject];
}

/**
 * SCORECARD-MI-1 PR-2 (H10) — the ONE reduction every record builder uses, so the record's
 * four-type, the scorecard, the PDFs and Mistake Intelligence hold the same numbers (G3):
 *   - `fourType`: per question, `effectiveTypeCounts` — and NOTHING for a question that was
 *     not graded (could not be read, option unread, answer does not match the question; and any
 *     later not-graded state, through the one predicate `isGradedQuestion`) or whose every lost
 *     mark was NOT ATTEMPTED (`isLossOnlyNotAttempted` — the MI front door's own rule);
 *   - the versioned marks, ONLY when the response carries v2 `marksLostByType` (`paperMarksLost`
 *     over the graded questions); a count-only response gets none.
 */
export function recordFourTypeAndMarks(
  results: WorksheetGradeResponse["results"],
): { fourType: SessionFourType; marks: Pick<SessionRecord, "marksLostByType" | "marksLostByTypeVersion"> } {
  const fourType: SessionFourType = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
  for (const r of results) {
    if (!isGradedQuestion(r) || isLossOnlyNotAttempted(r)) continue;
    const c = effectiveTypeCounts(r);
    fourType.conceptual += c.conceptual;
    fourType.calculation += c.calculation;
    fourType.silly += c.silly;
    fourType.presentation += c.presentation;
  }
  const pm = paperMarksLost(results);
  return {
    fourType,
    marks: pm ? { marksLostByType: pm.byType, marksLostByTypeVersion: MARKS_LOST_BY_TYPE_VERSION } : {},
  };
}

/** The per-question grade payload the `perQuestionRef` points at (§1b — a DATA
 *  REQUIREMENT, not optional: without it a history entry is a dead list). */
export interface SessionPerQuestionPayload {
  ref: string;
  code: string;
  worksheetId: string;
  surface: SessionSurface;
  gradedAt: number;
  /** The full grade response — the per-question results, not just the total. */
  response: WorksheetGradeResponse;
  /** TUTOR-RETURN-SHEET-1 (additive, optional) - the Answer Checker's detected question texts, ONE per
   *  `response.results` row in the same order ("" when none), so the graded sheet can be printed again
   *  after a trip to the tutor. Absent on every older payload (and every other surface): the sheet then
   *  says the text was not saved. */
  questionTexts?: string[];
}

/** Bounds for `questionTexts`: a payload doc stays small however long the detected paper is. */
const QUESTION_TEXT_MAX_CHARS = 4000;
const QUESTION_TEXT_MAX_COUNT = 60;

/** Pure: normalise detected question texts (one per result row) into the stored shape; undefined when none. */
export function boundedQuestionTexts(texts: ReadonlyArray<string | null | undefined>): string[] | undefined {
  const out = texts.slice(0, QUESTION_TEXT_MAX_COUNT).map((t) => (typeof t === "string" ? t.trim().slice(0, QUESTION_TEXT_MAX_CHARS) : ""));
  return out.some(Boolean) ? out : undefined;
}

// The page hands the texts over by payload ref just before the persist call, and the SAME
// `writeSessionPerQuestion` write carries them (one write, no second document).
const pendingQuestionTexts = new Map<string, string[]>();
export function noteSessionQuestionTexts(ref: string, texts: string[] | undefined): void {
  if (!ref) return;
  if (texts) pendingQuestionTexts.set(ref, texts);
  else pendingQuestionTexts.delete(ref);
}

export type WriteSessionOutcome =
  | "recorded"
  | "skipped-no-user"
  | "skipped-local"
  | "skipped-invalid";

// ── uid + honest-failure gate ────────────────────────────────────────────────

/** Resolve the durable uid for a WRITE. null → do not persist (honest-failure):
 *  signed-out, local/browse session, or anonymous never write fabricated history. */
function writableUid(user: AuthUser | null | undefined): string | null {
  if (!user || !user.uid) return null;
  if (user.isLocalSession) return null;
  return user.uid;
}

/** Resolve the uid for a READ (durable count / aggregation) when no AuthUser is at
 *  hand. Falls back to the active-progress uid; treats "anonymous" as no uid. */
function readableUid(uid?: string | null): string | null {
  const resolved = uid ?? getActiveProgressUser();
  return resolved && resolved !== "anonymous" ? resolved : null;
}

// ── localStorage mirror ──────────────────────────────────────────────────────

const STORAGE_PREFIX = "lazytopper.user";
const MAX_LOCAL_RECORDS = 200;
const MAX_LOCAL_PAYLOADS = 25;

function recordsKey(uid: string): string {
  return `${STORAGE_PREFIX}.${uid}.sessionRecords.v1`;
}
function payloadsKey(uid: string): string {
  return `${STORAGE_PREFIX}.${uid}.sessionPerQuestion.v1`;
}

/** Read-time allow-list for BOTH record read paths (local + cloud). A surface absent
 *  here is silently dropped on read — so this MUST list every value of SessionSurface.
 *  (The compiler does not enforce this: it is a plain array, not an exhaustive map.) */
const VALID_SURFACES: SessionSurface[] = [
  "worksheet",
  "chapter-test",
  "full-mock",
  "check-improve",
  "quick-practice",
];

function isSessionRecord(v: unknown): v is SessionRecord {
  if (!v || typeof v !== "object") return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.surface === "string" &&
    VALID_SURFACES.includes(r.surface as SessionSurface) &&
    Array.isArray(r.topicKeys) &&
    Array.isArray(r.questionIds) &&
    typeof r.gradedAt === "number"
  );
}

/** Strip `undefined` so nothing rejects a Firestore write even if the D32 flag
 *  regresses; also drops functions/symbols. Cheap and total for our plain data. */
function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Firestore-illegal doc-id chars → `_` (mirrors practiceInsights attemptId). */
function sanitizeDocId(id: string): string {
  return id.replace(/[/.#$[\]\s]/g, "_");
}

export function loadLocalSessionRecords(uid?: string | null): SessionRecord[] {
  const id = readableUid(uid);
  if (typeof window === "undefined" || !id) return [];
  try {
    const raw = window.localStorage.getItem(recordsKey(id));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    // REVEAL-SUBJECT-1: a record saved under the page's subject instead of its paper's (FM-M-02 filed as Science) reads back
    // with the subject its own id / code encodes. Read-time only.
    return Array.isArray(parsed) ? parsed.filter(isSessionRecord).map((r) => repairRecordSubject(r)) : [];
  } catch {
    return [];
  }
}

function writeLocalSessionRecords(uid: string, list: SessionRecord[]): void {
  if (typeof window === "undefined" || !uid) return;
  try {
    const trimmed = list
      .slice()
      .sort((a, b) => b.gradedAt - a.gradedAt)
      .slice(0, MAX_LOCAL_RECORDS);
    window.localStorage.setItem(recordsKey(uid), JSON.stringify(trimmed));
  } catch {
    /* quota / SSR — best-effort mirror; Firestore is the durable source */
  }
}

/** Union two record lists by id (later list wins), used to merge cloud over local. */
function mergeById(primary: SessionRecord[], secondary: SessionRecord[]): SessionRecord[] {
  const byId = new Map<string, SessionRecord>();
  for (const r of secondary) byId.set(r.id, r);
  for (const r of primary) byId.set(r.id, r);
  return Array.from(byId.values());
}

// ── Firestore reads ──────────────────────────────────────────────────────────

/**
 * Read all session records for a uid, cross-device. Local-first (returns the
 * localStorage mirror on any miss), then merges the durable subcollection over it
 * and refreshes the mirror. Never throws — honest-degrade to local on cloud error.
 */
export async function getSessionRecordsFromCloud(uid?: string | null): Promise<SessionRecord[]> {
  const id = readableUid(uid);
  if (!id) return [];
  const local = loadLocalSessionRecords(id);
  if (!isFirestoreEnabled()) return local;
  try {
    const snap = await withFirestore(({ fs, db }) => fs.getDocs(fs.collection(db, "sessionRecords", id, "records")));
    // REVEAL-SUBJECT-1: the same read-time subject repair as the device mirror (nothing is written back to Firestore here).
    const rows = (snap.docs.map((d) => d.data()).filter(isSessionRecord) as SessionRecord[]).map((r) => repairRecordSubject(r));
    if (!rows.length) return local;
    const merged = mergeById(rows, local);
    writeLocalSessionRecords(id, merged);
    return merged;
  } catch (error) {
    console.warn("[sessionRecords] cloud read failed", { uid: id, error });
    return local;
  }
}

/**
 * START-HERE-1 — does the durable store hold AT LEAST ONE record for this uid? One document
 * read (`limit(1)`), not the collection. `true` / `false` are answers; `null` is "could not
 * tell" (no uid, no Firestore, or ANY error) and is never folded into `false`: the caller treats
 * it as silence, because an unreadable history is not evidence of a first session.
 * `getSessionRecordsFromCloud` is deliberately untouched (it degrades to local on error, which
 * is right for history but wrong for "is this a brand-new account").
 */
export async function cloudHasAnySessionRecord(uid?: string | null): Promise<boolean | null> {
  const id = readableUid(uid);
  if (!id || !isFirestoreEnabled()) return null;
  try {
    const snap = await withFirestore(({ fs, db }) => fs.getDocs(fs.query(fs.collection(db, "sessionRecords", id, "records"), fs.limit(1))));
    // Offline, the SDK may answer from its cache instead of throwing: an empty CACHED snapshot is
    // not "this account has no records". Only a SERVER answer is an answer.
    if (snap.metadata?.fromCache) return null;
    return !snap.empty;
  } catch {
    return null;
  }
}

// ── RECORD-SAFE-1: a grade never overwrites a DIFFERENT paper's record ───────────────────────────
//
// ROOT CAUSE (proven 4 Nov): the record id is the paper's code, and the write was a blind full-replace
// setDoc. Worksheet codes collided (WS-M-MIX-02), and Chapter Test / Full Mock codes are minted from a
// COUNT of the records the page happened to load, so the same shape could happen there. #1556 fixed the
// worksheet mint; this block (1) mints CT / FM codes against the student's real documents and (2) makes
// the grade-time write itself refuse to replace another paper's record.
//
// Identity per surface: worksheet / chapter-test / full-mock store the paper's `worksheetId`; Answer Checker
// and Quick Practice store `ci:{code}` / `qp:{code}` (derived FROM the code, so for those two the guard can
// only ever see "same paper"; their codes are protected by their own mint rules, not by this guard).

/** Content that would be LOST by replacing: a grade, marks, or a recorded paper. */
function recordHasContent(r: Partial<SessionRecord>): boolean {
  return (
    r.status === "graded" ||
    r.status === "partial" ||
    (Number(r.marksTotal) || 0) > 0 ||
    (Array.isArray(r.questionIds) && r.questionIds.length > 0)
  );
}

/**
 * Is `incoming` a write for the SAME paper as `existing`? No existing record = nothing to protect.
 * A record with NO identity field is never provably the same paper: if it holds content it counts as a
 * DIFFERENT paper (never as free); an identity-less husk with no content is replaced.
 */
export function recordsAreSamePaper(
  existing: Partial<SessionRecord> | null | undefined,
  incoming: Pick<SessionRecord, "worksheetId">,
): boolean {
  if (!existing) return true;
  const a = existing.worksheetId;
  const b = incoming.worksheetId;
  if (a && b) return a === b;
  if (!a && !b) return !recordHasContent(existing);
  if (!a) return !recordHasContent(existing);
  return false; // existing is identified, the incoming write is not: cannot prove it is the same paper
}

/** A friendly name that follows a code: "Real Numbers · Test #2" -> "... #3" when the code ends in -03. */
export function nameForCode(name: string, code: string): string {
  const m = /^(.*#)\d+$/.exec(name);
  const n = /(\d+)$/.exec(code)?.[1];
  return m && n ? `${m[1]}${Number(n)}` : name;
}

/** The next code after `code` that is not in `taken` (CT-M-REAL-02 -> -03 ...); no pattern -> `-R2`... */
function freshCodeNotIn(code: string, taken: ReadonlySet<string>): string {
  const m = /^(.*-)(\d+)$/.exec(code);
  for (let i = 1; i <= 500; i++) {
    const next = m ? `${m[1]}${String(Number(m[2]) + i).padStart(2, "0")}` : `${code}-R${i + 1}`;
    if (!taken.has(next) && !taken.has(sanitizeDocId(next))) return next;
  }
  return `${code}-R${Date.now()}`;
}

/** The same grade under a new code: id, per-question ref and dedup key follow the code. */
function relocateRecord(record: SessionRecord, newId: string): SessionRecord {
  const oldId = record.id;
  return {
    ...record,
    id: newId,
    perQuestionRef: record.perQuestionRef ? record.perQuestionRef.split(oldId).join(newId) : record.perQuestionRef,
    dedupKey: record.dedupKey ? record.dedupKey.split(oldId).join(newId) : record.dedupKey,
  };
}

/** `worksheetId` is the moved paper's identity, so a page can tell whether the move is ITS paper's. */
type RelocationListener = (from: string, to: string, worksheetId: string) => void;
const relocationListeners = new Set<RelocationListener>();
/** A grade that was saved under a fresh code because its own code belonged to another paper. */
export function onRecordRelocated(fn: RelocationListener): () => void {
  relocationListeners.add(fn);
  return () => relocationListeners.delete(fn);
}
function noteRecordRelocated(from: string, to: string, worksheetId: string): void {
  // Codes only - no uid, no answers, nothing personal.
  console.warn("[sessionRecords] a grade would have replaced another paper's record; saved under a new code", { from, to });
  for (const fn of Array.from(relocationListeners)) {
    try {
      fn(from, to, worksheetId);
    } catch {
      /* a listener must never break a save */
    }
  }
}

/** What a record write finally landed as (the per-question payload follows it). */
export interface LandedRecord {
  id: string;
  perQuestionRef: string;
  /** The cloud already held this paper's record in a newer / more complete state: nothing was written. */
  stale?: boolean;
}
interface Deferred {
  promise: Promise<LandedRecord>;
  resolve: (l: LandedRecord) => void;
  reject: (e: unknown) => void;
}
function newDeferred(): Deferred {
  let resolve!: (l: LandedRecord) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<LandedRecord>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  promise.catch(() => undefined); // a rejection nobody awaits must not surface as unhandled
  return { promise, resolve, reject };
}
/** In-flight record writes, by (uid, code, paper). Each ATTEMPT has its own deferred: a failed attempt
 *  rejects it (a payload waiting on it fails and is retried by its own outbox chain) and a fresh one
 *  is installed for the retry. The entry is removed once the record lands. */
interface SettleEntry {
  current: Deferred;
}
const recordSettles = new Map<string, SettleEntry>();
/** Records whose write was refused as stale (a newer / graded copy stands): their payload must not be written either. */
const staleKeys = new Set<string>();
/** Records whose DEVICE copy kept a graded record against an incoming partial/pending one: the payload's device copy must not replace it either. */
const deviceKept = new Set<string>();
function markStale(uid: string, original: SessionRecord, landed: LandedRecord): void {
  staleKeys.add(settleKey(uid, original));
  staleKeys.add(settleKey(uid, { id: landed.id, worksheetId: original.worksheetId }));
  while (staleKeys.size > REDIRECT_CAP) staleKeys.delete(staleKeys.values().next().value as string);
}
/** A payload written by a partial / pending save (nothing subjective graded yet). */
function payloadIsPartial(p: SessionPerQuestionPayload): boolean {
  const r = p.response as { pendingCount?: number; gradedCount?: number } | undefined;
  return !!r && ((Number(r.pendingCount) || 0) > 0 || r.gradedCount === 0);
}
/** Where a paper's record finally landed when that was NOT the code it asked for - sticky (bounded),
 *  so a payload written after the record landed still goes to the right ref. */
const redirects = new Map<string, LandedRecord>();
const REDIRECT_CAP = 100;
/** Test seam: forget in-memory relocation state (redirects, in-flight settles, stale marks). */
export function __resetRecordSafeForTests(): void {
  redirects.clear();
  recordSettles.clear();
  staleKeys.clear();
  deviceKept.clear();
}
function settleKey(uid: string, record: Pick<SessionRecord, "id" | "worksheetId">): string {
  return `${uid}|${record.id}|${record.worksheetId}`;
}
function addRedirect(uid: string, original: SessionRecord, landed: LandedRecord): void {
  if (landed.id === original.id) return;
  const key = settleKey(uid, original);
  redirects.delete(key);
  redirects.set(key, landed);
  while (redirects.size > REDIRECT_CAP) redirects.delete(redirects.keys().next().value as string);
}
function openRecordSettle(uid: string, record: SessionRecord): SettleEntry {
  const key = settleKey(uid, record);
  staleKeys.delete(key); // a fresh write for this paper/code starts clean
  const prior = recordSettles.get(key);
  if (prior) prior.current.reject(new Error("record write superseded"));
  const entry: SettleEntry = { current: newDeferred() };
  recordSettles.set(key, entry);
  while (recordSettles.size > REDIRECT_CAP) recordSettles.delete(recordSettles.keys().next().value as string);
  return entry;
}

/**
 * The code this paper's record CURRENTLY has on this device (it may have moved to a free code while no page was
 * open), else `code`. An upload-later grade resolves the paper by identity, not by the code it was drawn with.
 */
export function currentCodeForPaper(
  user: AuthUser | null | undefined,
  worksheetId: string,
  surface: SessionSurface,
  code: string,
): string {
  const uid = user && user.uid && !user.isLocalSession ? user.uid : null;
  if (!uid || !worksheetId) return code;
  const own = loadLocalSessionRecords(uid).filter((r) => r.worksheetId === worksheetId && r.surface === surface);
  return own.some((r) => r.id === code) ? code : own[0]?.id ?? code;
}

/**
 * Move the device mirror's entry for a relocated grade to its new code. This paper's own copies at any other code
 * are dropped (one record per paper); a DIFFERENT paper's queued entry already sitting at the landed code is KEPT -
 * it is displaced to the next free code on the device (its own outbox entry settles its final code at send time).
 */
function relocateMirror(uid: string, original: SessionRecord, landed: LandedRecord): void {
  try {
    const moved = relocateRecord(original, landed.id);
    const all = loadLocalSessionRecords(uid);
    const rest = all.filter((r) => r.worksheetId !== original.worksheetId);
    const taken = new Set(all.map((r) => r.id));
    taken.add(landed.id);
    const list = rest.map((r) => (r.id === landed.id ? relocateRecord(r, freshCodeNotIn(r.id, taken)) : r));
    writeLocalSessionRecords(uid, [moved, ...list]);
  } catch {
    /* best-effort mirror */
  }
}

/** A read we can trust: a server answer. A cache-only answer cannot prove another device has not written the doc. */
function trustedExists(snap: { exists: () => boolean; metadata?: { fromCache?: boolean } }): boolean {
  if (snap.metadata && snap.metadata.fromCache) throw new Error("cache-only record read");
  return snap.exists();
}

/**
 * The cloud write: READ the doc, then write only if it is absent or the SAME paper's - and never a stale copy over
 * a newer one. A different paper's doc under the id -> try the next free code. A read we cannot trust (error, or a
 * cache-only answer) THROWS and nothing is written - the outbox retries; it never writes blind. Same
 * read-then-write guarantee as #1556's worksheet save.
 *
 * STALE (B): the same paper's doc is left alone (nothing written, `stale: true`) when it is already GRADED and the
 * incoming copy is a partial / pending one, or when its `updatedAt` is newer than this entry's queued time. That is
 * what an old outbox entry re-sent after the walk X -> X+1 would otherwise do to the graded record at X+1.
 *
 * RACE WINDOW (honest): the read and the setDoc are two calls, NOT a transaction (the outbox contract is a plain
 * setDoc), so a different paper - or a newer grade - written into the same id in the few milliseconds between them
 * could still be replaced. Codes are minted unique per student, so reaching it needs two tabs/devices writing the
 * same code at the same instant. `firstSnap` lets a caller that already read the doc reuse that read.
 */
async function setRecordGuarded(
  uid: string,
  original: SessionRecord,
  queuedAt: string,
  firstSnap?: { exists: () => boolean; data: () => unknown; metadata?: { fromCache?: boolean } },
  isResend = false,
): Promise<LandedRecord> {
  let candidate = original;
  const taken = new Set<string>();
  for (let i = 0; i < 200; i++) {
    const attempt = candidate;
    const snap =
      i === 0 && firstSnap
        ? firstSnap
        : await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, "sessionRecords", uid, "records", sanitizeDocId(attempt.id))));
    const exists = trustedExists(snap);
    const cur = exists ? (snap.data() as Partial<SessionRecord> & { updatedAt?: unknown }) : undefined;
    if (!exists || recordsAreSamePaper(cur, attempt)) {
      const incomingDone = attempt.status === "graded";
      const stale =
        !!cur &&
        ((cur.status === "graded" && !incomingDone) ||
          // the device clock is only trusted for a RE-SEND (trunk's rule): a first-attempt re-grade from a device whose
          // clock is behind must not be dropped as "older"
          (isResend && typeof cur.updatedAt === "string" && cur.updatedAt > queuedAt));
      const landed: LandedRecord = { id: attempt.id, perQuestionRef: attempt.perQuestionRef, ...(stale ? { stale: true } : {}) };
      if (!stale) {
        const data = stripUndefined({ ...attempt, updatedAt: queuedAt });
        await withFirestore(({ fs, db }) => fs.setDoc(fs.doc(db, "sessionRecords", uid, "records", sanitizeDocId(attempt.id)), data));
      }
      if (attempt.id !== original.id) {
        noteRecordRelocated(original.id, attempt.id, original.worksheetId);
        addRedirect(uid, original, landed);
      }
      return landed;
    }
    taken.add(attempt.id);
    candidate = relocateRecord(original, freshCodeNotIn(attempt.id, taken));
  }
  throw new Error("no free record code");
}

// ── RECORD-SAFE-1: Chapter Test / Full Mock codes are unique per student ─────────────────────────

/** The code could not be checked against the student's saved papers (offline / read error): no code is minted. */
export class RecordCodeCheckError extends Error {
  constructor() {
    super("Could not check your saved papers");
    this.name = "RecordCodeCheckError";
  }
}

/** What the student sees when the check could not be completed (the page offers a retry). */
export const RECORD_CODE_CHECK_FAILED_LINE =
  "We couldn’t check your saved papers just now, so we haven’t started a new one. Please try again in a moment.";

const RECORD_CODE_RETRY_MS = 400;
function pauseMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type CodeState = "free" | "taken" | "unknown";
interface DocRead {
  state: CodeState;
  data?: Record<string, unknown>;
}

/** One doc read: absent = free; a failed or cache-only answer (cannot prove absence) is retried once, then unknown. */
async function readDocState(uid: string, sub: string, id: string, retryMs: number): Promise<DocRead> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const snap = await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, "sessionRecords", uid, sub, id)));
      if (snap.metadata && snap.metadata.fromCache) throw new Error("cache-only");
      return snap.exists() ? { state: "taken", data: snap.data() as Record<string, unknown> } : { state: "free" };
    } catch (error) {
      console.warn("[sessionRecords] code check read failed", error);
      if (attempt === 0) await pauseMs(retryMs);
    }
  }
  return { state: "unknown" };
}

/** The saved-paper store a code lives in (F5): CT -> chapterTestPapers, FM -> fullMockPapers, WS -> worksheetPapers. */
function paperStoreFor(code: string): string {
  return code.startsWith("CT-") ? "chapterTestPapers" : code.startsWith("FM-") ? "fullMockPapers" : "worksheetPapers";
}

/**
 * Is `code` free for a NEW paper? The device list, the record doc AND the saved-paper doc must all say free
 * (anything under the code means taken). A read that cannot be trusted is "unknown".
 */
async function codeState(uid: string, code: string, known: ReadonlySet<string>, retryMs: number): Promise<CodeState> {
  const id = sanitizeDocId(code);
  if (known.has(code) || known.has(id)) return "taken";
  if (loadLocalSessionRecords(uid).some((r) => r.id === code || r.id === id)) return "taken";
  if (!isFirestoreEnabled()) return "free";
  const rec = await readDocState(uid, "records", id, retryMs);
  if (rec.state !== "free") return rec.state;
  const paper = await readDocState(uid, paperStoreFor(code), code, retryMs);
  return paper.state;
}

async function firstFreeSequence(
  uid: string,
  firstSeq: number,
  codeOf: (n: number) => string,
  records: readonly SessionRecord[],
  retryMs: number,
): Promise<number> {
  const known = new Set(records.map((r) => r.id));
  for (let n = firstSeq; n < firstSeq + 200; n++) {
    const st = await codeState(uid, codeOf(n), known, retryMs);
    if (st === "unknown") throw new RecordCodeCheckError();
    if (st === "free") return n;
  }
  throw new RecordCodeCheckError();
}

/**
 * The Chapter Test code/#NN, verified against the student's real documents. Count-based start (as before),
 * then the next number whenever a record or saved paper already holds the code. A check that cannot be
 * completed THROWS RecordCodeCheckError and mints nothing. Signed out / device-only: the count (nothing in
 * the cloud to collide with).
 */
export async function mintUniqueChapterTestNomenclature(
  subject: SessionSubject,
  topicKey: string,
  topicLabel: string,
  records: readonly SessionRecord[],
  user: AuthUser | null | undefined,
  opts: { retryDelayMs?: number } = {},
): Promise<ChapterTestNomenclature> {
  const first = chapterTestSequence(records as SessionRecord[], subject, topicKey);
  const uid = writableUid(user);
  if (!uid) return chapterTestNomenclature(subject, topicKey, topicLabel, first);
  const n = await firstFreeSequence(
    uid,
    first,
    (k) => chapterTestNomenclature(subject, topicKey, topicLabel, k).code,
    records,
    opts.retryDelayMs ?? RECORD_CODE_RETRY_MS,
  );
  return chapterTestNomenclature(subject, topicKey, topicLabel, n);
}

/** The Full Mock code/#NN, verified the same way (see mintUniqueChapterTestNomenclature). */
export async function mintUniqueFullMockNomenclature(
  subject: SessionSubject,
  records: readonly SessionRecord[],
  user: AuthUser | null | undefined,
  opts: { retryDelayMs?: number } = {},
): Promise<FullMockNomenclature> {
  const first = fullMockSequence(records as SessionRecord[], subject);
  const uid = writableUid(user);
  if (!uid) return fullMockNomenclature(subject, first);
  const n = await firstFreeSequence(
    uid,
    first,
    (k) => fullMockNomenclature(subject, k).code,
    records,
    opts.retryDelayMs ?? RECORD_CODE_RETRY_MS,
  );
  return fullMockNomenclature(subject, n);
}

// ── Writes ───────────────────────────────────────────────────────────────────

/**
 * Persist ONE session record. Idempotent by `id` (= the surface code) — a re-grade
 * / re-open overwrites the same doc, never duplicates. Honest-failure: skips
 * signed-out / local / anonymous sessions (returns a typed outcome, never throws).
 * Fire-and-forget cloud write with a LOGGED catch (D32 lesson: never silently swallow).
 */
export function writeSessionRecord(
  user: AuthUser | null | undefined,
  record: SessionRecord,
): WriteSessionOutcome {
  return writeSessionRecordCore(user, record).outcome;
}

/** The result of a resolved write: the outcome AND the code the record was finally saved under. */
export interface ResolvedWrite {
  outcome: WriteSessionOutcome;
  /** The code the record is (or, when queued, will be) saved under. */
  code: string;
  /** The record as written (id / perQuestionRef / dedupKey follow `code`). */
  record: SessionRecord;
  /** false = the cloud has not been asked yet: the write is queued under `code` and the send re-checks the stored
   *  doc (it may still land on a later code - listen with `onRecordRelocated`; the payload follows). */
  resolved: boolean;
}

/**
 * RECORD-SAFE-1 - write the record NOW, with no network wait: the device copy and the outbox entry go in
 * immediately under the requested code (the device mirror may already move it to a free code; that code is
 * returned). The cloud write then checks the stored doc and, if the code belongs to ANOTHER paper, saves the grade
 * under the next free code, MOVES the device + outbox entries to it, and notifies `onRecordRelocated` listeners
 * (the Chapter Test / Full Mock pages follow it). The per-question payload follows through the same redirect.
 * Nothing waits on a read, so closing the tab right after submit loses nothing.
 */
export async function writeSessionRecordResolved(
  user: AuthUser | null | undefined,
  record: SessionRecord,
): Promise<ResolvedWrite> {
  const core = writeSessionRecordCore(user, record);
  return { outcome: core.outcome, code: core.record.id, record: core.record, resolved: !isFirestoreEnabled() };
}

function writeSessionRecordCore(
  user: AuthUser | null | undefined,
  recordIn: SessionRecord,
): { outcome: WriteSessionOutcome; record: SessionRecord } {
  let record = recordIn;
  if (!user || !user.uid) return { outcome: "skipped-no-user", record };
  if (user.isLocalSession) return { outcome: "skipped-local", record };
  if (!record.id) return { outcome: "skipped-invalid", record };
  const uid = user.uid;

  // RECORD-SAFE-1: a record may only replace a record of the SAME paper. The mirror is checked
  // here (so a device-only session is protected too); the cloud doc is read before the write
  // below. A different paper's record under this id means the grade is saved under a fresh code.
  const mirror = loadLocalSessionRecords(uid);
  const clash = mirror.find((r) => r.id === record.id);
  if (clash && !recordsAreSamePaper(clash, record)) {
    // F1: THIS paper's own record may already live at another code (it was moved while no page was open): REUSE it
    // before minting anything, or the grade would land as a second record and the first stay pending forever.
    const own = mirror.find((r) => r.worksheetId === record.worksheetId && r.surface === record.surface && r.id !== record.id);
    const taken = new Set(mirror.map((r) => r.id));
    const moved = relocateRecord(record, own ? own.id : freshCodeNotIn(record.id, taken));
    noteRecordRelocated(clash.id, moved.id, record.worksheetId);
    // the per-question payload must follow the record from the very first call (registered synchronously)
    addRedirect(uid, record, { id: moved.id, perQuestionRef: moved.perQuestionRef });
    record = moved;
  }
  // F3: the device copy follows the cloud's rule - a graded record of this paper is not replaced by a partial/pending one
  const heldHere = mirror.find((r) => r.id === record.id);
  const keepMirror = !!heldHere && recordsAreSamePaper(heldHere, record) && heldHere.status === "graded" && record.status !== "graded";
  if (keepMirror) deviceKept.add(settleKey(uid, record));
  else deviceKept.delete(settleKey(uid, record));

  // localStorage mirror — idempotent by id (replace, newest-first).
  try {
    if (!keepMirror) {
      const list = mirror.filter((r) => r.id !== record.id);
      writeLocalSessionRecords(uid, [record, ...list]);
    }
  } catch {
    /* best-effort */
  }

  if (isFirestoreEnabled() && uid !== "anonymous") {
    // N5 (verifier, controller fix round 2026-10-05; owner ruling "re-grade replaces") — a FULL
    // replace, never `{ merge: true }`: a re-grade that omits an optional field (its versioned
    // marks, its per-question topics, `notGradedAllUnread`) must not inherit the earlier write's
    // value, or the tutor's opener and the history card read a stale grade. This is the only
    // writer of the doc, and it always writes the whole record (the local mirror already replaces).
    // SAVE-SYNC-1 (D190): the same full-replace write, but TRACKED — queued in the per-uid outbox
    // first, retried with backoff, re-sent on the next load / `online` if the tab closed or the
    // network stayed down. The first attempt still runs synchronously, as before.
    // RECORD-SAFE-1: read-then-write (setRecordGuarded) that refuses to replace a DIFFERENT paper's record or a newer grade.
    const queuedAt = new Date().toISOString();
    const original = record;
    const settle = openRecordSettle(uid, original);
    const skey = settleKey(uid, original);
    trackCloudWrite(
      uid,
      "record",
      original.id,
      queuedAt,
      () =>
        setRecordGuarded(uid, original, queuedAt)
          .then(
            (landed) => {
              settle.current.resolve(landed);
              if (landed.stale) markStale(uid, original, landed);
              if (recordSettles.get(skey) === settle) recordSettles.delete(skey);
              if (landed.id !== original.id && !landed.stale) relocateMirror(uid, original, landed);
              return landed.stale ? ("stale" as const) : landed; // stale: nothing was written - never claim "saved"
            },
            (error) => {
              // F3: this attempt failed - a payload waiting on it fails too (and retries on its own chain)
              settle.current.reject(error);
              settle.current = newDeferred();
              throw error;
            },
          )
          .finally(noteStudyDataChanged), // MI-CONSISTENCY-1 — MI cards re-read once it lands
      // the body travels WITH the entry (the mirror is capped and cloud-wins on read); a record that is
      // not yet a graded result (a worksheet download, status "pending-upload") is tracked but never announced
      { body: original, quiet: original.status === "pending-upload" },
    );
  }
  return { outcome: "recorded", record };
}

// ── Per-question payload (perQuestionRef target) ─────────────────────────────

function readLocalPayloads(uid: string): Record<string, SessionPerQuestionPayload> {
  if (typeof window === "undefined" || !uid) return {};
  try {
    const raw = window.localStorage.getItem(payloadsKey(uid));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Put a payload in the device mirror - but NEVER over a payload that belongs to a DIFFERENT paper (F1).
 * Returns false when it was refused.
 */
function putLocalPayload(uid: string, payload: SessionPerQuestionPayload, removeRef?: string): boolean {
  try {
    const map = readLocalPayloads(uid);
    const prev = map[payload.ref];
    if (prev && prev.worksheetId !== payload.worksheetId) return false;
    // the same paper's copy that an early write left at the ref the record did NOT land on
    if (removeRef && removeRef !== payload.ref && map[removeRef]?.worksheetId === payload.worksheetId) delete map[removeRef];
    map[payload.ref] = payload;
    // Cap: keep the most-recent payloads only.
    const entries = Object.values(map).sort((a, b) => b.gradedAt - a.gradedAt).slice(0, MAX_LOCAL_PAYLOADS);
    const trimmed: Record<string, SessionPerQuestionPayload> = {};
    for (const e of entries) trimmed[e.ref] = e;
    if (typeof window !== "undefined") window.localStorage.setItem(payloadsKey(uid), JSON.stringify(trimmed));
    return true;
  } catch {
    return true; /* best-effort mirror (quota / SSR): not a conflict */
  }
}

/** Follow the sticky redirects from `code` to where the paper's record finally is (a record can move twice). */
function chase(uid: string, code: string, worksheetId: string): LandedRecord | undefined {
  let last: LandedRecord | undefined;
  let cur = code;
  for (let i = 0; i < 8; i++) {
    const next = redirects.get(settleKey(uid, { id: cur, worksheetId }));
    if (!next || next.id === cur) break;
    last = next;
    cur = next.id;
  }
  return last;
}

function followRedirect(payload: SessionPerQuestionPayload, landed: LandedRecord | undefined): SessionPerQuestionPayload {
  return landed && landed.perQuestionRef && landed.perQuestionRef !== payload.ref
    ? { ...payload, ref: landed.perQuestionRef, code: landed.id }
    : payload;
}

/**
 * The cloud payload write: read the doc, replace only the SAME paper's. Returns "kept" when the doc is
 * another paper's (never replaced). An untrusted read throws (the outbox retries).
 */
async function setPayloadGuarded(uid: string, target: SessionPerQuestionPayload, queuedAt: string): Promise<"written" | "kept"> {
  const data = stripUndefined({ ...target, updatedAt: queuedAt });
  return withFirestore(async ({ fs, db }) => {
    const ref = fs.doc(db, "sessionRecords", uid, "perQuestion", sanitizeDocId(target.ref));
    const snap = await fs.getDoc(ref);
    if (trustedExists(snap)) {
      const other = (snap.data() as { worksheetId?: string } | undefined)?.worksheetId;
      if (!other || other !== target.worksheetId) return "kept" as const; // another paper's: never replaced
    }
    await fs.setDoc(ref, data);
    return "written" as const;
  });
}

/**
 * Persist the per-question grade payload the record's `perQuestionRef` points at,
 * so "review my answers" can re-open the graded sheet from a history entry (§1b) —
 * cross-device. Best-effort mirror + fire-and-forget cloud write; honest-failure gated.
 * RECORD-SAFE-1: if the record this payload belongs to was saved under a different code than the one the
 * caller still holds, the payload follows it - to the same ref, in the cloud AND on the device.
 */
export function writeSessionPerQuestion(
  user: AuthUser | null | undefined,
  payloadIn: SessionPerQuestionPayload,
): void {
  if (!user || !user.uid || user.isLocalSession || !payloadIn.ref) return;
  const uid = user.uid;
  const wsKey = settleKey(uid, { id: payloadIn.code, worksheetId: payloadIn.worksheetId });
  const known = followRedirect(payloadIn, chase(uid, payloadIn.code, payloadIn.worksheetId));
  const stashed = pendingQuestionTexts.get(payloadIn.ref) ?? pendingQuestionTexts.get(known.ref);
  pendingQuestionTexts.delete(payloadIn.ref);
  pendingQuestionTexts.delete(known.ref);
  const payload: SessionPerQuestionPayload = stashed && !known.questionTexts ? { ...known, questionTexts: stashed } : known;

  // Device copy now - unless the ref holds ANOTHER paper's payload (a record write may be relocating this one;
  // the cloud step below writes the device copy once it knows where the record landed).
  // F2b: a partial/pending payload never replaces the device payload of a record the device kept GRADED
  const localWritten = deviceKept.has(settleKey(uid, { id: payload.code, worksheetId: payload.worksheetId })) ? true : putLocalPayload(uid, payload);

  if (isFirestoreEnabled() && uid !== "anonymous") {
    // N5 — the same full replace for the payload a re-grade rewrites (Firestore merges nested maps,
    // so a stale `response` field would otherwise survive under the new grade).
    // SAVE-SYNC-1 (D190): tracked like the record write above.
    const queuedAt = new Date().toISOString();
    trackCloudWrite(
      uid,
      "perQuestion",
      payload.ref,
      queuedAt,
      async () => {
        // The payload follows its record: wait for an in-flight record write (a failed attempt rejects this,
        // and this chain retries), else use where it already landed.
        const entry = recordSettles.get(settleKey(uid, { id: payload.code, worksheetId: payload.worksheetId })) ?? recordSettles.get(wsKey);
        if (!entry && (staleKeys.has(wsKey) || staleKeys.has(settleKey(uid, { id: payload.code, worksheetId: payload.worksheetId })))) return "stale" as const;
        const first = entry ? await entry.current.promise : undefined;
        // a payload whose record moved TWICE goes to the FINAL key
        // F2: the record write was refused as stale (a newer/graded copy stands): the payload is not written over it
        if (first?.stale) return "stale" as const;
        const landed = chase(uid, first?.id ?? payload.code, payload.worksheetId) ?? first;
        const target = followRedirect(payload, landed);
        if ((target !== payload || !localWritten) && !deviceKept.has(settleKey(uid, { id: target.code, worksheetId: target.worksheetId }))) putLocalPayload(uid, target, payload.ref);
        const result = await setPayloadGuarded(uid, target, queuedAt).finally(noteStudyDataChanged); // MI-CONSISTENCY-1
        // "kept" = the target ref holds another paper's payload and nothing says where ours should go:
        // never replace it, never claim saved - fail so the chain retries and finally shows failed.
        if (result === "kept") throw new Error("per-question ref belongs to another paper");
        return result;
      },
      { body: payload },
    );
  }
}

/**
 * SAVE-SYNC-1 (D190) — re-send ONE outbox entry from the localStorage mirror (next load, or the
 * browser `online` event). Same full-replace write as the first attempt, carrying the ORIGINAL
 * queued time as `updatedAt`. It NEVER overwrites a cloud copy that is newer than that time
 * (another device re-graded the same id meanwhile). Throws on a network failure so the outbox
 * keeps the entry.
 */
export async function resendOutboxEntry(
  uid: string,
  entry: OutboxEntry,
  isCurrent: () => boolean = () => true,
): Promise<ResendOutcome> {
  if (!isFirestoreEnabled() || !uid || uid === "anonymous") return "no-cloud";
  // The queued body first (it is exactly what was graded when the write was queued); the mirror only
  // for an entry that carries none. A re-grade that overwrote the mirror, a trimmed mirror, or a cloud
  // read that put an older copy back can no longer change what is re-sent.
  const body = (entry.body ??
    (entry.kind === "record"
      ? loadLocalSessionRecords(uid).find((r) => r.id === entry.id)
      : readLocalPayloads(uid)[entry.id])) as SessionRecord | SessionPerQuestionPayload | undefined;
  if (!body) return "no-local-copy";
  // a mirror fallback (the entry's own body was stripped) is used ONLY if it is the same grade: the cloud-wins read can have put an
  // older copy back, and re-sending it stamped with the new queued time would overwrite the re-grade
  if (entry.body === undefined && entry.gradedAt !== undefined && (body as { gradedAt?: unknown }).gradedAt !== entry.gradedAt) {
    return "no-local-copy";
  }
  // RECORD-SAFE-1: a re-send is never allowed to replace a DIFFERENT paper's doc.
  // A payload is re-targeted to where its record landed (F2: sticky redirect, else the device list), and is
  // never written over another paper's payload.
  if (entry.kind === "perQuestion") {
    const pb = body as SessionPerQuestionPayload;
    // C: after a reload the payload must NOT race ahead of its own record. While the same paper's record entry is
    // still queued, its final code is not known: wait (this throws, the chain retries) and then use the resolved code.
    const recordStillQueued = readOutbox(uid).some(
      (e) => e.kind === "record" && (e.id === pb.code || (e.body as { worksheetId?: string } | undefined)?.worksheetId === pb.worksheetId),
    );
    if (recordStillQueued) throw new Error("this paper's record is still being saved");
    const redirected = chase(uid, pb.code, pb.worksheetId);
    const rec = redirected
      ? undefined
      : loadLocalSessionRecords(uid).find((r) => r.worksheetId === pb.worksheetId && r.perQuestionRef && r.perQuestionRef !== pb.ref && r.surface === pb.surface);
    const target = followRedirect(pb, redirected ?? (rec ? { id: rec.id, perQuestionRef: rec.perQuestionRef } : undefined));
    // F2a: never replace a graded paper's payload with a partial/pending one. The record's refusal is remembered for
    // this session; across a reload it is re-derived by reading the record itself.
    if (staleKeys.has(settleKey(uid, { id: pb.code, worksheetId: pb.worksheetId })) || staleKeys.has(settleKey(uid, { id: target.code, worksheetId: pb.worksheetId }))) return "stale";
    if (payloadIsPartial(pb)) {
      const recSnap = await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, "sessionRecords", uid, "records", sanitizeDocId(target.code))));
      if (trustedExists(recSnap)) {
        const r = recSnap.data() as Partial<SessionRecord>;
        if (r.worksheetId === pb.worksheetId && r.status === "graded") return "stale";
      }
    }
    const cur = await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, "sessionRecords", uid, "perQuestion", sanitizeDocId(target.ref))));
    const curAt = cur.exists() ? (cur.data() as { updatedAt?: unknown } | undefined)?.updatedAt : undefined;
    if (cur.exists() && (cur.data() as { worksheetId?: string } | undefined)?.worksheetId === target.worksheetId && typeof curAt === "string" && curAt > entry.queuedAt) return "cloud-newer";
    if (!isCurrent()) return "superseded";
    const res = await setPayloadGuarded(uid, target, entry.queuedAt);
    if (res === "kept") throw new Error("per-question ref belongs to another paper"); // the record may not have landed yet: retry, never drop
    if (target !== pb) putLocalPayload(uid, target, pb.ref);
    return "sent";
  }
  const docPath = [uid, "records", sanitizeDocId(entry.id)] as const;
  const existing = await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, "sessionRecords", ...docPath)));
  const cloudAt = existing.exists() ? (existing.data() as { updatedAt?: unknown } | undefined)?.updatedAt : undefined;
  if (typeof cloudAt === "string" && cloudAt > entry.queuedAt && recordsAreSamePaper(existing.data() as Partial<SessionRecord>, body as SessionRecord)) return "cloud-newer";
  // a re-grade of this id may have been queued while we awaited the read: its chain owns the id now
  if (!isCurrent()) return "superseded";
  const landed = await setRecordGuarded(uid, body as SessionRecord, entry.queuedAt, existing, true);
  if (landed.id !== entry.id && !landed.stale) relocateMirror(uid, body as SessionRecord, landed);
  if (landed.stale) markStale(uid, body as SessionRecord, landed);
  return landed.stale ? "stale" : "sent";
}

/** Read a stored per-question payload by ref — local-first, then cloud (§1b reader). */
export async function getSessionPerQuestion(
  uid: string | null | undefined,
  ref: string,
): Promise<SessionPerQuestionPayload | null> {
  const id = readableUid(uid);
  if (!id || !ref) return null;
  const local = readLocalPayloads(id)[ref];
  if (local) return local;
  if (!isFirestoreEnabled()) return null;
  try {
    const snap = await withFirestore(({ fs, db }) => fs.getDocs(fs.collection(db, "sessionRecords", id, "perQuestion")));
    const match = snap.docs.map((d) => d.data() as SessionPerQuestionPayload).find((p) => p?.ref === ref);
    return match ?? null;
  } catch (error) {
    console.warn("[sessionRecords] perQuestion read failed", { uid: id, ref, error });
    return null;
  }
}

/** RESULT-LIST-BACKFILL-1 (ADDITIVE, READ-ONLY) - the device mirror's payloads by ref, parsed ONCE
 *  (a caller looks up many refs in the one map). Synchronous (localStorage only, no network). */
export function readLocalSessionPerQuestionMap(uid: string | null | undefined): Readonly<Record<string, SessionPerQuestionPayload>> {
  const id = readableUid(uid);
  return id ? readLocalPayloads(id) : {};
}

/** RESULT-LIST-BACKFILL-1 (ADDITIVE, READ-ONLY) - ONE payload doc read by its id (the same
 *  `sessionRecords/{uid}/perQuestion/{ref}` doc `writeSessionPerQuestion` writes), never the whole
 *  collection. null when absent, another ref's, Firestore is off or the read fails. Never writes. */
export async function getSessionPerQuestionDocFromCloud(
  uid: string | null | undefined,
  ref: string,
): Promise<SessionPerQuestionPayload | null> {
  const id = readableUid(uid);
  if (!id || !ref || !isFirestoreEnabled()) return null;
  try {
    const snap = await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, "sessionRecords", id, "perQuestion", sanitizeDocId(ref))));
    if (!snap.exists()) return null;
    const p = snap.data() as SessionPerQuestionPayload | undefined;
    return p && p.ref === ref ? p : null;
  } catch {
    return null;
  }
}

/**
 * PR-B (ADDITIVE, READ-ONLY): fetch ALL per-question payloads for a uid in ONE
 * cloud round-trip, so the progress aggregator can join per-question marks →
 * concept/section without an N-per-ref read. Local-first union with the durable
 * subcollection (cloud wins per ref); never throws — honest-degrades to whatever is
 * available. The record WRITE shape is untouched; this only reads the same
 * `sessionRecords/{uid}/perQuestion` collection `getSessionPerQuestion` reads.
 */
export async function getAllSessionPerQuestionFromCloud(
  uid?: string | null,
): Promise<SessionPerQuestionPayload[]> {
  const id = readableUid(uid);
  if (!id) return [];
  const local = Object.values(readLocalPayloads(id));
  if (!isFirestoreEnabled()) return local;
  try {
    const snap = await withFirestore(({ fs, db }) => fs.getDocs(fs.collection(db, "sessionRecords", id, "perQuestion")));
    const rows = snap.docs
      .map((d) => d.data() as SessionPerQuestionPayload)
      .filter((p) => p && typeof p.ref === "string");
    if (!rows.length) return local;
    const byRef = new Map<string, SessionPerQuestionPayload>();
    for (const p of local) byRef.set(p.ref, p);
    for (const p of rows) byRef.set(p.ref, p); // cloud wins over the local mirror
    return Array.from(byRef.values());
  } catch (error) {
    console.warn("[sessionRecords] all perQuestion read failed", { uid: id, error });
    return local;
  }
}

// ── Durable #NN (§1c — DURABLE + cross-device, replaces the device-local count) ──

function subjectToNameableLabel(subject: SessionSubject): string {
  return subject === "science" ? "Science" : "Maths";
}

/**
 * Map worksheet session records into the `StoredWorksheetLite[]` shape the PURE
 * `worksheetNomenclature` builder counts within — so #NN becomes the count of a
 * student's existing sessionRecords for (subject, topic) + 1, DURABLE + cross-device,
 * replacing the old device-local `listStoredWorksheetsLite()` count. Preserves title +
 * subject fidelity so the builder's own grouping (single→topic / multi→MIX / full→FULL)
 * reproduces. The builder is left byte-identical; only the DATA SOURCE changes. Pure.
 */
export function worksheetLiteFromRecords(records: SessionRecord[]): StoredWorksheetLite[] {
  return records
    .filter((r) => r.surface === "worksheet")
    .map((r) => ({
      // The REAL physical worksheet id so worksheetNomenclature's findIndex matches on
      // re-grade (idempotent #NN); fall back to the code for pre-anchor records.
      worksheetId: r.worksheetId || r.perQuestionRef || r.id,
      subject: subjectToNameableLabel(r.subject),
      createdAt: new Date(r.gradedAt).toISOString(),
      title: r.title,
      topicKeys: r.topicKeys,
    }));
}

async function durableWorksheetLite(user?: AuthUser | null): Promise<StoredWorksheetLite[]> {
  const uid = writableUid(user) ?? readableUid();
  if (!uid) return [];
  return worksheetLiteFromRecords(await getSessionRecordsFromCloud(uid));
}

/**
 * The DURABLE nomenclature for a worksheet — minted once from the cross-device
 * sessionRecords count and FROZEN onto the stored worksheet, so the downloadable
 * questions sheet, the graded sheet, and the session-record id all agree on the same
 * `WS-{S}-{TOPIC}-{NN}` code. Idempotent: a worksheet that already carries a frozen
 * `code` short-circuits (no re-count, no shift). On a cloud miss / signed-out session
 * it falls back to whatever `fallback` list the caller supplies (the device-local
 * list) so a code is always produced.
 */
export async function ensureWorksheetSessionCode(
  worksheet: PersistedWorksheet,
  user?: AuthUser | null,
  fallback: StoredWorksheetLite[] = [],
): Promise<WorksheetNomenclature> {
  // Frozen already → reuse (mint-once). The in-memory `worksheet` may be stale (a
  // code minted at download-time is frozen onto localStorage, not the object the
  // grade panel holds), so fall back to the STORED copy's frozen code — this keeps
  // the downloadable sheet, the graded sheet, and the record id in agreement.
  const frozen = worksheet.code ? worksheet : getWorksheetSession(worksheet.worksheetId) ?? worksheet;
  if (frozen.code) {
    const base = worksheetNomenclature(frozen, fallback);
    return {
      code: frozen.code,
      name: frozen.name ?? base.name,
      kind: base.kind,
      sequence: typeof frozen.sequence === "number" ? frozen.sequence : base.sequence,
    };
  }

  let durable: StoredWorksheetLite[] = [];
  try {
    durable = await durableWorksheetLite(user);
  } catch (error) {
    console.warn("[sessionRecords] durable count read failed; using fallback", error);
  }
  // Durable count is the contract source; union the device-local fallback only when
  // the durable read yielded nothing (signed-out / offline) so we never lose a code.
  const source = durable.length ? durable : fallback;
  const nomen = worksheetNomenclature(worksheet, source);

  // Freeze onto the stored worksheet (best-effort, mint-once) so it can't shift.
  updateStoredWorksheetCode(worksheet.worksheetId, nomen.code, nomen.name, nomen.sequence);
  return nomen;
}

// ── Build a worksheet session record from a grade response ───────────────────

/**
 * Pure builder: assemble the §1 record from a worksheet + its grade response. The
 * response OMITS per-question topic/subject/section, so those are JOINED from
 * `worksheet.questions`. fourType is the server-reconciled mistakeSummary over
 * LEGIBLE questions only (couldNotRead never fabricated into a mistake or a 0).
 */
export function buildWorksheetSessionRecord(
  worksheet: PersistedWorksheet,
  response: WorksheetGradeResponse,
  nomen: Pick<WorksheetNomenclature, "code">,
  uid: string,
): SessionRecord {
  // H10 — the ONE reduction: not-graded and not-attempted questions carry no type; a v2
  // response also records its versioned marks (recordFourTypeAndMarks).
  const { fourType, marks } = recordFourTypeAndMarks(response.results);

  const status: SessionStatus =
    response.gradedCount <= 0
      ? "pending-upload"
      : response.pendingCount > 0
        ? "partial"
        : "graded";

  const code = nomen.code;
  return {
    id: code,
    worksheetId: worksheet.worksheetId,
    surface: "worksheet",
    title: worksheet.title,
    subject: /sci/i.test(String(worksheet.subject || "")) ? "science" : "maths",
    topicKeys: Array.from(new Set(worksheet.questions.map((q) => resolveCanonicalSlug(q.topicKey)).filter(Boolean))),
    questionIds: worksheet.questions.map((q) => q.id).filter(Boolean),
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    status,
    fourType,
    ...marks,
    sectionBreakdown: null,
    gradedAt: Date.now(),
    perQuestionRef: `ws:${code}`,
    dedupKey: `${uid}::${code}`,
  };
}

// ── Chapter Test (surface "chapter-test") — durable CT-{S}-{TOPIC}-{NN} / #NN ─────
//
// The chapter-test analogue of the worksheet nomenclature + record builder above.
// A chapter test is NOT a PersistedWorksheet in the worksheet store (decision D2 —
// its in-memory paper is never saved there), so its durable #NN cannot come from
// `listStoredWorksheetsLite`; it is the count of this student's EXISTING
// (subject, topic) chapter-test SessionRecords + 1, read cross-device from the same
// `sessionRecords/{uid}` store. The token reuses `topicAbbr` so a student sees a
// consistent scheme across surfaces (`WS-M-RN-03` ↔ `CT-M-RN-03`). Additive: the
// worksheet path above is left byte-unchanged.

export interface ChapterTestNomenclature {
  /** `CT-{S}-{TOPIC}-{NN}` — e.g. `CT-M-RN-02`. */
  code: string;
  /** Friendly name — e.g. `Real Numbers · Test #2` (spec §3). */
  name: string;
  sequence: number;
}

/** Durable #NN base: 1 + the count of this student's existing (subject, topic)
 *  chapter-test records. Pure — the caller supplies the fetched records. */
export function chapterTestSequence(
  records: SessionRecord[],
  subject: SessionSubject,
  topicKey: string,
): number {
  const slug = resolveCanonicalSlug(topicKey);
  const count = records.filter(
    (r) =>
      r.surface === "chapter-test" &&
      r.subject === subject &&
      r.topicKeys.some((k) => resolveCanonicalSlug(k) === slug),
  ).length;
  return count + 1;
}

/** Build the CT code + name from a resolved sequence (pure). */
export function chapterTestNomenclature(
  subject: SessionSubject,
  topicKey: string,
  topicLabel: string,
  sequence: number,
): ChapterTestNomenclature {
  const sl = subject === "science" ? "S" : "M";
  const token = topicAbbr(topicKey);
  const code = `CT-${sl}-${token}-${String(sequence).padStart(2, "0")}`;
  const name = `${topicLabel || "Chapter"} · Test #${sequence}`;
  return { code, name, sequence };
}

/**
 * Mint the DURABLE chapter-test nomenclature ONCE, from the cross-device record
 * count. MUST be called exactly once per test, BEFORE the first (partial) record is
 * written — otherwise the just-written record would inflate its own #NN. The caller
 * freezes the returned code in page state and reuses it for BOTH the partial and the
 * full record (record id = code → idempotent overwrite, never a double-count).
 * Honest-degrade: on a signed-out / offline read it falls back to sequence 1.
 */
export async function ensureChapterTestSessionCode(
  subject: SessionSubject,
  topicKey: string,
  topicLabel: string,
  user?: AuthUser | null,
): Promise<ChapterTestNomenclature> {
  let records: SessionRecord[] = [];
  try {
    const uid = writableUid(user) ?? readableUid();
    if (uid) records = await getSessionRecordsFromCloud(uid);
  } catch (error) {
    console.warn("[sessionRecords] CT durable count read failed; using fallback", error);
  }
  const sequence = chapterTestSequence(records, subject, topicKey);
  return chapterTestNomenclature(subject, topicKey, topicLabel, sequence);
}

/**
 * Assemble the §1 record for a chapter test from its UNIFIED response — objective
 * (Section A, graded on submit) + subjective (B–D) results in ONE
 * WorksheetGradeResponse (built by chapterTestGradeService). This mirrors
 * buildWorksheetSessionRecord: honest graded subtotal (pending excluded, never a
 * fabricated 0), fourType from per-question mistakeSummary (objective carries none —
 * MCQs are never an MI signal), status from graded/pending counts. Two phases fall
 * out of the same shape: at submit the subjective questions are `couldNotRead`
 * (pending) → status "partial"; after upload they carry real grades → "graded".
 * `sectionBreakdown` is ALWAYS null for chapter-test (decision D3 — the A–D lens is
 * DERIVED at render from the stored per-question marks, never denormalised here).
 */
export function buildChapterTestSessionRecord(args: {
  paper: PersistedWorksheet;
  code: string;
  subject: SessionSubject;
  topicKey: string;
  response: WorksheetGradeResponse;
  uid: string;
}): SessionRecord {
  const { paper, code, subject, topicKey, response, uid } = args;

  // H10 — the ONE reduction: not-graded and not-attempted questions carry no type; a v2
  // response also records its versioned marks (recordFourTypeAndMarks).
  const { fourType, marks } = recordFourTypeAndMarks(response.results);

  const status: SessionStatus =
    response.gradedCount <= 0
      ? "pending-upload"
      : response.pendingCount > 0
        ? "partial"
        : "graded";

  return {
    id: code,
    worksheetId: paper.worksheetId,
    surface: "chapter-test",
    title: paper.name ?? paper.title,
    // REVEAL-SUBJECT-1: the PAPER's subject (the caller's — the page route's — only when the paper names none).
    subject: paperSessionSubject(paper, code, subject),
    topicKeys: Array.from(
      new Set(
        [
          resolveCanonicalSlug(topicKey),
          ...paper.questions.map((q) => resolveCanonicalSlug(q.topicKey)),
        ].filter(Boolean),
      ),
    ),
    questionIds: paper.questions.map((q) => q.id).filter(Boolean),
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    status,
    fourType,
    ...marks,
    sectionBreakdown: null,
    gradedAt: Date.now(),
    perQuestionRef: `ct:${code}`,
    dedupKey: `${uid}::${code}`,
    writtenGraded: responseHasGradedWritten(paper, response),
  };
}

// ── Full Mock (surface "full-mock") — durable FM-{S}-{NN} / Mock #N ──────────────
//
// The full-mock analogue of the chapter-test trio above. A mock is SUBJECT-scoped
// (whole-subject board paper, no topic), so its #NN counts this student's existing
// full-mock records for the SUBJECT. The in-memory paper is never saved to the
// worksheet store (the CT D2 precedent), so the durable count reads the same
// cross-device `sessionRecords/{uid}` store. Additive: the worksheet and
// chapter-test paths above are byte-unchanged.

export interface FullMockNomenclature {
  /** `FM-{M|S}-{NN}` — e.g. `FM-M-04`. */
  code: string;
  /** Friendly name — e.g. `Maths · Mock #4` (spec §2). */
  name: string;
  sequence: number;
}

/** Durable #NN base: 1 + the count of this student's existing full-mock records
 *  for the subject. Pure — the caller supplies the fetched records. */
export function fullMockSequence(records: SessionRecord[], subject: SessionSubject): number {
  return records.filter((r) => r.surface === "full-mock" && r.subject === subject).length + 1;
}

/** Build the FM code + name from a resolved sequence (pure). */
export function fullMockNomenclature(
  subject: SessionSubject,
  sequence: number,
): FullMockNomenclature {
  const sl = subject === "science" ? "S" : "M";
  const code = `FM-${sl}-${String(sequence).padStart(2, "0")}`;
  const name = `${subjectToNameableLabel(subject)} · Mock #${sequence}`;
  return { code, name, sequence };
}

/**
 * Assemble the §1 record for a Full Mock from its UNIFIED response (objective
 * Section A graded at submit + subjective B–E graded-or-pending) — the same
 * honest reduction as the chapter-test builder: graded subtotal excludes pending
 * (never a fabricated 0), fourType from per-question mistakeSummary (objective
 * carries none — MCQs are never an MI signal), status from graded/pending counts.
 * `sectionBreakdown` stays NULL (owner decision 3, 2026-07-12): both the section
 * and the chapter lens are DERIVED at render from questionIds/marks — §6
 * derive-don't-denormalize. `focus` carries the §8b aggregates when measured.
 */
export function buildFullMockSessionRecord(args: {
  paper: PersistedWorksheet;
  code: string;
  subject: SessionSubject;
  response: WorksheetGradeResponse;
  uid: string;
  focus?: SessionFocusAggregates;
}): SessionRecord {
  const { paper, code, subject, response, uid, focus } = args;

  // H10 — the ONE reduction: not-graded and not-attempted questions carry no type; a v2
  // response also records its versioned marks (recordFourTypeAndMarks).
  const { fourType, marks } = recordFourTypeAndMarks(response.results);

  const status: SessionStatus =
    response.gradedCount <= 0
      ? "pending-upload"
      : response.pendingCount > 0
        ? "partial"
        : "graded";

  return {
    id: code,
    worksheetId: paper.worksheetId,
    surface: "full-mock",
    title: paper.name ?? paper.title,
    // REVEAL-SUBJECT-1: the PAPER's subject (the caller's — the page route's — only when the paper names none). A Maths mock
    // opened from "My results" on the Science route was saved as Science by its reveal-all / grade / mark.
    subject: paperSessionSubject(paper, code, subject),
    topicKeys: Array.from(
      new Set(paper.questions.map((q) => resolveCanonicalSlug(q.topicKey)).filter(Boolean)),
    ),
    questionIds: paper.questions.map((q) => q.id).filter(Boolean),
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    status,
    fourType,
    ...marks,
    sectionBreakdown: null,
    gradedAt: Date.now(),
    perQuestionRef: `fm:${code}`,
    dedupKey: `${uid}::${code}`,
    writtenGraded: responseHasGradedWritten(paper, response),
    ...(focus ? { focus } : {}),
  };
}

// ── Check & Improve (surface "check-improve") — durable CI-{S}-{TOK}-{NN} ────────
//
// The C&I analogue of the chapter-test trio above. The CODE FORMAT is the one the
// page already prints on the graded sheet (`CI-{S}-{TOK4}-{NN}`, token = first four
// letters of the canonical slug, `MIX` when no single topic resolved) — only the
// SEQUENCE source changes: the old device-local localStorage count (`lt:ci-multi-seq`,
// retired — the same paper graded on phone + laptop collided) is replaced by the
// count of this student's existing check-improve records under the SAME
// subject+topic-token prefix, read cross-device from `sessionRecords/{uid}` (owner
// decision 2026-07-13: per subject+topic-token, matching the printed code — never a
// flat per-subject count that would diverge from it). Additive: the worksheet /
// chapter-test / full-mock paths above are byte-unchanged.

export interface CheckImproveNomenclature {
  /** `CI-{S}-{TOK}-{NN}` — e.g. `CI-M-REAL-02`, `CI-S-MIX-01`. */
  code: string;
  /** Friendly name — `Real Numbers · Paper #2`, or `Uploaded paper · #1` for MIX. */
  name: string;
  sequence: number;
}

/** Short topic token for the CI code: first four letters of the canonical slug,
 *  uppercased, or `MIX` when no single topic resolved. Byte-identical to the
 *  page-local helper it replaces (the printed codes stay continuous). */
export function ciTopicToken(slug: string): string {
  const t = String(slug || "").replace(/[^a-z]/gi, "").slice(0, 4).toUpperCase();
  return t || "MIX";
}

/** Durable #NN base: 1 + the count of this student's existing check-improve records
 *  whose id carries the SAME `CI-{S}-{TOK}-` prefix (the printed-code semantics).
 *  Pure — the caller supplies the fetched records. */
export function checkImproveSequence(
  records: SessionRecord[],
  subject: SessionSubject,
  topicSlug: string,
): number {
  const prefix = `CI-${subject === "science" ? "S" : "M"}-${ciTopicToken(topicSlug)}-`;
  return records.filter((r) => r.surface === "check-improve" && r.id.startsWith(prefix)).length + 1;
}

/** Build the CI code + name from a resolved sequence (pure). A MIX session is named
 *  honestly — "Uploaded paper", never a guessed topic. */
export function checkImproveNomenclature(
  subject: SessionSubject,
  topicSlug: string,
  topicLabel: string,
  sequence: number,
): CheckImproveNomenclature {
  const sl = subject === "science" ? "S" : "M";
  const token = ciTopicToken(topicSlug);
  const code = `CI-${sl}-${token}-${String(sequence).padStart(2, "0")}`;
  const name =
    token === "MIX" || !topicLabel
      ? `Uploaded paper · #${sequence}`
      : `${topicLabel} · Paper #${sequence}`;
  return { code, name, sequence };
}

/**
 * Mint the DURABLE C&I nomenclature ONCE, from the cross-device record count. MUST
 * be minted before the session's record is written (a just-written record would
 * inflate its own #NN); the caller freezes the returned code in page state and
 * reuses it on a re-grade (record id = code → idempotent overwrite, and the stable
 * `ci:{code}:q{n}` MI ids keep deduping). Honest-degrade: on a signed-out / offline
 * read it falls back to sequence 1 — never a device-local shadow counter.
 */
export async function ensureCheckImproveSessionCode(
  subject: SessionSubject,
  topicSlug: string,
  topicLabel: string,
  user?: AuthUser | null,
): Promise<CheckImproveNomenclature> {
  let records: SessionRecord[] = [];
  try {
    const uid = writableUid(user) ?? readableUid();
    if (uid) records = await getSessionRecordsFromCloud(uid);
  } catch (error) {
    console.warn("[sessionRecords] CI durable count read failed; using fallback", error);
  }
  const sequence = checkImproveSequence(records, subject, topicSlug);
  return checkImproveNomenclature(subject, topicSlug, topicLabel, sequence);
}

/**
 * Assemble the §1 record for a graded Check & Improve session from the SAME unified
 * response shape the other surfaces use (the multi-question path grades through the
 * shared worksheet grader; the single-question path is adapted by
 * checkImproveGradeService). Same honest reductions as the builders above: graded
 * subtotal excludes pending (never a fabricated 0), fourType over LEGIBLE questions
 * only (a bare wrong MCQ carries no mistakeSummary — #348 invariant, honestly null).
 *
 * `questionIds` is ALWAYS [] in PR-1: an externally uploaded question has no bank
 * `questionId`, so its concept (subtopic) is UNKNOWABLE — never fabricated (C&I
 * spec §8). Concept derivation stays bank-matched-only; the [] is the honest gap
 * the solution-cache PR closes later, not a bug.
 *
 * `topicKeys` carries the single confirmed/inferred topic — or [] for a `mixed`
 * session, which NEVER feeds single-topic progress by majority guess (spec §4.1).
 */
export function buildCheckImproveSessionRecord(args: {
  code: string;
  title: string;
  subject: SessionSubject;
  /** The confirmed canonical slug, or "" when no single topic resolved (MIX). */
  topicSlug: string;
  topicSource: SessionTopicSource;
  response: WorksheetGradeResponse;
  uid: string;
}): SessionRecord {
  const { code, title, subject, topicSlug, topicSource, response, uid } = args;

  // H10 — the ONE reduction: not-graded and not-attempted questions carry no type; a v2
  // response also records its versioned marks (recordFourTypeAndMarks).
  const { fourType, marks } = recordFourTypeAndMarks(response.results);

  const status: SessionStatus =
    response.gradedCount <= 0
      ? "pending-upload"
      : response.pendingCount > 0
        ? "partial"
        : "graded";

  const slug = topicSource === "mixed" ? "" : resolveCanonicalSlug(topicSlug);

  // C&I PR-2 (item A/B) — count DISTINCT per-question topics from the (client-enriched)
  // grade response. A DISPLAY count for the "N topics" chip only; it does NOT populate
  // topicKeys (a mixed paper still feeds no single-topic progress — spec §4.1). Empty
  // slugs (the honest unresolved) never count. Absent/0 → the plain "Mixed topics" chip.
  const distinctTopics = new Set<string>();
  for (const r of response.results) {
    const s = String(r.topicSlug || "").trim();
    if (s) distinctTopics.add(resolveCanonicalSlug(s) || s);
  }
  const topicCount = distinctTopics.size;

  // H5 (B2/A3) — each question's OWN subject and chapter, from the same client-enriched
  // per-question read, so a mixed Maths + Science paper is listed under both subjects. Written
  // only when at least one question resolved; an unresolved one is null (never the paper's).
  const questionTopics: SessionQuestionTopic[] = response.results.map((r) => {
    const named = r.topicSubject === "Science" ? "science" : r.topicSubject === "Maths" ? "maths" : null;
    const s = String(r.topicSlug || "").trim();
    return { qNumber: r.qNumber, subject: named, topicSlug: s ? resolveCanonicalSlug(s) || s : null };
  });
  const anyQuestionTopic = questionTopics.some((q) => q.subject !== null || q.topicSlug !== null);

  // W2 (controller ruling) — the history card says "Some pages couldn't be read" ONLY when every
  // not-graded question was an unreadable page; any other not-graded state reads "Some answers
  // weren't graded". Written only when something was not graded.
  const notGradedStates = response.results.filter((r) => !isGradedQuestion(r)).map((r) => gradeStateOf(r));

  return {
    id: code,
    // The same internal anchor the multi-question grade call already uses as its
    // grader worksheetId — never surfaced to the student.
    worksheetId: `ci:${code}`,
    surface: "check-improve",
    title,
    subject,
    topicKeys: slug ? [slug] : [],
    questionIds: [], // external uploads have no bank identity — see the doc comment
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    status,
    fourType,
    ...marks,
    sectionBreakdown: null,
    gradedAt: Date.now(),
    perQuestionRef: `ci:${code}`,
    dedupKey: `${uid}::${code}`,
    topicSource,
    ...(topicCount >= 2 ? { topicCount } : {}),
    ...(anyQuestionTopic ? { questionTopics } : {}),
    ...(notGradedStates.length ? { notGradedAllUnread: notGradedStates.every((s) => s === "could-not-read") } : {}),
  };
}

// ── Quick Practice (LOCKED §1a as amended — NON-COUNTING; see the header) ─────

/** FNV-1a (32-bit) → 8 lowercase hex. Deterministic, dependency-free, stable across
 *  devices and reloads. Used ONLY to derive a session identity from its own facts —
 *  never for user-facing data (CLAUDE.md §7 forbids Math.random there; this is a pure
 *  function of its input, not randomness). */
export function stableHash8(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    // 32-bit FNV prime multiply via shifts (avoids float precision loss).
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** Short topic token for the QP code — mirrors `ciTopicToken`'s shape so the codes
 *  read as one family. `GEN` when no topic resolved (QP always has one in practice). */
export function qpTopicToken(slug: string): string {
  const t = String(slug || "").replace(/[^a-z]/gi, "").slice(0, 4).toUpperCase();
  return t || "GEN";
}

/** The facts that IDENTIFY a Quick Practice session. A different set is a different
 *  session (owner design): change the filters → new signature → new id. */
export interface QuickPracticeIdentity {
  /** Canonical slug (resolved by the caller). */
  topicSlug: string;
  /** Stable string of the committed filters (marks/style/source/difficulty/range/count). */
  filterSignature: string;
  /** The questions actually displayed, in draw order. */
  questionIds: string[];
  /** When this VISIT began (ms epoch) — a new visit is a new session. */
  startedAt: number;
}

/**
 * Derive the QP session code from the session's OWN facts, AT FINISH.
 *
 * Deliberately NOT the `#NN` sequence the other four surfaces use: a counter is
 * stateful and order-dependent, which is why those surfaces must mint it exactly once
 * BEFORE the first write (else the record inflates its own #NN). A content hash needs
 * no pre-mint, so:
 *   · an ABANDONED session consumes NO id and writes NO record (nothing is allocated
 *     until finish — owner ruling);
 *   · re-finishing the SAME set in the SAME visit → identical facts → identical id →
 *     the doc-id write OVERWRITES (idempotent, never a duplicate);
 *   · a new VISIT (`startedAt`) or a new set (`filterSignature`/`questionIds`) is a
 *     genuinely different session and gets its own id.
 * Pure — no clock, no counter, no I/O.
 */
export function quickPracticeCode(subject: SessionSubject, identity: QuickPracticeIdentity): string {
  const sl = subject === "science" ? "S" : "M";
  const token = qpTopicToken(identity.topicSlug);
  const facts = [
    resolveCanonicalSlug(identity.topicSlug) || identity.topicSlug,
    identity.filterSignature,
    identity.questionIds.join(","),
    String(identity.startedAt),
  ].join("|");
  return `QP-${sl}-${token}-${stableHash8(facts)}`;
}

/**
 * Assemble the §1 record for a FINISHED Quick Practice session.
 *
 * NON-COUNTING (LOCKED §1a as amended): this record feeds NO progress/MI rung —
 * `PROGRESS_COUNTING_SURFACES` excludes it structurally at the aggregation boundary.
 * QP's marks and mistakes already reach progress through recordAttempt, and counting
 * them again here would double every one. This record exists for the seen-set, the
 * history, and (later) the tutor read.
 *
 * `status` is ALWAYS "graded": QP has no upload-grade cycle (see SessionStatus). A
 * partially-attempted session is honest — the 7 you didn't reach simply have no
 * results, and the scorecard says "3 of 10 attempted". Marks are the GRADED subtotal
 * only (never a fabricated 0 for an unattempted question).
 *
 * `questionIds` carries the DISPLAYED set in draw order — real bank ids.
 */
export function buildQuickPracticeSessionRecord(args: {
  code: string;
  title: string;
  subject: SessionSubject;
  /** The canonical slug for this session's topic. */
  topicSlug: string;
  /** The displayed questions, in draw order (real bank ids). */
  questionIds: string[];
  response: WorksheetGradeResponse;
  startedAt: number;
  uid: string;
}): SessionRecord {
  const { code, title, subject, topicSlug, questionIds, response, uid } = args;

  // H10 — the ONE reduction: not-graded and not-attempted questions carry no type; a v2
  // response also records its versioned marks (recordFourTypeAndMarks).
  const { fourType, marks } = recordFourTypeAndMarks(response.results);

  const slug = resolveCanonicalSlug(topicSlug) || "";

  return {
    id: code,
    // Internal anchor only — QP has no physical worksheet. Never surfaced.
    worksheetId: `qp:${code}`,
    surface: "quick-practice",
    title,
    subject,
    topicKeys: slug ? [slug] : [],
    questionIds,
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    // Always graded — QP has no upload cycle (see SessionStatus).
    status: "graded",
    fourType,
    ...marks,
    sectionBreakdown: null,
    gradedAt: Date.now(),
    perQuestionRef: `qp:${code}`,
    dedupKey: `${uid}::${code}`,
    // NO topicSource: it is C&I's PROVENANCE concept (how the AI resolved an uploaded
    // paper's topic). QP's topic is chosen by the student on the route — there is
    // nothing to infer, so the field does not apply and absent is the honest value
    // ("absent ≠ inferred" — see SessionTopicSource). `bank-matched` stays RESERVED
    // for a real matcher; emitting it here would be wiring a fake one.
  };
}
