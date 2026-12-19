// src/pages/tutor/useTutorSession.ts
// Stage-2 tutor session: the Stage-1 chat + the DURABLE round-trip.
//
// - The thread is persisted to tutorSessions/{uid}/topics/{topicKey} (local-first +
//   cloud) so it SURVIVES close/reopen AND the round-trip. On mount we hydrate it
//   (real memory for the continuity opener, D-TUT-2).
// - Route-out (to C&I / a worksheet) writes a pending marker + an away-cue, then
//   navigates with returnTo=/tutor/... so the student returns to the SAME thread.
// - On return (a concrete /tutor mount), if a marker is pending we POLL
//   getSessionRecordsFromCloud once (+ short retries — grading isn't instant) for the
//   matching graded record and inject the reframed opener (D-TUT-6). NO onSnapshot.
//
// HONESTY (D-TUT-8): the tutor writes only the thread + doubts/coverage — NEVER a
// grade. The return-opener's numbers come from the graded sessionRecord (read), not
// computed here.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toStoredTurns, toWireTurns } from "../../ai/tutorImage";
import { callTutor, type TutorBrief, type TutorTurn, type TutorReturnedWork, type TutorAnchorQuestion, type TutorQuickCheck, type TutorTurnCheck, type TutorSetRef, type TutorSetWork } from "../../ai/tutorClient";
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import { assembleTutorBrief } from "./tutorContextBrief";
import type { AuthUser } from "../../context/AuthContext";
import { getSessionRecordsFromCloud, getSessionPerQuestion, type SessionRecord } from "../../services/sessionRecords";
import { getAttemptsFromCloud } from "../../services/practiceInsights";
import { canonicalSlugMatches } from "../../data/syllabus/canonicalTopicSlug";
import {
  loadTutorSessionLocal,
  loadTutorSessionFromCloud,
  recordTutorTurn,
  saveTutorSession,
  type TutorCoverage,
  type TutorPendingMarker,
  type TutorSessionDoc,
} from "../../services/tutorSessionStore";
import {
  buildQuickPracticeRoundTripHref,
  buildReturnedWork,
  composeReturnOpener,
  composeCheckImproveRichReturnOpener,
  composePracticeReturnOpener,
  composePracticeRecordReturnOpener,
  withPracticePicks,
  matchReturningRecord,
  matchReturningAttempts,
  matchReturningPracticeRecord,
  RETURNED_WORK_DIGEST_ENABLED,
  buildScorecardReturnedWork,
  scorecardPickOf,
  composeScorecardQuestionOpener,
  findScorecardQuestion,
  recordBelongsToUid,
} from "./tutorRoundTrip";
import { selectTutorDemoQuestion } from "./tutorDemoQuestion";
import { composeSignedOutAskOpener, takeSignedOutAsk, type SignedOutAsk } from "./signedOutScorecardAsk";
import {
  composePracticeAskOpener,
  discardPracticeTutorAsk,
  takePracticeTutorAsk,
  type PracticeTutorAsk,
} from "./practiceTutorAsk";
import { practiceOwnerTag } from "../../lib/practice/practiceReturnSnapshot";
import { practiceReturnedWork, type PracticeHandback } from "./practiceHandback";
import { selectBankQuestions } from "../../data/bankQuery";
import { ensureBankChapters } from "../../data/bankChapters/loader";
import { composeProgressChapterOpener, composeProgressConceptOpener } from "./progressArrival";
import { dailyFixReturnedWork } from "../../lib/tutorSticky/dailyFix";
import { getMistakeLogs } from "../../services/mistakeLogService";
import { latestReturnMeta, restoredReturnedWork, returnMetaOf, returnResultTurn } from "./tutorReturnMeta";
import { renderableFiguresForTopic } from "./tutorFigures";
import { anchorTargetOf, buildAnchorQuestion, returnedWorkForAnchor } from "./tutorAnchorQuestion";
import { quickCheckTargets } from "./tutorQuickCheck";
import { composeSetReturnOpener, lostQuestionIds, setRefKey, setRefOf, setWorkFromAttempts, setWorkFromRecord, trimSetWork } from "./tutorSetWork";
import { claimVisit, movedOnFrom, visitClaimed, withArrival } from "./tutorArrival";
// TUTOR-FIX-2 (S-C, tutor UI) — typed error states, the practice count, the returned record's
// own chapter label, and the once-per-thread first-message event.
import { classifyTutorError, type TutorErrorState } from "./tutorErrorState";
import { practiceCountForThread } from "./tutorIntent";
import { returnedRecordLabel, isPositionalQuestionId } from "./tutorRoundTrip";
import { desktopTopicBySlug } from "../../lib/desktop/topics";
import { trackOnboardingEvent } from "../../analytics/analytics";

export type TutorStatus = "idle" | "sending" | "error";

export interface TutorFork {
  label: string;
  send: string;
}

export interface TutorOpener {
  text: string;
  forks: TutorFork[];
}

export interface UseTutorSessionArgs {
  user: AuthUser | null;
  topicKey: string; // canonical
  topicLabel: string;
  subject: "maths" | "science" | "";
  concept?: string;
  language: string;
  /** The tutor's own URL — passed as returnTo so the round-trip comes back here. */
  selfHref: string;
  /** START-HERE-1 — a scorecard hop: the student's own SessionRecord id and the question
   *  (`q`) that lost marks. Both must be present; either missing opens the normal tutor. */
  fromRecordId?: string;
  fromQuestionId?: string;
  /** TUTOR-MI-FIX-1 A4 - opened from Progress on a validated `concept`: open with that concept and the
   *  student's last graded work on it. */
  progressArrival?: boolean;
  /** TUTOR-MI-FIX-1 S3 - the daily-fix mistake entry id (URL `fix`). */
  fixKey?: string;
}

/** How far back the daily-fix hop looks for its mistake entry (the card shows live mistakes). */
const DAILY_FIX_LOOKBACK_DAYS = 120;

export interface UseTutorSession {
  opener: TutorOpener;
  messages: TutorTurn[];
  status: TutorStatus;
  error: string | null;
  /** TUTOR-FIX-2 T7 — the failure as a typed state (upgrade / limit / busy / offline / retry). */
  errorState?: TutorErrorState | null;
  started: boolean;
  /** True once a real exchange exists — the round-trip CTAs are "earned" (D-TUT-5). */
  canRoundTrip: boolean;
  /** A pending round-trip (student is away, or a record wasn't found yet). */
  pending: TutorPendingMarker | null;
  /** A one-shot quick-reply offered after a reframed return-opener. */
  returnFollow: TutorFork | null;
  /** false when the message was NOT accepted (a turn is already in flight, or the text is empty). */
  send: (text: string, image?: TutorTurn["image"], check?: TutorTurnCheck) => boolean;
  retry: () => void;
  /** Open Check & Improve as an in-tree overlay over the tutor (build v1.1). The
   *  check-improve leg NO LONGER navigates/polls; closing the panel IS the return. */
  openCheckImproveOverlay: () => void;
  /** True while the C&I overlay panel is open (TutorPage mounts the host). */
  checkImproveOverlayOpen: boolean;
  /** Close the overlay. Poll-free: a graded record injects the reframed opener directly
   *  (D-TUT-6). With the graded response in-hand (Option 2b) the opener is the RICH one
   *  (names the actual lost step) and the question + digest are held as one-shot model
   *  context (build lane). The raw question is held in-memory only (never persisted). */
  closeCheckImprove: (
    record?: SessionRecord,
    question?: { text: string; imageBase64: string | null },
    gradedResponse?: WorksheetGradeResponse,
  ) => void;
  /** Open Quick Practice as an in-tree overlay over the tutor (the C&I overlay's twin). The
   *  practice leg NO LONGER navigates; closing the panel triggers the graded read-back over the
   *  EXISTING pending-marker round-trip (storage — QP is the reference impl composePracticeRecordReturnOpener). */
  openQuickPracticeOverlay: () => void;
  /** True while the QP overlay panel is open (TutorPage mounts the host). */
  quickPracticeOverlayOpen: boolean;
  /** Close the QP overlay + read back the graded record (poll-with-retries handles the
   *  persist→read race). A partial set with no record keeps the holding banner, exactly as the
   *  navigate leg did. */
  closeQuickPractice: (handback?: PracticeHandback | null) => void;
  /** The seed URL for the overlay's MemoryRouter — the SAME buildQuickPracticeRoundTripHref
   *  string the navigate leg used, so the hosted PracticePage sees a real tutor→QP visit. */
  quickPracticeHref: string;
  /** Re-poll for a pending round-trip's result (student says "I'm back"). Honest +
   *  non-blocking: clears the holding state whether or not a result is found (Fix 2). */
  recheckPending: () => void;
  /** Dismiss the holding banner without checking — re-engaging clears the marker (Fix 2). */
  dismissPending: () => void;
}

function buildOpener(topicLabel: string, concept?: string): TutorOpener {
  if (concept && concept.trim()) {
    const c = concept.trim();
    return {
      text: `${topicLabel} - ${c}. What's not clicking here? Tell me what you tried, or I can explain it from the top.`,
      forks: [{ label: `Explain "${c}" from the top`, send: `Explain "${c}" from the top.` }],
    };
  }
  return {
    text: `${topicLabel} - Class 10. Ask me anything on this chapter. What's tripping you up - a specific question you got stuck on, or the concept itself?`,
    forks: [
      { label: "A specific question", send: "I have a specific question I got stuck on." },
      { label: "A concept I find hard", send: "There's a concept here I find hard." },
      { label: `I just don't get ${topicLabel.toLowerCase()}`, send: `Honestly, I just don't get ${topicLabel}.` },
    ],
  };
}

const EMPTY_COVERAGE: TutorCoverage = { worked: [], doubts: [] };

/** Threads (uid + chapter) that already sent `tutor_first_message` in this page load. */
const firstMessageSent = new Set<string>();

/**
 * TUTOR-FIX-2 T13 — `tutor_first_message`, ONCE per thread: fired when the student sends a
 * message into a thread that holds no student turn yet (a persisted thread already has one, so
 * a reopened thread never fires it again), and at most once per thread per page load. Coarse
 * params only (subject + chapter slug), no text. Analytics never breaks the page.
 */
export function trackFirstTutorMessage(
  priorMessages: ReadonlyArray<TutorTurn>,
  thread: { uid: string | null; topicKey: string; subject: string },
): void {
  try {
    if (priorMessages.some((m) => m.role === "user")) return;
    const key = `${thread.uid || "anon"}::${thread.topicKey}`;
    if (firstMessageSent.has(key)) return;
    firstMessageSent.add(key);
    trackOnboardingEvent("tutor_first_message", {
      subject: thread.subject || "unknown",
      chapter: thread.topicKey || "none",
    });
  } catch {
    /* analytics must never break the tutor */
  }
}

/** Test seam: forget this page load's fired first messages. */
export function __resetFirstTutorMessageForTests(): void {
  firstMessageSent.clear();
}

/** TUTOR-LOOP-1 - how long a message waits for the set the student came back from. */
const SET_WAIT_MS = 3000;

/** TUTOR-MIND-1 — how long the first send waits for the brief before going without it. */
const BRIEF_WAIT_MS = 2500;

export function useTutorSession({
  user,
  topicKey,
  topicLabel,
  subject,
  concept,
  language,
  selfHref,
  fromRecordId,
  fromQuestionId,
  progressArrival,
  fixKey,
}: UseTutorSessionArgs): UseTutorSession {
  const uid = user?.uid ?? null;

  // Hydrate the thread synchronously from the local mirror (instant on same-device
  // return); the mount effect reconciles the cloud copy.
  const [messages, setMessages] = useState<TutorTurn[]>(
    () => loadTutorSessionLocal(uid, topicKey)?.messages ?? [],
  );
  const [status, setStatus] = useState<TutorStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<TutorErrorState | null>(null);
  const [pending, setPending] = useState<TutorPendingMarker | null>(
    () => loadTutorSessionLocal(uid, topicKey)?.pending ?? null,
  );
  const [returnFollow, setReturnFollow] = useState<TutorFork | null>(null);

  // ── C&I OVERLAY (build v1.1) — the check-improve leg opens an in-tree panel over the
  // tutor instead of navigating out. No pending marker, no away-cue, no poll, no waiting
  // banner (all RETIRED for this leg; the practice leg still routes out and keeps them).
  const [checkImproveOverlayOpen, setCheckImproveOverlayOpen] = useState(false);
  // ── QP OVERLAY (the C&I overlay's twin) — the practice leg opens an in-tree panel over the
  // tutor instead of navigating out. Unlike the C&I leg it KEEPS the pending marker + holding
  // banner: the graded read-back is the shipped storage round-trip (QP persists at its scorecard;
  // the tutor reads it via composePracticeRecordReturnOpener), so the marker is still the key.
  const [quickPracticeOverlayOpen, setQuickPracticeOverlayOpen] = useState(false);
  // The raw question the student entered in the overlay, handed back on close. IN-MEMORY
  // only — never persisted, never added to the SessionRecord (owner ruling (a)). Held as
  // the seam a future prompt lane consumes so the model can reference what was asked
  // ([FU-TUTOR-OVERLAY-QUESTION-TO-MODEL]); the marks already reach the model via injectReturn.
  const overlayQuestionRef = useRef<{ text: string; imageBase64: string | null } | null>(null);
  // The one-shot returnedWork model-context assembled on overlay close (build lane — the tutor
  // sees the graded work): the verbatim question (Piece 1) + the eval-gated per-step digest
  // (Piece 2 / §6.3). Passed to `callTutor` on the return turn so the model can reference the
  // question AND, when the digest ships, what held up. EPHEMERAL — a ref, never persisted to the
  // thread; cleared to null on a bare pre-grade escape. [FU-TUTOR-OVERLAY-QUESTION-TO-MODEL].
  const returnedWorkRef = useRef<TutorReturnedWork | null>(null);
  // TUTOR-PRACTICE-RETURN-1 — what the student did in the Quick Practice panel (picks, typed working, the
  // grader's marks if the set was finished), handed back IN MEMORY on close. Read by the next practice
  // resolve only; never persisted, never in a URL.
  const practiceHandbackRef = useRef<PracticeHandback | null>(null);

  // Mirror `pending` in a ref so callbacks persist the CURRENT marker, never a stale
  // closure copy (Fix 2 — clearing on re-engage must not be undone by an in-flight
  // runModel that captured the old value).
  const pendingRef = useRef<TutorPendingMarker | null>(pending);
  const updatePending = useCallback((next: TutorPendingMarker | null) => {
    pendingRef.current = next;
    setPending(next);
  }, []);

  // Fix 4: the verified bank question the tutor solves on a "see how it's solved"
  // demonstration (bank-over-self-invented). Selected in runModel below, per turn, for
  // (subject, topic, concept) — deterministic, so the same question every turn; null when
  // the bank has nothing usable → the server prompt self-gens a railed example.
  // BANK-SPLIT-1 PR-2 (L4): it reads this chapter from the per-chapter cache, so runModel
  // awaits the chapter first. Warm it on mount so the first turn does not wait for it.
  useEffect(() => {
    void ensureBankChapters([topicKey]).catch(() => {
      /* runModel retries the load; a failure there falls back to the null path */
    });
  }, [topicKey]);

  // Stage 3: the closed set of concepts in this topic that have a curated diagram — passed to
  // the model so it can signal one via [[figure:<key>]] (the panel then shows the real asset).
  // TUTOR-FIX-2 T4: only keys the panel can actually render are offered (server-valid == visible).
  const figures = useMemo(() => renderableFiguresForTopic({ subject, topicKey }), [subject, topicKey]);

  // What this link brought the student here about (TUTOR-REARRIVE-1).
  const visitKey = `${topicKey}|${fromRecordId ?? ""}|${fromQuestionId ?? ""}|${progressArrival ? concept ?? "chapter" : ""}`;
  const briefRef = useRef<TutorBrief | null>(null);
  const refreshBriefRef = useRef<() => void>(() => undefined);
  const coverageRef = useRef<TutorCoverage>(
    loadTutorSessionLocal(uid, topicKey)?.coverage ?? { ...EMPTY_COVERAGE },
  );
  const sendingRef = useRef(false);
  const resolvingRef = useRef(false);
  const mountedRef = useRef(true);

  const opener = useMemo(() => buildOpener(topicLabel, concept), [topicLabel, concept]);

  // TUTOR-FIX-2 T6 — the words a return opener uses for a returned record's chapter(s).
  const recordLabel = useCallback(
    (record: SessionRecord) =>
      returnedRecordLabel(
        record,
        { topicKey, topicLabel },
        (k) => desktopTopicBySlug(k)?.name ?? null,
        canonicalSlugMatches,
      ),
    [topicKey, topicLabel],
  );

  // Persist the durable session (thread + coverage + pending). saveTutorSession is
  // honest-gated (skips signed-out/local) and writes the local mirror synchronously.
  const persist = useCallback(
    (msgs: TutorTurn[], nextPending: TutorPendingMarker | null) => {
      if (!user) return;
      const docToSave: TutorSessionDoc = {
        topicKey,
        topicLabel,
        subject,
        updatedAt: Date.now(),
        messages: toStoredTurns(msgs),
        coverage: coverageRef.current,
        pending: nextPending,
      };
      saveTutorSession(user, docToSave);
    },
    [user, topicKey, topicLabel, subject],
  );

  // TUTOR-REARRIVE-1 - add an arrival's opener. Coming back to a question after other work in this chat IS a new
  // arrival: live, 16 Dec 2026, a worksheet opened a second time was answered from the practice set done in between.
  // A reload of the same page (phones do it to background tabs) is not: it adds nothing when the thread already holds
  // the opener. Kept in a ref so a longer cloud copy of the thread that loads afterwards does not drop it.
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  const arrivalRef = useRef<{ turn: TutorTurn; fresh: boolean } | null>(null);
  const addArrival = useCallback((turn: TutorTurn, fresh: boolean) => {
    arrivalRef.current = { turn, fresh };
    setMessages((prev) => {
      const next = withArrival(prev, turn, fresh);
      if (next !== prev) persist(next, null);
      return next;
    });
  }, [persist]);

  // Inject the reframed return-opener + clear the holding state (both legs share this).
  const injectReturn = useCallback(
    (opener: { text: string; follow?: TutorFork }, set?: TutorSetRef) => {
      updatePending(null);
      setMessages((prev) => {
        const next: TutorTurn[] = [...prev, { role: "tutor", content: opener.text, kind: "return-result", ...(set ? { set } : {}) }];
        persist(next, null);
        return next;
      });
      setReturnFollow(opener.follow ?? null);
    },
    [updatePending, persist],
  );

  // TUTOR-LOOP-1 - the set / paper behind a return opener, rebuilt from the student's OWN saved work (uid-scoped
  // reads) and the bank. Cached per reference; a failed read is not cached, so the next message tries again.
  const setWorkCacheRef = useRef<{ key: string; work: TutorSetWork; complete: boolean } | null>(null);
  const setWorkInflightRef = useRef<{ key: string; run: Promise<TutorSetWork | null> } | null>(null);
  const forgetSetWork = useCallback(() => {
    setWorkCacheRef.current = null;
    setWorkInflightRef.current = null;
  }, []);
  const loadSetWork = useCallback(
    (ref: TutorSetRef): Promise<TutorSetWork | null> => {
      const key = `${uid}|${setRefKey(ref)}`;
      const cached = setWorkCacheRef.current;
      if (cached?.key === key && cached.complete) return Promise.resolve(cached.work);
      if (setWorkInflightRef.current?.key === key) return setWorkInflightRef.current.run;
      if (!uid) return Promise.resolve(null);
      const rowsOf = (chapters: string[]) =>
        new Map(selectBankQuestions({ topicKeys: chapters }).map((q) => [String((q as { id?: unknown }).id ?? ""), q] as const));
      const mine = { key, run: Promise.resolve<TutorSetWork | null>(null) };
      const keep = (work: TutorSetWork | null, complete: boolean) => {
        if (work && setWorkInflightRef.current === mine) setWorkCacheRef.current = { key, work, complete };
        return work;
      };
      const read = async (): Promise<TutorSetWork | null> => {
        if (!ref.id) {
          if (typeof ref.since !== "number") return null;
          const until = ref.until ?? Number.POSITIVE_INFINITY;
          const attempts = (await getAttemptsFromCloud(uid, { start: ref.since })).filter(
            (a) => a.timestamp > ref.since! && a.timestamp <= until && canonicalSlugMatches(a.topicKey, topicKey),
          );
          await ensureBankChapters([topicKey]);
          return keep(setWorkFromAttempts(attempts, rowsOf([topicKey])), true);
        }
        const record = (await getSessionRecordsFromCloud(uid)).find((r) => r.id === ref.id && recordBelongsToUid(r, uid));
        if (!record) return null;
        const payload = await getSessionPerQuestion(uid, record.perQuestionRef);
        // The marks and this chapter's questions are usable at once; on a slow phone the first message goes with these.
        const loaded: string[] = [];
        await ensureBankChapters([topicKey]).then(() => loaded.push(topicKey), () => undefined);
        const first = keep(setWorkFromRecord(record, payload, rowsOf(loaded), ref.q), false);
        // TUTOR-PAPER-TEXT-1: a mixed worksheet or full mock needs other chapters too. Only the ones holding its lost
        // marks are loaded (the id index names them); one chapter that fails to load costs only its own questions.
        const lost = lostQuestionIds(record, payload);
        if (!first || lost.length === 0) return keep(first, true);
        const { bankRowMeta } = await import("../../data/bankChapters/bankIdIndex");
        const others = [...new Set(lost.map((id) => bankRowMeta(id)?.topicKey ?? ""))].filter((k) => k && k !== topicKey);
        await Promise.all(others.map((k) => ensureBankChapters([k]).then(() => loaded.push(k), () => undefined)));
        return keep(setWorkFromRecord(record, payload, rowsOf(loaded), ref.q), loaded.length === others.length + 1);
      };
      setWorkInflightRef.current = mine;
      mine.run = read()
        .catch(() => (setWorkCacheRef.current?.key === key ? setWorkCacheRef.current.work : null))
        .finally(() => {
          if (setWorkInflightRef.current === mine) setWorkInflightRef.current = null;
        });
      return mine.run;
    },
    [uid, topicKey],
  );

  // Start reading the paper as soon as the thread points at one, so the first question does not wait for it.
  const primedSetRef = useRef("");
  useEffect(() => {
    // Only on arrival (the return opener is the newest turn): reopening an old chat downloads nothing by itself.
    const ref = messages[messages.length - 1]?.kind === "return-result" ? setRefOf(messages) : null;
    const key = ref && uid ? `${uid}|${setRefKey(ref)}` : "";
    if (!ref || !key || primedSetRef.current === key) return;
    primedSetRef.current = key;
    void loadSetWork(ref);
  }, [messages, uid, loadSetWork]);

  // Poll for the returning result and inject the reframed opener (D-TUT-6). The PRACTICE
  // leg reads QP's graded session record first and falls back to `practiceInsights`
  // attempts (see the chain inside); the C&I / legacy-worksheet leg watches graded
  // `sessionRecords` (Fix 6 — unchanged). `explicit` = the student tapped "I'm back":
  // if nothing is found we then unblock honestly (Fix 2), rather than leaving a stuck banner.
  const resolvePendingRoundTrip = useCallback(
    async (marker: TutorPendingMarker, explicit = false) => {
      if (!uid) return;
      // Guard against overlapping resolves (a double "I'm back" tap, or a tap during the
      // auto mount poll) injecting two openers.
      if (resolvingRef.current) return;
      resolvingRef.current = true;
      // TUTOR-LOOP-1 - the student is back with new work: older one-shot work is stale, and the mistake brief is re-read.
      // TUTOR-PRACTICE-RETURN-1: a practice return carries the panel's handback as the new one-shot context.
      const handback = marker.surface === "practice" ? practiceHandbackRef.current : null;
      const comeBack = () => {
        returnedWorkRef.current = practiceReturnedWork(handback);
        practiceHandbackRef.current = null;
        refreshBriefRef.current();
      };
      try {

      for (let attempt = 0; attempt < 4; attempt++) {
        if (marker.surface === "practice") {
          // The practice leg reads TWO sources, richest-first — they have different
          // reach and neither subsumes the other:
          //
          //  1. QP's own durable session record (#436) + its perQuestion payload —
          //     carries the SAME grader's per-step detail C&I's opener reads, so the
          //     tutor can name WHERE it slipped. But QP writes it ONLY when the
          //     scorecard appears (`sessionFinished || allDone`, no unmount hook): a
          //     student who does 2 of 5 and taps "Back to your tutor" has NO record.
          //  2. `practiceInsights` attempts — written on EVERY answer, so they cover
          //     the unfinished-set case the record cannot, at marks-only depth.
          //
          // Hence ADDITIVE, never a replacement: record → attempts → nothing. The
          // composer returns null whenever the record can't actually beat the
          // marks-only line (MCQ-only, no quotable step), and we fall through rather
          // than dress up thin data.
          const records = await getSessionRecordsFromCloud(uid);
          if (!mountedRef.current) return;
          const qpRecord = matchReturningPracticeRecord(records, marker, canonicalSlugMatches);
          forgetSetWork(); // the same set can be graded again under the same id
          if (qpRecord) {
            const payload = await getSessionPerQuestion(uid, qpRecord.perQuestionRef);
            if (!mountedRef.current) return;
            const rich = composePracticeRecordReturnOpener(qpRecord, payload, topicLabel);
            const opener = rich ?? composeSetReturnOpener(await loadSetWork({ id: qpRecord.id }), topicLabel);
            if (!mountedRef.current) return;
            if (opener) {
              comeBack();
              injectReturn(withPracticePicks(opener, handback?.items || []), { id: qpRecord.id });
              return;
            }
          }
          const attempts = await getAttemptsFromCloud(uid, { start: marker.departureTs });
          if (!mountedRef.current) return;
          const mine = matchReturningAttempts(attempts, marker, canonicalSlugMatches);
          if (mine.length) {
            comeBack();
            injectReturn(composePracticeReturnOpener(mine, topicLabel, handback), qpRecord ? { id: qpRecord.id } : { since: marker.departureTs, until: Date.now() });
            return;
          }
          // TUTOR-PRACTICE-RETURN-1: typed working records no attempt, so a set with only working has none to read —
          // on the LAST try the handback (what the panel itself held) still lets the tutor answer to it honestly.
          if (attempt === 3 && handback && handback.items.length) {
            comeBack();
            injectReturn(composePracticeReturnOpener([], topicLabel, handback), { since: marker.departureTs, until: Date.now() });
            return;
          }
        } else {
          const records = await getSessionRecordsFromCloud(uid);
          if (!mountedRef.current) return;
          const match = matchReturningRecord(records, marker);
          if (match) {
            const surface = marker.surface === "worksheet" ? "worksheet" : "check-improve";
            comeBack();
            injectReturn(composeReturnOpener(match, topicLabel, surface), { id: match.id });
            return;
          }
        }
        if (attempt < 3) await new Promise((r) => setTimeout(r, 1500));
      }

      // Nothing found. On an EXPLICIT "I'm back" tap, unblock honestly (never a dead button
      // or an indefinite banner). On an auto (mount) poll, keep the marker — the banner stays
      // ACTIONABLE + dismissable and a later return / re-engage re-polls or clears it.
      if (explicit && mountedRef.current) {
        injectReturn({
          text: "I don't see a graded attempt yet — finish the set and tap back in, or just tell me how it went.",
        });
      }
      } finally {
        resolvingRef.current = false;
      }
    },
    [uid, topicLabel, injectReturn, loadSetWork, forgetSetWork],
  );

  // Mount: reconcile the cloud thread + resolve any pending round-trip.
  useEffect(() => {
    mountedRef.current = true;
    arrivalRef.current = null;
    if (!uid) return;
    let live = true;
    const newVisit = ((!!fromRecordId && !!fromQuestionId) || !!progressArrival) && !visitClaimed(visitKey);
    (async () => {
      const session = await loadTutorSessionFromCloud(uid, topicKey);
      if (!live || !session) return;
      if (session.coverage) coverageRef.current = session.coverage;
      setMessages((prev) => {
        if (session.messages.length <= prev.length) return prev;
        const arrival = arrivalRef.current;
        if (!arrival) return session.messages;
        const merged = withArrival(session.messages, arrival.turn, arrival.fresh);
        persist(merged, null); // the opener alone was saved before this longer copy arrived
        return merged;
      });
      // A new visit about something else (a scorecard question, a Progress concept) wins over an old unfinished practice.
      const marker = newVisit || arrivalRef.current?.fresh ? null : session.pending ?? null;
      updatePending(marker);
      if (marker) void resolvePendingRoundTrip(marker);
    })();
    return () => {
      live = false;
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, topicKey]);

  // TUTOR-MI-FIX-1 S2 - read ONE question of the student's OWN saved record (uid-scoped stores; another
  // account's record, a missing record or a question it does not hold -> null) with its question text:
  // an Answer Checker question (`qn:<n>`) is the student's own upload, its words saved with the paper; a
  // bank question's words come from OUR bank. Shared by the live hop and a reopened thread.
  const loadScorecardHop = useCallback(
    async (liveUid: string, recordId: string, questionId: string) => {
      const records = await getSessionRecordsFromCloud(liveUid);
      const record = records.find((r) => r.id === recordId && recordBelongsToUid(r, liveUid));
      if (!record) return null;
      const payload = await getSessionPerQuestion(liveUid, record.perQuestionRef);
      const hit = findScorecardQuestion(record, payload, questionId);
      if (!hit) return null;
      let questionText = "";
      // CI-TUTOR-RETURN-1 - an older paper without saved text stays empty - never invented.
      const ownUpload = isPositionalQuestionId(questionId);
      if (ownUpload) {
        const at = hit.result ? (payload?.response?.results || []).indexOf(hit.result) : -1;
        const saved = at >= 0 && Array.isArray(payload?.questionTexts) ? payload.questionTexts[at] : "";
        questionText = typeof saved === "string" ? saved.trim() : "";
      } else {
        try {
          await ensureBankChapters([topicKey]);
          const row = selectBankQuestions({
            subject: subject === "maths" ? "Maths" : subject === "science" ? "Science" : undefined,
            topicKeys: [topicKey],
          }).find((q) => String((q as { id?: unknown }).id ?? "") === questionId);
          questionText = row ? String(row.questionText || "") : "";
        } catch {
          /* no bank text: the opener and the digest still stand on the record */
        }
      }
      return { record, hit, questionText, ownUpload };
    },
    [topicKey, subject],
  );

  // START-HERE-1 (spec 2.5) — arrived from a scorecard's "Ask the tutor why I lost this mark":
  // `from` = the student's OWN SessionRecord id, `q` = the question. Read the record through the
  // uid-scoped stores the round trip already reads, build the SAME one-shot returnedWork and the
  // same reframed opener the overlay path uses. ONE-SHOT (the opener is never added twice to a
  // thread). No new grading, no new store. A record that is missing, another account's, or that
  // does not hold the question opens the normal tutor, silently.
  useEffect(() => {
    if (!uid || !fromRecordId || !fromQuestionId) return;
    let live = true;
    void (async () => {
      try {
        const loaded = await loadScorecardHop(uid, fromRecordId, fromQuestionId);
        if (!live || !loaded) return;
        const { record, hit, questionText, ownUpload } = loaded;
        const opener = composeScorecardQuestionOpener(hit.qNumber, hit.result, recordLabel(record), { ownUpload });
        const pickMeta = scorecardPickOf(hit.result);
        const turn = returnResultTurn(opener.text, returnMetaOf(fromQuestionId, pickMeta?.pick, pickMeta ? pickMeta.correct : null, fromRecordId));
        const fresh = claimVisit(visitKey);
        // A reload after the student went on to other work here (a practice set): that work stays the subject.
        if (!fresh && movedOnFrom(messagesRef.current, turn)) return;
        returnedWorkRef.current = buildScorecardReturnedWork(questionText, hit.result);
        updatePending(null);
        addArrival(turn, fresh);
        setReturnFollow(opener.follow ?? null);
      } catch {
        /* honest-or-silent: the normal tutor stays */
      }
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, fromRecordId, fromQuestionId, topicKey]);

  // TUTOR-FIX-2 T12 — arrived from a SIGNED-OUT scorecard's "Ask the tutor why I lost this mark"
  // after signing up: `q` with NO `from` (a signed-out result is never persisted, so there is no
  // record). The question id + the student's pick wait in a sessionStorage one-shot
  // (signedOutScorecardAsk.ts); it is taken ONCE for this `q` (a ref keeps it across a StrictMode
  // effect re-run), the bank text becomes the one-shot returnedWork, and the opener names the
  // question and the pick. No record read, no grading. No one-shot -> the normal tutor, unchanged.
  const signedOutAskRef = useRef<SignedOutAsk | null | undefined>(undefined);
  useEffect(() => {
    if (!uid || fromRecordId || !fromQuestionId) return;
    if (signedOutAskRef.current === undefined) signedOutAskRef.current = takeSignedOutAsk(fromQuestionId);
    const ask = signedOutAskRef.current;
    if (!ask) return;
    let live = true;
    void (async () => {
      let questionText = "";
      try {
        await ensureBankChapters([topicKey]);
        const row = selectBankQuestions({
          subject: subject === "maths" ? "Maths" : subject === "science" ? "Science" : undefined,
          topicKeys: [topicKey],
        }).find((q) => String((q as { id?: unknown }).id ?? "") === ask.q);
        questionText = row ? String(row.questionText || "") : "";
      } catch {
        /* no bank text: the opener still names the question and the pick */
      }
      if (!live) return;
      signedOutAskRef.current = null;
      returnedWorkRef.current = buildScorecardReturnedWork(questionText, null);
      const opener = composeSignedOutAskOpener(ask, topicLabel, questionText);
      updatePending(null);
      addArrival(returnResultTurn(opener.text, returnMetaOf(ask.q, ask.pick, null)), claimVisit(visitKey));
      setReturnFollow(opener.follow);
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, fromRecordId, fromQuestionId, topicKey]);

  // TUTOR-Q-1 — arrived from Quick Practice's "Ask the tutor about this concept" with `q` and NO `from`:
  // the page wrote a THIS-TAB one-shot (practiceTutorAsk.ts) holding the question id, its number in the
  // set and, if the student answered an MCQ, their pick (option text) and whether it was right. Taken
  // ONCE for this `q` (a ref keeps it across a StrictMode effect re-run), the bank text becomes the
  // one-shot returnedWork and ONE opener turn names the question and the pick. The scorecard (`from`)
  // path and the signed-out path are left alone; no one-shot -> the normal tutor, unchanged.
  // The one-shot carries an opaque owner tag: another account's tap on this tab is dropped unread.
  // If another path owns this `q` (a `from=` hop, or a signed-out one-shot for it), the practice
  // one-shot is DELETED unread, so a later topicKey change cannot turn it into a second opener.
  const practiceAskRef = useRef<{ q: string; ask: PracticeTutorAsk | null } | null>(null);
  useEffect(() => {
    if (!uid || !fromQuestionId) return;
    // Another path handles this hop: the scorecard record path (`from=`), or a signed-out one-shot for the
    // same question (both can exist only if one tab stashed a signed-out ask and a practice ask for the
    // same question; the other path wins). Either way the practice one-shot is deleted unread.
    if (fromRecordId || signedOutAskRef.current) {
      discardPracticeTutorAsk(fromQuestionId);
      practiceAskRef.current = { q: fromQuestionId, ask: null };
      return;
    }
    if (!practiceAskRef.current || practiceAskRef.current.q !== fromQuestionId) {
      practiceAskRef.current = { q: fromQuestionId, ask: takePracticeTutorAsk(fromQuestionId, practiceOwnerTag(uid)) };
    }
    const ask = practiceAskRef.current.ask;
    if (!ask) return;
    let live = true;
    void (async () => {
      let questionText = "";
      try {
        await ensureBankChapters([topicKey]);
        const row = selectBankQuestions({
          subject: subject === "maths" ? "Maths" : subject === "science" ? "Science" : undefined,
          topicKeys: [topicKey],
        }).find((q) => String((q as { id?: unknown }).id ?? "") === ask.q);
        questionText = row ? String(row.questionText || "") : "";
      } catch {
        /* no bank text: the opener still names the question number (and the pick) */
      }
      if (!live) return;
      if (practiceAskRef.current) practiceAskRef.current.ask = null;
      returnedWorkRef.current = buildScorecardReturnedWork(questionText, null);
      const opener = composePracticeAskOpener(ask, topicLabel, questionText);
      updatePending(null);
      addArrival(returnResultTurn(opener.text, returnMetaOf(ask.q, ask.pick, ask.correct)), claimVisit(visitKey));
      setReturnFollow(opener.follow);
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, fromRecordId, fromQuestionId, topicKey]);

  // TUTOR-MIND-1 (A) — a reopened thread keeps its question context. When the thread restored from
  // storage holds a return-result opener that carries `meta.q` and NO path above has set the
  // one-shot context this visit, rebuild `returnedWork` from OUR bank by that id (the same lookup
  // and builder the opener paths use). It adds no turn (no second opener), runs once per id (a
  // StrictMode re-run finds the ref set / the id marked), and a later opener supersedes it. The
  // promise is held so the first send waits for it instead of racing the bank load.
  const briefPromiseRef = useRef<Promise<void> | null>(null);
  const restoredForRef = useRef<string | null>(null);
  const restorePromiseRef = useRef<Promise<void> | null>(null);
  useEffect(() => {
    if (!uid || returnedWorkRef.current) return;
    const meta = latestReturnMeta(messages);
    if (!meta || restoredForRef.current === meta.q) return;
    restoredForRef.current = meta.q;
    const run = (async () => {
      // TUTOR-MI-FIX-1 S2 - an opener from the student's OWN saved record re-reads that graded result, so the
      // reopened thread keeps the working, step marks and mistake types (was: the bank text only, steps lost).
      if (meta.from) {
        try {
          const loaded = await loadScorecardHop(uid, meta.from, meta.q);
          if (loaded && !returnedWorkRef.current) {
            returnedWorkRef.current = restoredReturnedWork(buildScorecardReturnedWork(loaded.questionText, loaded.hit.result), meta);
            return;
          }
        } catch {
          /* fall through to the bank text */
        }
      }
      let questionText = "";
      try {
        await ensureBankChapters([topicKey]);
        const row = selectBankQuestions({
          subject: subject === "maths" ? "Maths" : subject === "science" ? "Science" : undefined,
          topicKeys: [topicKey],
        }).find((q) => String((q as { id?: unknown }).id ?? "") === meta.q);
        questionText = row ? String(row.questionText || "") : "";
      } catch {
        /* no bank text: the thread stays as it was */
      }
      if (!questionText || returnedWorkRef.current) return; // a live opener path got there first
      returnedWorkRef.current = restoredReturnedWork(buildScorecardReturnedWork(questionText, null), meta);
    })();
    restorePromiseRef.current = run;
    void run.finally(() => {
      if (restorePromiseRef.current === run) restorePromiseRef.current = null;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, topicKey, messages]);

  // Assemble the MI/progress brief once (read-only). Honest-or-silent on failure.
  useEffect(() => {
    if (!uid) return;
    let live = true;
    // TUTOR-LOOP-1: read again when the student comes back with graded work; an older read never overwrites a newer one.
    let run = 0;
    const read = () => {
      const mine = ++run;
      // TUTOR-MIND-1: the promise is kept so the first send can wait (briefly) for the brief.
      briefPromiseRef.current = assembleTutorBrief({ uid, topicKey, subject })
        .then((b) => {
          if (live && mine === run) briefRef.current = b;
        })
        .catch(() => {
          /* honest-or-silent */
        });
    };
    read();
    refreshBriefRef.current = read;
    return () => {
      live = false;
    };
  }, [uid, topicKey, subject]);

  // TUTOR-MI-FIX-1 S3 - arrived from the daily "Fix 3 lost marks" card (`fix` = the student's OWN mistake
  // entry id): the tutor is handed THAT mistake - its question, the marks lost and the mistake group - as
  // the one-shot context (the card's path already carries the concept and, for a bank question, `q`). A
  // missing / resolved / another account's entry hands nothing (uid-scoped read). Once per fix id.
  const fixLoadedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!uid || !fixKey || fixLoadedRef.current === fixKey) return;
    fixLoadedRef.current = fixKey;
    let live = true;
    void (async () => {
      try {
        const entries = await getMistakeLogs(uid, DAILY_FIX_LOOKBACK_DAYS);
        const rw = dailyFixReturnedWork(entries.find((e) => e.id === fixKey));
        if (live && rw && !returnedWorkRef.current) returnedWorkRef.current = rw;
      } catch {
        /* honest-or-silent: the tutor opens on the concept only */
      }
    })();
    return () => {
      live = false;
    };
  }, [uid, fixKey]);

  // TUTOR-MI-FIX-1 A4 - arrived from Progress on a validated concept: ONE opener names the concept and the
  // student's last graded work on it, from the brief above (the same read Progress shows). Once per
  // concept per mount; a thread whose newest opener already says it is not given it again.
  const progressOpenedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!uid || !progressArrival || fromQuestionId) return;
    const openKey = concept ?? "\u0000chapter";
    if (progressOpenedRef.current === openKey) return;
    progressOpenedRef.current = openKey;
    let live = true;
    void (async () => {
      try {
        await briefPromiseRef.current;
      } catch {
        /* the opener then says no graded question is recorded */
      }
      if (!live) return;
      const opener = concept ? composeProgressConceptOpener(concept, briefRef.current, topicLabel) : composeProgressChapterOpener(briefRef.current, topicLabel);
      addArrival(returnResultTurn(opener.text), claimVisit(visitKey));
      setReturnFollow(opener.follow);
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, progressArrival, concept, topicKey, fromQuestionId]);

  const runModel = useCallback(
    async (convo: TutorTurn[]) => {
      if (sendingRef.current) return;
      sendingRef.current = true;
      setStatus("sending");
      setError(null);
      setErrorState(null);
      try {
        // BANK-SPLIT-1 PR-2 (L4): the boundary await for the demo question's chapter. If the
        // chunk cannot load, the turn still goes out with no demo (the documented null path).
        // TUTOR-MIND-1 (A): a restored thread's question context is ready before the first send.
        await restorePromiseRef.current;
        // TUTOR-MIND-1: the first send waits (briefly) for the brief; after the timeout it goes with
        // whatever exists. A still-null brief reaches the server as null, which says "not available",
        // never "no graded work".
        if (briefPromiseRef.current && !briefRef.current) {
          let timer: ReturnType<typeof setTimeout> | undefined;
          await Promise.race([
            briefPromiseRef.current,
            new Promise<void>((resolve) => {
              timer = setTimeout(resolve, BRIEF_WAIT_MS);
            }),
          ]);
          if (timer) clearTimeout(timer);
        }
        const bankReady = await ensureBankChapters([topicKey]).then(
          () => true,
          () => false,
        );
        const demoQuestion = bankReady ? selectTutorDemoQuestion({ subject, topicKey, concept }) : null;
        // TUTOR-ANCHOR-KEY-1: the exact bank question this thread is about, with its official key. Resolved
        // by id from the bank on EVERY turn (like returnedWork), so a restored thread keeps it; null when
        // the thread is not about a bank question (the model then has no key to quote, as before).
        let anchorQuestion: TutorAnchorQuestion | null = null;
        if (bankReady) {
          const target = anchorTargetOf(convo, fromQuestionId);
          if (target) {
            try {
              const row = selectBankQuestions({
                subject: subject === "maths" ? "Maths" : subject === "science" ? "Science" : undefined,
                topicKeys: [topicKey],
              }).find((q) => String((q as { id?: unknown }).id ?? "") === target.id);
              anchorQuestion = buildAnchorQuestion(row, target.pick ? { pick: target.pick, correct: target.correct } : null);
            } catch {
              /* no bank row: the turn goes out without an anchor, as before */
            }
          }
        }
        // TUTOR-QUICKCHECK-CTX-1: the one-tap checks shown in this chat, resolved by id from the bank like the anchor.
        const quickChecks: TutorQuickCheck[] = [];
        const checkTargets = bankReady ? quickCheckTargets(convo) : [];
        if (checkTargets.length > 0) {
          try {
            const rows = selectBankQuestions({
              subject: subject === "maths" ? "Maths" : subject === "science" ? "Science" : undefined,
              topicKeys: [topicKey],
            });
            for (const t of checkTargets) {
              const built = buildAnchorQuestion(
                rows.find((q) => String((q as { id?: unknown }).id ?? "") === t.q),
                { pick: t.pick ?? null, correct: t.correct ?? null },
              );
              if (built) quickChecks.push({ ...built, ...(t.onScreen ? { onScreen: true } : {}), ...(t.hinted ? { hinted: true } : {}), ...(t.asked ? { asked: true } : {}) });
            }
          } catch {
            /* no bank row: the turn goes out without the check */
          }
        }
        // TUTOR-LOOP-1: the whole set the student came back from (a short wait; without it the turn still goes out).
        const setRef = setRefOf(convo);
        const loadedSet = setRef
          ? await Promise.race([loadSetWork(setRef), new Promise<null>((resolve) => setTimeout(() => resolve(null), SET_WAIT_MS))])
          : null;
        // Still loading other chapters: go with the marks and this chapter's questions rather than nothing.
        const partSet = setRef && setWorkCacheRef.current?.key === `${uid}|${setRefKey(setRef)}` ? setWorkCacheRef.current.work : null;
        const sendSet = loadedSet ?? partSet;
        const setWork = sendSet ? trimSetWork(sendSet, convo) : null;
        // TUTOR-AUTO-FIG-1: the figures this thread has already shown, so the server attaches a concept's figure on
        // its FIRST explanation only (it rides as an extra field: the server whitelists it against `figures`).
        const shownFigures = [...new Set(convo.flatMap((m) => (m.role === "tutor" && m.figure ? [m.figure] : [])))];
        const request: Parameters<typeof callTutor>[0] & { shownFigures: string[] } = {
          uid: uid || "",
          topicKey,
          topicLabel,
          subject,
          concept,
          // Only real dialogue turns go to the model — skip the away-cue/return markers.
          messages: toWireTurns(convo.filter((m) => m.kind !== "away-cue")),
          brief: briefRef.current,
          language,
          demoQuestion,
          figures,
          // The one-shot graded-work context from the last overlay close (build lane). A ref, so
          // it rides every turn while set without re-triggering runModel; null on any non-return
          // session. The server rebuilds it at the trust boundary before it reaches the prompt.
          // TUTOR-KEY-TRUST-1: the newest context wins - a stale returnedWork about ANOTHER question is not sent
          // alongside an anchor (the live defect: the tutor answered the older zinc question).
          returnedWork: returnedWorkForAnchor(returnedWorkRef.current, anchorQuestion),
          anchorQuestion,
          ...(quickChecks.length > 0 ? { quickChecks } : {}),
          ...(setWork ? { setWork } : setRef ? { setMissing: true as const } : {}),
          shownFigures,
        };
        const res = await callTutor(request);
        // ME-ENGINE-1 PR-2 (G8) — the doubt counts as Tutor ACTIVITY only once the Tutor has
        // ANSWERED it: one synced, timestamped event (metadata only — the text stays in the
        // thread). A failed reply (5xx, premium, network) throws above and records nothing; a
        // successful retry of that doubt records it then, once. Recorded even if the page has
        // unmounted meanwhile — the doubt was answered. Honest-gated like `persist`.
        recordTutorTurn(user, { topicKey, subject });
        if (!mountedRef.current) return;
        setMessages((prev) => {
          const next: TutorTurn[] = [
            // The model's per-turn intent (Fix 3) + any curated-figure signal (Stage 3) ride
            // ON the tutor turn — the UI gates ONE round-trip CTA off the LATEST tutor turn's
            // offer, and opens the explanation panel to the LATEST tutor turn's figure.
            ...prev,
            {
              role: "tutor",
              content: res.reply,
              ...(res.offer ? { offer: res.offer } : {}),
              ...(res.figure ? { figure: res.figure } : {}),
              ...(res.drawing ? { drawing: res.drawing } : {}),
              // TUTOR-FIX-1: the server's honest cut-off signal rides on the turn.
              ...(res.truncated === true ? { truncated: true as const } : {}),
            },
          ];
          persist(next, pendingRef.current);
          return next;
        });
        setStatus("idle");
      } catch (e) {
        if (!mountedRef.current) return;
        setError(e instanceof Error ? e.message : "The tutor is unavailable right now.");
        // TUTOR-FIX-2 T7: keep the TYPE of the failure, not just its sentence.
        setErrorState(classifyTutorError(e));
        // TUTOR-IMAGE-1: a refused photo must not be resent by Retry - keep the turn, drop the bytes.
        const code = (e as { code?: unknown } | null)?.code;
        if (code === "invalid_image" || code === "tutor_image_disabled") {
          setMessages((prev) => {
            const li = prev.length - 1;
            if (li < 0 || !prev[li].image) return prev;
            const { image: _drop, ...rest } = prev[li];
            void _drop;
            const next = [...prev.slice(0, li), { ...rest, hasImage: true as const }];
            persist(next, pendingRef.current);
            return next;
          });
        }
        setStatus("error");
      } finally {
        sendingRef.current = false;
      }
    },
    [uid, user, topicKey, topicLabel, subject, concept, language, persist, figures, fromQuestionId, loadSetWork],
  );

  const send = useCallback(
    (text: string, image?: TutorTurn["image"], check?: TutorTurnCheck) => {
      const clean = text.trim();
      if (!clean || sendingRef.current) return false;
      setReturnFollow(null);
      // Fix 2: re-engaging IS the return signal — sending any new message clears a pending
      // holding marker (the banner never blocks a student who is back and typing).
      if (pendingRef.current) updatePending(null);
      // Light, honest coverage: mark the opened concept as "worked" once engaged.
      if (concept && !coverageRef.current.worked.includes(concept)) {
        coverageRef.current = { ...coverageRef.current, worked: [...coverageRef.current.worked, concept] };
      }
      const next: TutorTurn[] = [...messages, { role: "user", content: clean, ...(image ? { image } : {}), ...(check ? { check } : {}) }];
      trackFirstTutorMessage(messages, { uid, topicKey, subject });
      setMessages(next);
      persist(next, null);
      // The doubt is recorded as Tutor activity in runModel, only after a successful reply.
      void runModel(next);
      return true;
    },
    [messages, runModel, concept, persist, updatePending, uid, topicKey, subject],
  );

  const retry = useCallback(() => {
    if (sendingRef.current) return;
    if (messages.length === 0 || messages[messages.length - 1].role !== "user") return;
    void runModel(messages);
  }, [messages, runModel]);

  // ── C&I + QP OVERLAYS — both practice-adjacent round-trips now open an IN-TREE PANEL over
  // the tutor instead of navigating out (the C&I leg, #476; the QP leg, its twin, here). The old
  // `routeOut` navigate helper is fully retired: routeToCheckImprove (removed #476) and
  // routeToPractice (removed here) were its ONLY callers, so nothing is left navigating away.
  //
  // The two legs differ ONLY in how the graded work returns:
  //   · C&I opens with NO marker + NO away-cue and hands the record back IN-MEMORY on close
  //     (Option 2b, poll-free) — the student never leaves, so there is no "away" state.
  //   · QP keeps the shipped STORAGE round-trip: openQuickPracticeOverlay writes the pending
  //     marker (below), QP persists at its scorecard, and closeQuickPractice reads it back via
  //     the existing composePracticeRecordReturnOpener chain — so the marker + holding banner stay.
  const openCheckImproveOverlay = useCallback(() => {
    setCheckImproveOverlayOpen(true);
  }, []);

  // Overlay close — the poll-free return path (report §6.4). The freshly-graded record AND the
  // graded response are handed straight in (Option 2b — no cloud poll, no marker match, no
  // latency). With the response, the tutor injects the RICH reframed opener that names the actual
  // lost step (composeCheckImproveRichReturnOpener); when the response is thin/absent it falls back
  // to the UNCHANGED thin `composeReturnOpener` (the honest floor). The question + eval-gated digest
  // are assembled into the one-shot returnedWork model-context. The tutor NEVER grades (D-TUT-8):
  // every number is the record C&I wrote. The raw question is held in-memory only (never persisted).
  const closeCheckImprove = useCallback(
    (
      record?: SessionRecord,
      question?: { text: string; imageBase64: string | null },
      gradedResponse?: WorksheetGradeResponse,
    ) => {
      setCheckImproveOverlayOpen(false);
      if (question) overlayQuestionRef.current = question;
      // Assemble the return-turn model context (Piece 1 + the eval-gated §6.3 digest). Null when
      // there is nothing usable (a bare pre-grade escape) — which clears any stale prior context.
      returnedWorkRef.current = buildReturnedWork({
        question,
        response: gradedResponse ?? null,
        includeDigest: RETURNED_WORK_DIGEST_ENABLED,
      });
      if (record) {
        // TUTOR-FIX-2 T6: name the RETURNED record's own chapter(s), never this tutor's when they
        // differ; a record with no chapter gets the neutral "your sheet".
        const label = recordLabel(record);
        const rich = gradedResponse
          ? composeCheckImproveRichReturnOpener(record, gradedResponse, label)
          : null;
        forgetSetWork(); // a sheet can be graded again under the same id
        refreshBriefRef.current();
        injectReturn(rich ?? composeReturnOpener(record, label, "check-improve"), { id: record.id });
      }
    },
    [injectReturn, recordLabel, forgetSetWork],
  );

  // ── QP OVERLAY (the C&I overlay's twin) — replaces the navigate leg for the practice CTA ──
  // The seed URL is the SAME one the navigate leg built (buildQuickPracticeRoundTripHref):
  // source=tutor + topic + microconcept(subtopicHint) + a short count + backLabel. The overlay
  // host mounts PracticePage in a MemoryRouter seeded with it, so the page sees a real tutor→QP
  // visit (byte-identical params) without navigating away. Graded read-back is UNCHANGED.
  // TUTOR-FIX-2 [FU-PRACTICE-COUNT-PASSTHROUGH]: the set size the student asked for in this
  // thread ("test me with 5" → 5), else 2 ("a couple"), capped at 10.
  const practiceCount = useMemo(() => practiceCountForThread(messages), [messages]);
  const quickPracticeHref = useMemo(
    () =>
      buildQuickPracticeRoundTripHref({
        returnTo: selfHref,
        subject,
        topicKey,
        concept,
        // [FU-TUTOR-BACKLABEL-COUNT]: name the back button "Back to your tutor" + a short set.
        backLabel: "Back to your tutor",
        count: practiceCount,
      }),
    [selfHref, subject, topicKey, concept, practiceCount],
  );

  // Open the panel + write the pending marker (NO navigate, NO away-cue: the student never
  // leaves). The marker is the read-back key on close AND the holding-banner fallback if the
  // student closes a partial set with no graded record (mirrors the navigate leg's behaviour).
  const openQuickPracticeOverlay = useCallback(() => {
    setQuickPracticeOverlayOpen(true);
    const marker: TutorPendingMarker = {
      surface: "practice",
      topicKey,
      departureTs: Date.now(),
      note: "practice set",
    };
    updatePending(marker);
    persist(messages, marker);
  }, [topicKey, updatePending, persist, messages]);

  // Close the panel + resolve the graded round-trip (poll-with-retries absorbs the persist→read
  // race). On success the reframed opener is injected (composePracticeRecordReturnOpener) and the
  // marker cleared; a partial set with no record keeps the marker → the holding banner (unchanged).
  const closeQuickPractice = useCallback((handback?: PracticeHandback | null) => {
    setQuickPracticeOverlayOpen(false);
    practiceHandbackRef.current = handback ?? null;
    const marker = pendingRef.current;
    if (marker && marker.surface === "practice") void resolvePendingRoundTrip(marker);
  }, [resolvePendingRoundTrip]);

  const recheckPending = useCallback(() => {
    if (pendingRef.current) void resolvePendingRoundTrip(pendingRef.current, true);
  }, [resolvePendingRoundTrip]);

  const dismissPending = useCallback(() => {
    // Fix 2: dismissing the banner clears the marker (re-engaging without a check). The
    // tutor can still read the result on demand later via "I'm back" if the student re-routes.
    if (pendingRef.current) {
      updatePending(null);
      setMessages((prev) => {
        persist(prev, null);
        return prev;
      });
    }
  }, [updatePending, persist]);

  return {
    opener,
    messages,
    status,
    error,
    errorState,
    started: messages.length > 0,
    canRoundTrip: messages.some((m) => m.role === "tutor" && m.kind !== "away-cue"),
    pending,
    returnFollow,
    send,
    retry,
    openCheckImproveOverlay,
    checkImproveOverlayOpen,
    closeCheckImprove,
    openQuickPracticeOverlay,
    quickPracticeOverlayOpen,
    closeQuickPractice,
    quickPracticeHref,
    recheckPending,
    dismissPending,
  };
}
