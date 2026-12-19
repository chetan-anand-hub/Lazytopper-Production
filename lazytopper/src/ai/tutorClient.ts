// src/ai/tutorClient.ts
// FRESH tutor client (D-TUT-12) — NOT aiClient's mentor path. Talks to the fresh
// POST /api/tutor endpoint using the same relative-/api/* pattern (Vite proxy in
// dev, same-origin in prod). Stateless request/response: the client sends the
// conversation-so-far + a compact, client-assembled context brief; the server
// returns the next tutor turn as prose. The tutor NEVER grades and writes nothing
// server-side (D-TUT-8) — persistence + round-trip are Stage 2.

const API_BASE = "/api"; // Vite dev proxy or same origin in production
import { paidJsonHeaders, SignInAgainError, REAUTH_MESSAGE } from "./paidCallHeaders";
// ALL-AI-METERING-1: pure copy + decision (no fetch, no runtime edge into aiClient).
import { limitFromAiRefusal, tutorLimitMessage } from "../components/usage/fairUseGate";
import type { PremiumWindow } from "../services/usageClient";
import { noteCbqTutorBonusFromServer } from "./cbqTutorBonus";

export const TUTOR_ENDPOINT = `${API_BASE}/tutor`;

/** One conversation turn. `tutor` = the model's reply; `user` = the student.
 *  `kind` is presentational only (Stage 2): "away-cue" = the "holding your place"
 *  line shown when the tutor routes the student out; "return-result" = the reframed
 *  graded-sheet opener injected on return. Absent/"message" = a normal turn. These
 *  are still tutor prose — never a grade the tutor computed (the numbers come from
 *  the durable sessionRecord, read at return time). */
/** A round-trip offer the model signalled on THIS turn (Fix 3). ADVISORY to the UI only —
 *  it gates which single round-trip CTA (if any) renders; it is never a grade, never
 *  persisted as anything but presentational chrome, and only meaningful on a tutor turn. */
export type TutorOffer = "practice" | "check-improve";

export interface TutorTurnMeta {
  q: string;
  /** TUTOR-MI-FIX-1 S2 - the student's OWN saved record the question was asked from (a scorecard hop), so a
   *  reopened thread re-reads that graded result (working + step marks) instead of the bank text only. */
  from?: string;
  pick?: string;
  correct?: boolean;
}

/** TUTOR-QUICKCHECK-CTX-1 - the one-tap "Quick check" on screen when the student sent a turn: the bank id and,
 *  once tapped, the option text and whether it was right. Ids/option text from our bank, never free text. */
export interface TutorTurnCheck {
  q: string;
  pick?: string;
  correct?: boolean;
}

/** TUTOR-LOOP-1 - the student's OWN saved record id, or (an unfinished practice set has no record) the time window
 *  its answers were given in. */
export interface TutorSetRef {
  id?: string;
  /** The question of that record the chat was opened about (a scorecard hop only). */
  q?: string;
  since?: number;
  until?: number;
}

export interface TutorTurn {
  role: "user" | "tutor";
  content: string;
  kind?: "message" | "away-cue" | "return-result";
  /** TUTOR-MIND-1 (A) — on a "return-result" opener only: which OUR-bank question it was about, so a
   *  reopened thread can rebuild its question context. Ids/option text from our bank; never free
   *  student text. Never sent to the model as a turn field (the server rebuilds messages). */
  meta?: TutorTurnMeta;
  /** TUTOR-QUICKCHECK-CTX-1 - on a STUDENT turn only: the quick check it was sent under (see tutorQuickCheck.ts). */
  check?: TutorTurnCheck;
  /** TUTOR-LOOP-1 - on a "return-result" opener: which set or paper the student came back from (tutorSetWork.ts). */
  set?: TutorSetRef;
  /** Present on a tutor turn when the model earned a round-trip CTA (Fix 3). */
  offer?: TutorOffer;
  /** Stage 3 — the conceptKey of a curated diagram the model signalled for THIS turn's
   *  explanation panel (`[[figure:<key>]]`, server-stripped + validated). Advisory chrome:
   *  it opens the panel to a real curated asset; never a grade, never invented. */
  figure?: string;
  /** TUTOR-FIX-1 — present (true) on a tutor turn the model stopped at its token limit. */
  truncated?: true;
  /** TUTOR-VISUAL-1 V6 — the server-validated drawing spec for THIS turn (rendered exactly by the app). */
  drawing?: TutorDrawingSpec;
  /** TUTOR-IMAGE-1 - on a STUDENT turn: the photo they attached. In memory only (never stored); it goes to
   *  the server on the latest turn and is dropped from every earlier turn (see ai/tutorImage.ts). */
  image?: { imageBase64: string; imageMimeType: "image/jpeg" | "image/png" };
  /** TUTOR-IMAGE-1 - on a student turn that carried a photo; the flag is all that is stored. */
  hasImage?: true;
}

/** Stage 3 — a concept in the current topic that has a curated diagram. Sent to the server
 *  so the model can signal one via its stable `key`; `label` tells the model what it shows. */
export interface TutorFigureOption {
  key: string;
  label: string;
  /** TUTOR-INLINE-FIG-1 - the reply will render this figure's image inline in the chat bubble. */
  hasImage?: boolean;
  /** True when the concept also has a curated, exact NCERT page the panel can show.
   *
   *  The wire copy of `hasNcertPage` on CatalogueFigureOption (pages/tutor/conceptVisualCatalogue.ts)
   *  — the two are mirrored types either side of the request and must stay in step.
   *
   *  ★ Plumbing only: NOTHING in the prompt reads this yet, so the model still does not know
   *  NCERT pages exist (hence its flat "I cannot open NCERT pages" even when one is curated).
   *  Teaching it to mention the page is the tutor-round-trip lane's sequenced task.
   *  ★★ `normalizeFigures` (server/routes/tutor.cjs) rebuilds each option server-side and drops
   *  anything it does not explicitly copy — this field only arrives because it whitelists it. */
  hasNcertPage?: boolean;
}

/**
 * Compact, HONEST context brief the client assembles from MI + progress (read-only)
 * and passes to the server to SHAPE the reply — never recited as a scorecard. When
 * there is no reliable data, `hasData` is false and every field is omitted, so the
 * server is told to stay generic and invent nothing (product "no fake data").
 */
export interface TutorBrief {
  hasData: boolean;
  topic: {
    masteryPercent?: number;
    masteryState?: string;
    trend?: "improving" | "worsening" | "stable";
    weakConcepts?: string[];
  };
  mistakes: {
    topType?: string;
    marksLostRecent?: number;
    /** MI-FIX-1 (T3) — ADDITIVE: true when the mistake-history read failed or was cut short. The
     *  brief then OMITS every mistake-type figure (topType, chapter.byGroup / topGroup, recent) rather
     *  than sending the whole loss as "no type recorded". */
    incomplete?: boolean;
  };
  /** TUTOR-FIX-2 (T2) — the window the figures cover, derived from the window read ("last 30 days"). */
  windowLabel?: string;
  /** TUTOR-FIX-2 (T2) — the opened chapter, chapter-scoped: the same numbers Me shows. */
  chapter?: TutorBriefChapter;
  /** TUTOR-FIX-2 (T2) — the subject (paper) total; `mistakes.marksLostRecent` stays for old servers. */
  subject?: TutorBriefSubject;
  /** TUTOR-MIND-1 (B5) — counts from the SAME activity read Me shows, over `windowLabel`. */
  activity?: { questionsAnswered?: number; testsTaken?: number; checksDone?: number; tutorSessions?: number };
  /** MI-FIX-1 (T1) — ADDITIVE, sent whenever the window holds ANY graded work, even below Me's naming
   *  gate (when `hasData` may be false): `answers` = graded answers in the paper (the ungated total's
   *  n), `tests` = graded tests taken, `belowGate` = true when Me does not yet name a weakness for the
   *  paper (too little graded work), `lastGradedOn` = IST date (YYYY-MM-DD) of the newest graded
   *  answer, when known. Lets the server say "a little graded work so far" instead of "none". */
  graded?: { answers: number; tests: number; belowGate: boolean; lastGradedOn?: string };
}

/** TUTOR-MIND-1 (B4) — the subject block: the paper total + the chapters Me ranks. */
export interface TutorBriefSubject {
  marksLost?: number;
  /** Top 3 chapters by marks lost (Me's chapter list order). */
  chapters?: Array<{ name: string; marksLost: number; /** TUTOR-MIND-4 - approx. marks the chapter carries in the board paper (topics.ts `weight`); absent when unknown. */ boardMarks?: number }>;
  /** The chapter whose gated before→now rose the most (Me's chapter rungs). */
  /** Marks SCORED (% of available), earlier half -> later half; higher is better. */
  improved?: { name: string; beforePct: number; nowPct: number };
}

/** TUTOR-FIX-2 (T2) — the chapter block of the brief (BUILDER_R2 brief contract; all optional). */
export interface TutorBriefChapter {
  name?: string;
  marksLost?: number;
  byGroup?: { knowledge?: number; careless?: number; examTechnique?: number; notAttempted?: number; unrecorded?: number };
  topGroup?: "knowledge" | "careless" | "examTechnique" | "notAttempted";
  /** TUTOR-MIND-1 (B1) — up to 12 concepts with any graded activity, most marks lost first.
   *  `attempts` = graded questions; `trend` only when both halves have work. */
  concepts?: Array<{
    name: string;
    /** Marks lost on ATTEMPTED work (MI-FIX-1: not-attempted marks are never in it). */
    marksLost: number;
    attempts?: number;
    trend?: "improving" | "worsening" | "stable";
    /** TUTOR-MEM-1 - IST date (YYYY-MM-DD) of the newest graded question on this concept; absent when unknown. */
    lastSeen?: string;
    /** MI-FIX-1 (T2) — ADDITIVE: of `marksLost`, the OPEN knowledge-gap marks (the ONE weak-area rule:
     *  conceptual marks minus those won back), the careless marks (calculation + silly), the exam-
     *  technique marks (presentation) and the knowledge marks won back by a later correct answer.
     *  Only a concept with `knowledgeGapMarks` > 0 is a weakness. Absent when unknown. */
    knowledgeGapMarks?: number;
    carelessMarks?: number;
    examTechniqueMarks?: number;
    wonBackMarks?: number;
  }>;
  /** TUTOR-MIND-1 (B1) — Exam Trends concepts of this chapter with NO graded question in the window (names only). */
  untouched?: string[];
  /** TUTOR-MIND-1 (B2) — the Topic Hub's before→now figure for this chapter (same source, same numbers).
   *  ★ These are marks SCORED as a % of the marks AVAILABLE (higher is better), not marks lost:
   *  `beforePct` = the earlier half of the window, `nowPct` = the later half. The prompt says so (TUTOR-MIND-2). */
  progress?: { beforePct: number; nowPct: number; gradedAnswers: number; window: string };
  /** TUTOR-MIND-1 (B3) — up to 5 newest graded questions with lost marks; `question` = OUR bank stem
   *  (trimmed), only when the id resolves to a bank question. `pick`/`correct` are carried by the
   *  wire contract for tap answers but no read derivation supplies them yet, so the client omits them. */
  recent?: Array<{ id: string; marksLost: number; group?: string; surface: string; date?: string; question?: string; pick?: string; correct?: boolean }>;
}

export interface TutorRequest {
  uid: string;
  /** Canonical topic slug (resolveCanonicalSlug) — the SINGLE canonicalizer (D-TUT-14). */
  topicKey: string;
  /** Human topic label for the prompt/header, e.g. "Trigonometry". */
  topicLabel: string;
  subject: "maths" | "science" | "";
  /** Sub-topic the student opened on (per-row "Stuck?"), if any. */
  concept?: string;
  messages: TutorTurn[];
  brief?: TutorBrief | null;
  /** Output language for the explanation. Exam content stays English (Teach-Contract §5). */
  language?: string;
  /** A real, owner-verified bank question for this concept the tutor solves on the
   *  "see how it's solved" demonstration (Fix 4). Absent → the tutor self-generates a
   *  correctness-railed simpler example. */
  demoQuestion?: TutorDemoQuestion | null;
  /** Stage 3 — the concepts in this topic that have a curated diagram (the closed set the
   *  model picks from to signal a figure). Absent/empty → the tutor signals no figure. */
  figures?: TutorFigureOption[];
  /** The just-board-marked C&I work handed as return-turn CONTEXT (build lane — the tutor sees
   *  the graded work). Absent on every non-return turn → the prompt renders nothing. One-shot;
   *  never persisted. The server rebuilds it at the trust boundary before it reaches the prompt. */
  returnedWork?: TutorReturnedWork | null;
  /** TUTOR-ANCHOR-KEY-1 - the exact bank question the tutor was opened about, WITH its official key. It
   *  rides EVERY turn of that thread (like returnedWork). Absent when the thread is not about a bank
   *  question (cold entry, per-concept "Stuck?", Answer Checker's own upload). The server rebuilds it at
   *  the trust boundary (normalizeAnchorQuestion) before it reaches the prompt. */
  anchorQuestion?: TutorAnchorQuestion | null;
  /** TUTOR-QUICKCHECK-CTX-1 - the "Quick check" questions the app showed in this chat (oldest first, at most 2),
   *  with their key and the student's tap. Separate from `anchorQuestion`: both may be present. */
  quickChecks?: TutorQuickCheck[];
  /** TUTOR-LOOP-1 - the whole set or paper the student came back from: every question, their answer and the marks. */
  setWork?: TutorSetWork;
  /** True when the thread has such a set but it could not be read in time for this message. */
  setMissing?: true;
}

/** TUTOR-LOOP-1 - one question of that set. Text / options / key come from our bank (or the student's own saved
 *  sheet); absent when the question is from a chapter this chat has not loaded. `marked` = the steps that lost marks. */
export type TutorSetQuestion = Partial<Omit<TutorAnchorQuestion, "id" | "source" | "marks">> & {
  n: number;
  result: "full" | "partial" | "zero" | "not-attempted" | "not-graded";
  awarded?: number;
  total?: number;
  marked?: TutorReturnedStep[];
};
export interface TutorSetWork {
  title: string;
  surface: string;
  awarded: number;
  total: number;
  /** False: the student left the set part-way; the questions are the ones answered, in that order. */
  finished: boolean;
  /** The number of the question this chat was opened about (a scorecard hop); absent after a practice return. */
  openedOn?: number;
  /** Question numbers, most relevant to this message first: the server spends its text budget in this order. */
  order?: number[];
  questions: TutorSetQuestion[];
}

/** `onScreen` - the card was under the latest reply when the student sent this message. `hinted` - the student has
 *  already had one round of help on it without answering (`asked` - this message asks for help on it), so the next reply gives the answer (owner, 16 Dec 2026). */
export type TutorQuickCheck = TutorAnchorQuestion & { onScreen?: boolean; hinted?: boolean; asked?: boolean };

/** TUTOR-ANCHOR-KEY-1 - one bank question with its answer key, resolved on the client BY ID from the bank
 *  (never typed by the student). `questionText` is the FULL stem: the 180-character shortening exists for
 *  the on-screen opener only and never reaches model context. */
export interface TutorAnchorQuestion {
  id: string;
  /** TUTOR-KEY-TRUST-1 - where the row came from ("NCERT Exemplar Ex 1.1 Q2", "CBSE 2024 board paper", or
   *  "LazyTopper practice question"). A label for the tutor to name once; it never changes the key. */
  source?: string;
  questionText: string;
  format?: string;
  marks?: number;
  /** The options with their letters, e.g. "C. (i) and (iii)". */
  options?: string[];
  /** The bank's key as written, e.g. "(i) and (iii)". */
  answer?: string;
  /** The letter of the keyed option ("C"); only when the key resolves to exactly one option. */
  answerLetter?: string;
  solutionSteps?: string[];
  finalAnswer?: string;
  /** The option TEXT the student picked, and whether the card marked it right; both or neither. */
  studentPick?: string;
  verdict?: "right" | "wrong";
}

/** The minimal shape of a verified bank question passed for the demonstration (Fix 4). */
export interface TutorDemoQuestion {
  questionText: string;
  marks?: number;
  solutionSteps?: string[];
}

/**
 * The graded work the student just had board-marked in the Check & Improve overlay, handed to
 * the model as CONTEXT for the return turn so the tutor can reference the question AND (when the
 * §6.3 digest ships) which steps held up — closing "you got 4/5" into "you dropped step 4 on
 * units" (build lane — the tutor sees the graded work). ONE-SHOT + ephemeral: assembled in-memory
 * on overlay close, never persisted to the thread, never a student turn.
 *
 * - `question`  — the verbatim question text (quotable context). Absent for an image-only upload.
 * - `hasImageQuestion` — true when the question was an uploaded image and its text is NOT available
 *   (there is no image channel to the tutor model — text-only MVP). The prompt DESCRIBES it, never
 *   transcribes it.
 * - `steps` — the §6.3 per-step status digest (`{q,n,description,status}` ONLY — NO marks, NO free
 *   text), so the model can honestly say what was right, not only the fault. EVAL-GATED: populated
 *   only when `RETURNED_WORK_DIGEST_ENABLED` (tutorRoundTrip.ts) is on. The server rebuilds this at
 *   the trust boundary (normalizeReturnedWork) and renders nothing when absent.
 */
/** TUTOR-MI-FIX-1 - the owner's mistake groups (MI rules 13 Dec): conceptual = knowledge (the only
 *  weakness), calculation + silly = careless, presentation = exam technique. */
export type TutorMistakeGroup = "knowledge" | "careless" | "examTechnique";

/** One graded step handed to the tutor. `work` = the student's working as the grader transcribed it
 *  (bounded), `awarded`/`max` = the step's marks (never on an objective question), `note` = the
 *  grader's annotation, `type` = the owner group of the step's own mistake type. */
export interface TutorReturnedStep {
  q: number;
  n: number;
  description: string;
  status: string;
  work?: string;
  awarded?: number;
  max?: number;
  note?: string;
  type?: TutorMistakeGroup;
}

export interface TutorReturnedWork {
  question?: string;
  hasImageQuestion?: boolean;
  steps?: TutorReturnedStep[];
  /** TUTOR-MI-FIX-1 S2 - the board's marks for the question (omitted on an objective question). */
  marks?: { awarded: number; total: number };
  /** TUTOR-MI-FIX-1 S3 - a daily-fix hop: the lost marks this chat is about and their owner group. */
  lost?: { marks: number; total?: number; group?: TutorMistakeGroup };
  /** TUTOR-MIND-1 — rebuilt from a RESTORED thread (an earlier marked question), not work the student
   *  has just had marked. `pick`/`pickCorrect` are the stored tap (our option text + verdict). */
  restored?: true;
  pick?: string;
  pickCorrect?: boolean;
  /** TUTOR-PRACTICE-RETURN-1 - the Quick Practice set the student just closed in the tutor's own panel:
   *  per question, their pick (and the key), their TYPED working and whether that working was marked. */
  practice?: TutorPracticeItem[];
}

/** TUTOR-PRACTICE-RETURN-1 - one question of a Quick Practice set handed back to the tutor (in memory only).
 *  `pick`/`key` are option texts ("(c) ..."), `correct` the card's verdict on the pick (only with a pick),
 *  `work` the student's typed working (bounded), `workMarked` true ONLY when that working was graded in the
 *  session, and then `marks` are the grader's marks for the question. */
export interface TutorPracticeItem {
  q: number;
  question?: string;
  pick?: string;
  key?: string;
  correct?: boolean;
  work?: string;
  workMarked?: boolean;
  /** TUTOR-PRACTICE-PHOTO-1 - the student UPLOADED a photo / PDF of their working for this question. The image is
   *  never sent to the tutor: when it was marked (`workMarked`), what the grader read rides the step digest. */
  uploaded?: true;
  marks?: { awarded: number; total: number };
}

/** TUTOR-VISUAL-1 V6 — a validated drawing spec (`kind` + its fields); see server/services/tutorDrawSpec.cjs. */
export type TutorDrawingSpec = Record<string, unknown> & { kind: string };

export interface TutorReply {
  reply: string;
  /** TUTOR-VISUAL-1 V6 — the accurate drawing the server validated, or absent. */
  drawing?: TutorDrawingSpec | null;
  /** The round-trip offer the model signalled this turn (Fix 3), or null/absent. */
  offer?: TutorOffer | null;
  /** Stage 3 — the curated conceptKey the model signalled for the explanation panel, or
   *  null/absent. Already validated server-side against the topic's curated set. */
  figure?: string | null;
  /** TUTOR-FIX-1 — true when the server reports the reply was cut off at the token limit. */
  truncated?: boolean;
  model?: string;
  provider?: string;
  /** CBQ-TUTOR-TASTE-1 - present only when this turn spent one of a CBQ Pack buyer's 3 tutor questions. */
  cbqTutorBonus?: { used: number; left: number; limit: number };
}

/**
 * BUGFIX-1 (B3) - thrown when the tutor endpoint answers 402 `premium_required`.
 * The tutor's own copy of aiClient's `PremiumRequiredError` (same `name`, same
 * fields), kept here so this fresh client takes no runtime edge into aiClient.
 * Callers detect it by `name`; `message` is student-facing.
 */
export class TutorPremiumRequiredError extends Error {
  readonly feature: string;
  readonly tier: string;
  readonly trialEndedAt: string | null;

  constructor(message: string, feature: string, tier: string, trialEndedAt: string | null) {
    super(message);
    this.name = "PremiumRequiredError";
    this.feature = feature;
    this.tier = tier;
    this.trialEndedAt = trialEndedAt;
  }
}

const TUTOR_LIMIT_WINDOWS: ReadonlySet<string> = new Set(["fiveHour", "day", "week", "thirtyDay"]);

/**
 * ALL-AI-METERING-1 — thrown when the tutor endpoint answers a fair-use refusal (server
 * fairUse.cjs, only while FAIR_USE_ENFORCE_ALL_AI=1): 409 `trial_limit` or 429 `usage_limit`.
 * NOT a fault — nothing reached the model and nothing was charged. `message` IS the Tutor's
 * inline limit copy (fairUseGate.tutorLimitMessage), so the session's existing error line shows
 * it as-is — never the raw `usage_limit` code. `name` is "FairUseLimitError" so every reader of
 * that name (usageClient.readFairUseLimit) recognises it.
 */
export class TutorLimitError extends Error {
  readonly kind: "trial_limit" | "usage_limit";
  readonly resetAt: string | null;
  readonly window: PremiumWindow | null;
  readonly remaining: number | null;

  constructor(kind: "trial_limit" | "usage_limit", resetAt: string | null, window: PremiumWindow | null) {
    const limit = limitFromAiRefusal({ kind, remaining: null, resetAt, window }, "tutor");
    super(limit ? tutorLimitMessage(limit) : "You've reached your Tutor limit for now. It opens again soon.");
    this.name = "FairUseLimitError";
    this.kind = kind;
    this.resetAt = resetAt;
    this.window = window;
    this.remaining = null;
  }
}

/**
 * TUTOR-FIX-2 T7 — thrown on the site-wide ceiling (429 `busy_today`, FU-GLOBAL-SHED). The
 * `message` is unchanged (the server's calm sentence, + " See plans." for cta plans); the type
 * and the server's `resetAt` let the tutor page say when it is back instead of a bare line.
 */
export class TutorBusyError extends Error {
  readonly resetAt: string | null;
  readonly cta: "plans" | null;

  constructor(message: string, resetAt: string | null, cta: "plans" | null) {
    super(message);
    this.name = "TutorBusyError";
    this.resetAt = resetAt;
    this.cta = cta;
  }
}

/** ALL-AI-METERING-1: the Tutor's fair-use refusal, or null for any other failure. */
function tutorLimitFrom(status: number, details: unknown): TutorLimitError | null {
  const d = (details && typeof details === "object" ? details : {}) as { error?: unknown; resetAt?: unknown; window?: unknown };
  const resetAt = typeof d.resetAt === "string" && d.resetAt.trim() ? d.resetAt : null;
  if (status === 409 && d.error === "trial_limit") return new TutorLimitError("trial_limit", resetAt, null);
  if (status === 429 && d.error === "usage_limit") {
    const window = typeof d.window === "string" && TUTOR_LIMIT_WINDOWS.has(d.window) ? (d.window as PremiumWindow) : null;
    return new TutorLimitError("usage_limit", resetAt, window);
  }
  return null;
}

/**
 * Call the fresh tutor endpoint for the next turn. Throws a plain Error carrying the
 * server's message on a non-2xx or unparseable response (the UI surfaces it as an
 * honest, retryable error — never a fabricated reply).
 */
export async function callTutor(req: TutorRequest): Promise<TutorReply> {
  const send = (headers: Record<string, string>) =>
    fetch(TUTOR_ENDPOINT, { method: "POST", headers, body: JSON.stringify(req) });
  const isReauth = (status: number, body: string) => {
    if (status !== 401) return false;
    try {
      return (JSON.parse(body) as { error?: unknown })?.error === "reauth_required";
    } catch {
      return false;
    }
  };

  const headers = await paidJsonHeaders();
  let res = await send(headers);
  let text = await res.text();

  // AUTHGATE-FIX-1 — the server refused the token (usually: it had just expired). Force a
  // fresh one and send ONCE more, silently. Only a second refusal reaches the student.
  if (isReauth(res.status, text) && headers.Authorization) {
    let retryHeaders: Record<string, string>;
    try {
      retryHeaders = await paidJsonHeaders({ forceRefresh: true });
    } catch (err) {
      if (err instanceof Error && err.name === "SignInAgainError") throw new SignInAgainError(REAUTH_MESSAGE);
      throw err;
    }
    res = await send(retryHeaders);
    text = await res.text();
  }
  if (isReauth(res.status, text)) throw new SignInAgainError(REAUTH_MESSAGE);

  if (!res.ok) {
    let details: {
      error?: string;
      message?: string;
      feature?: string;
      tier?: string;
      trialEndedAt?: string | null;
    } = {};
    try {
      details = JSON.parse(text);
    } catch {
      /* non-JSON error body — fall through to the generic message */
    }
    // BUGFIX-1 (B3) - a Premium refusal is a TYPED branch, mirroring aiClient's
    // handleJsonResponse: the student reads the server's own copy (or plain English),
    // never the raw `premium_required` code.
    if (res.status === 402 && details?.error === "premium_required") {
      // CBQ-TUTOR-TASTE-1: the server says a CBQ Pack buyer's 3 questions are used up -> the normal lock below.
      noteCbqTutorBonusFromServer(req.uid, (details as { cbqTutorBonus?: unknown }).cbqTutorBonus, false);
      throw new TutorPremiumRequiredError(
        details.message || "The tutor is a Premium feature. You can unlock it whenever you're ready.",
        details.feature || "unknown",
        details.tier || "free",
        details.trialEndedAt || null,
      );
    }
    // FU-GLOBAL-SHED (D58b-2) - the site-wide ceiling is its own calm message, not a fault: the server's
    // sentence (no "free AI checking" wording on the Tutor) + "See plans." when the server chose that call to action.
    if (res.status === 429 && details?.error === "busy_today") {
      const plans = (details as { cta?: unknown }).cta === "plans";
      const cta = plans ? " See plans." : "";
      const busyReset = (details as { resetAt?: unknown }).resetAt;
      throw new TutorBusyError(
        `${details.message || "LazyTopper is very busy today. Come back after midnight."}${cta}`,
        typeof busyReset === "string" && busyReset.trim() ? busyReset : null,
        plans ? "plans" : null,
      );
    }
    // ALL-AI-METERING-1: a fair-use refusal is the Tutor's limit copy, never the raw code.
    const limitError = tutorLimitFrom(res.status, details);
    if (limitError) throw limitError;
    // Every other failure: the server's student-facing `message` first, the machine
    // `error` code only when there is no message.
    throw Object.assign(new Error(details.message || details.error || "The tutor request failed."), { code: details.error });
  }

  let parsed: TutorReply;
  try {
    parsed = JSON.parse(text) as TutorReply;
  } catch {
    throw new Error("The tutor sent a response we could not read.");
  }
  if (!parsed || typeof parsed.reply !== "string" || !parsed.reply.trim()) {
    throw new Error("The tutor sent an empty response.");
  }
  // Defensive: only a recognised offer survives (garbled → no CTA, never a crash).
  const offer = parsed.offer === "practice" || parsed.offer === "check-improve" ? parsed.offer : null;
  // Stage 3: only a non-empty string figure key survives (garbled → no panel).
  const figure = typeof parsed.figure === "string" && parsed.figure.trim() ? parsed.figure.trim() : null;
  noteCbqTutorBonusFromServer(req.uid, parsed.cbqTutorBonus, true);
  // TUTOR-VISUAL-1 V6: only an object with a string kind survives (the renderer re-checks everything).
  const d = parsed.drawing as unknown;
  const drawing = d && typeof d === "object" && !Array.isArray(d) && typeof (d as { kind?: unknown }).kind === "string" ? (d as TutorDrawingSpec) : null;
  return { ...parsed, offer, figure, drawing };
}
