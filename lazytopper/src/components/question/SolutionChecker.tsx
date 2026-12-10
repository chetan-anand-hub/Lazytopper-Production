import { useState, useRef, useCallback, useEffect } from "react";
import { isMissingRow, isUnreadableRow, SINGLE_REUPLOAD_ACTION, SINGLE_REUPLOAD_LINE } from "../../lib/missingPage";
import "./solutionCheckerSaved.css";
import { Link, useLocation } from "react-router-dom";
import {
  checkSolutionImage,
  type CheckSolutionResponse,
  type MistakeType,
  type PremiumRequiredError,
} from "../../ai/aiClient";
import { UpgradeSheet, labelForFeature } from "../subscription/UpgradeSheet";
import { useAuth } from "../../context/AuthContext";
import { useSubscription } from "../../hooks/useSubscription";
import { recordMistake, isSavedOutcome, type RecordMistakeOutcome } from "../../services/mistakeIntelligence";
import { recordAttempt } from "../../services/practiceInsights";
import { EquationInput, EquationRender } from "../equation";
// LOW-END-1: maths on the first screen — KaTeX up front, never a plain-text stand-in.
import "./katexEager";
import QrAnswerHandoff from "../qr/QrAnswerHandoff";
import FairUseLimitPanel from "../usage/FairUseLimitPanel";
import { useFairUse } from "../usage/useFairUse";
import { UPLOAD_LIMIT_SENTENCE, checkUploadFile } from "../../services/uploadLimits";
import PageTray, { PhotoSourceButtons, useCoarsePointer, usePageTray, type TrayPayload } from "../upload/PageTray";
// LOW-END-1 R2 — a NEW module, not aiClient (which the contract suite mocks whole).
import { gradingErrorMessage, gradingStageLabel, type GradingStage } from "../../ai/gradingTransport";
import { hashAttemptString } from "../../services/attemptDedupKey";
import {
  countWithUnit,
  effectiveTypeCounts,
  isHabitOnlyQuestion,
  questionChipText,
  groupRows,
  mistakeGroupOf,
  mistakeTypeLabel,
  stepDisplay,
  effectiveStepStatus,
  stepAnnotationText,
  stepForDisplay,
  totalCount,
  isGradedQuestion,
  questionMarksLost,
  splitWithdrawnSteps,
} from "../../lib/mistakeDisplay";
import { GradeStateNotice, MarksLostLines, RubricBlock, WithdrawnWorkBlock } from "../results/GradeStateParts";

/**
 * GA-26 (SCORECARD-MI-1) — the cached grade is keyed by the SIGNED-IN uid and a version, never
 * by the question alone: a grade cached on a shared device is restored only for the student who
 * earned it, so it can never back-fill another student's Mistake Intelligence. `v2` also drops
 * every unscoped `v1` entry (those are never restored). The cache carries the answer identity
 * so a restore files under the SAME MI entry the fresh grade wrote (no duplicate).
 */
const CHECK_RESULT_KEY_PREFIX = "lazytopper.checkResult.v2.";

interface SavedCheck {
  result: CheckSolutionResponse;
  answerKey?: string;
}

function checkResultKey(uid: string, questionId: string): string {
  return `${CHECK_RESULT_KEY_PREFIX}${uid}:${questionId}`;
}

function loadSavedResult(uid: string | null | undefined, questionId: string): SavedCheck | null {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(checkResultKey(uid, questionId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedCheck;
    return parsed && parsed.result ? parsed : null;
  } catch {
    return null;
  }
}

function saveResult(uid: string | null | undefined, questionId: string, saved: SavedCheck): void {
  if (!uid) return;
  try {
    localStorage.setItem(checkResultKey(uid, questionId), JSON.stringify(saved));
  } catch {
  }
}

type LogStatus = "pending" | "saving" | "saved" | "unavailable" | "local-only" | "no-mistakes" | "cached";

/** The two EQUAL answer-input peers. Same shape as C&I's `AnswerTab`
 *  (DesktopCheckImprovePage) / `Tab` (app/CheckImprove) — one vocabulary across every
 *  surface that takes a written answer. */
type AnswerTab = "upload" | "type";

/** Map the single front-door outcome to the evidence-state label. */
function statusFromOutcome(outcome: RecordMistakeOutcome): LogStatus {
  if (isSavedOutcome(outcome)) return "saved";
  if (outcome === "skipped-clean" || outcome === "skipped-not-attempted") return "no-mistakes";
  if (outcome === "skipped-no-user" || outcome === "skipped-local") return "local-only";
  return "unavailable";
}


interface SolutionCheckerProps {
  question: string;
  marks: number;
  subject: string;
  topic: string;
  questionId?: string;
  solutionSteps?: string[];
  finalAnswer?: string;
  /** Objective signals (ALL optional). When a bank-sourced caller forwards them
   *  (section/format + the answer key `answer` + `options`), the grader scores an
   *  objective question (MCQ / AR / Section A) deterministically as 0/full instead of
   *  step-marking it. Omitted by non-bank callers → grading is unchanged. */
  section?: string;
  format?: string;
  options?: string[];
  answer?: string;
  onRequestStepSolution?: () => void;
  /** IQ-RESULTS-1 (additive): `meta` says whether this result was RESTORED from the device cache
   *  (`fromCache: true` — the same grade shown again, nothing new happened) or freshly graded, and
   *  carries the answer's own identity key (the one recordAttempt files under). Callers that take
   *  only `result` are unchanged. */
  onResult?: (result: CheckSolutionResponse, meta?: { fromCache: boolean; answerKey?: string }) => void;
  /**
   * ★★ WIRE-2 · COLLECT MODE — the panel SAVES and does not grade.
   *
   * Default (omitted / false) is the shipped per-question behaviour, byte-for-byte: the
   * CTA reads "Check my answer", tapping it calls `checkSolutionImage`, and the GATE-3
   * lock, the 402 sheet, the result block and the MI writes are all exactly as today.
   * `SolutionChecker.contract.test.tsx` and `SolutionChecker.entitlement.test.tsx` pass
   * UNMODIFIED because of that, and they are the replacement protection for the lifted
   * FORBIDDEN ban on this file — additive-by-default is not a style choice here.
   *
   * With `collectMode`, Quick Practice's batch flow takes over: the student's working is
   * handed UP via `onSaveAnswer` and nothing is sent anywhere. The single paid call
   * happens once, at Finish, in `gradeQuickPracticeBatch`.
   *
   * ★ The GATE-3 lock is deliberately NOT rendered in collect mode: SAVING is free and
   * always was, so a lock on the Save button would refuse an action that costs nothing.
   * The Premium boundary moves with the paid call — it is the 402 at Finish, surfaced
   * through the same `UpgradeSheet` ([FU-QP-GATE3-COLLECT-MODE-PREMIUM-PREVIEW] tracks
   * restoring the learn-before-you-tap preview on the confirmation screen).
   */
  collectMode?: boolean;
  /** The working already saved for this question, if any — drives the confirmed state. */
  savedAnswer?: SolutionCheckerSavedWorking | null;
  /** Collect mode only. Called with what the ACTIVE tab holds. No API call is made. */
  onSaveAnswer?: (working: SolutionCheckerSavedWorking) => void;
  /** Collect mode only. Drop the saved working for this question (Replace / Remove). */
  onRemoveAnswer?: () => void;
  /**
   * N2 (verifier, controller fix round 2026-10-05; owner ruling "re-grade replaces") — the
   * ATTEMPT identity a host shares with its own answer path. The practice card passes
   * `practiceCardAttemptIdentity(q.id)`, the same identity its MCQ click records under, so a click
   * and a written check of that question are ONE attempt (latest wins). Omitted (every other
   * host): the checker's own identity, unchanged — surface "solution-checker" + the answer's key.
   * The Mistake-Intelligence entry's identity is never affected.
   */
  attemptIdentity?: { surface: string; questionId: string };
  /**
   * SHW-2 TYPE-FIRST DEFAULT (owner ruling, 16 Oct) — which answer tab is selected at FIRST.
   * Both tabs always show; nothing else changes (grading, scoring, recording untouched).
   * Omitted = "upload", today's behaviour byte-for-byte. A value that arrives late (the host's
   * signal was still loading) moves the tab only while the student has not touched the box.
   */
  defaultAnswerMode?: "type" | "upload";
  /**
   * QP-WORKING-AFTER-1 — collect mode only. Called with what the ACTIVE tab holds while the
   * working is NOT yet saved (null once it is saved, cleared, or the box closes), so the host can
   * nudge "Don't forget to save" and list it at the Finish gate. No API call.
   */
  onDraftChange?: (working: SolutionCheckerSavedWorking | null) => void;
}

/**
 * One question's saved working, as collect mode hands it up. Declared HERE rather than
 * imported from `quickPracticeSessionService` on purpose: this component is mounted by
 * suites that mock nothing, and a new import edge into a service that reaches Firestore
 * would drag that graph into every one of them.
 */
export interface SolutionCheckerSavedWorking {
  imageBase64: string | null;
  imageMimeType: string | null;
  textAnswer: string | null;
  /** For the confirmed row's label ("Photo of your working" / "Typed working"). */
  kind: "photo" | "pdf" | "typed";
}

// Limits come from services/uploadLimits.ts — the ONE place they are defined, shared
// with every other upload affordance and with the QR phone path below. This file used
// to declare its own 5 MB PDF ceiling, which was never spendable: base64 inflates by
// ~4/3, so a 5 MB PDF is 6.67 MB of body against readJson's 5 MB cap. A student who
// attached a 4-5 MB PDF passed this picker and then died at the grader. #443 fixed the
// three host panels that were free at the time; this file was deliberately held for
// PR-2 (the QP lane owned it), so it is fixed here — with the QR path that would
// otherwise have promised 3.5 MB in the same panel this picker promised 5 MB.

/**
 * GATE-3 — THE VISIBLE LAYER OF THE PREMIUM BOUNDARY.
 *
 * ★★ THE PRINCIPLE: a student should learn the boundary BEFORE tapping, not by
 * bouncing off it. GATE-2 shipped the EXPLAINED layer (a 402 opens the sheet) and the
 * ENFORCED layer. Both are correct and both stay. What they could not do is teach: a
 * free student typed a full answer, waited for a round-trip, and only THEN learned that
 * grading was never available to them. A locked CTA is both more honest and the better
 * conversion surface — hiding it teaches nothing, and a student who cannot see that
 * grading exists cannot want it.
 *
 * ★★ THE SERVER'S RULE, MIRRORED — NOT A SECOND RULE INVENTED HERE.
 * `server/services/entitlement.cjs` decides. Read in full, it does NOT block everyone
 * who is not premium:
 *
 *   • `resolve()` with no verifiable uid returns `failOpen(FAIL_OPEN_NO_CREDENTIAL,
 *     'no bearer token on the request')` → `{ entitled: true }`. The request is SERVED.
 *   • `paidCallHeaders()` attaches `Authorization: Bearer …` ONLY when
 *     `authClient.currentUser` exists. A signed-out visitor, and a local (non-Firebase)
 *     session, both send no token.
 *
 * So a signed-out student CAN grade today. Locking the CTA for them would be a FALSE
 * LOCK — telling a student a feature is unavailable when the server would have served
 * it. That is fabrication with a price attached, and it is a regression. The client
 * therefore locks ONLY the case the server actually denies: a verifiable Firebase
 * caller whose effective tier is neither premium nor trial.
 *
 * ★ TRIAL COUNTS AS PREMIUM, and the behaviour is preserved rather than restated.
 * `useSubscription().isPremium` is `isPremiumAccess(status)`
 * (`subscriptionService.ts`), i.e. `status.tier === "premium" || status.tier === "trial"`
 * — the same disjunction `canAccessFeature` applies for `requiredTier === "premium"`
 * (`featureGates.ts`) and the same one the server's `isEntitled(tier)` applies. This
 * file reads that primitive; it does not re-implement it.
 *
 * ★ WHY THERE IS NO `check_solution` ENTRY IN `featureGates.ts` TO READ.
 * That table's `FeatureId` union has no `check_solution` member — grading has always
 * been gated at the SERVER, and `featureGates.ts` is not in this lane's scope. Rather
 * than restate the table (which the standing rule forbids) or extend it out of scope,
 * this reads the SAME tier primitive the table's premium clause reads. The feature CODE
 * `check_solution` below is not a new table entry: it is the exact string the server
 * already sends in its 402 body, so the sheet's label resolves through
 * `labelForFeature` identically whether the sheet was opened pre-emptively or by a 402.
 *
 * ★ THE CLIENT IS THE OPTIMISTIC LAYER; THE 402 IS THE BACKSTOP. Deliberately.
 * The client's view can be stale (a trial that elapsed since hydration still reads
 * `tier: "trial"` locally, while the server derives `free`). That errs toward SHOWING
 * the CTA, and GATE-2's catch then explains the refusal. The opposite bias would hide a
 * feature the student is entitled to. A student should now rarely meet a 402 — but
 * "rarely" is not "never", which is why that catch is untouched.
 */
const PREMIUM_FEATURE_CODE = "check_solution";

/**
 * ★ NOTHING HERE MAY BE ERROR-RED. A locked feature is not a mistake the student made
 * — the whole point of the visible layer is that it reads as information, not refusal.
 * The treatment is the offer green + calm navy `UpgradeSheet` already uses.
 *
 * ★ CSS CLASSES, NOT `style={{}}`. Standing rule (CLAUDE.md §7). Follows the
 * `UpgradeSheet.tsx` / `OfferStrip.tsx` precedent: a `<style>` block plus class names,
 * so the new affordance adds no new file and no inline style objects.
 */
const LOCKED_CTA_CSS = `
  .lt-sc-lock {
    margin-top: 10px;
  }
  /* ★ NOT the HTML \`disabled\` attribute. \`disabled\` removes the control from the tab
     order and swallows the click — a dead button, which is worse than a live one. The
     control stays focusable and clickable; \`aria-disabled\` is what announces it as
     unavailable, and the click opens the sheet that explains why. */
  .lt-sc-lock__cta {
    width: 100%;
    padding: 11px 14px;
    border-radius: 10px;
    border: 1.5px solid rgba(73, 98, 127, 0.3);
    background: rgba(73, 98, 127, 0.07);
    color: #0f2743;
    font-size: 0.84rem;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .lt-sc-lock__cta:focus-visible {
    outline: 2px solid #16b96a;
    outline-offset: 2px;
  }
  .lt-sc-lock__icon {
    font-size: 0.9rem;
    line-height: 1;
  }
  /* The Premium label, adjacent to the lock. Offer-green, never warning-amber. */
  .lt-sc-lock__badge {
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    padding: 2px 7px;
    border-radius: 999px;
    color: var(--lt-green-text, #22774f);
    background: rgba(22, 185, 106, 0.12);
    border: 1px solid rgba(22, 185, 106, 0.26);
  }
  /* The signed-out CTA is a LINK, not a button — it navigates. Same shell as the locked
     CTA so the two boundaries read as one grammar, but live-green rather than grey: this
     one is an open door, and a student can act on it right now. */
  .lt-sc-lock__cta--signin {
    text-decoration: none;
    border-color: rgba(22, 185, 106, 0.35);
    background: rgba(22, 185, 106, 0.08);
  }
  /* ★ Names what Basic KEEPS. A student's real fear at a boundary is losing their own
     work, so the sentence that answers it comes before the offer, not after. */
  .lt-sc-lock__note {
    margin: 8px 0 0;
    font-size: 0.72rem;
    line-height: 1.5;
    color: #49627f;
  }
`;

const STATUS_STYLE: Record<string, { border: string; bg: string; badge: string; badgeBg: string }> = {
  /* SCORECARD-MI-1 — "missing" renders as Not attempted (neutral); an unknown status uses the
     same neutral style and never reads as a loss. */
  correct:   { border: "rgba(34,197,94,0.35)",  bg: "rgba(34,197,94,0.05)",   badge: "#22c55e", badgeBg: "rgba(34,197,94,0.12)"  },
  partial:   { border: "rgba(251,191,36,0.35)",  bg: "rgba(251,191,36,0.05)", badge: "#fbbf24", badgeBg: "rgba(251,191,36,0.12)" },
  incorrect: { border: "rgba(239,68,68,0.4)",   bg: "rgba(239,68,68,0.05)",   badge: "#ef4444", badgeBg: "rgba(239,68,68,0.12)"  },
  missing:   { border: "rgba(148,163,184,0.25)", bg: "var(--bg-card)",         badge: "#94a3b8", badgeBg: "rgba(148,163,184,0.1)" },
};

/** A group's colour key (lib/mistakeDisplay) on this component's palette. */
const GROUP_BADGE: Record<"gap" | "technique" | "careless", { color: string; bg: string }> = {
  gap:       { color: "#ef4444", bg: "rgba(239,68,68,0.1)"  },
  technique: { color: "#3b82f6", bg: "rgba(59,130,246,0.1)" },
  careless:  { color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
};

function MistakeBadge({ type }: { type: MistakeType | null }) {
  const label = mistakeTypeLabel(type);
  const group = mistakeGroupOf(type);
  if (!label || !group) return null;
  const b = { label, ...GROUP_BADGE[group.colorKey] };
  return (
    <span style={{
      fontSize: "0.63rem", fontWeight: 700, padding: "2px 6px",
      borderRadius: 999, color: b.color, background: b.bg,
      letterSpacing: "0.02em", textTransform: "uppercase",
      flexShrink: 0,
    }}>
      {b.label}
    </span>
  );
}

function AnnotatedStepCard({ step, objective }: { step: CheckSolutionResponse["annotatedSteps"][0]; objective?: boolean }) {
  const [showCorrected, setShowCorrected] = useState(false);
  const display = stepDisplay(effectiveStepStatus(step), step.mistakeType);
  const ss = STATUS_STYLE[String(effectiveStepStatus(step))] || STATUS_STYLE.missing;
  const isNegative = step.marksAwarded === 0 && effectiveStepStatus(step) !== "correct" && display.showDeduction;
  const marksColor = step.marksAwarded > 0 ? "#22c55e" : "#ef4444";
  const marksBg = step.marksAwarded > 0 ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)";
  const marksLabel = step.marksAwarded > 0
    ? `+${step.marksAwarded}`
    : isNegative && step.marksDeducted > 0
      ? `−${step.marksDeducted}`
      : "0";

  return (
    <div style={{
      borderRadius: 10,
      border: `1.5px solid ${ss.border}`,
      background: ss.bg,
      marginBottom: 8,
      overflow: "hidden",
    }}>
      {/* Step header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "8px 10px 6px",
        borderBottom: step.studentWork || step.teacherAnnotation || step.correctedWorking
          ? `1px solid ${ss.border}`
          : "none",
      }}>
        <div style={{
          minWidth: 22, height: 22, borderRadius: "50%",
          background: ss.badge, color: "white",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "0.68rem", fontWeight: 700, flexShrink: 0,
        }}>
          {step.stepNumber}
        </div>
        <div style={{ flex: 1, fontSize: "0.78rem", fontWeight: 600, color: "var(--text)" }}>
          <EquationRender text={step.description} />
        </div>
        <MistakeBadge type={step.mistakeType} />
        {(display.kind === "not-attempted" || display.kind === "unknown") && (
          <span style={{ fontSize: "0.63rem", fontWeight: 700, padding: "2px 6px", borderRadius: 999, color: "#64748b", background: "rgba(148,163,184,0.15)", flexShrink: 0 }}>
            {display.label}
          </span>
        )}
        {/* Objective questions carry NO per-step marks by design (the whole 0-or-full
            mark is at answer level, PR-348). Showing "0 marks" per step reads as the
            student scoring 0 — misleading. Suppress the chip; keep the annotation. A
            not-attempted step carries no "−N" either (SCORECARD-MI-1). */}
        {!objective && display.showDeduction && (
          <span style={{
            fontSize: "0.72rem", fontWeight: 800,
            padding: "2px 7px", borderRadius: 999,
            color: marksColor, background: marksBg, flexShrink: 0,
          }}>
            {marksLabel} {Math.abs(step.marksAwarded) === 1 ? "mark" : "marks"}
          </span>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: "7px 10px 9px" }}>
        {/* Student's work */}
        {step.studentWork && (
          <div style={{ marginBottom: 5 }}>
            <div style={{ fontSize: "0.66rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 3, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Your work
            </div>
            <div style={{
              fontSize: "0.77rem", color: "var(--text)", lineHeight: 1.5,
              background: "rgba(0,0,0,0.06)", borderRadius: 6,
              padding: "5px 8px", fontFamily: "monospace",
            }}>
              <EquationRender text={step.studentWork} />
            </div>
          </div>
        )}

        {/* Teacher annotation */}
        {step.teacherAnnotation && (
          <div style={{
            fontSize: "0.76rem", color: ss.badge,
            fontWeight: 600, marginBottom: step.correctedWorking ? 6 : 0,
          }}>
            <EquationRender text={stepAnnotationText(step)} />
          </div>
        )}

        {/* Corrected working */}
        {step.correctedWorking && (
          <div>
            <button
              type="button"
              onClick={() => setShowCorrected((v) => !v)}
              style={{
                background: "none", border: "none", cursor: "pointer",
                fontSize: "0.72rem", color: "#3b82f6", fontWeight: 600,
                padding: "0", display: "flex", alignItems: "center", gap: 4,
              }}
            >
              <span>{showCorrected ? "▲" : "▼"}</span>
              {showCorrected ? "Hide corrected working" : "See corrected working"}
            </button>
            {showCorrected && (
              <div style={{
                marginTop: 5, padding: "6px 8px",
                background: "rgba(34,197,94,0.07)", borderRadius: 6,
                border: "1px solid rgba(34,197,94,0.2)",
                fontSize: "0.77rem", color: "#22c55e", lineHeight: 1.5,
                fontFamily: "monospace",
              }}>
                <EquationRender text={step.correctedWorking} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** SCORECARD-MI-1 — the owner's groups from lib/mistakeDisplay, each count with its unit. */
function MistakeSummaryLine({ result }: { result: CheckSolutionResponse }) {
  // MCQ-TYPE-2 — a right MCQ with flawed working: the habit, with the kept mark (one line).
  const habit = isHabitOnlyQuestion(result) ? questionChipText(result) : null;
  const parts = habit ? [habit] : groupRows(effectiveTypeCounts(result))
    .filter((r) => r.count > 0)
    .map((r) => `${r.group.label} · ${countWithUnit(r.count)}`);
  if (parts.length === 0) return null;
  return (
    <div style={{ fontSize: "0.73rem", color: "var(--text-muted)", marginTop: 3 }}>
      {parts.join(" · ")}
    </div>
  );
}

/**
 * The signed-out "check my answer" CTA.
 *
 * ★ A SEPARATE COMPONENT SO THE ROUTER HOOK IS CONDITIONAL. `SolutionChecker` is rendered
 * by suites that mount no router, and it deliberately keeps every router-hook caller
 * behind a conditional mount (see the `UpgradeSheet` note). Calling `useLocation` in the
 * parent would throw for all of them.
 *
 * `state.from` carries `pathname + search` — the same shape `PracticeLimitGate` used
 * before this lane removed its redirect — so the student lands back on the exact question
 * they were working on, with any query state intact. `Login` resolves it through
 * `isSafeInternalPath`, so an external target can never ride in on it.
 */
function SignInToCheckCta() {
  const location = useLocation();
  return (
    <div className="lt-sc-lock">
      <style>{LOCKED_CTA_CSS}</style>
      <Link
        className="lt-sc-lock__cta lt-sc-lock__cta--signin"
        data-testid="sc-signin-cta"
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
      >
        <span className="lt-sc-lock__icon" aria-hidden="true">🔑</span>
        <span>Sign in to check your answer</span>
        <span className="lt-sc-lock__badge">3-day trial</span>
      </Link>
      <p className="lt-sc-lock__note">
        Reading the question, the steps and the stored solution stays free and needs no
        account. CBSE examiner style marking of your working needs one — and a new account
        can start a free 3-day trial with every Premium feature on.
      </p>
    </div>
  );
}

/** MISSING-PAGE-1 — the single-question "upload it again" line (class-based, CLAUDE.md §7). */
const REUPLOAD_CSS = `
.lt-sc-reupload { margin-top: 10px; padding: 10px 12px; border-radius: 10px; border-left: 3px solid #8294ad;
  background: hsl(215, 25%, 96%); font-size: 13px; line-height: 1.5; color: hsl(222, 47%, 14%); }
.lt-sc-reupload__btn { margin-top: 8px; display: inline-block; min-height: 40px; padding: 8px 14px; border-radius: 10px;
  border: 1px solid hsl(152, 55%, 32%); background: hsl(152, 55%, 32%); color: #fff; font-weight: 700; font-size: 13px; cursor: pointer; }
`;

export function SolutionChecker({
  question, marks, subject, topic, questionId, solutionSteps, finalAnswer, section, format, options, answer, onRequestStepSolution, onResult,
  collectMode = false, savedAnswer = null, onSaveAnswer, onRemoveAnswer, attemptIdentity,
  defaultAnswerMode, onDraftChange,
}: SolutionCheckerProps) {
  const { user } = useAuth();
  /**
   * GATE-3. Read the tier primitive, never a restated table — see PREMIUM_FEATURE_CODE.
   *
   * ⚠ THE GATE LIVES HERE, NOT IN A PROP THE PARENTS PASS. An `entitled` prop would be
   * the `MentorSolveDrawer` defect waiting to happen: with two render sites today
   * (`PracticeQuestionCard`, `HighlyProbableQuestions`) a third added tomorrow would
   * silently ship UNGATED, and nothing would fail. Worse, the rule needs BOTH
   * `useAuth()` and `useSubscription()` — so every call site would have to re-derive the
   * signed-out and local-session carve-outs, and each is a chance to ship a false lock.
   * Gating INSIDE the component makes "every render site is gated" true by construction
   * rather than by everyone remembering.
   */
  const { isPremium } = useSubscription();
  /**
   * A caller the SERVER can verify. `paidCallHeaders()` sends a bearer token only for a
   * real Firebase user.
   *
   * ⚠ THIS COMMENT USED TO SAY THE OPPOSITE OF THE TRUTH, and it is corrected rather than
   * deleted because it was actively generating the wrong design. It read: "`entitlement.cjs`
   * fails OPEN without one — so signed-out students and local sessions are served and must
   * NOT be shown a lock." SINCE `#787` THAT IS FALSE. A caller with no bearer token and no
   * uid header is DENIED: `entitlement.cjs` returns `outcome: 'anonymous'` and the request
   * gets a 402. So a signed-out student pressing "Check my answer" was not being served —
   * they were being sent to spend a round-trip on a refusal, and the comment told every
   * reader that was fine.
   *
   * (`#787` closed the plain-anonymous hole only. A FORGED uid header is still served
   * under FAIL_OPEN_NO_UID, by design, so a signed-in student whose token fetch fails is
   * not locked out — `[FU-UID-HEADER-TRUSTED-UNVERIFIED]`. Out of scope here; do not
   * assume this paywall is watertight.)
   *
   * The two non-premium states are therefore DIFFERENT and get different CTAs:
   *   · signed out      → an OFFER. Sign in, then a free 3-day Premium trial is one click
   *     away. ⚠ IT IS NOT AUTOMATIC, and the copy must not say it is. `defaultStatus()`
   *     gives a new account `tier: "free", trialStartDate: null`, so a fresh signup is
   *     SIGNED-IN FREE, not trial. The only caller of `startTrial()` is the button inside
   *     `RequirePremium` — `AuthContext` deliberately removed the auto-activation that
   *     silently burned every student's trial on login ([FU-SUBSCRIPTION-AUTOTRIAL-ONMOUNT]).
   *     Promising a trial that has not started would be exactly the fake-trial-activation
   *     this product forbids, told the other way round.
   *   · signed in, free → the EXISTING premium upgrade path, deliberately unchanged.
   *     Grading is Premium-only at every non-premium tier — `PricingPage.tsx` publishes
   *     "Solution Checker / Check & Improve" as excluded from Basic, and no free grading
   *     quota is granted here.
   */
  const verifiableCaller = !!user?.uid && !user.isLocalSession;
  const locked = verifiableCaller && !isPremium;
  /** No verifiable identity: the server would refuse, so offer the door instead. */
  const signedOut = !verifiableCaller;
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("image/jpeg");
  const [fileName, setFileName] = useState<string | null>(null);
  const [isPdf, setIsPdf] = useState(false);
  const [textAnswer, setTextAnswer] = useState("");
  // Which answer-input peer is showing. Defaults to "upload", matching both shipped
  // C&I controls. (Typing is no longer hidden by that default — it is an equal,
  // always-visible peer; the old default hid it behind a disclosure.)
  // SHW-2: the host may ask for "type" first (a new student / a Start-here written set).
  const [answerTab, setAnswerTab] = useState<AnswerTab>(defaultAnswerMode ?? "upload");
  /** SHW-2: the student picked a tab, or put something in the box — a late default never moves it. */
  const answerTouchedRef = useRef(false);
  const [loading, setLoading] = useState(false);
  // LOW-END-1 R2: Uploading NN% -> Sent ✓ -> Grading… -> Done (or offline), while checking.
  const [stage, setStage] = useState<GradingStage | null>(null);
  const [result, setResult] = useState<CheckSolutionResponse | null>(null);
  const [isFromCache, setIsFromCache] = useState(false);
  /** SCORECARD-MI-1 — the answer identity of a RESTORED grade (from the uid-scoped cache). */
  const [savedAnswerKey, setSavedAnswerKey] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [logStatus, setLogStatus] = useState<LogStatus>("pending");
  // SHW-2: a default that arrives late moves the tab only while the box is untouched.
  useEffect(() => {
    if (!defaultAnswerMode || answerTouchedRef.current) return;
    // Something already in the box (a photo, typed text, a restored grade) counts as touched.
    if (imageBase64 !== null || textAnswer.length > 0 || result !== null) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot move per change of the host's late-arriving default, guarded by the touched ref above
    setAnswerTab(defaultAnswerMode);
    // Only a CHANGE of the host's default may move the tab; the box's own state is read, not watched.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultAnswerMode]);
  /**
   * GATE-2 — the Premium boundary, when the server refuses a grade (402).
   *
   * ★★ ONE OPENER, DELIBERATELY: `handleCheck`'s catch, and nothing else. An earlier
   * draft ALSO had aiClient broadcast the refusal to a subscriber here, so one
   * blocked tap would have opened the sheet twice. Two mechanisms for one event is
   * how a double-open gets built; there is exactly one, and it is the catch.
   *
   * ⚠ AND WHY THE DETECTION IS BY `name`, NOT `isPremiumRequiredError`.
   * `SolutionChecker.contract.test.tsx` (FORBID-1's replacement for the blanket ban)
   * mocks `../../ai/aiClient` as a COMPLETE REPLACEMENT exporting only
   * `checkSolutionImage`. Any new VALUE import from that module throws
   * "No X export is defined on the mock" in all 19 of its tests — verified, not
   * assumed — and that suite must pass UNMODIFIED. Type-only imports are erased and
   * stay safe. So the branch reads the `name` the class already sets, which needs no
   * runtime import and behaves identically for the real error.
   */
  const [premiumBlock, setPremiumBlock] = useState<
    Pick<PremiumRequiredError, "feature" | "trialEndedAt"> | null
  >(null);
  /**
   * FAIR-USE-3 R4 — the fair-use refusal, shown as the SAME panel every other grading
   * surface shows. enabled=false: NO usage read on mount (this component mounts once per
   * question); the one read happens inside handleRefusal, only after the server has
   * already refused — and a refusal only exists while FAIR_USE_ENFORCE=1. A panel needs
   * an ENFORCED snapshot, so while dark this is inert and the catch below falls through
   * to the existing error path, byte-for-byte.
   */
  const { limit: fairUseLimit, clearLimit: clearFairUseLimit, handleRefusal: handleFairUseRefusal } = useFairUse("checks", false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const backfilledRef = useRef<string | null>(null);

  useEffect(() => {
    if (!questionId) return;
    // ★ Collect mode never restores a graded result: in the batch flow a question is
    // graded once, at Finish, and a cached per-question grade from BEFORE the flip would
    // render a mark this session did not earn.
    if (collectMode) return;
    const saved = loadSavedResult(user?.uid, questionId);
    if (saved) {
      setResult(saved.result);
      setSavedAnswerKey(saved.answerKey);
      setIsFromCache(true);
      setLogStatus("cached");
      onResult?.(saved.result, { fromCache: true, answerKey: saved.answerKey });
    }
  }, [questionId, user?.uid]);

  // Cache short-circuit fix: a previously-cached result restored on mount used
  // to display without ever persisting the mistake. Route it through the front
  // door (deduped), so a mistake cached before sign-in / before this fix is
  // back-filled exactly once. recordMistake dedups against the fresh-check log,
  // so this never double-logs a result that was just checked.
  useEffect(() => {
    if (!result || !isFromCache) return;
    if (!user?.uid || user.isLocalSession) return;
    // PR-2 — a result that was not graded is never recorded (no MI entry, no attempt).
    if (!isGradedQuestion(result)) return;
    const sig = questionId || "";
    if (backfilledRef.current === sig) return;
    backfilledRef.current = sig;
    let cancelled = false;
    setLogStatus("saving");
    void recordMistake(user, result, {
      subject, topic, question, questionId,
      // SCORECARD-MI-1 (D5 / A2) — the same identity the fresh grade wrote, so a restore
      // re-files under ONE entry and never adds a second.
      surface: "solution-checker",
      answerKey: savedAnswerKey,
    }).then((res) => {
      if (!cancelled) setLogStatus(statusFromOutcome(res.outcome));
    });
    // Score-twin: a restored graded result is also an attempt. H1 — the SAME submission
    // identity as the fresh grade (surface + question + answer), so a cache-restore replaces
    // nothing new and never double-counts toward accuracy.
    recordAttempt(user, {
      subject, topic, question,
      marksScored: result.marksAwarded,
      marksAvailable: result.totalMarks,
      mode: "graded",
      // N2 — a host's shared attempt identity (the practice card) wins; else the checker's own.
      ...(attemptIdentity ?? { surface: "solution-checker", questionId, answerKey: savedAnswerKey }),
      grade: result,
    });
    return () => { cancelled = true; };
  }, [result, isFromCache, user, questionId, subject, topic, question, savedAnswerKey, attemptIdentity]);


  // UPLOAD-2 — the shared upload step. A photo is cropped (optional), turned upright,
  // compressed and only THEN checked, so a phone photo never meets a size error; the
  // old inline wall here ("File must be under 3 MB" on a raw 6 MB camera shot) is gone,
  // converged into the one guard (`checkUploadFile`). Several photos become ONE PDF —
  // except in COLLECT mode, whose answers ride a shared Quick Practice batch body with
  // up to 12 others, where a 7 MB PDF per question cannot be guaranteed to fit.
  const applyUpload = useCallback((p: TrayPayload | null) => {
    if (!p) {
      setImagePreview(null);
      setImageBase64(null);
      setFileName(null);
      setIsPdf(false);
      return;
    }
    const pdf = p.imageMimeType === "application/pdf";
    setError(null);
    setResult(null);
    setFileName(p.name);
    setIsPdf(pdf);
    setImageMimeType(p.imageMimeType);
    setImagePreview(pdf ? null : `data:${p.imageMimeType};base64,${p.imageBase64}`);
    setImageBase64(p.imageBase64);
  }, []);

  const tray = usePageTray({
    check: (file) => checkUploadFile(file, "answers"),
    onPayload: applyUpload,
    onError: setError,
    allowMultiPage: !collectMode,
  });
  // A phone gets "Take photo" + "Choose from gallery": the input below carries
  // `multiple`, and on Android `multiple` takes the camera away (UPLOAD-2-FIX-1).
  const coarsePointer = useCoarsePointer();

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : [];
      // Let the same file be re-picked after a refusal.
      e.target.value = "";
      tray.addFiles(files, { replace: true });
    },
    [tray.addFiles],
  );

  const handleCheck = useCallback(async () => {
    // Send what the ACTIVE tab shows. The grader route is image-XOR-text (it ignores
    // textAnswer whenever an image is present), so this makes the send match what the
    // student is looking at instead of letting a stale attachment win invisibly.
    const hasImage = answerTab === "upload" && !!imageBase64;
    const hasText = answerTab === "type" && textAnswer.trim().length > 0;
    if (!hasImage && !hasText) return;
    // GA-39 — a question with no mark value is never graded as a silent 1-mark question
    // (the grader would default an absent mark to 1). Say so instead.
    if (!(Number(marks) > 0)) {
      setError("This question has no mark value on record, so it can't be marked yet.");
      return;
    }
    // A2 — answer-content identity: re-checking the SAME answer replaces its MI entry; a new
    // answer to this question is a new entry (a genuine retry).
    const answerKey = hasImage ? `i:${hashAttemptString(imageBase64!)}` : `t:${hashAttemptString(textAnswer.trim())}`;

    setLoading(true);
    setStage(null);
    setError(null);
    setLogStatus("pending");

    try {
      const response = await checkSolutionImage({
        question,
        marks,
        subject,
        topic,
        ...(hasImage ? { imageBase64: imageBase64!, imageMimeType } : {}),
        ...(hasText ? { textAnswer: textAnswer.trim() } : {}),
        ...(solutionSteps && solutionSteps.length > 0 ? { solutionSteps } : {}),
        ...(finalAnswer ? { finalAnswer } : {}),
        // Objective signals — forwarded only when a bank-sourced caller supplies them,
        // so the grader can score an MCQ/AR deterministically (0/full). Omitted → the
        // grade call is byte-identical to before.
        ...(section ? { section } : {}),
        ...(format ? { format } : {}),
        ...(options && options.length > 0 ? { options } : {}),
        ...(answer ? { answer } : {}),
      }, { surface: "quick-practice", onStage: setStage });

      if (response.ok && !isGradedQuestion(response)) {
        // PR-2 (B8 + owner addendum) — the grader answered but did NOT grade it (could not
        // read it, could not read the option, or the answer does not match the question). The
        // card says so in the owner's words; nothing is cached, recorded or scored 0.
        setResult(response);
        setIsFromCache(false);
        onResult?.(response, { fromCache: false, answerKey });
        setLogStatus("unavailable");
      } else if (response.ok) {
        setResult(response);
        setIsFromCache(false);
        if (questionId) {
          saveResult(user?.uid, questionId, { result: response, answerKey });
        }
        onResult?.(response, { fromCache: false, answerKey });

        // Single ingestion front door. The old `mistakeCount > 0` guard (which
        // keyed off the LLM's self-reported summary and silently dropped graded
        // mistakes whose summary was under-reported) is gone — recordMistake
        // decides from the actual score + per-step mistakeType, and owns the
        // builder, dedup, and the weak-area bridge.
        setLogStatus("saving");
        const rec = await recordMistake(user, response, {
          subject, topic, question, questionId,
          surface: "solution-checker",
          answerKey,
        });
        setLogStatus(statusFromOutcome(rec.outcome));
        // Score-twin of the mistake door: record the graded score as an attempt
        // (every graded answer, including full marks — accuracy needs both).
        recordAttempt(user, {
          subject, topic, question,
          marksScored: response.marksAwarded,
          marksAvailable: response.totalMarks,
          mode: "graded",
          // H1 (A2) — re-checking the SAME answer replaces its attempt; a new answer is a new one.
          // N2 — a host's shared attempt identity (the practice card) wins: click + check = ONE.
          ...(attemptIdentity ?? { surface: "solution-checker", questionId, answerKey }),
          grade: response,
        });
      } else {
        setError(response.error || "Could not evaluate. Try a clearer image or type your answer.");
        setLogStatus("unavailable");
      }
    } catch (err) {
      // ★ A LOCKED FEATURE IS NOT A FAULT. GATE-1's copy is correct and kind, but it
      // used to land in the error box below — red text, red border — which told the
      // student they had done something wrong at the exact moment they had not.
      // Owner-verified live. The sheet (opened by the subscription above) carries
      // this now, so the refusal deliberately sets NO error string.
      // 429 and 500 are untouched and still render there: rate-limited or broken is
      // not unentitled, and a student who meets an upgrade sheet during an outage
      // learns something false about the product.
      if (err instanceof Error && err.name === "PremiumRequiredError") {
        const premium = err as PremiumRequiredError;
        setPremiumBlock({ feature: premium.feature, trialEndedAt: premium.trialEndedAt });
      } else if (err instanceof Error && err.name === "FairUseLimitError" && (await handleFairUseRefusal(err))) {
        // FAIR-USE-3 R4 — a fair-use limit is not a fault either: the calm limit panel is
        // showing (enforced only), so no red error string. Read by NAME, like the branch
        // above: the contract suite mocks aiClient as a complete replacement. When the
        // hook declines (dark / no enforced read) the else below runs, exactly as before.
      } else {
        // LOW-END-1 R2: never a raw platform message ("Failed to fetch") — a plain sentence.
        setError(gradingErrorMessage(err, "We couldn't check your answer just now. Your answer is still here — please try again."));
      }
      setLogStatus("unavailable");
    } finally {
      setLoading(false);
    }
  }, [imageBase64, imageMimeType, textAnswer, question, marks, subject, topic, user, questionId, solutionSteps, finalAnswer, section, format, options, answer]);

  /**
   * ★★ COLLECT MODE'S CTA — "Save my answer". It hands the working UP and MAKES NO API
   * CALL. There is no `await`, no `try`, no grader import reached, and no `loading`
   * state: this is the assertion the whole lane rests on (test 1), and it is true
   * structurally rather than by inspection.
   *
   * It sends what the ACTIVE tab shows, exactly as `handleCheck` does — what you see is
   * what you save — so a stale attachment can never beat the box the student is looking
   * at.
   */
  const handleSaveAnswer = useCallback(() => {
    const hasImage = answerTab === "upload" && !!imageBase64;
    const hasTypedWorking = answerTab === "type" && textAnswer.trim().length > 0;
    if (!hasImage && !hasTypedWorking) return;
    onSaveAnswer?.({
      imageBase64: hasImage ? imageBase64 : null,
      imageMimeType: hasImage ? imageMimeType : null,
      textAnswer: hasTypedWorking ? textAnswer.trim() : null,
      kind: hasImage ? (isPdf ? "pdf" : "photo") : "typed",
    });
  }, [answerTab, imageBase64, imageMimeType, isPdf, textAnswer, onSaveAnswer]);

  /**
   * The locked CTA's tap. ★ It opens the SAME sheet the 402 opens — same component,
   * same feature code, so the two paths cannot drift into two different explanations of
   * one boundary. `trialEndedAt` is null here ON PURPOSE: only the server knows that
   * date, and `UpgradeSheet` renders the line only when it is known. A date derived
   * client-side from a local trial start would be a guess printed on a payment surface.
   */
  const handleOpenPremium = useCallback(() => {
    setPremiumBlock({ feature: PREMIUM_FEATURE_CODE, trialEndedAt: null });
  }, []);

  const handleClear = useCallback(() => {
    tray.clear();
    setImagePreview(null);
    setImageBase64(null);
    setFileName(null);
    setIsPdf(false);
    setResult(null);
    setIsFromCache(false);
    setError(null);
    setLogStatus("pending");
    setTextAnswer("");
    // SHW-3: back to the host's first tab (undefined = "upload", today's behaviour).
    setAnswerTab(defaultAnswerMode ?? "upload");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [tray.clear, defaultAnswerMode]);

  const handleRecheck = useCallback(() => {
    tray.clear();
    setResult(null);
    setIsFromCache(false);
    setError(null);
    setLogStatus("pending");
    setImagePreview(null);
    setImageBase64(null);
    setFileName(null);
    setIsPdf(false);
    setTextAnswer("");
    // SHW-3: back to the host's first tab (undefined = "upload", today's behaviour).
    setAnswerTab(defaultAnswerMode ?? "upload");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [tray.clear, defaultAnswerMode]);

  const hasFile = imageBase64 !== null;
  const hasText = textAnswer.trim().length > 0;
  // The ACTIVE tab decides what counts — what you see is what you send. (Before, an
  // attached file silently beat typed text even while the text box was open.)
  const canCheck = answerTab === "upload" ? hasFile : hasText;
  const isPerfect = result && result.percentage === 100;

  const scoreColor = result
    ? result.percentage >= 80 ? "#22c55e"
      : result.percentage >= 50 ? "#fbbf24"
        : "#ef4444"
    : "var(--text-muted)";

  /**
   * The input phase is open while there is nothing to show yet. ★ In DEFAULT mode this
   * is `!result`, character for character what every branch below used to read, so the
   * shipped behaviour and its 19 contract tests are untouched. In COLLECT mode the
   * closing condition is a SAVED answer instead of a grade, because collect mode never
   * produces a grade.
   */
  const inputPhaseOpen = collectMode ? !savedAnswer : !result;

  // QP-WORKING-AFTER-1 — the unsaved draft, handed up (collect mode only; no API call). The same
  // what-you-see-is-what-you-send rule as "Save my answer": only the ACTIVE tab's content.
  const draftCbRef = useRef(onDraftChange);
  draftCbRef.current = onDraftChange;
  useEffect(() => {
    if (!collectMode || !draftCbRef.current) return;
    const draftImage = inputPhaseOpen && answerTab === "upload" && !!imageBase64;
    const draftTyped = inputPhaseOpen && answerTab === "type" && textAnswer.trim().length > 0;
    draftCbRef.current(
      draftImage || draftTyped
        ? {
            imageBase64: draftImage ? imageBase64 : null,
            imageMimeType: draftImage ? imageMimeType : null,
            textAnswer: draftTyped ? textAnswer.trim() : null,
            kind: draftImage ? (isPdf ? "pdf" : "photo") : "typed",
          }
        : null,
    );
  }, [collectMode, inputPhaseOpen, answerTab, imageBase64, imageMimeType, isPdf, textAnswer]);
  // The box closes (unmounts): no draft is left behind.
  useEffect(() => () => draftCbRef.current?.(null), []);

  // SCORECARD-MI-1 — the ONE count function (no type on a question that lost nothing).
  const totalMistakes = result ? totalCount(effectiveTypeCounts(result)) : 0;

  return (
    <div style={{
      marginTop: 12,
      padding: "14px 16px",
      borderRadius: 12,
      border: "1px solid hsl(220, 18%, 90%)",
      background: "#ffffff",
      boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <strong style={{ fontSize: "0.87rem", color: "hsl(220, 25%, 12%)" }}>
          {collectMode ? "Your answer" : "Check my answer"}
        </strong>
        <span style={{ fontSize: "0.72rem", color: "hsl(220, 15%, 42%)" }}>
          {collectMode
            ? "Upload or type your working — graded at the end of the session"
            : "Upload or type your working"}
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,application/pdf"
        // Several photos at once land in the tray as pages (R7) — not in collect mode.
        multiple={!collectMode}
        onChange={handleFileSelect}
        style={{ display: "none" }}
      />

      {/* ── Answer-input mode: two EQUAL peers ──────────────────
          Typing used to be a ~0.72rem borderless "▼ Or type your answer instead" link
          UNDER a ~66px dashed hero dropzone — ~4.7× the height, so the path a desktop
          student most often wants was hidden behind the one they didn't. These are now
          peers: same size, same weight, side by side, no disclosure chevron.

          This is the SAME segmented control Check & Improve already ships
          (DesktopCheckImprovePage / app/CheckImprove) — matching it rather than
          inventing a third pattern. It is also more HONEST than what it replaces: the
          old copy promised "Or add text notes too" alongside a file, but the client
          (`hasText && !hasImage`) and the grader route both drop text whenever an image
          is present, so those notes were silently discarded. A tab makes the real
          image-XOR-text behaviour visible instead of promising something that never
          worked. (Making both work at once would mean changing the grader — out of
          scope: [FU-SOLUTIONCHECKER-TEXT-XOR-IMAGE].) */}
      {inputPhaseOpen && (
        <div
          style={{
            display: "flex", background: "hsl(220, 20%, 97%)", borderRadius: 10,
            padding: 4, gap: 4, border: "1px solid hsl(220, 18%, 90%)", marginBottom: 10,
          }}
          role="tablist"
          aria-label="How to give your answer"
        >
          {(["type", "upload"] as AnswerTab[]).map((t) => {
            const active = answerTab === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  answerTouchedRef.current = true;
                  setAnswerTab(t);
                }}
                style={{
                  // flex:1 — equal peers at every width. At 360px the card's inner width
                  // is ~328px, so each CTA gets ~162px against ~105px of label: it fits
                  // without stacking, which is also what both C&I controls do.
                  flex: 1, height: 34, borderRadius: 7, border: "none",
                  background: active ? "#ffffff" : "transparent",
                  color: active ? "hsl(220, 25%, 12%)" : "hsl(220, 15%, 42%)",
                  fontWeight: 600, fontSize: "0.8rem", cursor: "pointer",
                  boxShadow: active ? "0 1px 2px rgba(15,23,42,0.06)" : "none",
                }}
              >
                {t === "type" ? "Type my working" : "Upload a photo"}
              </button>
            );
          })}
        </div>
      )}

      {/* ── Upload zone ────────────────── */}
      {answerTab === "upload" && !hasFile && tray.pages.length === 0 && inputPhaseOpen && (
        <>
        {coarsePointer ? (
          <PhotoSourceButtons
            onCameraChange={handleFileSelect}
            onGallery={() => fileInputRef.current?.click()}
            hint={UPLOAD_LIMIT_SENTENCE}
            testIdPrefix="sc-photo"
            acceptsFiles
          />
        ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          style={{
            width: "100%",
            padding: "22px 14px",
            borderRadius: 12,
            border: "2px dashed hsl(220, 18%, 82%)",
            background: "hsl(210, 33%, 96%)",
            color: "hsl(220, 25%, 12%)",
            fontSize: "0.85rem",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 7,
          }}
        >
          <span>Upload a photo or PDF of your answer</span>
          <span style={{ fontSize: "0.7rem", fontWeight: 400, opacity: 0.8 }}>
            {UPLOAD_LIMIT_SENTENCE}
          </span>
        </button>
        )}

        {/* Solved it on paper? Send it straight from your phone instead of emailing it
            to yourself. A QR handoff produces a FILE — the same tuple handleFileSelect
            fills — so it is a SUB-MODE OF UPLOAD, deliberately attached inside this
            panel and NEVER a third peer beside the type/upload control: at 360px a
            third CTA drops each from ~162px to ~105px against ~105px of label, silently
            re-breaking the two-peer fix the owner verified by screenshot.

            Sibling of the dropzone, not nested inside it — that <button> is an
            interactive element and QrAnswerHandoff renders its own.

            Desktop-only + signed-in-only; renders nothing otherwise, so when QR is
            unused this panel behaves exactly as it did before. */}
        <QrAnswerHandoff
          // "photo": one handwritten answer to ONE question — the photo IS the answer.
          // (Contrast the Chapter Test, which needs "document": a multi-page PDF, where
          // camera-first copy would have a student shoot page 1 and believe they were
          // done.) `mode` rides to the phone as `variant` on the coordination doc and
          // drives both its copy and its camera default.
          mode="photo"
          disabled={loading}
          onImageReceived={({ imageBase64: b64, imageMimeType: mime }) => {
            // The phone's picker keeps accept="...,application/pdf" in EVERY mode —
            // `capture` only hints at the camera, it does not restrict the picker — so a
            // PDF can legitimately arrive here even in "photo" mode. Set the full state
            // tuple the preview/PDF branches below read: a PDF with isPdf unset would
            // fall into the <img> branch and render broken.
            const pdf = mime === "application/pdf";
            setError(null);
            setResult(null);
            setFileName(pdf ? "PDF from your phone" : "Photo from your phone");
            setIsPdf(pdf);
            setImageMimeType(mime);
            setImagePreview(pdf ? null : `data:${mime};base64,${b64}`);
            setImageBase64(b64);
          }}
        />
        </>
      )}

      {/* ── The crop step + page tray (UPLOAD-2). Renders nothing until a photo is
             picked; once one is, the tray's thumbnails replace the single preview. ── */}
      {answerTab === "upload" && inputPhaseOpen && <PageTray tray={tray} disabled={loading} />}

      {/* ── Image preview ────────────────── */}
      {answerTab === "upload" && imagePreview && !isPdf && tray.pages.length === 0 && inputPhaseOpen && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ position: "relative", display: "inline-block", maxWidth: "100%" }}>
            <img
              src={imagePreview}
              alt="Your solution"
              style={{ maxWidth: "100%", maxHeight: 220, borderRadius: 10, border: "1px solid var(--bg-card-border)" }}
            />
            <button
              type="button"
              onClick={handleClear}
              style={{
                position: "absolute", top: 4, right: 4,
                width: 24, height: 24, borderRadius: "50%",
                border: "none", background: "rgba(0,0,0,0.6)",
                color: "white", fontSize: "0.7rem", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >✕</button>
          </div>
        </div>
      )}

      {/* ── PDF indicator ────────────────── */}
      {answerTab === "upload" && isPdf && fileName && inputPhaseOpen && (
        <div style={{
          display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
          borderRadius: 10, background: "hsl(210, 33%, 96%)",
          border: "1px solid hsl(220, 18%, 90%)", marginBottom: 10,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {fileName}
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>PDF ready — all pages will be read</div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            style={{
              flexShrink: 0, width: 24, height: 24, borderRadius: "50%",
              border: "none", background: "rgba(0,0,0,0.15)",
              color: "var(--text-muted)", fontSize: "0.7rem",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >✕</button>
        </div>
      )}

      {/* ── Type panel ──────────────────
          The shared <EquationInput> (#429) is unchanged — only WHERE it is mounted
          moved: out from behind the disclosure, into a first-class peer panel. Its
          props and string contract are untouched (EQUATION_INPUT_API_CONTRACT §"one
          writer per file" — this lane never edits src/components/equation/**). */}
      {answerTab === "type" && inputPhaseOpen && (
        <EquationInput
          value={textAnswer}
          onChange={setTextAnswer}
          placeholder="Type your working and answer here..."
          rows={4}
          ariaLabel="Type your working and answer"
        />
      )}

      {/* ── The locked CTA (GATE-3) ──────────────────
          Rendered for the WHOLE input phase, not only once `canCheck` is true. That is
          deliberate and it is the point of the lane: gating it behind `canCheck` would
          mean a free student types a complete answer and only THEN meets the boundary —
          which is the same "learn it by bouncing off it" failure as the 402, just
          cheaper. Visible from the moment the panel opens, the boundary is learned
          before any work is spent.

          NOT `display:none`, NOT removed from the tab order, NOT inert — see
          LOCKED_CTA_CSS. */}
      {/* ── The signed-out CTA (AUTH-GATE-MOVE-1) ──────────────────
          Grading is where LazyTopper spends money, so this is the product's main
          conversion hook and the ONE wall this lane keeps. It is an offer, not a
          refusal: signing in puts a free 3-day Premium trial one click away, so the
          student who takes it can actually get the answer marked. (One CLICK away, not
          automatic — see the derivation above `signedOut`.)

          ★ CONDITIONALLY MOUNTED, exactly like the `UpgradeSheet` below and for the
          same reason. `SignInToCheckCta` calls `useLocation`, and this component is
          rendered by suites that mount NO router (SolutionChecker.contract.test.tsx).
          Those suites mock a PREMIUM student, so `signedOut` is false and the child
          never mounts. Mounting it unconditionally would throw in every one of them.
          That is a contract, not an optimisation — do not hoist the hook. */}
      {signedOut && !collectMode && inputPhaseOpen && <SignInToCheckCta />}

      {locked && !collectMode && inputPhaseOpen && (
        <div className="lt-sc-lock">
          <style>{LOCKED_CTA_CSS}</style>
          <button
            type="button"
            className="lt-sc-lock__cta"
            aria-disabled="true"
            data-testid="sc-locked-cta"
            onClick={handleOpenPremium}
          >
            <span className="lt-sc-lock__icon" aria-hidden="true">🔒</span>
            <span>Check my answer</span>
            <span className="lt-sc-lock__badge">Premium</span>
          </button>
          <p className="lt-sc-lock__note">
            Marking your working step by step is part of Premium. You can still write or
            upload your answer here, and everything you&rsquo;ve already done stays yours.
          </p>
        </div>
      )}

      {/* ── Check button ────────────────── */}
      {canCheck && !collectMode && inputPhaseOpen && !locked && !signedOut && (
        <button
          type="button"
          onClick={handleCheck}
          disabled={loading}
          style={{
            marginTop: 10, width: "100%", padding: "11px 14px",
            borderRadius: 10, border: "1px solid hsl(152, 55%, 45%)",
            background: loading
              ? "hsl(152, 30%, 62%)"
              : "hsl(152, 55%, 45%)",
            color: "white", fontSize: "0.84rem", fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.8 : 1,
          }}
        >
          {loading ? (stage ? gradingStageLabel(stage) : "Checking your answer...") : "Check my answer"}
        </button>
      )}

      {/* ── COLLECT MODE · "Save my answer" (WIRE-2) ──────────────────
          ★★ NO API CALL. `handleSaveAnswer` has no await and no grader reference; the
          single paid call for the whole session happens once, at Finish. */}
      {collectMode && canCheck && inputPhaseOpen && (
        <button
          type="button"
          data-testid="qp-save-answer"
          onClick={handleSaveAnswer}
          style={{
            marginTop: 10, width: "100%", padding: "11px 14px",
            borderRadius: 10, border: "1px solid hsl(152, 55%, 45%)",
            background: "var(--lt-green-fill, #257e55)",
            color: "white", fontSize: "0.84rem", fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Save my answer
        </button>
      )}

      {/* ── COLLECT MODE · the confirmed state (WIRE-2) ──────────────────
          ★ "Saved. Graded when you finish." fires at the MOMENT OF DOUBT — a student who
          has just handed over their working and got no mark back. A sub-line read once
          when the panel opened is not the same as four words at the point of action.
          Replace and Remove are both here so a saved answer is never a trap. */}
      {collectMode && savedAnswer && (
        <div
          data-testid="qp-saved-confirmation"
          style={{
            display: "flex", gap: 11, alignItems: "flex-start",
            background: "hsl(152, 55%, 95%)", border: "1px solid hsl(152, 50%, 82%)",
            borderRadius: 11, padding: "13px 15px",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 21, height: 21, borderRadius: "50%", background: "var(--lt-green-fill, #257e55)",
              color: "#fff", flex: "none", display: "grid", placeItems: "center",
              fontSize: "0.72rem", fontWeight: 700, marginTop: 1,
            }}
          >✓</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "hsl(220, 25%, 12%)" }}>
              Saved. Graded when you finish.
            </div>
            <div style={{ fontSize: "0.76rem", color: "hsl(152, 55%, 26%)", marginTop: 2 }}>
              {savedAnswer.kind === "typed"
                ? "Your typed working is saved."
                : savedAnswer.kind === "pdf"
                  ? "Your PDF is saved."
                  : "Your photo is saved."}
            </div>
            {/* ★ TWO AFFORDANCES, TWO DIFFERENT ACTIONS. Replace drops the saved working
                and REOPENS THE SAME INPUT the student used (the picker for a photo/PDF,
                the type box for typed working) — one tap to redo. Remove drops it and
                leaves the panel at its default. Wiring both to the identical handler
                would be a no-op toggle wearing two labels. */}
            <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
              <button
                type="button"
                className="qp-saved-act"
                onClick={() => {
                  const wasTyped = savedAnswer.kind === "typed";
                  handleClear();
                  onRemoveAnswer?.();
                  if (wasTyped) setAnswerTab("type");
                  else fileInputRef.current?.click();
                }}
                style={{
                  background: "none", border: "none", padding: 0, cursor: "pointer",
                  font: "inherit", fontSize: "0.76rem", fontWeight: 600,
                  color: "hsl(152, 55%, 26%)", textDecoration: "underline",
                }}
              >Replace</button>
              <button
                type="button"
                className="qp-saved-act"
                onClick={() => { handleClear(); onRemoveAnswer?.(); }}
                style={{
                  background: "none", border: "none", padding: 0, cursor: "pointer",
                  font: "inherit", fontSize: "0.76rem", fontWeight: 600,
                  color: "hsl(220, 15%, 42%)", textDecoration: "underline",
                }}
              >Remove</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Premium boundary (GATE-2) ──────────────────
          Mounted ONLY while blocked. `UpgradeSheet` calls router hooks, and this
          component is rendered by suites that mount no router, so an always-mounted
          `open={false}` sheet would throw for every one of them. Conditional mount
          is the contract, not an optimisation. */}
      {premiumBlock && (
        <UpgradeSheet
          featureLabel={labelForFeature(premiumBlock.feature)}
          trialEndedAt={premiumBlock.trialEndedAt}
          onClose={() => setPremiumBlock(null)}
        />
      )}

      {/* FAIR-USE-3 R4 — the fair-use limit panel (enforced refusals only). */}
      {fairUseLimit ? <FairUseLimitPanel limit={fairUseLimit} onDismiss={clearFairUseLimit} /> : null}

      {/* ── Error ────────────────── */}
      {error && (
        <div style={{
          padding: "8px 12px", borderRadius: 8,
          background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)",
          color: "#ef4444", fontSize: "0.78rem", marginTop: 8,
        }}>
          {error}
        </div>
      )}

      {/* ── Result ────────────────── */}
      {result && (
        <div style={{ marginTop: 4 }}>
          {/* Cached result notice */}
          {isFromCache && (
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              gap: 8, padding: "6px 10px", marginBottom: 8,
              borderRadius: 8, background: "hsl(210, 33%, 96%)",
              border: "1px solid hsl(220, 18%, 90%)",
            }}>
              <span style={{ fontSize: "0.72rem", color: "hsl(220, 15%, 42%)", fontWeight: 600 }}>
                Showing your previous check result
              </span>
              <button
                type="button"
                onClick={handleRecheck}
                style={{
                  flexShrink: 0, padding: "3px 10px", borderRadius: 999,
                  border: "1px solid hsl(152, 55%, 45%)",
                  background: "hsl(152, 55%, 95%)", color: "hsl(152, 55%, 28%)",
                  fontSize: "0.71rem", fontWeight: 700, cursor: "pointer",
                }}
              >
                Re-check
              </button>
            </div>
          )}
          {/* Evidence state label — none for a result that was not graded (nothing was saved). */}
          {result && isGradedQuestion(result) && (
            <div style={{
              display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", marginBottom: 10,
              borderRadius: 8, fontSize: "0.71rem", fontWeight: 600,
              ...(logStatus === "saved" || logStatus === "no-mistakes"
                ? {
                    background: "rgba(34,197,94,0.08)",
                    border: "1px solid rgba(34,197,94,0.2)",
                    color: "hsl(152, 55%, 28%)",
                  }
                : logStatus === "local-only" || logStatus === "cached" || logStatus === "pending"
                ? {
                    background: "hsl(215, 75%, 95%)",
                    border: "1px solid hsl(215, 65%, 84%)",
                    color: "hsl(215, 65%, 32%)",
                  }
                : logStatus === "saving"
                ? {
                    background: "hsl(43, 90%, 94%)",
                    border: "1px solid hsl(38, 75%, 78%)",
                    color: "hsl(35, 80%, 35%)",
                  }
                : {
                    background: "rgba(239,68,68,0.08)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    color: "#ef4444",
                  }),
            }}>
              <span style={{ fontSize: "0.8rem" }}>
                {logStatus === "saved"
                  ? "✓"
                  : logStatus === "local-only"
                  ? "○"
                  : logStatus === "no-mistakes"
                  ? "✓"
                  : logStatus === "cached"
                  ? "○"
                  : "!"}
              </span>
              <span>
                {logStatus === "saved"
                  ? "Checked and saved to mistake history."
                  : logStatus === "no-mistakes"
                  ? "Checked — no mistakes found to save."
                  : logStatus === "local-only"
                  ? "Checked locally — not saved. Sign in to save mistake history."
                  : logStatus === "saving"
                  ? "Saving to mistake history..."
                  : logStatus === "cached"
                  ? "Previous check result loaded from this device — not newly saved."
                  : "Checked — save to mistake history unavailable right now."}
              </span>
            </div>
          )}
          {/* PR-2 (B8) — a result that was not graded: its honest state, no mark, no steps. */}
          {!isGradedQuestion(result) ? (
            <>
              {/* MISSING-PAGE-1 (owner ruling 10 Dec 2026, every surface): no answer found on the page = "Not attempted · 0" (never a
                  mistake — the check is not recorded as one); only an unreadable answer keeps its "not graded" notice. */}
              {isMissingRow(result as never) ? (
                <div className="lt-sc-reupload" data-testid="sc-single-not-attempted">
                  <b>Not attempted · 0</b> — no answer found on your page.
                </div>
              ) : (
                <GradeStateNotice question={result} />
              )}
              {/* MISSING-PAGE-1 (owner rulings A) — a single answer not found / not read (Important Questions, every checker card):
                  the owner's line and ONE way on — back to the empty answer, same question. The unread check charged nothing. */}
              {isUnreadableRow(result as never) || isMissingRow(result as never) ? (
                <div className="lt-sc-reupload" data-testid="sc-reupload-single">
                  <style>{REUPLOAD_CSS}</style>
                  <b>{SINGLE_REUPLOAD_LINE}</b>{" "}
                  <button type="button" className="lt-sc-reupload__btn" data-testid="sc-reupload-single-btn" onClick={handleRecheck}>
                    {SINGLE_REUPLOAD_ACTION}
                  </button>
                </div>
              ) : null}
            </>
          ) : (
          <>
          {/* Score banner */}
          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 14px", borderRadius: 12, marginBottom: 12,
            background: isPerfect ? "rgba(34,197,94,0.08)" : result.percentage >= 80 ? "rgba(34,197,94,0.06)" : result.percentage >= 50 ? "rgba(251,191,36,0.06)" : "rgba(239,68,68,0.06)",
            border: `1px solid ${isPerfect ? "rgba(34,197,94,0.4)" : result.percentage >= 80 ? "rgba(34,197,94,0.3)" : result.percentage >= 50 ? "rgba(251,191,36,0.3)" : "rgba(239,68,68,0.3)"}`,
          }}>
            <div style={{
              minWidth: 54, height: 54, borderRadius: "50%",
              background: scoreColor, color: "white",
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              fontSize: "0.68rem", fontWeight: 700, lineHeight: 1.1, flexShrink: 0,
            }}>
              <span style={{ fontSize: "1.15rem" }}>{result.marksAwarded}</span>
              <span>/{result.totalMarks}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "0.87rem", fontWeight: 700, color: scoreColor }}>
                {result.percentage}%
                {" — "}
                {isPerfect ? "Full marks" : result.percentage >= 80 ? "Strong answer" : result.percentage >= 50 ? "Partly correct" : "Needs correction"}
              </div>
              {!isPerfect && totalMistakes > 0 && (
                <MistakeSummaryLine result={result} />
              )}
              {isPerfect && (
                <div style={{ fontSize: "0.74rem", color: "#22c55e", marginTop: 2 }}>
                  Full marks on this check.
                </div>
              )}
            </div>
          </div>

          {/* Annotated steps */}
          {result.annotatedSteps && result.annotatedSteps.length > 0 && (
            <>
              {/* The "1-mark question · step marks are AI guidance only" banner that
                  used to sit here is removed: it was a vestigial pre-clamp mitigation
                  for exactly the objective/"+0 marks" confusion that the `objective`
                  flag now cures at the source. It was also dead in practice — every
                  1-mark bank row is Section A (so the grader treats it objective and
                  zeroes the step marks, making the `marksAwarded > 0.5` condition
                  false), and the two surfaces that could show an unclamped 1-mark
                  question gate 1-mark items out. Suppressing the chip is the honest
                  fix; a disclaimer under a misleading chip was not. */}
              {splitWithdrawnSteps(result.annotatedSteps).marked.map((step) => (
                <AnnotatedStepCard key={step.stepNumber} step={stepForDisplay(step, result)} objective={result.objective} />
              ))}
            </>
          )}
          {/* PR-2 (B8) — crossed-out work apart and struck; how it was marked, apart from the note;
              where this answer's marks went, in marks (v2 grades only). */}
          <WithdrawnWorkBlock steps={result.annotatedSteps} />
          <RubricBlock rubric={result.rubric} />
          {questionMarksLost(result) && <MarksLostLines marks={questionMarksLost(result)!} />}
          </>
          )}

          {/* Teacher's Note */}
          {result.teacherNote && (
            <div style={{
              marginTop: 10, padding: "12px 14px",
              borderRadius: 10, background: "hsl(210, 33%, 96%)",
              border: "1px solid hsl(220, 18%, 90%)",
            }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "hsl(220, 25%, 12%)", marginBottom: 5, display: "flex", alignItems: "center", gap: 6 }}>
                Examiner note
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text)", lineHeight: 1.6 }}>
                <EquationRender text={result.teacherNote} />
              </div>
            </div>
          )}


          {/* See Model Answer CTA */}
          {onRequestStepSolution && (
            <button
              type="button"
              onClick={onRequestStepSolution}
              style={{
                marginTop: 10, width: "100%", padding: "11px 14px",
                borderRadius: 10, border: "none",
                background: "linear-gradient(135deg, rgba(59,130,246,0.12), rgba(59,130,246,0.18))",
                color: "#60a5fa", fontSize: "0.84rem", fontWeight: 700,
                cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", gap: 8,
                boxShadow: "inset 0 0 0 1px rgba(59,130,246,0.3)",
              }}
            >
              <span>See the Model Answer</span>
              <span style={{ fontSize: "1rem" }}>→</span>
            </button>
          )}

          {/* Try another / Re-check */}
          {!isFromCache && (
            <button
              type="button"
              onClick={handleClear}
              style={{
                marginTop: 8, width: "100%", padding: "8px 12px",
                borderRadius: 8, border: "1px solid hsl(220, 18%, 82%)",
                background: "#ffffff", color: "hsl(220, 25%, 12%)",
                fontSize: "0.78rem", fontWeight: 600, cursor: "pointer",
              }}
            >
              Try another solution
            </button>
          )}
        </div>
      )}
    </div>
  );
}
