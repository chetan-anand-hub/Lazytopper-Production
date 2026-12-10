// src/services/sessionRecordsOutbox.ts
//
// SAVE-SYNC-1 (D190) — a graded result is never silently lost on a flaky connection.
//
// Every graded result is written by ONE module (`sessionRecords.ts`: `writeSessionRecord` and
// `writeSessionPerQuestion`). Before this file the cloud half was a single fire-and-forget
// `setDoc` whose failure was only `console.warn`ed, and nothing ever re-sent a record that
// lived only in the localStorage mirror (`getSessionRecordsFromCloud` merges cloud → local,
// never local → cloud). On bad mobile data a result could miss the student's account for good.
//
// WHAT THIS ADDS (and nothing else — no new Firestore path, no rules change, no schema change):
//   1. an OUTBOX per uid in localStorage: the writes still to be confirmed in the cloud, each
//      WITH the body that was queued (the mirror in `sessionRecords.ts` is capped and is
//      rewritten by the cloud-wins read, so it is not trusted to hold it). The entry is written
//      BEFORE the first send, so a tab closed mid-save leaves it behind;
//   2. in-session RETRY with backoff (3 retries);
//   3. a DRAIN on the next app load for that uid and on the browser `online` event;
//   4. a tiny STATUS store the UI reads (saving / saved / device-only) and a `beforeunload`
//      prompt that exists ONLY while a write is pending.
//
// IDEMPOTENT: the doc id is the record id and the write is a FULL replace (N5, unchanged). One
// attempt chain per record id at a time: a newer write for the same id supersedes the older
// chain. A re-send never overwrites a cloud copy that is NEWER than the queued one (the
// re-send path in `sessionRecords.ts` reads `updatedAt` first).

/** DURABLE-RESULTS-1 adds "paper": a Chapter Test / Full Mock paper snapshot saved at submit (paperSnapshotSync.ts), so
 *  closing the tab right after submit can no longer leave the paper unsaved ([FU-FM-SUBMIT-SNAPSHOT-RACE]). */
export type OutboxKind = "record" | "perQuestion" | "paper";

export interface OutboxEntry {
  kind: OutboxKind;
  id: string;
  /** ISO time the write was queued; it is also the `updatedAt` the cloud doc carries. */
  queuedAt: string;
  /**
   * The body to send, kept WITH the entry. The localStorage mirror is capped (25 payloads / 200
   * records) and the cloud read rewrites it (cloud wins), so it cannot be trusted to still hold the
   * result that was queued: a re-grade queued offline must re-send ITSELF, not whatever the mirror
   * holds by then. Absent only on an entry written without one.
   */
  body?: unknown;
  /** `gradedAt` of the queued body: a body-less entry re-sends from the mirror ONLY if the mirror copy has the same `gradedAt`. */
  gradedAt?: number;
  /** True for a write that is not a graded result (a worksheet download): tracked, never announced. */
  quiet?: boolean;
}

/** What `sessionRecords.ts` reports for a re-send. Every outcome but a throw settles the entry. */
export type ResendOutcome = "sent" | "cloud-newer" | "no-local-copy" | "no-cloud" | "superseded" | "stale";

export type SavePhase = "idle" | "saving" | "saved" | "device-only" | "keep-open" | "device-only-manual";
export interface SaveStatusSnapshot {
  phase: SavePhase;
}

/**
 * The Firestore web SDK does NOT reject an offline write: it queues it and the promise stays pending
 * until the server acknowledges. So "no answer in this long" is what offline looks like. After this
 * the line stops claiming it is saving (device-only) and the `beforeunload` prompt is dropped; the
 * attempt itself stays alive (the SDK flushes its queue when the network returns) and the outbox
 * entry stays, so a closed tab is still covered by the next load.
 */
export const SLOW_AFTER_MS = 12000;

/**
 * FU-SAVE-SYNC-QUOTA (D206): the outbox shares localStorage's ~5 MB with the records mirror, so it is capped. Over the byte cap the
 * OLDEST `record` entries lose their BODY (the entry, and so the result, stays: a re-send falls back to the mirror, which keeps 200
 * records; per-question payloads are mirrored only 25 deep, so THEIR bodies are never stripped, and the NEW entry's own body is never
 * stripped: if it does not fit it is refused). Past the entry cap a new entry is refused. A refusal or a failed write is never
 * silent: the student is told (see `unpersisted`).
 */
export const MAX_OUTBOX_BYTES = 1_000_000;
export const MAX_OUTBOX_ENTRIES = 500;

/** In-session retries after the first attempt. */
export const RETRY_DELAYS_MS: readonly number[] = [1000, 3000, 8000];

const STORAGE_PREFIX = "lazytopper.sessionOutbox.v1:";
const keyOf = (kind: OutboxKind, id: string) => `${kind}:${id}`;

// ── persistence (localStorage, best effort) ──────────────────────────────────────────────

export function readOutbox(uid: string): OutboxEntry[] {
  if (typeof window === "undefined" || !uid) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + uid);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is OutboxEntry =>
        !!e && (e.kind === "record" || e.kind === "perQuestion" || e.kind === "paper") && typeof e.id === "string" && typeof e.queuedAt === "string",
    );
  } catch {
    return [];
  }
}

function writeOutbox(uid: string, list: OutboxEntry[]): boolean {
  if (typeof window === "undefined" || !uid) return false;
  try {
    if (list.length === 0) window.localStorage.removeItem(STORAGE_PREFIX + uid);
    else window.localStorage.setItem(STORAGE_PREFIX + uid, JSON.stringify(list));
    return true;
  } catch (error) {
    // quota / private mode: the in-memory retry still runs for this session, but a CLOSED tab then has
    // nothing to re-send. Said out loud, never swallowed.
    console.warn("[sessionRecords] outbox could not be persisted; this result is only retried while the tab stays open", error);
    return false;
  }
}

const withoutBody = (e: OutboxEntry): OutboxEntry => {
  // keep the grade stamp of the body being dropped: the mirror fallback is only trusted when its gradedAt matches
  const copy: OutboxEntry = { ...e, gradedAt: e.gradedAt ?? gradedAtOf(e.body) };
  delete copy.body;
  return copy;
};
const sizeOf = (list: OutboxEntry[]): number => JSON.stringify(list).length;

/** Persist `entry` (newest last). Returns false when it could NOT be stored WITH its body: the caller must tell the student. */
function upsertEntry(uid: string, entry: OutboxEntry): boolean {
  const others = readOutbox(uid).filter((e) => keyOf(e.kind, e.id) !== keyOf(entry.kind, entry.id));
  if (others.length + 1 > MAX_OUTBOX_ENTRIES) {
    console.warn("[sessionRecords] outbox is full; this result is only retried while the tab stays open");
    return false;
  }
  const list = [...others, entry];
  let total = sizeOf(list); // measured once; each strip subtracts what it removed (no re-stringify per step)
  // over the byte cap: strip the OLDEST record bodies first (never a per-question body, never the new entry's own)
  for (let i = 0; i < list.length - 1 && total > MAX_OUTBOX_BYTES; i++) {
    const e = list[i];
    if (e.kind === "record" && e.body !== undefined) {
      const stripped = withoutBody(e);
      total -= JSON.stringify(e).length - JSON.stringify(stripped).length;
      list[i] = stripped;
    }
  }
  if (total > MAX_OUTBOX_BYTES) return false; // the new entry (with its body) does not fit: refuse, never strip it
  if (writeOutbox(uid, list)) return true;
  // storage refused (quota shared with the mirror): one more try with the OTHER records' bodies stripped; the new entry keeps its
  // body, because under a real quota failure its mirror copy may have failed too and an ids-only entry would later settle as "no copy"
  const retry = list.map((e, i) => (i < list.length - 1 && e.kind === "record" ? withoutBody(e) : e));
  return writeOutbox(uid, retry);
}

function removeEntry(uid: string, kind: OutboxKind, id: string): void {
  writeOutbox(uid, readOutbox(uid).filter((e) => keyOf(e.kind, e.id) !== keyOf(kind, id)));
}

/** DURABLE-RESULTS-1: forget a queued write that is no longer wanted (a paper snapshot deleted after its paper was graded):
 *  its live chain, if any, is ignored when it settles, and the entry never re-sends. */
export function forgetOutboxEntry(uid: string, kind: OutboxKind, id: string): void {
  const key = keyOf(kind, id);
  inflight.delete(key);
  failed.delete(key);
  slow.delete(key);
  quiet.delete(key);
  unpersisted.delete(key);
  removeEntry(uid, kind, id);
  publish();
}

// ── status store (read by the UI via useSyncExternalStore) ───────────────────────────────

const inflight = new Map<string, number>(); // key -> generation of the live attempt chain
const failed = new Set<string>(); // keys whose last chain ended in a failure (entry stays queued)
const quiet = new Set<string>(); // keys of writes that are not graded results: never announced
const slow = new Set<string>(); // keys still unanswered after SLOW_AFTER_MS (alive, but not "saving" any more)
const unpersisted = new Set<string>(); // keys whose outbox entry could NOT be stored: a closed tab would lose them
let savedFlash = false;
let failedAcknowledged = false; // the student pressed OK on the device-only line
let snapshot: SaveStatusSnapshot = { phase: "idle" };
const listeners = new Set<() => void>();

/** Chains the student should still wait for: alive and not yet slow. */
function activeCount(): number {
  let n = 0;
  for (const k of inflight.keys()) if (!slow.has(k) && !quiet.has(k)) n++;
  return n;
}

function computePhase(): SavePhase {
  if (activeCount() > 0) return "saving";
  const loudKeys = [...Array.from(failed), ...Array.from(slow)].filter((k) => !quiet.has(k));
  if (loudKeys.length > 0 && !failedAcknowledged) {
    // an entry that was never stored cannot be re-sent on the next load: say so, calmly, instead of the automatic-add promise
    if (loudKeys.some((k) => unpersisted.has(k))) return loudKeys.some((k) => slow.has(k) && unpersisted.has(k)) ? "keep-open" : "device-only-manual";
    return "device-only";
  }
  return savedFlash ? "saved" : "idle";
}

function publish(): void {
  const phase = computePhase();
  if (phase !== snapshot.phase) {
    snapshot = { phase };
    for (const l of Array.from(listeners)) l();
  }
  syncBeforeUnload();
}

export function subscribeSaveStatus(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function getSaveStatus(): SaveStatusSnapshot {
  return snapshot;
}
/** The student dismissed the line (or its timer ran out): "saved" settles to idle. */
export function dismissSaveStatus(): void {
  savedFlash = false;
  failedAcknowledged = true;
  publish();
}
export function pendingCount(): number {
  return activeCount();
}

// ── beforeunload: ONLY while a write is pending ──────────────────────────────────────────

let unloadAttached = false;
function onBeforeUnload(e: BeforeUnloadEvent): void {
  // Browsers ignore custom text here; the in-page line carries the explanation. The student can always leave.
  e.preventDefault();
  e.returnValue = "";
}
function syncBeforeUnload(): void {
  if (typeof window === "undefined") return;
  // armed while a write is pending, AND while a live chain has no outbox entry behind it (closing the tab would lose it)
  const want = activeCount() > 0 || Array.from(inflight.keys()).some((k) => unpersisted.has(k) && !quiet.has(k));
  if (want && !unloadAttached) {
    window.addEventListener("beforeunload", onBeforeUnload);
    unloadAttached = true;
  } else if (!want && unloadAttached) {
    window.removeEventListener("beforeunload", onBeforeUnload);
    unloadAttached = false;
  }
}

// ── the tracked write ────────────────────────────────────────────────────────────────────

let generation = 0;

/**
 * Record a cloud write as pending, run it NOW (synchronously, so callers see no change), retry
 * on failure, and settle the outbox entry on success. `send` must be a full-replace write that
 * is safe to repeat. Never throws.
 */
function gradedAtOf(body: unknown): number | undefined {
  const g = body && typeof body === "object" ? (body as { gradedAt?: unknown }).gradedAt : undefined;
  return typeof g === "number" ? g : undefined;
}

export function trackCloudWrite(
  uid: string,
  kind: OutboxKind,
  id: string,
  queuedAt: string,
  send: (isCurrent: () => boolean) => Promise<unknown>,
  opts: { body?: unknown; quiet?: boolean; gradedAt?: number } = {},
): void {
  const key = keyOf(kind, id);
  const gen = ++generation;
  if (upsertEntry(uid, { kind, id, queuedAt, body: opts.body, gradedAt: gradedAtOf(opts.body) ?? opts.gradedAt, quiet: opts.quiet })) unpersisted.delete(key);
  else unpersisted.add(key);
  if (opts.quiet) quiet.add(key);
  else quiet.delete(key);
  inflight.set(key, gen);
  failed.delete(key);
  slow.delete(key);
  savedFlash = false;
  failedAcknowledged = false;
  publish();

  const run = (retry: number): void => {
    let p: Promise<unknown>;
    try {
      p = Promise.resolve(send(() => inflight.get(key) === gen));
    } catch (error) {
      p = Promise.reject(error);
    }
    p.then(
      (value) => {
        if (inflight.get(key) !== gen) return; // a newer write took over this id
        inflight.delete(key);
        slow.delete(key);
        quiet.delete(key);
        unpersisted.delete(key);
        removeEntry(uid, kind, id);
        // Only a write that really reached the cloud (or found it already there, newer) earns the tick:
        // a re-send that had nothing to send must not claim "Saved to your account".
        // a stripped entry whose mirror copy is gone (or is a different grade) cannot be re-sent and nothing will retry: say so
        // (the manual line) instead of settling it quietly
        if (value === "no-local-copy" && !opts.quiet) {
          failed.add(key);
          unpersisted.add(key);
          failedAcknowledged = false;
        }
        const sentNothing = value === "no-local-copy" || value === "no-cloud" || value === "superseded" || value === "stale" || opts.quiet === true;
        // "all done" is about the writes the student is told about: a quiet download in flight, or a
        // quiet failure, must not silence the tick for a graded result that really landed
        const loudLeft = (s: Iterable<string>) => Array.from(s).some((k) => !quiet.has(k));
        if (!sentNothing && !loudLeft(inflight.keys()) && !loudLeft(failed)) savedFlash = true;
        publish();
      },
      (error) => {
        if (inflight.get(key) !== gen) return;
        if (retry < RETRY_DELAYS_MS.length) {
          setTimeout(() => {
            if (inflight.get(key) === gen) run(retry + 1);
          }, RETRY_DELAYS_MS[retry]);
          return;
        }
        console.warn("[sessionRecords] cloud write failed; kept in the outbox for the next load / online", { kind, id, error });
        inflight.delete(key);
        slow.delete(key);
        failed.add(key);
        failedAcknowledged = false;
        publish();
      },
    );
  };
  run(0);
  setTimeout(() => {
    if (inflight.get(key) === gen) {
      slow.add(key);
      publish();
    }
  }, SLOW_AFTER_MS);
}

// ── drain: next app load for the uid, and the browser `online` event ────────────────────

let draining = false;

/**
 * Re-send every outbox entry that has no live attempt chain, from the body stored with the entry
 * (`resendOutboxEntry`, loaded on demand: nothing is imported unless the outbox has an entry).
 * Safe to call repeatedly.
 */
export async function drainOutbox(uid: string): Promise<void> {
  if (draining || !uid) return;
  const entries = readOutbox(uid).filter((e) => !inflight.has(keyOf(e.kind, e.id)));
  if (entries.length === 0) return;
  draining = true;
  try {
    const { resendOutboxEntry } = await import("./sessionRecords");
    const paperSync = entries.some((e) => e.kind === "paper") ? await import("./paperSnapshotSync") : null;
    for (const entry of entries) {
      if (inflight.has(keyOf(entry.kind, entry.id))) continue;
      trackCloudWrite(
        uid,
        entry.kind,
        entry.id,
        entry.queuedAt,
        async (isCurrent) => {
          const outcome: ResendOutcome =
            entry.kind === "paper" && paperSync ? await paperSync.resendPaperEntry(uid, entry, isCurrent) : await resendOutboxEntry(uid, entry, isCurrent);
          return outcome;
        },
        { body: entry.body, quiet: entry.quiet, gradedAt: entry.gradedAt },
      );
    }
  } catch (error) {
    console.warn("[sessionRecords] outbox drain could not start", error);
  } finally {
    draining = false;
  }
}

/**
 * Forget every in-memory chain and status: a different student is about to use this tab. The
 * running attempts finish on their own (their results are ignored: the generation no longer
 * matches), the localStorage entries stay under the uid they belong to, and the next student
 * starts with an idle line and no leave-page prompt that belongs to someone else.
 */
export function resetOutboxSession(): void {
  inflight.clear();
  failed.clear();
  slow.clear();
  quiet.clear();
  unpersisted.clear();
  savedFlash = false;
  failedAcknowledged = false;
  publish();
}

/** Start the sync for a signed-in uid: drain now, and again on every `online`. Returns the cleanup. */
export function startOutboxSync(uid: string): () => void {
  if (typeof window === "undefined" || !uid) return () => {};
  void drainOutbox(uid);
  const onOnline = () => void drainOutbox(uid);
  // DURABLE-RESULTS-1: also when the tab is hidden or being left (a last try while the page still runs — the entry stays
  // queued either way) and when it comes back to the front (a phone that slept with the tab open).
  const onVisibility = () => void drainOutbox(uid);
  window.addEventListener("online", onOnline);
  window.addEventListener("pagehide", onOnline);
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibility);
  return () => {
    window.removeEventListener("online", onOnline);
    window.removeEventListener("pagehide", onOnline);
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibility);
    resetOutboxSession();
  };
}

/** Test seam: forget all in-memory state (the localStorage outbox is the test's to clear). */
export function __resetOutboxForTests(): void {
  inflight.clear();
  failed.clear();
  slow.clear();
  quiet.clear();
  unpersisted.clear();
  savedFlash = false;
  failedAcknowledged = false;
  snapshot = { phase: "idle" };
  draining = false;
  if (typeof window !== "undefined" && unloadAttached) {
    window.removeEventListener("beforeunload", onBeforeUnload);
    unloadAttached = false;
  }
}
