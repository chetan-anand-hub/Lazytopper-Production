// src/pages/PracticePage.tsx
/* eslint-disable react-hooks/exhaustive-deps */
import { QP_NOT_ATTEMPTED_NOTE, asNotFoundNotAttempted, qpNotAttemptedLine } from "../lib/notFoundNotAttempted";
import { MISSING_PAGE_EARLIER_COPY, MISSING_PAGE_FAILED_COPY, MISSING_PAGE_STILL_COPY, missingPageSummary, notFoundBoxLine, unreadableBoxLine } from "../lib/missingPage";
/** QP-MISSING-PAGE-1 — the one-page upload (its own lazy chunk, as on the paper surfaces). */
const MissingPageDialog = lazy(() => import("../components/results/MissingPageDialog"));
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { asRevealedRow, bankModelOf, isRevealAnswerDisabled, revealPick } from "../lib/revealAnswer";
import { AWAITING_UPLOAD_NOTE, type RevealedModel } from "../lib/revealAnswerCopy";
import { recordRevealOnServer } from "../services/revealAnswerClient";
import { stripStepMarks } from "../lib/marks/objectiveSteps";
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { type PracticeQuestion } from "../data/predictionDataService";
import { stampLens } from "../components/results/sectionTypeLens";
import {
  resolveTopicDisplayName,
  resolveTopicKey as resolveCanonicalTopicKey,
} from "../utils/topicResolver";
import {
  fetchStepSolution,
  type CheckSolutionResponse,
  type StepSolutionResponse,
} from "../ai/aiClient";
import {
  chipCounts as computeChipCounts,
  filtersTheChapterLacks,
  marksTokenToBucketSet,
  questionMatchesFilters,
  type ChipCounts,
  type MarksRange,
} from "../components/practice/practiceFilters";

const COUNT_SOFT_MAX = 50;
const mapEngineMarks = (ui: string): number | undefined => {
  if (ui === "1") return 1;
  if (ui === "5") return 5;
  if (ui === "4") return 4;
  return undefined;
};
// Valid single marks buckets (CBSE section grouping). A `?marks=` value may be a
// single bucket OR a comma-joined SET of buckets (e.g. "1,23") — the latter is how
// a Topic Hub concept-row carries a mark BAND that spans more than one bucket
// (range -> set, PR-E1). "all" is the no-filter sentinel.
const MARKS_BUCKETS = ["1", "23", "5", "4"] as const;
/**
 * Parse a raw `marks` query value into a canonical filter token:
 *   - "all" (or empty/invalid) -> "all"
 *   - a single valid bucket -> that bucket ("1" | "23" | "5" | "4")
 *   - a comma SET of valid buckets -> the deduped, canonically-ordered set joined
 *     by "," (e.g. "23,1" -> "1,23"). A set collapsing to one bucket returns that
 *     single bucket; an empty/invalid set returns "all".
 */
export const parseMarksValue = (raw: string | null): string => {
  if (!raw) return "all";
  if (raw === "all") return "all";
  const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
  const valid = MARKS_BUCKETS.filter((b) => parts.includes(b));
  if (valid.length === 0) return "all";
  return valid.join(",");
};
// FILTER-FIX-1: the bucket-set helper and MarksRange live with the one predicate.
export { marksTokenToBucketSet, type MarksRange };
/**
 * Parse the concept-row EXACT mark-range params (`marksMin` / `marksMax`) into a
 * numeric {min,max} (PR-E1 amendment). PATH-CONDITIONAL: only the Topic Hub
 * concept-row emits these; every other entry (the Practice hub included) passes
 * null here and keeps the student-controlled bucket UI at "all". Out-of-CBSE
 * values (outside 1..5) or a missing/invalid pair yield null (honest default —
 * no forced range). A single param present is treated as min==max.
 */
export const parseMarksRangeParams = (
  rawMin: string | null,
  rawMax: string | null,
): MarksRange | null => {
  const toMark = (v: string | null): number | null => {
    if (v == null || v.trim() === "") return null;
    const n = Number(v);
    return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
  };
  const a = toMark(rawMin);
  const b = toMark(rawMax);
  if (a == null && b == null) return null;
  const lo = a ?? (b as number);
  const hi = b ?? (a as number);
  return { min: Math.min(lo, hi), max: Math.max(lo, hi) };
};
const navMarksToUi = (n: number | undefined): string => {
  if (n === 1) return "1";
  if (n === 5) return "5";
  if (n === 4) return "4";
  if (n === 2 || n === 3) return "23";
  return "all";
};

// FILTER-FIX-1 — the filter predicate lives in ONE module (components/practice/practiceFilters.ts)
// so the served set, the "N available" hint and the chip counts share it. Re-exported here for
// the existing importers (tests, QuickPracticePresets, surfaceReachability guard).
export { questionMatchesFilters };

/** Rotate an array left by `offset` (a stable, non-destructive reordering). Empty and
 *  single-element arrays are returned as-is. `offset` is normalised, so any integer —
 *  including one larger than the array — is safe. */
const rotateBy = <T,>(items: T[], offset: number): T[] => {
  if (items.length <= 1) return items;
  const at = ((Math.trunc(offset) % items.length) + items.length) % items.length;
  if (at === 0) return items;
  return items.slice(at).concat(items.slice(0, at));
};

/**
 * PR-E1 FINAL-BUG FIX — single-pool unification. The "N available" hint and the
 * displayed set are derived from ONE shared `pool` so the hint can NEVER promise
 * more than the display delivers. `available` = total in-pool matches (honest:
 * if the bank truly has fewer than committedCount in-range, this is that real
 * smaller number). `displayed` = the same matches sliced to committedCount.
 *
 * INVARIANT (unit-tested): displayed.length === Math.min(available, committedCount).
 * Therefore available >= displayed.length always — the hint is a faithful upper
 * bound that the display fills to whenever the pool genuinely has enough.
 *
 * ── UNIQUE SETS (2026-07-15) — why this ORDERS and never DROPS ───────────────
 * The set used to be identical on every visit. The `.slice()` was only the last link:
 * the engine returns a predictionScore-sorted top-N and the generator's shuffle is
 * dead code on the default QP path (`isAdaptiveMode` is always true when difficulty is
 * "All"), so `matched` arrived in the same order forever.
 *
 * The fix REORDERS `matched` before the slice — unseen questions first, each partition
 * rotated by a per-session offset:
 *   · `available` is still `matched.length`, so the INVARIANT above holds IDENTICALLY
 *     and the "N available" hint never changes meaning. Dropping seen questions instead
 *     would shrink `available` and make the hint fall as the student practises — a
 *     different (and unasked-for) product promise.
 *   · rotating the SEEN partition delivers exhaustion-recombination for free: once
 *     everything has been seen, a repeat set is still a different combination rather
 *     than the identical list. Only real bank questions are ever recombined — nothing
 *     is fabricated, and the pool is untouched.
 *   · rotating the UNSEEN partition matters too: the seen-set is built from ATTEMPTS,
 *     so a question that was DISPLAYED but skipped stays "unseen". Without rotation an
 *     abandoned set would redraw at the same position — the original complaint.
 *
 * Both new params are OPTIONAL and default to today's exact behaviour, so every
 * existing caller and test is byte-unchanged (that is the no-regression proof).
 */
export const selectInRangeFromPool = (
  pool: PracticeQuestion[],
  marks: string,
  style: string,
  source: string,
  diff: string,
  range: MarksRange | null,
  committedCount: number,
  /** Bank ids this student has already attempted on this topic. Omit → no preference. */
  seenIds?: ReadonlySet<string>,
  /** Deterministic per-session rotation offset. Omit → no rotation. */
  rotateOffset?: number,
  /** MLT-MUTE-2 — the pool is the engine DRAW (its first `headSize` rows) + the chapter's served
   *  TAIL. The draw's matching rows keep their order at the head — that order carries Mistake
   *  Intelligence's wrong-concept priority and an HPQ focus list — and rotation only reorders the
   *  tail that fills the remainder. Seen-first still applies across both: unseen head, unseen
   *  tail, seen head, seen tail. Omit → today's ordering, byte-identical. */
  headSize?: number,
  /** QP-CONCEPT-1 — a concept hint's tiers (on-concept ids, then related ids). Each tier is served
   *  before the next and before the rest; inside a tier the draw's rows stay ahead of the served
   *  tail (head-size rule), unseen ahead of seen, each group rotated so Refresh moves the set.
   *  The rest keeps the ordering above. Omit (or all empty) → byte-identical. */
  priorityTiers?: ReadonlyArray<ReadonlySet<string>>,
  /** FRESH-SET-QP — the repeat order: a rank per id (served-but-unanswered before answered, least
   *  recent first; see lib/practice/servedHistory). When given, every SEEN group is sorted by it
   *  instead of rotated, so a repeat is always the one met longest ago. Omit → byte-identical. */
  seenRank?: (id: string) => number,
): { available: number; displayed: PracticeQuestion[] } => {
  const matched = pool.filter((q) =>
    questionMatchesFilters(q, marks, style, source, diff, range)
  );
  const available = matched.length;
  // Ties (e.g. a whole set folded in at the same moment) keep the rotation, so an exhausted pool
  // still recombines instead of repeating in the identical order.
  const orderSeen = (group: PracticeQuestion[], off: number): PracticeQuestion[] =>
    seenRank
      ? rotateBy(group, off)
          .map((q, i) => ({ q, i, r: seenRank(String(q.id)) }))
          .sort((a, b) => a.r - b.r || a.i - b.i)
          .map((x) => x.q)
      : rotateBy(group, off);

  if (priorityTiers && priorityTiers.some((t) => t.size > 0)) {
    const tierOf = (q: PracticeQuestion) => {
      const i = priorityTiers.findIndex((t) => t.has(String(q.id)));
      return i < 0 ? priorityTiers.length : i;
    };
    const headSet = new Set(headSize !== undefined ? pool.slice(0, headSize) : []);
    const isSeen = (q: PracticeQuestion) => !!seenIds && seenIds.has(String(q.id));
    const off = rotateOffset ?? 0;
    const ordered: PracticeQuestion[] = [];
    // FRESH-SET-QP — every tier's UNSEEN rows first (on-concept, then related), and only then the
    // tiers' SEEN rows. Before, a tier's seen rows ranked above the next tier's unseen ones, so a
    // concept link served the same on-concept questions on every arrival, even once all answered.
    priorityTiers.forEach((_, i) => {
      const tier = matched.filter((q) => tierOf(q) === i && !isSeen(q));
      ordered.push(
        ...rotateBy(tier.filter((q) => headSet.has(q)), off),
        ...rotateBy(tier.filter((q) => !headSet.has(q)), off),
      );
    });
    priorityTiers.forEach((_, i) => {
      const tier = matched.filter((q) => tierOf(q) === i && isSeen(q));
      ordered.push(
        ...orderSeen(tier.filter((q) => headSet.has(q)), off),
        ...orderSeen(tier.filter((q) => !headSet.has(q)), off),
      );
    });
    const rest = pool.filter((q) => tierOf(q) === priorityTiers.length);
    const restHead = headSize !== undefined ? rest.filter((q) => headSet.has(q)).length : undefined;
    const restSel = selectInRangeFromPool(
      rest, marks, style, source, diff, range, Number.MAX_SAFE_INTEGER, seenIds, rotateOffset, restHead,
      undefined, seenRank,
    );
    ordered.push(...restSel.displayed);
    return { available, displayed: ordered.slice(0, committedCount) };
  }

  if (headSize !== undefined) {
    const headIds = new Set(pool.slice(0, headSize));
    const head = matched.filter((q) => headIds.has(q));
    const tail = matched.filter((q) => !headIds.has(q));
    const isSeen = (q: PracticeQuestion) => !!seenIds && seenIds.has(String(q.id));
    const off = rotateOffset ?? 0;
    const ordered = [
      ...head.filter((q) => !isSeen(q)),
      ...rotateBy(tail.filter((q) => !isSeen(q)), off),
      // FRESH-SET-QP — with a repeat order, the seen rows of head and tail are ONE least-recent-first group.
      ...(seenRank
        ? orderSeen(head.filter(isSeen).concat(tail.filter(isSeen)), off)
        : [...head.filter(isSeen), ...rotateBy(tail.filter(isSeen), off)]),
    ];
    return { available, displayed: ordered.slice(0, committedCount) };
  }

  const offset = rotateOffset ?? 0;
  const hasSeen = !!seenIds && seenIds.size > 0;
  if (!hasSeen && offset === 0) {
    return { available, displayed: matched.slice(0, committedCount) };
  }

  const unseen = hasSeen ? matched.filter((q) => !seenIds!.has(String(q.id))) : matched;
  const seen = hasSeen ? matched.filter((q) => seenIds!.has(String(q.id))) : [];
  const ordered = rotateBy(unseen, offset).concat(orderSeen(seen, offset));

  // `ordered` is a permutation of `matched` — same length, same members — so
  // `available` is untouched and the invariant holds exactly as before.
  return { available, displayed: ordered.slice(0, committedCount) };
};
/**
 * CONCEPT-MAP-FILL-1 PR-2 (D92a) — a STRICT focus id list that covers the whole count, with no marks
 * filter: the set is exactly those ids, in their order. Every other case (no strictFocus, a shorter
 * list, any marks value or range) keeps its existing path byte-for-byte.
 */
/** `?timed=1|true|on` (or `timer=`) -> the Quick Practice timer starts on. Anything else (or absent) is off, as before. */
export const timerParamOn = (raw: string | null): boolean => raw === "1" || raw === "true" || raw === "on";

export const isExactFocusSet = (
  strictFocus: boolean,
  focusBankIds: readonly string[] | undefined,
  count: number,
  marks: string,
  range: MarksRange | null,
): boolean =>
  strictFocus && !!focusBankIds && focusBankIds.length >= count && marks === "all" && !range;

/**
 * The set size the page STATES ("N questions in this set", the "N questions" chip).
 * FOLLOWUPS-5 counted the rows shown for an exact id set only; MLT-MUTE-2 makes it every path:
 * once the set has SETTLED (built, loaded, no error) the page states the rows actually in it —
 * a short bank serves a short set (the AI top-up is muted, #1295), and 0 is a real 0. Until then
 * (building, loading, failed) it states the requested count. The requested count itself (filters,
 * URL, session identity) is never changed — it is what the student asked for.
 */
export const practiceSetSizeCount = (settled: boolean, requested: number, displayed: number): number =>
  settled ? displayed : requested;

/** MLT-MUTE-2 — the end-of-bank note is TRUE only when the filter's matches in the whole pool
 *  (`available`) are fewer than asked, and it is for a set of 1..N-1: a 0-question set gets the
 *  filters-empty state instead. Shared by the page and the all-chapter sweep test. */
export const shouldShowBankEnd = (displayed: number, available: number, requested: number): boolean =>
  displayed > 0 && available < requested;

/** MLT-MUTE-2 — a NARROW filter (style, source or difficulty) is one the engine draw does not
 *  apply, so it must be applied to the chapter's whole served pool, never to a sample. */
export const hasNarrowFilters = (style: string, source: string, diff: string): boolean =>
  style !== "all" || source !== "all" || diff !== "all";

/**
 * MLT-MUTE-2 — does this set need the chapter's WHOLE served pool behind its draw? Yes for every
 * filter the engine draw does not fully apply before its count-sized take:
 *   · a style / source / difficulty chip (applied client-side, after the draw);
 *   · an exact marks range (a Topic Hub concept row sends only marksMin/marksMax: the marks UI
 *     stays "all", so the board mix drew 10 and the range kept 4);
 *   · a difficulty PRESET (Weak Area's `difficulty=X`): each section's quota is drawn small and
 *     then cut to that difficulty, so the set came back short.
 * No for the board / default set (nothing narrowed): that path is byte-identical. A marks BUCKET
 * alone (the Quick drill / High-marks presets) is not on this route: its draw is already
 * section-targeted and over-fetched (x5, or 100), and it was not measured short.
 */
export const needsFullPool = (
  style: string,
  source: string,
  diff: string,
  range: MarksRange | null,
  engineDifficulty: string,
): boolean =>
  hasNarrowFilters(style, source, diff) || !!range || engineDifficulty !== "All";

/**
 * MLT-MUTE-2 — the served rows that may join the draw. A difficulty PRESET (engine difficulty, not
 * a committed chip) is enforced by the builder on the draw, never by selectInRangeFromPool, so the
 * served rows are held to the same difficulty here — otherwise a Hard set would gain Easy rows.
 */
export const servedRowsForDraw = (served: PracticeQuestion[], engineDifficulty: string): PracticeQuestion[] =>
  engineDifficulty === "All"
    ? served
    : served.filter((q) => String(q.difficulty ?? "").toLowerCase() === engineDifficulty.toLowerCase());

/**
 * The pre-build "N available" hint over the PENDING filters, summed across the chosen chapter(s).
 * CBQ-1 PR-1: a CBQ set counts the topic's whole CBQ pool (what it will serve). MLT-MUTE-2: every
 * other set counts the chapter's WHOLE served pool — the pool a filtered set is now drawn from.
 * The old count was an engine draw that asked for 200 but is capped at MAX_QUESTION_COUNT (100),
 * so a big chapter was undercounted (Real Numbers: "Proof 3" against 44 proofs, "PYQ 0" against
 * 14). Exported for the all-chapter sweep test. The chapters must already be loaded.
 */
export const preBuildAvailable = (
  subjectKey: SubjectKey,
  labels: readonly string[],
  marks: string,
  style: string,
  source: string,
  diff: string,
  range: MarksRange | null,
): number => {
  let total = 0;
  for (const label of labels) {
    const bankQuestions = style === "cbq"
      ? buildCbqPracticePool({ subjectKey, topicKey: label })
      : buildChapterServedPool({ subjectKey, topicKey: label });
    total += bankQuestions.filter((q) => questionMatchesFilters(q, marks, style, source, diff, range)).length;
  }
  return total;
};

/**
 * MLT-MUTE-2 — the engine draw, kept first and AS IS (its blueprint shape, seen-set and canonical
 * fallback unchanged), followed by every served row of the chapter(s) that is not already in it —
 * matched by id, or by the WHOLE question text. Not an 80-character prefix: case-based and A/R
 * rows share long stems, and a prefix key silently dropped distinct questions (the sweep caught
 * it). selectInRangeFromPool then applies the committed filters, orders seen-last + rotation,
 * and slices.
 */
export const mergeWithServedPool = (
  draw: PracticeQuestion[],
  served: PracticeQuestion[],
): PracticeQuestion[] => {
  const textOf = (q: PracticeQuestion) => String(q.questionText || "").trim().toLowerCase();
  const ids = new Set(draw.map((q) => String(q.id ?? "")).filter(Boolean));
  const texts = new Set(draw.map(textOf).filter(Boolean));
  const out: PracticeQuestion[] = [...draw];
  for (const q of served) {
    const id = String(q.id ?? "");
    const text = textOf(q);
    if ((id && ids.has(id)) || (text && texts.has(text))) continue;
    if (id) ids.add(id);
    if (text) texts.add(text);
    out.push(q);
  }
  return out;
};

const uiMarksToSectionScope = (ui: string): "A" | "B" | "C" | "D" | "E" | "All" => {
  if (ui === "1") return "A";
  if (ui === "5") return "D";
  if (ui === "4") return "E";
  return "All";
};

/** m:ss, clamped at 0 — mirrors ChapterTestPage.formatClock, the reused timer pattern
 *  (§2.3 optional QP timer). Presentation-only; QP has no auto-submit. */
const formatClock = (totalSeconds: number): string => {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
};

/**
 * Preset chooser vs auto-build entry (QP A1). The hub's Quick-Practice CTA is the ONE
 * entry that lands on the preset screen; every other topic-bearing entry auto-builds a
 * scoped set. The discriminator is `source` (the purpose-built signal), NOT `topic` —
 * both the hub and the tutor carry a topic, so keying on topic alone collapses them (the
 * reachability bug this fix closes: the hub could never reach the presets).
 *
 * Precedence (order matters):
 *   1. `targeted=1` (Fix-My-Mistakes) ALWAYS auto-builds — a deliberate scoped drill must
 *      never be trapped behind a chooser (§3 edge-case 1). Absolute.
 *   2. `source=practice` (the hub CTA — the SOLE producer of that value, emitted by the
 *      responsive DesktopPracticePage on both mobile and desktop) → preset chooser.
 *   2b. `preset=comp` (CBQ-ENTRY-1, the Practice Hub's CBQ chooser) → the preset path,
 *      where the page itself selects the Competency preset and builds it (or, with no
 *      real CBQs in the chapter, says so) — see `cbqLanding`.
 *   3. Otherwise: an explicit non-"generic" topic (tutor `source=tutor`, Topic Hub, the
 *      weak-area / Me / HPQ / Dashboard / Chapter-Test practice CTAs) auto-builds —
 *      BYTE-IDENTICAL to before, since none of those carry `source=practice`.
 *
 * Exported (pure) and called from BOTH the render-scope gate and the didInitFromUrl
 * auto-build effect, so the two can never drift.
 */
export const deriveArrivedTargeted = (
  rawTopicParam: string,
  isTargetedSession: boolean,
  sourceParam: string | null,
  presetParam: string | null = null,
): boolean => {
  if (isTargetedSession) return true;
  if (sourceParam === "practice") return false;
  if (presetParam === "comp") return false;
  return !!rawTopicParam && rawTopicParam.toLowerCase() !== "generic";
};

/**
 * The progressive-disclosure preset entry shows ONLY on a direct visit (not yet built,
 * not targeted) in preset mode. On a tutor/targeted entry (arrivedTargeted) it is bypassed
 * entirely and the set auto-builds. Pure + exported so "presets bypass on tutor entry" is
 * a pinned invariant, not a claim.
 */
export const shouldShowPresetEntry = (
  isBuilt: boolean,
  arrivedTargeted: boolean,
  entryMode: "preset" | "custom",
): boolean => !isBuilt && !arrivedTargeted && entryMode === "preset";

/**
 * The SEARCH-PARAM marker a hub-flow build adds to the URL so the built set becomes a
 * REAL, poppable history entry. It MUST live in the search (not just location.state):
 * React Router treats a navigate to an identical path+search as a replace/no-op (RR
 * #5362), so a state-only push never created a chooser entry beneath the built one and
 * browser-back skipped straight to the hub (the #484 live-verify failure). Changing the
 * search genuinely changes the URL → RR pushes a distinct entry that back pops off.
 */
export const QP_BUILT_PARAM = "built" as const;

/**
 * Back-navigation reset (QP A1). True when the "built" SEARCH marker is absent while the
 * built set is still on screen — i.e. a browser/gesture BACK has popped off the built
 * entry onto the chooser entry below it — so the built set must drop back to the preset
 * chooser (one UI step) rather than the page unmounting straight to the hub. Only for the
 * hub/chooser flow: an auto-build (tutor/targeted) entry never added the marker, so it is
 * NOT intercepted and its back goes to the hub exactly as before. Pure + exported so the
 * pop-reset invariant is unit-pinned; the CALLER also gates on a true→false marker
 * transition so a build (false→true) can never trip it (see the effect).
 */
/**
 * \u2605\u2605 IS THIS QUESTION OBJECTIVE? A MIRROR OF THE SERVER'S OWN RULE, NEVER A SECOND ONE.
 * `server/services/serverUtils.cjs isObjectiveType(qType || format, section)` is the
 * canonical classifier; this reproduces it and adds ONE client-only signal the server
 * cannot see: a question the page RENDERS as a clickable multiple-choice item (it has
 * structured options) is objective whatever its metadata says.
 *
 * \u2605 WHY IT IS FORWARDED AT ALL. `buildBatchQuestionInput` carries `section` to the
 * grader but has NO field for `format`/`qType`, so a bank MCQ that is not in Section A
 * would arrive unclassified and could be step-marked \u2014 a fractional mark on a 1-marker,
 * which CBSE does not award and which `quickPracticeGradedScorecardVariant` THROWS on.
 * Pure + exported so the mirror is unit-pinned rather than asserted in a comment.
 */
export const isObjectiveQuestion = (
  format: string | null | undefined,
  section: string | null | undefined,
  options: readonly string[] | null | undefined,
): boolean => {
  if (Array.isArray(options) && options.length > 0) return true;
  const t = String(format || "").toLowerCase();
  const sec = String(section || "").toUpperCase();
  return (
    t === "mcq" || t === "assertionreason" || t === "assertion-reason" || t === "ar" ||
    t === "objective" || t === "fillblank" || sec === "A"
  );
};

/**
 * The batched call's `worksheetId` \u2014 the session's own identity, echoed by the server and
 * never interpreted by it. A PURE function of the session's facts (CLAUDE.md \u00a77: never
 * `Math.random()`), so re-grading the SAME set in the SAME visit reuses the same id.
 */
export const quickPracticeBatchId = (filterSignature: string, startedAt: number): string => {
  // A local FNV-1a digest rather than an import of `sessionRecords.stableHash8`: that
  // module is held zero-diff by TWO ops gates, and an id the SERVER only echoes does not
  // justify a new import edge into it.
  let h = 0x811c9dc5;
  const raw = String(filterSignature);
  for (let i = 0; i < raw.length; i += 1) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `qp-${startedAt}-${h.toString(16).padStart(8, "0")}`;
};

/* GRADED-STEP-BLOCK - MISTAKE_KIND_LABEL, dominantMistakeKind, firstMistakeDetail,
 * gradedAnswerOrder and optionLetter were LIFTED OUT of this page into
 * `src/services/gradedAnswerAssembly.ts`, together with the graded-answer assembly that
 * used them. They were never Quick-Practice-specific; keeping them here made this page the
 * only place a `ScorecardGradedAnswer` could be built, which is why Chapter Test and Full
 * Mock had no graded answer sheet at all. This page is now a CALL SITE of that module, on
 * equal footing with the other two surfaces. Imported at the top of this file.
 */

export const shouldResetBuiltOnPop = (
  isBuilt: boolean,
  arrivedTargeted: boolean,
  builtParamPresent: boolean,
): boolean => isBuilt && !arrivedTargeted && !builtParamPresent;
// CLEANUP-2 (C3): the question-type-first resolver is NOT imported statically. A static
// import pulled the Triangles + Trigonometry pack1 strategy data into EVERY Practice visit,
// although the "Why this question" panel it feeds renders only when
// VITE_QTYPE_FIRST_TRIGONOMETRY === "true" (unset in Production). It is loaded with a dynamic
// import() inside an effect that returns first when the flag is off, so with the flag off
// nothing imports it. This TYPE query is erased by the compiler. Pinned by
// PracticePage.strategyLazy.test.tsx.
type StrategyResolver = typeof import("../services/questionTypeFirstResolver");
import { trackUxEvent } from "../services/uxTelemetry";
import { stashGuestScore, takeGuestScore, type GuestScore } from "../services/guestScoreStash";
import { isGradedQuestion, isHabitOnlyQuestion, mistakeTypeLabel, questionChipText, UNTYPED_MARKS_NOTE } from "../lib/mistakeDisplay";
import { lazySheet } from "../lib/lazySheet";
import QuickPracticeHistoryButton from "../components/practice/QuickPracticeHistoryButton";
import {
  MISTAKE_KIND_LABEL,
  buildGradedAnswer,
  dominantMistakeKind,
  marksDescriptor,
  notGradedAnswer,
  optionLetter,
  sortGradedAnswers,
  ungradedAnswer,
} from "../services/gradedAnswerAssembly";
import {
  computeAdaptiveDifficultyMix,
  getWrongConceptsForTopic,
} from "../services/adaptivePracticeEngine";
import type {
} from "../data/contentStrategy/types";
import { recordDetour } from "../services/guidedJourneyService";
import { getAttempts, getAttemptsFromCloud } from "../services/practiceInsights";
import {
  buildAnsweredAt,
  buildQuickPracticeResponse,
  finaliseQuickPracticeEntries,
  gradeQuickPracticeBatch,
  hasQuickPracticeOutcome,
  gradeQuickPracticeMissingPage,
  persistQuickPracticeSession,
  selectQuickPracticeBatch,
  sessionRotationOffset,
  withStoredPicks,
  type QuickPracticeBatchResult,
  type QuickPracticeEntry,
  type QuickPracticeSavedAnswer,
} from "../services/quickPracticeSessionService";
/** ★★ THE CAP IS READ, NEVER REDECLARED. `src/config/gradingLimits.ts` mirrors the
 *  server's own `MAX_BATCH_UPLOADS` and `gradingLimits.guard.test.ts` fails if the two
 *  drift. ⚠ NOT from `src/ai/aiClient.ts`: three suites `vi.mock` that module with a
 *  partial factory, so a VALUE import from it throws "No X export is defined on the
 *  mock" in any suite that loads this page. */
import { MAX_BATCH_UPLOADS } from "../config/gradingLimits";
// GRADING-JOBS-1 J2 — the multi-question batch grades in the background (rows land one by one;
// resume after a reload; "grade the remaining N"). A one-question batch is graded as today.
import type { GradingJobInterruptedError } from "../ai/gradingJobs";
import GradingJobRows from "../components/grading/GradingJobRows";
import QuickPracticeJobResume, {
  quickPracticeJobStore,
  storableAnswers,
  type QuickPracticeJobContext,
} from "../components/grading/QuickPracticeJobResume";
import { useGradingJob } from "../components/grading/useGradingJob";
import { toSessionSubject } from "../services/checkImproveGradeService";
// QP-UPLOAD-LATER — "upload your written answers later", as Chapter Test / Worksheet / Full Mock have.
import {
  pendingWrittenAnswers,
  saveQuickPracticeUploadLater,
  type QuickPracticePersistIdentity,
} from "../services/quickPracticeUploadLater";
import {
  deleteQuickPracticePaper,
  loadQuickPracticePaper,
  type QuickPracticePaperSnapshot,
} from "../services/quickPracticePaperStore";
import {
  QuickPracticeAwaitingStrip,
  QuickPracticeLaterUploadPanel,
} from "../components/practice/QuickPracticeUploadLater";
// FAIR-USE-UI-1 - UI1 (the limit panel) and UI2 (confirm, then mark only the first R) on
// the ONE batched grade. Dark unless /api/usage/me says `enforced: true`.
import FairUseLimitPanel from "../components/usage/FairUseLimitPanel";
import { trackOnboardingEvent, trackPracticeGraded } from "../analytics/analytics";
import {
  getSessionPerQuestion,
  getSessionRecordsFromCloud,
  loadLocalSessionRecords,
  quickPracticeCode,
  type SessionPerQuestionPayload,
  type SessionRecord,
} from "../services/sessionRecords";
import {
  SCORECARD_REVIEW_PARAM,
  recordBelongsToUid,
  withScorecardReviewParam,
} from "./tutor/tutorRoundTrip";
import { resolveCorrectOptionIndex } from "../lib/objectiveScoring";
import { resetAppScroll, scrollStartIntoView } from "../lib/scroll/scrollToStart";
import {
  START_HERE_SRC,
  analyticsSubject,
  startHereCountFloor,
  startHerePracticePath,
  type StartHereQType,
} from "../components/startHere/startHereModel";
import { gradingStageLabel, type GradingStage } from "../ai/gradingTransport";
import { retryCountFloor } from "../components/testAnalysis/retrySrc";
import { typeFirstAnswerMode, useZeroGraded } from "../components/startHere/zeroGraded";
// MOMENTS-1 — Byte & Ziggy moments (display only; the drawing is a lazy chunk).
import { GuideMomentSlot, M11Nudge, firstSessionAudience, inGuideArm } from "../components/guide/moments/moments";
import { scoreGuidePlan } from "../components/guide/scoreGuideModel";
import UsageWarning from "../components/usage/UsageWarning";
import EmailVerifyReminder from "../components/auth/EmailVerifyReminder";
import FairUseConfirm from "../components/usage/FairUseConfirm";
import { useFairUse } from "../components/usage/useFairUse";
import { useAuth } from "../context/AuthContext";
import { useLimitedDownload } from "../hooks/useLimitedDownload";
import { useQpGate } from "../hooks/useQpGate";
import { practiceSetPaperKey } from "../services/limitsClient";
import {
  type SubjectKey,
  type DifficultyChoice,
  type QuestionStrategyDetails,
  MIN_QUESTION_COUNT,
  MAX_QUESTION_COUNT,
  resolvePracticePackKey,
  buildPracticeQuestionsWithAiTopup,
  buildCbqPracticePool,
  buildChapterServedPool,
  buildExactFocusPool,
  normaliseSubject,
  parseDifficultyChoice,
  parsePositiveInt,
  parseFocusBankIds,
  parseBooleanFlag,
} from "../components/practice/practiceQuestionBuilder";
import { takeBlueprintShare } from "../components/practice/blueprintTake";
import { conceptEndNote, conceptRowsShown, loadConceptHintTiers } from "../components/practice/conceptHintTiers";
// FRESH-SET-QP — the served history + the freshness order every draw follows (reusable module).
import {
  EMPTY_FRESHNESS,
  freshTier,
  freshnessFrom,
  freshnessRank,
  mergeFreshness,
  mergeServedEntries,
  metIds,
  readServedDevice,
  recordServed,
  refreshSectionDraw,
  repeatsNote,
  syncServedFromCloud,
  withinMs,
  type FreshnessIndex,
} from "../lib/practice/servedHistory";
/** #1330 review — the longest a first draw waits for the cloud served history (then: device copy). */

/* REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — Quick Practice's "I didn't answer this — show the answer". */
/** The set's entries with each revealed question's outcome replaced by its reveal (Not attempted · 0, the answer kept). PURE. */
function withQpReveals(entries: QuickPracticeEntry[], byId: Record<string, RevealedModel | null>): QuickPracticeEntry[] {
  if (Object.keys(byId).length === 0) return entries;
  return entries.map((e) => {
    const id = String(e.questionId);
    if (!(id in byId)) return e;
    const { graded: _g, mcq: _m, notGraded: _n, notGradedReason: _r, pickedOption: _p, ...keep } = e;
    return { ...keep, revealed: { model: byId[id] } };
  });
}

/** The questions of a set the scorecard can offer the reveal on (a written question with nothing checked, or one the grader did not
 *  mark) and the ones already revealed, as result rows numbered by their place in the set. PURE. */
function qpRevealView(
  displayed: ReadonlyArray<{ id: unknown; marks?: number; options?: ReadonlyArray<unknown> | null }>,
  entries: ReadonlyArray<QuickPracticeEntry>,
  byId: Record<string, RevealedModel | null>,
): WorksheetGradeResponse {
  const results: WorksheetQuestionGrade[] = [];
  displayed.forEach((q, i) => {
    const id = String(q.id);
    const qNumber = i + 1;
    const totalMarks = Number(q.marks) || 0;
    const e = entries[i];
    const written = !(Array.isArray(q.options) && q.options.length >= 2);
    if (id in byId) results.push(asRevealedRow({ qNumber, couldNotRead: true, totalMarks } as WorksheetQuestionGrade, byId[id]));
    else if (e?.notGraded && !e.graded) results.push({ qNumber, couldNotRead: true, totalMarks, note: "Not marked." } as WorksheetQuestionGrade);
    // SCORECARD-HONEST-1 R2 - a question already "Not attempted · 0" (the set was finished without it) has no reveal button.
    else if (written && !e?.graded && !e?.mcq && !e?.notAttempted) results.push({ qNumber, couldNotRead: true, totalMarks, note: AWAITING_UPLOAD_NOTE } as WorksheetQuestionGrade);
  });
  return { ok: true, results, totalQuestions: results.length, gradedCount: 0, pendingCount: results.length, gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 0 };
}

/** The line under "Upload later". SCORECARD-HONEST-1 R1: a written question with NOTHING saved is already "Not attempted · 0" (the set is
 *  final at Finish) - the upload box stays so a missed answer can still be added; only working waiting to be checked is "not checked yet". PURE. */
function qpUploadLaterLine(pending: ReadonlyArray<QuickPracticeSavedAnswer>, workIds: ReadonlySet<string>, hasMarksSoFar: boolean): string {
  const names = (rows: ReadonlyArray<QuickPracticeSavedAnswer>) => rows.map((a) => `Q${a.qNumber}`).join(", ");
  const waiting = pending.filter((a) => workIds.has(String(a.questionId)));
  const blank = pending.filter((a) => !workIds.has(String(a.questionId)));
  const parts: string[] = [];
  if (blank.length > 0) {
    parts.push(`${names(blank)} ${blank.length === 1 ? "counts" : "count"} as Not attempted \u00b7 0 for now. If you answered ${blank.length === 1 ? "it" : "them"} on paper, upload ${blank.length === 1 ? "it" : "them"} to add the marks.`);
  }
  if (waiting.length > 0) parts.push(`${names(waiting)} ${waiting.length === 1 ? "is" : "are"} not checked yet.`);
  parts.push(`${hasMarksSoFar ? "Upload later saves your marks so far now" : "Upload later saves this set"}; write your answers on paper and upload them when you're ready.`);
  return parts.join(" ");
}

const CLOUD_FRESHNESS_WAIT_MS = 1500;
import { inferBoardPatternFromQuestion } from "../data/practiceSetGenerator";
import { resolveCanonicalSlug } from "../data/syllabus/canonicalTopicSlug";
import {
  parseTopicsParam,
  topicSetKey,
  composeBoardMultiTopicSet,
  mergeMultiTopicDeep,
  multiTopicSessionIdentity,
  MULTI_TOPIC_MIN_TOPICS,
} from "../components/practice/multiTopicPractice";
import {
  composeFullSubjectSet,
  resolveFullSubjectChapterKeys,
} from "../components/practice/fullSubjectPractice";
import { buildTutorPath } from "./tutor/tutorPath";
import { meBackFromSearch } from "../lib/nav/meBack";
import { useActiveTime } from "../components/meProgress/useActiveTime";
import { quickPracticeActiveKey } from "../services/activeTime";
import { signedOutTutorPath, stashSignedOutAsk } from "./tutor/signedOutScorecardAsk";
import { stashPracticeTutorAsk } from "./tutor/practiceTutorAsk";
import { buildPracticeHandback, type PracticeHandback } from "./tutor/practiceHandback";
import {
  clearPracticeReturn,
  hasPracticeReturn,
  peekPracticeReturn,
  practiceOwnerTag,
  savePracticeReturn,
  type PracticeReturnSnapshot,
} from "../lib/practice/practiceReturnSnapshot";
import TutorSignupPrompt from "../components/auth/TutorSignupPrompt";
import { bankChaptersFor, ensureBankChapters, getBankRows } from "../data/bankChapters/loader";
import { useBankChapters } from "../data/bankChapters/useBankChapters";
import { usePredictionWarm } from "../components/practice/usePredictionWarm";
import {
  DIFFICULTY_OPTIONS,
  PracticeControls,
  SOURCE_OPTIONS,
  STYLE_OPTIONS,
  droppedFilterNote,
  filterOptionLabel,
} from "../components/practice/PracticeControls";
import { QuickPracticePresets, QP_PRESETS } from "../components/practice/QuickPracticePresets";
import { weakAreasCardFrom, type WeakAreasCard } from "../components/practice/weakAreasCard";
import { useMeConceptRows } from "../services/useMeHomeSummary";
import { QP_ENTRY_CSS } from "../components/practice/quickPracticeEntryStyles";
import { PracticeHero } from "../components/practice/PracticeHero";
import { WhyThisQuestionPanel } from "../components/practice/WhyThisQuestionPanel";
import { PracticeQuestionList } from "../components/practice/PracticeQuestionList";
import { PracticeAttemptCountingProvider } from "../components/practice/PracticeQuestionCard";
import type { SessionStats } from "../components/practice/SessionProgressBar";
import { downloadWorksheet } from "../components/practice/worksheetGenerator";
import ResultsScorecard from "../components/results/ResultsScorecard";
import ChallengeFriendButton from "../components/ciDemo/ChallengeFriendButton";
import { canShareScore } from "../components/results/share/shareCardModel";
import {
  aggregateFourType,
  aggregateMarksLost,
  quickPracticeGradedScorecardVariant,
  withRevealAnswer,
  withMissingPage,
  quickPracticeScorecardVariant,
  reopenedQuickPracticeScorecardVariant,
  singleChapterPracticeTarget,
  withGuideTarget,
  storedPickedOption,
  storedTapMarksLost,
  type ScorecardAction,
  type ScorecardGradedAnswer,
  type ScorecardTutorAsk,
  type ScorecardWrongAnswer,
  type ScorecardSplitRow,
  type ScorecardVariant,
} from "../components/results/scorecardVariants";
// QP-GRADED-SHEET-1 — the graded-sheet download (the shared Worksheet/CT/FM print doc + export).
import {
  buildQuickPracticeGradedSheet,
  downloadQuickPracticeGradedSheet,
  quickPracticeHasGradedSheet,
  withQuickPracticeUngradedRows,
  type QuickPracticeGradedSheet,
  type QuickPracticeUngradedRow,
} from "../services/quickPracticeGradedSheet";
import { usePdfDownload } from "../components/worksheet/pdfExportStatus";
import { usePdfPreload } from "../components/worksheet/pdfPreload";
import { useSittingGuard } from "../lib/sittingWarm"; // DEPLOY-MIDTEST-1
import type { SolutionCheckerSavedWorking } from "../components/question/SolutionChecker";
import { UpgradeSheet, labelForFeature } from "../components/subscription/UpgradeSheet";
import QpBoardPassWall from "../components/practice/QpBoardPassWall";
import { useQpWrittenWall } from "../hooks/useQpWrittenWall";
import { FinishGate, type FinishGateItem } from "../components/practice/FinishGate";

/**
 * ★ WIRE-2 · the confirmation step's stylesheet. A module-scope CSS string injected by
 * the page (the `QP_ENTRY_CSS` / `LOCKED_CTA_CSS` precedent already in this codebase), so
 * the new markup uses CLASSES rather than the inline-style objects CLAUDE.md §7 forbids in
 * new work — without adding a file outside this lane's allowlist. Tokens are the product's
 * own: green hsl(152,55%,45%), navy hsl(219,44%,17%).
 */
/** PRACTICE-REVIEW-HONEST-1 — the one muted line at the top of review mode. */
const QP_REVIEW_LINE_CSS = `
.qp-review-line{margin:0 0 12px;font-size:0.8rem;line-height:1.5;color:hsl(220,15%,42%)}
`;

const QP_CONFIRM_CSS = `
.qp-cf{border:1px solid hsl(220,18%,90%);border-radius:15px;overflow:hidden;margin-top:20px;background:#fff}
.qp-cf__top{background:hsl(219,44%,17%);color:#fff;padding:22px}
.qp-cf__k{font-size:0.94rem;font-weight:700}
.qp-cf__kk{font-size:0.78rem;opacity:.72;margin-top:1px}
.qp-cf__big{font-size:2.6rem;font-weight:700;line-height:1;margin:16px 0 3px}
.qp-cf__big small{font-size:1.3rem;opacity:.72;font-weight:600}
.qp-cf__lede{margin:9px 0 0;font-size:0.88rem;opacity:.92;line-height:1.5}
.qp-cf__body{padding:19px}
.qp-cf__lbl{font-size:0.68rem;letter-spacing:.13em;text-transform:uppercase;color:hsl(220,15%,42%);font-weight:700;margin-bottom:11px}
.qp-cf__lbl+.qp-cf__lbl,.qp-cf__row+.qp-cf__lbl{margin-top:16px}
.qp-cf__row{display:flex;align-items:center;gap:12px;padding:11px 13px;border:1px solid hsl(220,18%,90%);border-radius:10px;margin-bottom:8px;font-size:0.86rem;line-height:1.4}
.qp-cf__tag{font-size:0.66rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:3px 8px;border-radius:6px;background:hsl(220,20%,95%);color:hsl(220,15%,42%);flex:none}
.qp-cf__row--good{background:hsl(152,55%,95%);border-color:hsl(152,50%,82%)}
.qp-cf__row--good .qp-cf__tag{background:var(--lt-green-fill, #257e55);color:#fff}
.qp-cf__row--miss{background:#fff1f4;border-color:#fecdd3}
.qp-cf__row--miss .qp-cf__tag{background:#e11d48;color:#fff}
.qp-cf__row--pending{background:#fff7ed;border-color:#fed7aa}
.qp-cf__row--pending .qp-cf__tag{background:#f97316;color:#fff}
.qp-cf__row--diagnose{background:#f5f3ff;border-color:#ddd6fe}
.qp-cf__row--diagnose .qp-cf__tag{background:#7c3aed;color:#fff}
.qp-cf__note{font-size:0.76rem;color:hsl(220,15%,42%);margin:12px 0 10px;line-height:1.5}
.qp-cf__cta{display:block;width:100%;text-align:center;background:var(--lt-green-fill, #257e55);color:#fff;border:none;font:inherit;font-weight:700;font-size:0.92rem;padding:13px;border-radius:11px;cursor:pointer;margin-top:5px}
.qp-cf__cta[disabled]{background:hsl(152,30%,62%);cursor:not-allowed}
.qp-cf__cta--sec{background:#fff;color:hsl(220,25%,12%);border:1px solid hsl(220,18%,90%);margin-top:8px;font-weight:600}
.qp-cf__err{margin-top:10px;padding:9px 12px;border-radius:9px;background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.2);color:#ef4444;font-size:0.8rem;line-height:1.45}
`;

const QTYPE_FIRST_TRIG = import.meta.env.VITE_QTYPE_FIRST_TRIGONOMETRY === "true";

/**
 * BUGFIX-1 (B2). A signed-in student whose ID token could not be confirmed is thrown a
 * `SignInAgainError` (ai/paidCallHeaders.ts) whose message asks for the one thing that
 * fixes it, so that message is shown. Every other error keeps the page's own copy.
 * Detected by NAME, never `instanceof`: suites mock the ai modules as whole-module
 * replacements, and a class identity does not survive that; `name` does.
 */
function signInAgainMessage(err: unknown): string | null {
  const e = err as { name?: unknown; message?: unknown } | null;
  return e && e.name === "SignInAgainError" && typeof e.message === "string" && e.message
    ? e.message
    : null;
}

interface PracticeNavState {
  subjectKey?: string;
  subject?: string;
  subjectTitle?: string;
  back?: string;
  backLabel?: string;
  topicKey?: string;
  sectionFilter?: string;
  /** Where the set was opened from (navigateToPractice: "hpq" / "hpq_similar" from Important Questions). */
  source?: string;
  practiceFilters?: {
    subtopicHint?: string;
    focusBankIds?: string[];
    strictFocus?: boolean;
    recommendedCount?: number;
    difficultyPreset?: DifficultyChoice;
    marksFilter?: number;
  };
}

// QP-HISTORY-1 - the "Your sessions" overlay is its own lazy chunk (nothing in the entry chunk).
const QuickPracticeHistoryPanel = lazySheet<{
  uid: string;
  onClose: () => void;
  onOpen: (record: SessionRecord) => void;
  onUpload?: (record: SessionRecord) => boolean | Promise<boolean>;
  download: { onDownload: (record: SessionRecord) => void; busy: boolean; progress: string | null; error: string | null };
}>(() => import("../components/practice/QuickPracticeHistoryPanel"));

/** QP-HISTORY-1: `?history=1` opens the "Your sessions" panel once on arrival (the Practice hub's link). */
export const QP_HISTORY_PARAM = "history";

const FIRST_PRACTICE_KEY = "lazytopper.first_practice_tracked";

/**
 * Tutor⇄Quick-Practice overlay host contract (the C&I overlay's twin). Present ONLY when
 * PracticePage is mounted inside `TutorQuickPracticeOverlay` (via a nested MemoryRouter seeded
 * with the tutor round-trip URL); ABSENT on every direct `/practice/:grade/:subject` route
 * visit, where the page is byte-identical to today (the additive guarantee, asserted by
 * `scripts/ops/quick_practice_overlay_additive_acceptance.mjs`). Its only effects: the page
 * suppresses its own breadcrumb + app-navigation CTAs (a panel has no back-stack to manage —
 * it CLOSES), renders a pinned ✕ close-bar, and routes "back" through `onClose`. The graded
 * hand-back is NOT rebuilt here — closing the panel triggers the EXISTING pending-marker
 * round-trip (QP already persists; the tutor already reads it via composePracticeRecordReturnOpener).
 */
export interface PracticeOverlayProps {
/** Close the panel and return to the tutor. Called by the pinned ✕, and (via the host's
   *  nav-guard) by any in-panel navigation away from the practice route. Payload-free: the
   *  tutor reads the graded record back over storage, not over this channel (v1 — see
   *  [FU-QP-OVERLAY-INMEMORY-HANDBACK]). */
  onClose: () => void;
  /** TUTOR-PRACTICE-RETURN-1 — the host's slot for a getter of what the student did in the panel (their
   *  picks, their typed working, the grade if the set was finished). The host calls it ONCE on close and hands
   *  the result to the tutor in memory — never a URL, never storage. Absent: nothing is handed back. */
  handback?: { current: (() => PracticeHandback | null) | null };
}

const PracticePage: React.FC<{ overlay?: PracticeOverlayProps; arrivalKey?: string }> = ({ overlay, arrivalKey }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();
  const params = useParams<{ grade?: string; subject?: string }>();
  const { user: authUserForJourney, loading: authLoading, mistakeLogsHydrated: mistakeLogsHydratedForQp } = useAuth();
  // SHW-2 TYPE-FIRST DEFAULT — a signed-in student with ZERO graded answers gets the answer box on
  // "Type" first. The Start-here check's answer is REUSED (local rows, then the answer Home / the
  // hub already read in this tab): `cloud: false`, so this page never starts a Firestore read.
  // SHW-3: bumped once per graded batch on this mount, so the signal looks again (local rows
  // first, no cloud read) and the next set's boxes open on Upload.
  const [gradedBatchesThisMount, setGradedBatchesThisMount] = useState(0);
  const zeroGradedForAnswerBox = useZeroGraded(
    authUserForJourney && !authUserForJourney.isLocalSession ? authUserForJourney.uid : null,
    { cloud: false, recheck: gradedBatchesThisMount },
  );
  // MOMENTS-1 (owner ruling, 22 Oct) — the first-session moments use the SERVER's zero-graded answer
  // (local rows, then the cloud; a failed read stays "loading" → no moment, never shown-then-retracted).
  // Only a GUIDE-arm account reads it, so the control arm adds no read; it joins any read in flight.
  const qpMomentGraded = useZeroGraded(
    !overlay && authUserForJourney && !authUserForJourney.isLocalSession && inGuideArm(authUserForJourney.uid)
      ? authUserForJourney.uid
      : null,
    { serverOnly: true, recheck: gradedBatchesThisMount },
  );

  useEffect(() => {
    try {
      const tracked = localStorage.getItem(FIRST_PRACTICE_KEY);
      if (!tracked) {
        trackUxEvent("first_practice_start", "practice", {});
        localStorage.setItem(FIRST_PRACTICE_KEY, "started");
      }
    } catch {}
  }, []);

  const grade = params.grade || "10";
  const subjectKey: SubjectKey = normaliseSubject(params.subject ?? "Maths");

  const qp = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const rawTopicParam = qp.get("topic") || "";
  const topicParam = rawTopicParam && rawTopicParam.toLowerCase() !== "generic"
    ? rawTopicParam
    : (subjectKey === "Science" ? "chemical-reactions-and-equations" : "real-numbers");
  const topicKeyParam = qp.get("topicKey");

  // ── QP MULTI-TOPIC (Piece 2 · [FU-PRACTICEHUB-MULTITOPIC]) ──────────────────
  // The hub emits `topics=a,b,c` (the SAME convention it already uses for HPQ). 2+
  // members → a multi-topic set: the fetch effect fans out ONE unchanged single-topic
  // fetch per topic and merges (shape "3c"). 0/1 members → `isMultiTopic` is false and
  // every single-topic derivation below is byte-unchanged (the additive guarantee).
  // Resolved HERE, before `rotationOffset`, so the rotation seed can key on the topic SET.
  // QUICK-FIXES-1 (Q1): a FULL-SUBJECT arrival (`scope=full-subject`, no topic) is a
  // multi-topic set over EVERY board chapter of the subject (2026-27 syllabus module).
  // Before this, an absent topic fell through to the default chapter above, so "Full
  // subject" served Real Numbers only (P4). Explicit topic= / topics= always win.
  const fullSubjectChapterKeys = useMemo(
    () => resolveFullSubjectChapterKeys(qp, subjectKey),
    [qp, subjectKey],
  );
  const isFullSubject = fullSubjectChapterKeys.length >= MULTI_TOPIC_MIN_TOPICS;
  const multiTopicSlugsRaw = useMemo(
    () => (isFullSubject ? fullSubjectChapterKeys : parseTopicsParam(qp.get("topics"))),
    [isFullSubject, fullSubjectChapterKeys, qp],
  );
  const multiTopics = useMemo(() => {
    if (multiTopicSlugsRaw.length < MULTI_TOPIC_MIN_TOPICS) return [];
    const subjLower = String(subjectKey).toLowerCase();
    const seen = new Set<string>();
    const out: Array<{ rawSlug: string; canonicalSlug: string; label: string; packKey: string }> = [];
    for (const raw of multiTopicSlugsRaw) {
      const canonicalSlug =
        resolveCanonicalTopicKey({ subjectKey: subjLower, topicParam: raw, topicKey: raw }) || raw;
      if (!canonicalSlug || seen.has(canonicalSlug)) continue; // collapse alias dupes
      seen.add(canonicalSlug);
      out.push({
        rawSlug: raw,
        canonicalSlug,
        label: resolveTopicDisplayName(subjectKey, canonicalSlug),
        packKey: resolvePracticePackKey({ subjectKey, topicParam: raw, explicitTopicKey: raw }),
      });
    }
    return out;
  }, [multiTopicSlugsRaw, subjectKey]);
  const isMultiTopic = multiTopics.length >= MULTI_TOPIC_MIN_TOPICS;
  // Order-independent seed so a revisit reshuffles across ALL chosen topics.
  const multiTopicRotationKey = useMemo(
    () => topicSetKey(multiTopics.map((t) => t.canonicalSlug)),
    [multiTopics],
  );

  const isTargetedSession = qp.get("targeted") === "1";
  const targetMistakeType = qp.get("targetMistakeType") || "";
  // CBQ-ENTRY-1 (E3) — `preset=comp`: the Practice Hub CBQ chooser's landing. The page
  // selects the Competency preset and builds it through `applyPreset` (its own CBQ gate
  // included), so the set is the one the Competency card would build. No real CBQs in the
  // chapter → an honest note and "Practise this chapter" instead, never an empty set.
  const presetParam = qp.get("preset");
  const cbqLanding = presetParam === "comp";

  const navState = (location.state as PracticeNavState) || {};

  const subjectKeyStr = String(navState.subjectKey ?? navState.subject ?? subjectKey ?? "").toLowerCase();
  const subjectTitle = String(
    navState.subjectTitle ||
    (subjectKeyStr.includes("math") ? "Maths" :
     subjectKeyStr.includes("sci")  ? "Science" :
     (subjectKeyStr ? subjectKeyStr.charAt(0).toUpperCase() + subjectKeyStr.slice(1) : "Subject"))
  );
  const back: string | undefined = navState.back;
  const qpSource = qp.get("source");
  const safeReturnTo = useMemo(() => {
    const rawReturnTo = qp.get("returnTo");
    if (!rawReturnTo) return null;
    let decoded = rawReturnTo;
    try {
      decoded = decodeURIComponent(rawReturnTo);
    } catch {
      decoded = rawReturnTo;
    }
    if (!decoded.startsWith("/") || decoded.startsWith("//")) return null;
    if (/^[a-z][a-z0-9+.-]*:/i.test(decoded)) return null;
    return decoded;
  }, [qp]);
  // ME-PROGRESS-4: opened from Progress -> ONE back, "← Progress", to the card the student left.
  const meBack = useMemo(() => meBackFromSearch(location.search), [location.search]);
  const practiceBackTo = useMemo(() => {
    if (meBack) return meBack.to;
    if (safeReturnTo) return safeReturnTo;
    if (back && typeof back === "string") return back;
    if (qpSource === "trends") return "/exam-trends";
    return "/practice-hub";
  }, [meBack, safeReturnTo, back, qpSource]);
  // `backLabel` may arrive via nav-state OR (Topic Hub concept-row uses a plain
  // <Link to={url}> that cannot carry nav-state) the `?backLabel=` query param —
  // e.g. "Back to Trigonometry", so concept-row Back returns to the SPECIFIC
  // topic page with the right label (PR-E1 amendment item 4).
  const queryBackLabel = useMemo(() => {
    const raw = qp.get("backLabel");
    return raw && raw.trim() ? raw.trim() : null;
  }, [qp]);
  const backLabel: string =
    (meBack ? `← ${meBack.label}` : "") ||
    navState.backLabel ||
    queryBackLabel ||
    (practiceBackTo.includes("/practice-hub")
      ? "Back to Practice"
      : practiceBackTo.includes("/exam-trends") || practiceBackTo.includes("/trends")
      ? "Back to trends"
      : "Back");

  const practiceFilters = navState.practiceFilters || {};

  const initialPracticeDefaults = useMemo(() => {
    const navSubtopicHint = String(practiceFilters.subtopicHint || "").trim() || undefined;
    const navFocusBankIds = Array.isArray(practiceFilters.focusBankIds)
      ? practiceFilters.focusBankIds.map((id) => String(id || "").trim()).filter(Boolean)
      : undefined;
    const navStrictFocus = Boolean(practiceFilters.strictFocus);
    const navRecommendedCount = parsePositiveInt(practiceFilters.recommendedCount);
    const navDifficultyPreset = parseDifficultyChoice(practiceFilters.difficultyPreset);
    const navMarksFilter = typeof practiceFilters.marksFilter === "number" ? practiceFilters.marksFilter : undefined;

    const querySubtopicHint = String(qp.get("subtopicHint") || "").trim() || undefined;
    const queryFocusBankIds = parseFocusBankIds(qp.get("focusBankIds"));
    const queryStrictFocus = parseBooleanFlag(qp.get("strictFocus"));
    const queryRecommendedCount = parsePositiveInt(qp.get("count"));
    const queryDifficultyPreset = parseDifficultyChoice(qp.get("difficulty"));

    const recommendedCount = queryRecommendedCount ?? navRecommendedCount ?? 10;
    const clampedCount = Math.max(
      // START-HERE-WRITTEN: a Start-here written link is ONE question (exact set); every other link keeps the floor.
      // TS-ANALYSIS-1: a test re-attempt link (src=ts-retry) is an exact id set of 1+ lost-marks questions.
      retryCountFloor(qp.get("src"), startHereCountFloor(qp.get("src"), qp.get("qt"), MIN_QUESTION_COUNT)),
      Math.min(COUNT_SOFT_MAX, Math.min(MAX_QUESTION_COUNT, recommendedCount))
    );

    const queryMarks = qp.get("marks");
    const queryStyle = qp.get("style");
    const querySource = qp.get("source");
    const queryDiff = qp.get("diff");
    // `marks` may be "all", a single bucket, or a comma SET of buckets (a Topic
    // Hub concept-row carries the concept's mark BAND as a bucket set — range ->
    // set, PR-E1). parseMarksValue canonicalises all three forms.
    const parsedQueryMarks = queryMarks ? parseMarksValue(queryMarks) : null;
    const marksUi = parsedQueryMarks && parsedQueryMarks !== "all"
      ? parsedQueryMarks
      : queryMarks === "all"
        ? "all"
        : navMarksFilter !== undefined ? navMarksToUi(navMarksFilter) : "all";
    // CBQ-1 PR-1: `style=cbq` (and the hub's `questionType=Competency`) opens a CBQ set.
    const styleUi = queryStyle && ["all", "proof", "ar", "hots", "case", "cbq"].includes(queryStyle)
      ? queryStyle
      : !queryStyle && qp.get("questionType") === "Competency"
        ? "cbq"
        : "all";
    // FILTER-FIX-1: Desktop Practice's "PYQ only" sends `pyq=1` (lib/desktop/navigation.ts,
    // DesktopPracticePage) — it was never read here. Desktop ALSO sends `source=practice`, an
    // ORIGIN tag, not a filter value, so `pyq=1` applies whenever `source` is not a valid filter
    // value (all / pyq / ncert / others). A valid explicit `source` filter still wins.
    const SOURCE_FILTER_VALUES = ["all", "pyq", "ncert", "others"];
    const sourceIsFilter = !!querySource && SOURCE_FILTER_VALUES.includes(querySource);
    const sourceUi = sourceIsFilter
      ? (querySource as string)
      : qp.get("pyq") === "1"
        ? "pyq"
        : "all";
    const diffUi = queryDiff && ["all", "Easy", "Medium", "Hard"].includes(queryDiff)
      ? queryDiff
      : navDifficultyPreset && navDifficultyPreset !== "All" ? navDifficultyPreset : "all";

    return {
      subtopicHint: querySubtopicHint ?? navSubtopicHint,
      focusBankIds: queryFocusBankIds ?? navFocusBankIds,
      strictFocus: queryStrictFocus ?? navStrictFocus ?? false,
      recommendedCount: clampedCount,
      difficultyPreset: queryDifficultyPreset ?? navDifficultyPreset ?? "All",
      marksUi,
      styleUi,
      sourceUi,
      diffUi,
    };
  }, [practiceFilters, qp]);

  // Concept-row EXACT mark range (PR-E1 amendment). PATH-CONDITIONAL: present ONLY
  // on the Topic Hub concept-row entry (which emits marksMin/marksMax). On every
  // other entry (the Practice hub included) this is null and the page keeps its
  // student-controlled bucket UI at "all". A STARTING filter, not a lock — held in
  // state so the student can clear/widen it via the advanced filter.
  const conceptMarksRange = useMemo(
    () => parseMarksRangeParams(qp.get("marksMin"), qp.get("marksMax")),
    [qp]
  );
  // Concept name carried by the concept-row entry (`?focus=`), used by the
  // applied-band indicator. Concept-row-only — null elsewhere.
  const conceptFocusLabel = useMemo(() => {
    const raw = (qp.get("focus") || "").trim();
    return raw || null;
  }, [qp]);

  // Direct-visit vs targeted/tutor entry — derived from the URL SYNCHRONOUSLY so the
  // preset screen never flashes on a targeted entry (the didInitFromUrl effect only flips
  // isBuilt AFTER first paint). Mirrors that effect's own arrivedTargeted, which is kept
  // byte-identical there; this render-scope copy gates ONLY the entry UI (§3 additive
  // guarantee: the auto-build path is untouched).
  const arrivedTargeted = useMemo(
    () => deriveArrivedTargeted(rawTopicParam, isTargetedSession, qpSource, presetParam),
    [rawTopicParam, isTargetedSession, qpSource, presetParam],
  );

  const didInitFromUrlRef = useRef(false);

  const [subtopicHint, setSubtopicHint] = useState<string | undefined>(
    () => initialPracticeDefaults.subtopicHint
  );
  const [focusBankIds, setFocusBankIds] = useState<string[] | undefined>(
    () => initialPracticeDefaults.focusBankIds
  );
  const [strictFocus, setStrictFocus] = useState<boolean>(
    () => Boolean(initialPracticeDefaults.strictFocus)
  );
  const [questionCount, setQuestionCount] = useState<number>(
    () => initialPracticeDefaults.recommendedCount
  );
  const [difficulty, setDifficulty] = useState<DifficultyChoice>(
    () => initialPracticeDefaults.difficultyPreset
  );
  // Pending state — drives chip UI and the live "N available" hint.
  const [pendingMarks, setPendingMarks] = useState<string>(
    () => initialPracticeDefaults.marksUi
  );
  const [pendingStyle, setPendingStyle] = useState<string>(
    () => initialPracticeDefaults.styleUi
  );
  const [pendingSource, setPendingSource] = useState<string>(
    () => initialPracticeDefaults.sourceUi
  );
  const [pendingDifficulty, setPendingDifficulty] = useState<string>(
    () => initialPracticeDefaults.diffUi
  );
  // Committed state — drives the visible question list (and engine fetch deps).
  const [committedMarks, setCommittedMarks] = useState<string>(
    () => initialPracticeDefaults.marksUi
  );
  const [committedStyle, setCommittedStyle] = useState<string>(
    () => initialPracticeDefaults.styleUi
  );
  const [committedSource, setCommittedSource] = useState<string>(
    () => initialPracticeDefaults.sourceUi
  );
  const [committedDifficulty, setCommittedDifficulty] = useState<string>(
    () => initialPracticeDefaults.diffUi
  );
  const [committedCount, setCommittedCount] = useState<number>(
    () => initialPracticeDefaults.recommendedCount
  );
  // EXACT concept mark-range filter (PR-E1 amendment) — separate from the coarse
  // bucket UI so "3-5" yields ONLY 3,4,5 with no 2-mark contamination. Pending
  // mirrors committed; both seed from the URL range (null off the concept path)
  // and are cleared by Clear/Edit filters so the student can widen it.
  const [pendingMarksRange, setPendingMarksRange] = useState<MarksRange | null>(
    () => conceptMarksRange
  );
  const [committedMarksRange, setCommittedMarksRange] = useState<MarksRange | null>(
    () => conceptMarksRange
  );
  // TUTOR-Q-1 — a snapshot saved just before this student was handed to the tutor, for exactly THIS url
  // (read, never consumed here: it is deleted once the restored set is on screen, so a render that runs
  // twice reads it twice). Never in the tutor overlay. When present the page opens BUILT, on the saved ids.
  const [restoreSnap] = useState<PracticeReturnSnapshot | null>(() =>
    overlay ? null : peekPracticeReturn(location.pathname + location.search, practiceOwnerTag(authUserForJourney?.uid)),
  );
  // The ids the build rebuilds the set from; cleared by `regenerateQuestions` (every rebuild trigger).
  const restoreIdsRef = useRef<string[] | null>(restoreSnap ? restoreSnap.ids : null);
  // The saved picks / steps / working are put back ONCE, however many times the build effect re-runs.
  const restoreAppliedRef = useRef<boolean>(false);
  // The set on screen IS the restored one (so it is displayed as given, and is not re-recorded as served).
  const [restoredActive, setRestoredActive] = useState<boolean>(false);
  const [restoreScrollId, setRestoreScrollId] = useState<string | null>(null);
  const restoreScrolledRef = useRef<boolean>(false);
  const [isBuilt, setIsBuilt] = useState<boolean>(() => restoreSnap !== null);
  // GUIDE-FILTER-1 (#1302 review) — the dropped-filter line, kept after the fallback reset it (see
  // `presetFallbackNote`); cleared when the student builds or edits filters themselves.
  const [droppedFilterLine, setDroppedFilterLine] = useState<string | null>(null);

  // ── Progressive-disclosure entry (QP A1) — PRESENTATION-ONLY ───────────────
  // The direct-visit entry shows preset cards (entryMode "preset") with the full
  // five-dimension advanced filter one tap away (entryMode "custom"). A preset applies
  // the EXISTING setCommitted* setters via applyPreset — no new engine, no new filter
  // logic, no rotation/persistence touch. Tutor/targeted entry (arrivedTargeted below)
  // auto-builds and NEVER sees this screen (the render gate).
  const [entryMode, setEntryMode] = useState<"preset" | "custom">("preset");
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>("board");
  // CBQ-ENTRY-1 — the `preset=comp` landing is settled once it has built the Competency
  // set, or the student took "Practise this chapter". The ref keeps the build one-shot.
  const [cbqLandingSettled, setCbqLandingSettled] = useState<boolean>(false);
  const cbqAutoBuiltRef = useRef(false);
  // Optional, student-toggled countdown for the runner (off by default). Reuses the
  // ChapterTest timer pattern (formatClock + 1.2 min/mark); QP never auto-submits.
  // ME-PROGRESS-4: `?timed=1` (the Practice hub's own "Add a timer" param; `timer=1` too) - Progress "Left blank" -> a timed drill - starts it ON; the student can still switch it off.
  const [timerEnabled, setTimerEnabled] = useState<boolean>(() => {
    const q = new URLSearchParams(location.search);
    return timerParamOn(q.get("timed") ?? q.get("timer"));
  });
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // ── QP SESSION IDENTITY + THE SEEN-SET (unique sets, 2026-07-15) ───────────
  // When this VISIT began. Captured once per mount: a new visit is a new session, so
  // it both varies the draw and (at finish) makes the record id idempotent within the
  // visit while distinct across visits. Never re-read — a changing value would
  // reshuffle the set under the student mid-session.
  // TUTOR-Q-1: a set restored after the tutor CONTINUES its visit (same start), so the session record it
  // may write is the same idempotent document as before - never a second record for one set.
  const [sessionStartedAt] = useState<number>(() => Date.now());
  // TUTOR-Q-1: the session IDENTITY (record id, batch id) of a set restored after the tutor continues the
  // saved visit's, so the one session record it may write is the same idempotent document. It is used ONLY
  // for identity: the freshness cutoff and the rotation above keep this mount's own `sessionStartedAt`, so
  // everything served before this mount (the saved visit's sets included) stays excluded from the next draw.
  const [sessionIdentityAt] = useState<number>(() => restoreSnap?.startedAt ?? sessionStartedAt);
  useActiveTime(quickPracticeActiveKey(sessionIdentityAt));
  // `start_here_graded` fires at most once per set, even across a tutor round trip (restored from the snapshot).
  const startHereGradedRef = useRef<boolean>(restoreSnap?.startHereGraded === true);
  // The COMMITTED filters that decide WHICH questions this set contains. Change any of
  // them and it is a different set → a different session identity → a different draw.
  // `pending*` is deliberately absent (it hasn't been applied yet), as are nav/display
  // params (returnTo/backLabel/focus) which change nothing about the questions.
  const filterSignature = useMemo(
    () =>
      [
        committedMarks,
        committedStyle,
        committedSource,
        committedDifficulty,
        committedMarksRange ? `${committedMarksRange.min}-${committedMarksRange.max}` : "none",
        String(committedCount),
      ].join("|"),
    [committedMarks, committedStyle, committedSource, committedDifficulty, committedMarksRange, committedCount],
  );
  // Bank ids already attempted on this topic. Seeded SYNCHRONOUSLY from the local
  // attempts blob so the very first draw is already informed, then unioned with the
  // cross-device cloud read below. Honest degradation: if the cloud read fails, the
  // set is merely smaller → a less-optimal rotation, never a wrong or invented one.
  // FRESH-SET-QP — the seen-set is now DERIVED from the freshness index: every id this student has
  // been SERVED (shown in a built set, lib/practice/servedHistory) or has ANSWERED on this topic, each
  // with when. A shown-and-skipped question used to stay "unseen", so re-entering without answering
  // returned the identical set. The index is a SNAPSHOT of what happened before this visit, plus the
  // sets this visit has already moved past (folded in by `foldShownIntoFreshness` at every rebuild) —
  // never the set on screen, so the set never reorders under the student.
  const [freshness, setFreshness] = useState<FreshnessIndex>(EMPTY_FRESHNESS);
  const seenQuestionIds = useMemo<ReadonlySet<string>>(() => metIds(freshness), [freshness]);
  // The repeat order (served-but-unanswered before answered, least recent first).
  const seenRank = useCallback((id: string) => freshnessRank(freshness, id), [freshness]);
  const freshnessRef = useRef<FreshnessIndex>(freshness);
  freshnessRef.current = freshness;
  // How many times the student has asked for a FRESH set within this visit
  // ([FU-PRACTICE-FRESH-SET-NOT-FRESH]). The session identity deliberately cannot move
  // in-session — `sessionStartedAt` is captured once and `filterSignature` only changes
  // when the filters do — so without this counter a rebuild re-derived the IDENTICAL
  // offset and the unseen-first draw handed back the set the student had just finished.
  // It advances ONLY on the scorecard's "Build a fresh set" (see `buildFreshSet`); every
  // other build path leaves it at 0, where the offset below is byte-identical to before.
  const [freshSetNonce, setFreshSetNonce] = useState<number>(0);
  // Deterministic per-session rotation — NOT Math.random() (CLAUDE.md §7). Seeded from
  // `topicParam` rather than `canonicalTopicKey` purely for declaration order (the
  // canonical key is derived further down, after this memo); sessionRotationOffset
  // canonicalises whatever it is given, so both spellings land on the same offset.
  // Multi-topic seeds on the topic-SET key (so revisits reshuffle across ALL chosen
  // topics); single-topic seeds on `topicParam` exactly as before (byte-identical).
  // `+ freshSetNonce` is the fresh-set advance: +0 on every existing path (identical
  // value), and +1 per fresh set — a STEP OF ONE on purpose, because n and n+1 differ
  // modulo ANY pool size ≥ 2, so even a fully-exhausted pool rotates to a different
  // arrangement instead of repeating identically (a larger stride can land back on the
  // same residue). Still deterministic: same visit + same taps ⇒ same offset.
  const rotationOffset = useMemo(
    () =>
      sessionRotationOffset(
        isMultiTopic ? multiTopicRotationKey : topicParam,
        filterSignature,
        sessionStartedAt,
      ) + freshSetNonce,
    [isMultiTopic, multiTopicRotationKey, topicParam, filterSignature, sessionStartedAt, freshSetNonce],
  );
  // Load-bearing scorecard trigger: the student DECLARES completion (partial or
  // full) by tapping "Finish session", which sets this true and surfaces the
  // scorecard. `allDone` (every question attempted) remains a convenience
  // auto-offer. Reset on every fresh build/regenerate (see the fetch effect).
  const [sessionFinished, setSessionFinished] = useState<boolean>(false);
  // The Universal <ResultsScorecard> presents as an auto-appearing modal; this lets the
  // student dismiss it (✕ / dim / Escape) without fighting the derived trigger. Reset on
  // an explicit Finish tap and on every fresh build/regenerate.
  const [scorecardDismissed, setScorecardDismissed] = useState<boolean>(false);
  // PRACTICE-HONESTY-1 · THE STICKY REVIEW FLAG. Solution steps are locked until a question
  // is answered OR the session is finished. Every existing close path (✕, "Back to this set",
  // the graded sheet's return) calls setSessionFinished(false), so steps would RELOCK the
  // moment the student went back to review. This flag is set by the Finish tap and by every
  // "Back to this set" action, and cleared ONLY on a fresh build/regenerate (the reset below).
  const [reviewMode, setReviewMode] = useState<boolean>(false);
  /** GUIDE-SCORE-1 — Byte asked to open ONE question's working box (a new nonce per request). */
  /** QP-WORKING-AFTER-1 (owner 23:11 "B") — Byte asked to show ONE question's SOLUTION (steps). */
  const [stepsRequest, setStepsRequest] = useState<{ id: string; nonce: number } | null>(null);
  // PRACTICE-REVIEW-HONEST-1 (cofounder DECISION 27a, owner-approved; scope 30b) — "An answer
  // given after the student has seen the steps is not a real attempt. Counting it would put
  // invented accuracy into Mistake Intelligence (CLAUDE.md §5, no fake data)." The ids of the
  // questions answered IN review mode: an MCQ picked, or working saved. Shown, never scored or
  // recorded. Cleared with `reviewMode` on a fresh build/regenerate only.
  const [reviewMcqIds, setReviewMcqIds] = useState<Record<string, true>>({});
  const [reviewSavedIds, setReviewSavedIds] = useState<Record<string, true>>({});
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  // MLT-MUTE-2 — on the full-pool route, how many leading rows of `questions` are the engine
  // DRAW (the rest is the served tail). Undefined on every other route (today's ordering).
  const [poolHeadSize, setPoolHeadSize] = useState<number | undefined>(undefined);
  // QP-CONCEPT-1 — a concept hint's tiers over the built pool (on-concept ids, related ids).
  const [poolHintTiers, setPoolHintTiers] = useState<Array<Set<string>> | undefined>(undefined);
  // QP-CONCEPT-3 — what those on-concept rows are (the resolved concept), for the honest note.
  const [poolHintConcept, setPoolHintConcept] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (didInitFromUrlRef.current) return;
    setSubtopicHint(initialPracticeDefaults.subtopicHint);
    setFocusBankIds(initialPracticeDefaults.focusBankIds);
    setStrictFocus(Boolean(initialPracticeDefaults.strictFocus));
    setQuestionCount(initialPracticeDefaults.recommendedCount);
    setDifficulty(initialPracticeDefaults.difficultyPreset);
    setPendingMarks(initialPracticeDefaults.marksUi);
    setPendingStyle(initialPracticeDefaults.styleUi);
    setPendingSource(initialPracticeDefaults.sourceUi);
    setPendingDifficulty(initialPracticeDefaults.diffUi);
    setCommittedMarks(initialPracticeDefaults.marksUi);
    setCommittedStyle(initialPracticeDefaults.styleUi);
    setCommittedSource(initialPracticeDefaults.sourceUi);
    setCommittedDifficulty(initialPracticeDefaults.diffUi);
    setCommittedCount(initialPracticeDefaults.recommendedCount);
    setPendingMarksRange(conceptMarksRange);
    setCommittedMarksRange(conceptMarksRange);
    // Gap-B auto-serve: a TARGETED arrival — an explicit topic from the tutor
    // hand-off, Topic Hub, or a "practise where you lose marks" CTA, or a
    // Fix-My-Mistakes session (targeted=1) — should land the student IN a ready,
    // scoped set rather than behind the builder. The generate effect already
    // fetches on mount; flipping isBuilt surfaces it. The ONE exception is the
    // hub's own Quick-Practice CTA (source=practice): it lands on the preset
    // chooser instead (deriveArrivedTargeted returns false for it), so the auto-
    // build is skipped and the presets show. Same helper as the render-scope gate
    // above — they cannot drift.
    const arrivedTargeted = deriveArrivedTargeted(
      rawTopicParam,
      isTargetedSession,
      qpSource,
      presetParam,
    );
    if (arrivedTargeted) {
      setIsBuilt(true);
    }
    // TUTOR-Q-1 — coming back from the tutor: the filters that built the saved set go back, after (and
    // over) the URL defaults above, so "Edit filters" and the set's labels are the ones the student had.
    if (restoreSnap) {
      const f = restoreSnap.filters;
      setPendingMarks(f.marks);
      setPendingStyle(f.style);
      setPendingSource(f.source);
      setPendingDifficulty(f.difficulty);
      setPendingMarksRange(f.range);
      setCommittedMarks(f.marks);
      setCommittedStyle(f.style);
      setCommittedSource(f.source);
      setCommittedDifficulty(f.difficulty);
      setCommittedMarksRange(f.range);
      setQuestionCount(f.count);
      setCommittedCount(f.count);
      setDifficulty(parseDifficultyChoice(f.engineDifficulty) ?? "All");
      setIsBuilt(true);
    }
    didInitFromUrlRef.current = true;
  }, [initialPracticeDefaults]);

  // ── QP back-nav: built set → [browser back] → preset chooser → [back] → hub ──────
  // The chooser→built transition is a pure useState flip (setIsBuilt), so the whole
  // chooser→built→runner journey lived on ONE URL and browser/gesture back skipped past
  // the chooser straight to the hub. Fix: every hub-flow build adds a `built=1` SEARCH
  // param, which genuinely changes the URL so React Router pushes a REAL, poppable entry.
  // (#484 tried a same-path+search navigate with only location.state — RR treats that as
  // a replace/no-op, so no chooser entry was ever created: the live-verify failure.)
  // Safe here: `built` is a history marker only — no effect keys on it (the fetch effect
  // keys on committed filters + regenerationKey; every qp-derived value reads specific
  // params, never `built`), so nothing re-fetches or loses scope on the add or the pop.
  const builtParam = qp.get(QP_BUILT_PARAM) === "1";
  const pushBuiltHistoryEntry = useCallback(() => {
    if (arrivedTargeted) return; // auto-build (tutor/targeted) has no chooser step to insert
    const next = new URLSearchParams(location.search);
    next.set(QP_BUILT_PARAM, "1");
    // replace:false → PUSH a distinct entry; preserve location.state (the hub return ticket).
    setSearchParams(next, { replace: false, state: location.state });
  }, [arrivedTargeted, setSearchParams, location.search, location.state]);

  // Pop-reset + stale-marker strip, driven by the `built` search marker. A ref tracks the
  // marker's PREVIOUS value so the reset fires ONLY on a true→false transition (a real
  // back-pop), never on a build's false→true — this makes it immune to setIsBuilt/
  // setSearchParams commit ordering. Auto-build is excluded (it never adds the marker).
  const prevBuiltParamRef = useRef(builtParam);
  useEffect(() => {
    const wasBuilt = prevBuiltParamRef.current;
    prevBuiltParamRef.current = builtParam;
    if (arrivedTargeted) return;
    // Back popped the marker off (built entry → chooser entry) while the set is on screen.
    if (wasBuilt && shouldResetBuiltOnPop(isBuilt, arrivedTargeted, builtParam)) {
      setIsBuilt(false);
      return;
    }
    // A `built` marker lingering while NOT built — after an in-app "Edit filters", a
    // forward-nav, or a refresh landed on the built entry. Strip it (replace, no history
    // noise) so the NEXT build genuinely changes the search and RR pushes a real entry
    // (setting built=1 onto a URL that already has it would be a no-op → back would break).
    if (!isBuilt && builtParam) {
      const next = new URLSearchParams(location.search);
      next.delete(QP_BUILT_PARAM);
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [builtParam, isBuilt]);

  // The top-left breadcrumb "Back" CTA — a SEPARATE path from #485's browser-back history
  // logic (that's why the gesture was fixed but this still hard-jumped to the hub). Mirror
  // the pop-reset: from a built set in the hub flow, return to the preset CHOOSER (drop
  // isBuilt + strip the built=1 marker so the URL matches the chooser), exactly like the
  // browser-back pop / the stale-marker strip above. From the chooser — or a tutor/targeted
  // auto-build entry, which has NO chooser step — navigate to the hub/parent as before.
  const handleBreadcrumbBack = useCallback(() => {
    if (!meBack && isBuilt && !arrivedTargeted) {
      setIsBuilt(false);
      if (builtParam) {
        const next = new URLSearchParams(location.search);
        next.delete(QP_BUILT_PARAM);
        setSearchParams(next, { replace: true });
      }
      return;
    }
    navigate(practiceBackTo);
  }, [meBack, isBuilt, arrivedTargeted, builtParam, location.search, setSearchParams, navigate, practiceBackTo]);

  // ── OVERLAY RETURN (tutor⇄QP overlay) — present only when hosted in the tutor panel ──────
  // The single close path for the overlay (the pinned ✕ calls it). Payload-free: the tutor
  // reads the graded record back over the EXISTING pending-marker round-trip (QP already
  // persisted it when the scorecard appeared), so there is nothing to hand over here — closing
  // is the whole gesture. `overlay`-gated: never runs on a direct visit. Unlike the C&I overlay
  // (in-memory Option 2b), QP keeps the storage round-trip (v1 — [FU-QP-OVERLAY-INMEMORY-HANDBACK]).
  const overlayReturn = () => overlay?.onClose();
  // Pinned close-bar chrome for the overlay-hosted page (inline styles: this file is
  // inline-styled throughout — the "no inline styles" rule is for NEW component files). Mirrors
  // DesktopCheckImprovePage's overlay close-bar so the two panels read identically.
  const overlayCloseBarStyle: React.CSSProperties = {
    position: "sticky",
    top: 0,
    zIndex: 5,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px clamp(14px, 4vw, 24px)",
    background: "#fff",
    borderBottom: "1px solid hsl(220, 18%, 90%)",
  };
  const overlayCloseEyebrowStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    color: "hsl(220, 15%, 42%)",
  };
  const overlayCloseButtonStyle: React.CSSProperties = {
    border: "none",
    background: "none",
    padding: "2px 8px",
    fontSize: 22,
    lineHeight: 1,
    cursor: "pointer",
    color: "hsl(220, 15%, 42%)",
  };
  // The NAMED return, beside the ✕. Both call overlayReturn — this only signposts the return
  // that already works, so a student never has to infer that ✕ means "back to my tutor". Styled
  // as the tutor's own action chip (green tint) so the way home reads as part of that thread.
  const overlayCloseActionsStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 8,
  };
  const overlayReturnLabelStyle: React.CSSProperties = {
    fontFamily: "inherit",
    fontSize: "0.78rem",
    fontWeight: 700,
    color: "hsl(152, 60%, 30%)",
    background: "hsl(152, 50%, 96%)",
    border: "1px solid hsl(152, 42%, 86%)",
    borderRadius: 9,
    padding: "6px 11px",
    cursor: "pointer",
    whiteSpace: "nowrap",
  };

  // The breadcrumb label follows its behaviour: a built hub-flow set returns to the CHOOSER,
  // so it reads "Back to quick practice" — but only the DEFAULT /practice-hub label changes;
  // an explicit nav-state / query override (Topic Hub concept-row "Back to Trigonometry",
  // which is arrivedTargeted and still goes to the parent) is preserved.
  const breadcrumbBackLabel =
    !meBack && isBuilt && !arrivedTargeted && !navState.backLabel && !queryBackLabel
      ? "Back to quick practice"
      : backLabel;

  const engineMarksFilter = useMemo(() => mapEngineMarks(committedMarks), [committedMarks]);
  // CBQ-1 PR-1 — a committed CBQ filter serves from the topic's CBQ pool (see the fetch).
  const cbqMode = committedStyle === "cbq";
  // MLT-MUTE-2 — any filter the engine draw does not fully apply (a style / source / difficulty
  // chip, an exact marks range, a difficulty preset) draws from the whole chapter.
  const fullPoolRoute = needsFullPool(committedStyle, committedSource, committedDifficulty, committedMarksRange, difficulty);

  // PR-E1 FINAL-BUG FIX — derive BOTH the displayed set AND the post-build "N
  // available" hint from this ONE realized pool (`questions`), via the shared
  // selectInRangeFromPool helper. Before, `filteredQuestions` filtered the
  // fetched `questions` while `bankAvailableCount` counted a SEPARATE engine
  // draw, so the hint could promise more than the display delivered. Now the
  // hint is `committedPoolSelection.available` (matches in THIS pool) and the
  // display is `committedPoolSelection.displayed` (the same matches, sliced to
  // committedCount) — the two can no longer diverge.
  const committedPoolSelection = useMemo(() => {
    if (!isBuilt || !questions || questions.length === 0) {
      return { available: 0, displayed: [] as PracticeQuestion[] };
    }
    // TUTOR-Q-1 — a set restored after the tutor is shown exactly as saved (the ids, in their order):
    // no filter pass, no seen-last reorder, no rotation.
    if (restoredActive) return { available: questions.length, displayed: questions };
    // The engine deliberately over-fetches when a marks/section filter (or an
    // exact concept range) is active so the random-sample bias toward the
    // Easy/Section-A bucket doesn't starve other sections. We narrow client-side
    // and trim to the committed count so the rendered list matches the request.
    // CONCEPT-MAP-FILL-1 PR-2 (D92a) — an exact id set keeps its given order: no seen-first
    // reorder and no rotation (the first id is the one the entry chose to lead with).
    const exact = isExactFocusSet(strictFocus, focusBankIds, questionCount, committedMarks, committedMarksRange);
    return selectInRangeFromPool(
      questions,
      committedMarks,
      committedStyle,
      committedSource,
      committedDifficulty,
      committedMarksRange,
      committedCount,
      exact ? undefined : seenQuestionIds,
      exact ? undefined : rotationOffset,
      // MLT-MUTE-2: the full-pool route keeps the engine draw's matching rows at the head.
      exact ? undefined : poolHeadSize,
      exact ? undefined : poolHintTiers,
      exact ? undefined : seenRank,
    );
  }, [restoredActive, questions, poolHeadSize, poolHintTiers, isBuilt, committedMarks, committedStyle, committedSource, committedDifficulty, committedMarksRange, committedCount, seenQuestionIds, seenRank, rotationOffset, strictFocus, focusBankIds, questionCount]);

  const filteredQuestions = committedPoolSelection.displayed;

  // QP-CONCEPT-2 (F2) — a concept set short of on-concept / related rows is topped up from the same
  // chapter; say so after the last on-concept row instead of padding silently under "Practising X".
  const conceptEnd = useMemo(() => {
    if (!poolHintTiers || filteredQuestions.length === 0) return undefined;
    const shown = conceptRowsShown(filteredQuestions, poolHintTiers);
    if (shown >= filteredQuestions.length) return undefined;
    // A Tutor / Topic Hub entry names its concept in `focus`; an HPQ entry's label is the HPQ file's own
    // wording, so the note names the concept the questions actually come from (QP-CONCEPT-3).
    const concept = conceptFocusLabel || poolHintConcept || subtopicHint || "this concept";
    return { after: shown, text: conceptEndNote(concept, shown) };
  }, [poolHintTiers, poolHintConcept, filteredQuestions, conceptFocusLabel, subtopicHint]);

  // FILTER-FIX-1 (owner ruling): picking HOTS no longer forces Hard (and leaving it no longer
  // resets difficulty). GUIDE-FILTER-1 (owner ruling 23 Oct): HOTS is higher-order at Medium /
  // Hard, so under HOTS the Easy chip greys out by its real count (practiceFilters.isHotsRow).
  const handleSetStyle = useCallback((v: string) => {
    setPendingStyle(v);
  }, []);

  const handleClearFilters = useCallback(() => {
    setPendingMarks("all");
    setPendingStyle("all");
    setPendingSource("all");
    setPendingDifficulty("all");
    // Widen out of the pre-applied concept band too (PR-E1 amendment): "Clear
    // filters" must let the student escape the starting range, not just the buckets.
    setPendingMarksRange(null);
    setQuestionCount(10);
  }, []);

  const handleEditFilters = useCallback(() => {
    setIsBuilt(false);
    resetAppScroll(); // SCROLL-TOP-1 — the filter drawer is at the top; the student clicked from the toolbar/foot
    setDroppedFilterLine(null); // GUIDE-FILTER-1: the student now picks the filters themselves.
    // "Edit filters" always opens the FULL advanced filter (pre-filled from committed),
    // never the preset picker — even for a set that was built from a preset. The student
    // is refining a concrete set, so the five-dimension filter is the right surface.
    setEntryMode("custom");
    setPendingMarks(committedMarks);
    setPendingStyle(committedStyle);
    setPendingSource(committedSource);
    setPendingDifficulty(committedDifficulty);
    setPendingMarksRange(committedMarksRange);
    setQuestionCount(committedCount);
  }, [committedMarks, committedStyle, committedSource, committedDifficulty, committedMarksRange, committedCount]);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [isWhyPanelOpen, setIsWhyPanelOpen] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  // MLT-MUTE-2 — a build has FINISHED (not merely "not loading": isLoading is false on the first
  // render, before the build effect starts). Gates the set-size count the page states.
  const [buildSettled, setBuildSettled] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  // The built set is on screen as it really is: what the page states as its size is then the
  // rows in it (practiceSetSizeCount). `displayedSetSize` is what every "N questions" reads.
  const setSettled = isBuilt && buildSettled && !isLoading && !error;
  const displayedSetSize = practiceSetSizeCount(setSettled, committedCount, filteredQuestions.length);
  // MOMENTS-1 — the set failed to load: Retry re-runs the load (EVERYONE, both arms — a bug fix:
  // there was no way to try again but a reload). `loadRetry` is a dependency of the build effect;
  // `loadConnectionDropped` = the failure was the bank chunk not arriving or the 15 s timeout
  // (the only failures Ziggy may call "the connection dropped").
  const [loadRetry, setLoadRetry] = useState(0);
  const [loadConnectionDropped, setLoadConnectionDropped] = useState(false);
  const [bankRetrying, setBankRetrying] = useState(false);
  // MOMENTS-1 M3 — the FIRST MCQ tap of the set on screen (display only; grading is the card's,
  // unchanged). Cleared with the results on every rebuild / refresh / filter change (review M1).
  // `qpM3Asked`: Byte's "tap the answer" has been answered once on this mount, so it never re-asks.
  const [qpFirstTap, setQpFirstTap] = useState<null | { id: string; result: "correct" | "wrong" }>(null);
  const [qpM3Asked, setQpM3Asked] = useState(false);

  const [expandedAnswers, setExpandedAnswers] = useState<
    Record<string, boolean>
  >({});
  const [regenerationKey, setRegenerationKey] = useState<number>(0);
  const previousQuestionKeys = useRef<Set<string>>(new Set());
  const [mcqSelections, setMcqSelections] = useState<Record<string, number>>({});
  const [mcqResults, setMcqResults] = useState<Record<string, "correct" | "wrong">>({});
  // The graded payload per question, lifted from SolutionChecker via onGraded. Read
  // ONLY to assemble the (non-counting) session record at finish — SolutionChecker's
  // own recordAttempt/recordMistake sinks are the counting path and are untouched.
  const [gradedResults, setGradedResults] = useState<Record<string, CheckSolutionResponse>>({});
  /* ══ WIRE-2 · COLLECT-AND-BATCH STATE ═══════════════════════════════
     The working the student saves as they go, keyed by bank question id. ★ NOTHING here
     is graded: saving costs one setState and no network. The ONE paid call happens once,
     when the student confirms on the finish screen. */
  const [savedAnswers, setSavedAnswers] = useState<Record<string, SolutionCheckerSavedWorking>>({});
  /** The result of THE one batched call. Null until the student confirms. */
  const [batchResult, setBatchResult] = useState<QuickPracticeBatchResult | null>(null);
  // QP-MISSING-PAGE-1 (DURABLE-CI-1) — "Upload the missing page" on a graded set: the dialog, its state, and a revision that makes
  // the set's record effect re-write the SAME record with the merged answers.
  const [qpMissingOpen, setQpMissingOpen] = useState(false);
  const [qpMissingBusy, setQpMissingBusy] = useState(false);
  const [qpMissingError, setQpMissingError] = useState<string | null>(null);
  const [qpMissingRev, setQpMissingRev] = useState(0);
  /** The box's listed rows as the scorecard last showed them: the bank question ids, and the box's own lines. */
  const qpMissingListRef = useRef<{ ids: string[]; lines: string[] }>({ ids: [], lines: [] });
  // REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — the questions of THIS set the student gave up with "I didn't answer this —
  // show the answer" (question id -> the answer shown), keyed by the set so a fresh set starts with none.
  const [qpRevealed, setQpRevealed] = useState<{ key: string; byId: Record<string, RevealedModel | null> }>({ key: "", byId: {} });
  const [qpRevealBusy, setQpRevealBusy] = useState(false);
  const [qpRevealError, setQpRevealError] = useState<string | null>(null);
  const [batchGrading, setBatchGrading] = useState<boolean>(false);
  /** GRADE-RESULT-COPY-1 - the batch call's transport stage; only a retry changes the button text. */
  const [batchStage, setBatchStage] = useState<GradingStage | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  /* QP-WORKING-AFTER-1 (owner design, 23 Oct 22:48 IST) — each answer box's UNSAVED draft (typed or
     attached, never saved), and the Finish gate: open while a Finish tap waits on written questions
     with no saved working (null otherwise). */
  const draftAnswersRef = useRef<Record<string, SolutionCheckerSavedWorking>>({});
  const [finishGate, setFinishGate] = useState<FinishGateItem[] | null>(null);
  /* QP-NO-REVIEW-GRADE-1 (owner ruling 23 Oct 22:48: "after the final scorecard, working isn't
     graded") — the saved working exactly as it stood at the FIRST Finish. Working saved after the
     scorecard (review mode) is kept as the student's notes and never sent for grading; a pre-Finish
     answer replaced in review is still graded as it stood at Finish. */
  const [workingAtFinish, setWorkingAtFinish] = useState<Record<string, SolutionCheckerSavedWorking>>({});
  // J2 — the batch's background grade (only used when the batch has MORE than one question).
  const qpJob = useGradingJob();
  const qpJobStore = useMemo(() => quickPracticeJobStore(), []);
  const qpLastLimitRef = useRef<number | null>(null);
  /** ★★ §4b — the 402, reaching the student. GATE-2's sheet, never a red error box: a
   *  locked feature is not a fault they committed. */
  const [premiumBlock, setPremiumBlock] = useState<{ feature: string; trialEndedAt: string | null } | null>(null);
  /** ★ AUTH-GATE-MOVE-1 · the signed-out student at the grade boundary. A SIBLING of
   *  `premiumBlock`, never the same state: one needs an upgrade, the other needs the door
   *  and may be fully entitled once through it. */
  const [signInToGrade, setSignInToGrade] = useState(false);
  // TUTOR-FIX-2 T12 — the signed-out scorecard's tutor tap: the sign-up prompt's target and the
  // one-shot it stores ONLY if the visitor chooses Sign up. Null = no prompt.
  const [signupAsk, setSignupAsk] = useState<
    { to: string; q: string; qNumber: number; pick: string | null } | null
  >(null);
  /** ★ QP-GUEST-SIGNIN-1 · a signed-out student who answered only MCQs reaches the scorecard
   *  and, before this, was never asked to sign in (663 CBQ ad clicks, 0 sign-ups). A
   *  non-blocking card under the score asks once per set; "Not now" hides it for THIS set
   *  (keyed on `freshSetNonce`, so a fresh set may ask again). After a same-tab sign-in the
   *  set's score is shown once from a tab-scoped note (guestScoreStash) — nothing saved. */
  const isGuest = !authUserForJourney?.uid || !!authUserForJourney?.isLocalSession;
  const [guestCardDismissedForSet, setGuestCardDismissedForSet] = useState<number | null>(null);
  const [restoredGuestScore, setRestoredGuestScore] = useState<GuestScore | null>(null);
  const guestScoreCheckedRef = useRef(false);
  useEffect(() => {
    if (isGuest || guestScoreCheckedRef.current) return;
    guestScoreCheckedRef.current = true;
    setRestoredGuestScore(takeGuestScore(`${location.pathname}${location.search}`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGuest]);
  /** FAIR-USE-UI-1 - fair limits on the batched grade (dark unless enforced). */
  const fairUse = useFairUse("checks", !!authUserForJourney?.uid && !authUserForJourney?.isLocalSession);
  /** MI-HOME-SYNC (B) — the "My weak areas" preset is LIVE from Me's concept rows for this
   *  subject (Me's window and gates, services/meHomeSummary). Read only while the preset picker
   *  is on screen, for a real signed-in account, never inside the Tutor overlay; the read is the
   *  paper-scoped progress read only (no mistake history, no Tutor), memoised and shared with
   *  the desktop sidebar's read of the same paper. No grading or recording path is touched. */
  const presetEntryVisible = !overlay && shouldShowPresetEntry(isBuilt, arrivedTargeted, entryMode);
  const weakAreasRows = useMeConceptRows(
    presetEntryVisible && !isGuest ? authUserForJourney?.uid ?? null : null,
    subjectKey,
    Number(mistakeLogsHydratedForQp) || 0,
  );
  // WEAK-AREA-DIRECT — the card opens the top concept's own set (Me's builder); Back returns here.
  // QP-CARDS-1 — on a one-chapter page it is that chapter's top concept; when every named concept
  // is in another chapter the card says so (and offers that chapter) rather than leaving silently.
  const weakAreasCard: WeakAreasCard = weakAreasCardFrom(!isGuest, weakAreasRows.rows, {
    paper: subjectKey,
    returnTo: location.pathname + location.search,
    chapter: isMultiTopic ? null : topicParam,
  });
  /** UI2 - R, while the student is being asked "we'll mark the first R". */
  const [fairUseConfirm, setFairUseConfirm] = useState<number | null>(null);
  // Which session identity has already been written. A one-shot latch: the scorecard
  // re-renders, and `allDone` can raise it without any click, so without this the
  // write would fire on every render.
  const recordedSessionRef = useRef<string | null>(null);
  const [practiceSolutionData, setPracticeSolutionData] = useState<Record<string, StepSolutionResponse>>({});
  const [practiceSolutionLoading, setPracticeSolutionLoading] = useState<Record<string, boolean>>({});
  const [practiceSolutionError, setPracticeSolutionError] = useState<Record<string, string | undefined>>({});


// RETIREMENT PR-2: the Practice mentor drawer (Solve With Me / Board Steps) is
// deleted - it was mounted but unreachable (its only trigger prop was received as
// an unused `_onOpenMentorBoard`), and the ?journeyMentor= auto-open had no producer.


  const canonicalTopicKey = useMemo(() => {
  const explicitFromState = navState.topicKey;
  return resolveCanonicalTopicKey({
    subjectKey: String(subjectKey).toLowerCase(),
    topicParam,
    topicKey: topicKeyParam || explicitFromState || null,
  });
}, [subjectKey, topicParam, topicKeyParam, navState]);

  // Load the seen-set for THIS topic: the local blob first (synchronous, offline-safe,
  // and it already carries answers from this very visit), then the durable cloud
  // subcollection unioned on top for cross-device. There is no hydration path from
  // cloud → localStorage, so without the cloud read a student who practises on their
  // phone would see the same set again on their laptop.
  // Honest degradation: a failed/absent cloud read just leaves the set smaller, which
  // biases the draw less well — it never produces a wrong or fabricated question.
  // FRESH-SET-QP — the chapter(s) this set draws from: the freshness index (served + answered) is
  // read and written per chapter. Multi-topic: every chosen chapter; single: the one chapter.
  const freshTopics = useMemo(
    () =>
      (isMultiTopic ? multiTopics.map((t) => t.canonicalSlug) : [canonicalTopicKey || topicParam]).filter(Boolean),
    [isMultiTopic, multiTopics, canonicalTopicKey, topicParam],
  );
  const freshUid = authUserForJourney?.uid ?? null;
  const freshLocal = !!authUserForJourney?.isLocalSession;

  /** The DEVICE part of the freshness index for these chapters: served history + answered attempts.
   *  `before` excludes this visit's own records (see the `freshness` state). Synchronous. */
  const deviceFreshness = useCallback(
    (before?: number): FreshnessIndex => {
      const attempts = getAttempts();
      const answered = new Map<string, number>();
      let served: ReturnType<typeof readServedDevice> = [];
      for (const t of freshTopics) {
        for (const [id, at] of buildAnsweredAt(attempts, t)) answered.set(id, Math.max(answered.get(id) ?? 0, at));
        served = mergeServedEntries(served, readServedDevice(freshUid, t));
      }
      return freshnessFrom(served, answered, before);
    },
    [freshTopics, freshUid],
  );

  // Load the freshness index for THIS topic: the device copy first (synchronous, offline-safe), then
  // the durable cloud copies unioned on top for cross-device (the attempts subcollection and the
  // served history, which is also merged back into the device copy). There is no other hydration
  // path from cloud → device, so without the cloud read a student who practises on their phone would
  // see the same set again on their laptop.
  // Honest degradation: a failed/absent cloud read just leaves the index smaller, which biases the
  // draw less well — it never produces a wrong or fabricated question.
  // Records from THIS visit are excluded (`sessionStartedAt`): the set on screen must not reorder
  // when this effect re-runs (e.g. auth resolving after the set was built and recorded).
  /** The in-flight cloud read of the freshness index (null when there is no cloud for this student). */
  const cloudFreshnessRef = useRef<Promise<FreshnessIndex> | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (freshTopics.length === 0) return;
    setFreshness((prev) => mergeFreshness(prev, deviceFreshness(sessionStartedAt)));
    if (!freshUid || freshLocal) {
      cloudFreshnessRef.current = null;
      return;
    }
    const cloudRead = Promise.all([
      getAttemptsFromCloud(freshUid).catch(() => []),
      Promise.all(
        freshTopics.map((t) =>
          syncServedFromCloud({ uid: freshUid, isLocalSession: freshLocal, chapter: t }).catch(() => []),
        ),
      ),
    ])
      .then(([cloudAttempts, servedLists]): FreshnessIndex => {
        const answered = new Map<string, number>();
        for (const t of freshTopics) {
          for (const [id, at] of buildAnsweredAt(cloudAttempts, t)) answered.set(id, Math.max(answered.get(id) ?? 0, at));
        }
        const fromCloud = freshnessFrom(mergeServedEntries(...servedLists), answered, sessionStartedAt);
        if (!cancelled) setFreshness((local) => mergeFreshness(local, fromCloud));
        return fromCloud;
      })
      .catch(() => EMPTY_FRESHNESS /* honest degrade: keep the device-local index */);
    // #1330 review (cold device): the build waits for this, bounded, before its first draw.
    cloudFreshnessRef.current = cloudRead;
    return () => {
      cancelled = true;
    };
  }, [freshTopics, freshUid, freshLocal, deviceFreshness, sessionStartedAt]);

  // The ids of the set most recently ON SCREEN (settled). Kept after "Edit filters" / "Back to quick
  // practice" hide it, so the next build can still move past it.
  const lastShownRef = useRef<string[]>([]);
  /** FRESH-SET-QP — every rebuild folds the set the student just had (served now) and every answer
   *  so far (the device attempts, this visit included) into the index, so the next draw moves past
   *  them. Called from `regenerateQuestions` — the one funnel of every rebuild trigger. */
  const foldShownIntoFreshness = useCallback(() => {
    const shown = lastShownRef.current;
    const now = Date.now();
    const device = deviceFreshness();
    setFreshness((prev) => {
      const served = new Map(prev.served);
      for (const id of shown) served.set(id, Math.max(served.get(id) ?? 0, now));
      return mergeFreshness({ served, answered: prev.answered }, { served: new Map(), answered: device.answered });
    });
  }, [deviceFreshness]);

  // FRESH-SET-QP — record every settled set as SERVED, per chapter (device + the signed-in student's
  // own cloud mirror). Recorded once per distinct set. It does NOT touch the in-memory index (the set
  // on screen must not reorder); the next visit reads it, and this visit folds it in on a rebuild.
  const recordedServedRef = useRef<string>("");
  useEffect(() => {
    if (!setSettled || filteredQuestions.length === 0) return;
    const ids = filteredQuestions.map((q) => String(q.id));
    lastShownRef.current = ids;
    const sig = ids.join("|");
    if (recordedServedRef.current === sig) return;
    recordedServedRef.current = sig;
    // TUTOR-Q-1 — a set restored after the tutor was recorded as served when it was first built.
    if (restoredActive) return;
    const at = Date.now();
    const byChapter = new Map<string, string[]>();
    if (freshTopics.length === 1) {
      byChapter.set(freshTopics[0], ids);
    } else {
      const known = new Set(freshTopics.map((t) => resolveCanonicalSlug(t)));
      for (const q of filteredQuestions) {
        const slug = resolveCanonicalSlug(String(q.topicKey || ""));
        const chapter = known.has(slug) ? freshTopics.find((t) => resolveCanonicalSlug(t) === slug) : undefined;
        if (!chapter) continue;
        byChapter.set(chapter, [...(byChapter.get(chapter) ?? []), String(q.id)]);
      }
    }
    for (const [chapter, chIds] of byChapter) {
      recordServed({ uid: freshUid, isLocalSession: freshLocal, chapter, ids: chIds, at });
    }
  }, [setSettled, filteredQuestions, freshTopics, freshUid, freshLocal, restoredActive]);

  // TUTOR-Q-1 — after a restore, bring the question the student was on into view once it has rendered.
  useEffect(() => {
    if (!restoreScrollId || !setSettled || restoreScrolledRef.current) return;
    restoreScrolledRef.current = true; // once
    const target = restoreScrollId;
    window.requestAnimationFrame(() => {
      const card = Array.from(document.querySelectorAll<HTMLElement>("[data-question-id]")).find(
        (el) => el.getAttribute("data-question-id") === target,
      );
      if (card && typeof card.scrollIntoView === "function") card.scrollIntoView({ block: "center" });
    });
  }, [restoreScrollId, setSettled]);

  // ── Hand a question's concept to the TUTOR (2026-07-15) ────────────────────
  // Replaces QP's own ConceptTeachDrawer mount ("Revise this topic") and the inline
  // VisualExplainer ("Visual help") — both duplicated the Topic Hub, and teaching is
  // the Tutor's surface, not Quick Practice's. ConceptTeachDrawer itself is untouched
  // and still mounted by Topic Hub, ConceptSpine, TutorPage and the notes modals.
  //
  // Uses the return-ticket convention: `returnTo` carries the student back to THIS
  // exact set (same filters, same URL), so leaving to ask is never a dead end. The
  // tutor already threads `concept` into its opener, so it starts knowing what they
  // were working on. OFFER-NEVER-AUTO — this only ever fires on the student's tap.
  //
  //
  // TUTOR-Q-1 — the tutor now opens ON THIS QUESTION, and back returns to THIS SET.
  //  · `questionId` rides the URL as `q` (an id, never text). The question's number, the option the
  //    student picked (text) and whether the card marked it right go in a this-tab one-shot the tutor
  //    reads once (tutor/practiceTutorAsk.ts). Their typed working is never in it.
  //  · a return snapshot (lib/practice/practiceReturnSnapshot.ts) lets the page rebuild this exact set
  //    when the student comes back to this URL. Not saved once the session is finished / in review /
  //    batch-graded: that state cannot be rebuilt here, so a return there is a fresh set as before.
  const askTutorAboutQuestion = useCallback((q: PracticeQuestion) => {
    const here = location.pathname + location.search;
    const qId = String(q.id);
    const ids = filteredQuestions.map((row) => String(row.id));
    const at = ids.indexOf(qId);
    const opts = Array.isArray(q.options) ? q.options.map(String) : [];
    const picked = mcqSelections[qId];
    const verdict = mcqResults[qId];
    stashPracticeTutorAsk({
      q: qId,
      owner: practiceOwnerTag(authUserForJourney?.uid),
      qNumber: at >= 0 ? at + 1 : null,
      pick: typeof picked === "number" && opts[picked] ? opts[picked] : null,
      correct: verdict === "correct" ? true : verdict === "wrong" ? false : null,
    });
    if (!reviewMode && !sessionFinished && !batchResult && ids.length > 0) {
      const working: Record<string, { textAnswer: string }> = {};
      for (const [id, w] of Object.entries(savedAnswers)) {
        if (w.kind === "typed" && w.textAnswer && w.textAnswer.trim()) working[id] = { textAnswer: w.textAnswer };
      }
      const openWithSteps = ids.filter((id) => expandedAnswers[id] && practiceSolutionData[id]);
      savePracticeReturn({
        url: here,
        at: Date.now(),
        owner: practiceOwnerTag(authUserForJourney?.uid),
        startHereGraded: startHereGradedRef.current,
        startedAt: sessionIdentityAt,
        scorecardDismissed,
        ids,
        filters: {
          marks: committedMarks,
          style: committedStyle,
          source: committedSource,
          difficulty: committedDifficulty,
          engineDifficulty: difficulty,
          count: committedCount,
          range: committedMarksRange ? { min: committedMarksRange.min, max: committedMarksRange.max } : null,
        },
        picks: mcqSelections,
        results: mcqResults,
        open: openWithSteps,
        solutions: Object.fromEntries(openWithSteps.map((id) => [id, practiceSolutionData[id]])),
        active: qId,
        working,
      });
    } else {
      clearPracticeReturn(); // an older snapshot must not resurrect a stale set
    }
    navigate(
      buildTutorPath({
        subject: subjectKey,
        topicKey: q.topicKey || canonicalTopicKey || topicParam,
        grade: String(grade),
        concept: q.subtopic || conceptFocusLabel || undefined,
        questionId: qId,
        source: "practice",
        returnTo: here,
      }),
    );
  }, [
    navigate, location.pathname, location.search, subjectKey, canonicalTopicKey, topicParam, grade, conceptFocusLabel,
    filteredQuestions, mcqSelections, mcqResults, reviewMode, sessionFinished, batchResult, savedAnswers, expandedAnswers,
    practiceSolutionData, committedMarks, committedStyle, committedSource, committedDifficulty, difficulty, committedCount,
    committedMarksRange, sessionIdentityAt, scorecardDismissed, authUserForJourney?.uid,
  ]);

  const strategyTopicSeed = useMemo(() => {
    const explicitFromState = navState.topicKey;
    return canonicalTopicKey || topicKeyParam || explicitFromState || topicParam || "";
  }, [canonicalTopicKey, topicKeyParam, navState, topicParam]);
  // CLEANUP-2 (C3): loaded on demand, and only when the flag is on (see the type above).
  const [strategyResolver, setStrategyResolver] = useState<StrategyResolver | null>(null);
  useEffect(() => {
    if (!QTYPE_FIRST_TRIG) return;
    let cancelled = false;
    import("../services/questionTypeFirstResolver")
      .then((mod) => {
        if (!cancelled) setStrategyResolver(mod);
      })
      .catch(() => {
        // A failed chunk load leaves the panel hidden: the page renders as with the flag off.
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const strategyCanonicalTopicKey = useMemo(
    () => (strategyResolver ? strategyResolver.resolveCanonicalTopicForStrategy(strategyTopicSeed) : ""),
    [strategyResolver, strategyTopicSeed]
  );
  const isWhyThisQuestionEnabled =
    QTYPE_FIRST_TRIG &&
    strategyResolver !== null &&
    strategyResolver.isStrategyEnabledForTopic(strategyCanonicalTopicKey);
  const strategyPack = useMemo(() => {
    if (!isWhyThisQuestionEnabled || !strategyResolver) return null;
    return strategyResolver.getStrategyPackForTopic(strategyCanonicalTopicKey);
  }, [isWhyThisQuestionEnabled, strategyResolver, strategyCanonicalTopicKey]);

  const getQuestionStrategyDetails = useCallback(
    (question: PracticeQuestion | null): QuestionStrategyDetails | null => {
      if (!isWhyThisQuestionEnabled || !strategyResolver || !strategyPack || !question) return null;
      const meta = strategyResolver.getQuestionMeta(String(question.id), strategyCanonicalTopicKey);
      if (!meta) return null;
      const loSet = new Set(meta.loIds || []);
      const learningObjects = strategyPack.learningObjects.filter((lo) => loSet.has(lo.loId));
      const mistakes: string[] = [];
      if (Array.isArray(meta.mistakeTags)) {
        mistakes.push(...meta.mistakeTags.map((m) => String(m).trim()).filter(Boolean));
      }
      for (const lo of learningObjects) {
        if (!Array.isArray(lo.commonMistakes)) continue;
        mistakes.push(...lo.commonMistakes.map((m) => String(m).trim()).filter(Boolean));
      }
      const commonMistakes = Array.from(new Set(mistakes)).slice(0, 3);
      const boardWritingTip =
        learningObjects
          .map((lo) => String(lo.boardWritingTip || "").trim())
          .find(Boolean) || "";
      return {
        meta,
        learningObjects,
        commonMistakes,
        boardWritingTip,
      };
    },
    [isWhyThisQuestionEnabled, strategyResolver, strategyPack, strategyCanonicalTopicKey]
  );

  // Two topic identifiers are used:
  // - topicLabel: display name used by the canonical bank (e.g., "Real Numbers")
  // - packTopicKey: snake_case key used by Prompt-D packs (e.g., "real_numbers")
  const topicLabel = useMemo(() => {
    if (canonicalTopicKey && canonicalTopicKey.toLowerCase() !== "generic") {
      return resolveTopicDisplayName(subjectKey, canonicalTopicKey);
    }
    if (!topicParam || topicParam.toLowerCase() === "generic") return topicParam;
    return resolveTopicDisplayName(subjectKey, canonicalTopicKey || topicParam);
  }, [subjectKey, canonicalTopicKey, topicParam]);

  // ── Competency preset availability (§2.4 anti-fabrication) ─────────────────
  // Runtime-authoritative check for REAL case-based (Section E) bank questions on this
  // topic, drawn the SAME honest way as the "N available" hint: buildPracticeQuestionsFromEngine
  // returns only real bank rows and yields [] when the section is empty (generatePracticeSet
  // hard-returns [] on zero candidates and its top-up draws only from the already
  // Section-E-filtered pool — no fabrication, no cross-section fill). >=1 => Competency is
  // live; 0 => the card renders gated ("coming soon for this chapter"). Never source-scanned.
  // Multi-topic: competency is live if ANY chosen topic has real Section-E competency
  // questions (the merged pool can draw them from any topic — anti-fabrication holds per
  // topic). Single-topic: the one topic, exactly as before.
  // BANK-SPLIT-1 PR-2 (L4): Practice reads the chosen topic's chapter(s) from the
  // per-chapter cache. These are the exact keys every engine call below passes as its
  // topic. The two render-time previews wait for `bank.ready`; the build effect awaits
  // ensureBankChapters itself, before it draws.
  const bankTopicKeys = useMemo(
    () => (isMultiTopic ? multiTopics.map((t) => t.label) : [topicLabel]),
    [isMultiTopic, multiTopics, topicLabel],
  );
  const bankLoaded = useBankChapters(bankTopicKeys);
  // SPEED-HUB-2: the render-time reads below wait until the chapter's first-use prediction
  // scoring has run in slices (usePredictionWarm) — the same loading card, no ~0.5 s freeze.
  const bankWarm = usePredictionWarm(bankTopicKeys, bankLoaded.ready);
  const bank = { ready: bankLoaded.ready && bankWarm, error: bankLoaded.error };
  // SPEED-HUB-2 (#1592 review) — the build GATE. The build effect below runs only while it is open.
  // It opens one commit AFTER readiness is first seen (or at once when the chapter is ready at
  // mount, as on trunk), so every effect keyed on readiness — the dropped-filter and `built=1`
  // clean-ups, the CBQ auto-build — has run and its state has been applied before the build reads
  // its inputs. That makes "clean-ups first, then exactly one build" a property of React's commit
  // order, not of which promise callback happens to run first.
  // The gate is opened FOR a chapter set: when the chosen chapter(s) change inside one mount, it
  // closes in that same render (never a commit late), and reopens once the new set is ready.
  const bankGateWanted = bank.ready || !!bank.error;
  const bankGateKey = bankTopicKeys.join("\u0001");
  const [buildGateOpenFor, setBuildGateOpenFor] = useState<string | null>(bankGateWanted ? bankGateKey : null);
  useEffect(() => {
    setBuildGateOpenFor(bankGateWanted ? bankGateKey : null);
  }, [bankGateWanted, bankGateKey]);
  const buildGateOpen = bankGateWanted && buildGateOpenFor === bankGateKey;
  // MOMENTS-1 — Retry when the chapter chunk failed: load it again; on success the hook reads it
  // from the cache on this re-render and the build runs again.
  const retryBankLoad = () => {
    if (bankRetrying) return;
    setBankRetrying(true);
    ensureBankChapters(bankTopicKeys).then(
      () => {
        setBankRetrying(false);
        setLoadRetry((n) => n + 1);
      },
      () => setBankRetrying(false),
    );
  };

  // CBQ-1 PR-1: live iff ANY chosen topic has >= 1 CBQ of ANY mark value (`isCbq`, the one
  // classifier), read from the SAME pool a CBQ set is served from (buildCbqPracticePool).
  // It replaced a Section-E draw kept through marks "4" / style "case" (4-mark only).
  const competencyAvailable = useMemo(() => {
    if (!bank.ready) return false;
    const labels = isMultiTopic ? multiTopics.map((t) => t.label) : [topicLabel];
    for (const label of labels) {
      if (!label || label.toLowerCase() === "generic") continue;
      if (buildCbqPracticePool({ subjectKey, topicKey: label }).length > 0) return true;
    }
    return false;
  }, [subjectKey, topicLabel, isMultiTopic, multiTopics, bank.ready]);

  useEffect(() => {
    const slug = canonicalTopicKey || topicParam;
    if (slug && slug.toLowerCase() !== "generic") {
      recordDetour(slug, topicLabel || slug, authUserForJourney?.uid);
    }
  }, [canonicalTopicKey, topicParam, topicLabel, authUserForJourney?.uid]);

const packTopicKey = useMemo(() => {
  const explicitFromState = navState.topicKey;
  return resolvePracticePackKey({
    subjectKey,
    topicParam,
    explicitTopicKey: topicKeyParam || explicitFromState || null,
  });
}, [subjectKey, topicParam, topicKeyParam, navState]);

  // Availability hint ("N available").
  //
  // POST-BUILD (single-pool unification, PR-E1 final-bug fix): once a set is
  // built/served, the hint MUST reflect the SAME realized pool the display
  // filters (`questions`), not a separate engine draw. Reporting a fresh
  // 200-draw count here was the root cause of the two-pool divergence — the
  // separate draw landed more in-range matches than the (smaller, independent)
  // display draw, so the hint promised e.g. 10 while the display showed 5–6.
  // Now post-build the hint === `committedPoolSelection.available` (matches in
  // THIS pool), so the hint can never exceed what the display delivers, and a
  // narrow in-range band reliably fills to committedCount when the pool has
  // enough. The honest thin-bank case is preserved: if the realized pool truly
  // has fewer than committedCount in-range, `available` IS that real number.
  //
  // PRE-BUILD: there is no realized pool yet, so keep the deep candidate-pool
  // preview over the PENDING filters (live "N available" as the student tunes
  // filters on the builder, before the first Build).
  const preBuildAvailableCount = useMemo(() => {
    if (!bank.ready) return 0;
    // ⚠ DELIBERATELY NO `seenQuestionIds` HERE — do not "complete" this call by adding it.
    // "N available" is a faithful count of the POOL, not of what is left FOR YOU. Passing
    // the seen-set would make the number FALL as the student practises ("42 available" →
    // "31 available" for the same unchanged bank), which reads as the bank shrinking and
    // is a broken product promise. The seen-set belongs on the two SET-BUILDING fetches
    // only. Pinned by a test.
    // Multi-topic: SUM the honest per-topic availability (the merged pool spans them all);
    // single-topic: the one topic, byte-identical.
    const labels = isMultiTopic ? multiTopics.map((t) => t.label) : [topicLabel];
    return preBuildAvailable(subjectKey, labels, pendingMarks, pendingStyle, pendingSource, pendingDifficulty, pendingMarksRange);
  }, [subjectKey, topicLabel, isMultiTopic, multiTopics, pendingMarks, pendingStyle, pendingSource, pendingDifficulty, pendingMarksRange, bank.ready]);

  const bankAvailableCount = isBuilt
    ? committedPoolSelection.available
    : preBuildAvailableCount;

  // FILTER-FIX-1 (owner ruling) — chip availability is a REAL count over the chosen chapter(s)'
  // full served pool, through the one predicate (practiceFilters.chipCounts). A chip greys out
  // only when that count is 0; the Proof / Derivation chip is hidden when the pool has none.
  // null until the bank is loaded (then nothing is greyed — we do not guess).
  // #1298 review (performance): the served pool is built ONCE per subject + chapter set and cached;
  // a pending-filter change only re-runs the classifier over it. Keyed on the chapter labels as a
  // string so a new-but-equal `multiTopics` array does not rebuild it (Full subject: ~50-75 ms).
  const chipPoolLabelsKey = (isMultiTopic ? multiTopics.map((t) => t.label) : [topicLabel]).join("\u0001");
  const chipServedPool = useMemo<PracticeQuestion[] | null>(() => {
    if (!bank.ready) return null;
    const labels = chipPoolLabelsKey.split("\u0001");
    const pool = labels.flatMap((label) => buildChapterServedPool({ subjectKey, topicKey: label }));
    return pool.length > 0 ? pool : null;
  }, [subjectKey, chipPoolLabelsKey, bank.ready]);
  // FRESH-SET-QP — the honest repeats line. A set holds a repeat only when its scope ran out of
  // never-met questions (the draw orders fresh first); say so, and never call such a set fresh.
  // "You've seen every question here" only when it is TRUE: no never-met question of a repeat's
  // section is left in the set's scope. Otherwise the line says only how many are repeats.
  const repeatsLine = useMemo(() => {
    if (!setSettled || filteredQuestions.length === 0) return null;
    if (restoredActive) return null; // the same set the student was already on, not a new draw of repeats
    if (isExactFocusSet(strictFocus, focusBankIds, questionCount, committedMarks, committedMarksRange)) return null;
    const repeats = filteredQuestions.filter((q) => freshTier(freshness, String(q.id)) > 0);
    if (repeats.length === 0) return null;
    const shown = new Set(filteredQuestions.map((q) => String(q.id)));
    const sections = new Set(repeats.map((q) => inferBoardPatternFromQuestion(q) ?? ""));
    const scope = cbqMode ? questions : chipServedPool ?? questions;
    // The never-met questions of the set's scope that are NOT on screen.
    const unmet = scope.filter(
      (q) =>
        !shown.has(String(q.id)) &&
        freshTier(freshness, String(q.id)) === 0 &&
        questionMatchesFilters(q, committedMarks, committedStyle, committedSource, committedDifficulty, committedMarksRange),
    );
    // #1330 review: "seen every question" only when the WHOLE scope is served; when only the repeats'
    // own sections ran out, say exactly that; anything else, only the count.
    const scopeKind =
      unmet.length === 0
        ? "fully-served"
        : unmet.some((q) => sections.has(inferBoardPatternFromQuestion(q) ?? ""))
          ? "other"
          : "section";
    return repeatsNote(repeats.length, scopeKind, filteredQuestions.length);
  }, [setSettled, restoredActive, filteredQuestions, freshness, strictFocus, focusBankIds, questionCount, committedMarks, committedStyle, committedSource, committedDifficulty, committedMarksRange, cbqMode, questions, chipServedPool]);

  const filterChipCounts = useMemo<ChipCounts | null>(() => {
    if (!chipServedPool || isBuilt) return null;
    return computeChipCounts(chipServedPool, {
      marks: pendingMarks,
      style: pendingStyle,
      source: pendingSource,
      diff: pendingDifficulty,
      range: pendingMarksRange,
    });
  }, [chipServedPool, pendingMarks, pendingStyle, pendingSource, pendingDifficulty, pendingMarksRange, isBuilt]);

  // GUIDE-FILTER-1 (live defect 23 Oct 2026) — a URL / preset Style, Source or Difficulty the chosen
  // chapter(s) hold NONE of (e.g. `?topic=magnetic-effects-of-electric-current&style=proof`: 0
  // proofs, so the panel hides the chip) fell into "0 questions / No questions match" with that chip
  // active. FILTER-FIX-1's reset lived in the filter PANEL only, which a targeted link skips (it
  // auto-builds). Here, once the chapter pool is known, such a row falls back to "all" — committed
  // AND pending — and its URL param is dropped (replace, no history entry). Converges in one pass:
  // "all" is never reset, so there is no loop. An empty COMBINATION is untouched (filters-empty).
  // #1302 review: `presetFallbackPending` (below) holds back the filters-empty state (and Ziggy) for
  // any render that still carries the doomed filter, so there is no one-build flash. This stays a
  // PASSIVE effect on purpose: it must run after the URL-init effect above, which (on mount) writes
  // the URL's style back; a layout effect ran first and was overwritten by it (the reset was lost).
  // #1302 review: the honest line ("No Proof / Derivation questions in this chapter — showing a mixed
  // set."). Derived in RENDER while the doomed filter is still committed, then kept in state once the
  // effect has reset it, so it appears in the same render as the built-set bar (no shift) and stays
  // until the student builds or edits filters themselves.
  const presetFallbackNote = useMemo(() => {
    if (!chipServedPool) return null;
    const c = filtersTheChapterLacks(chipServedPool, { style: committedStyle, source: committedSource, diff: committedDifficulty });
    // #1302 re-review: the line must be true for the set actually built — "a mixed set" only when
    // nothing else narrows it (marks, a concept band or focus, a kept style / source / level).
    const othersApply =
      committedMarks !== "all" ||
      committedMarksRange !== null ||
      Boolean(subtopicHint || conceptFocusLabel) ||
      Boolean(strictFocus && focusBankIds && focusBankIds.length > 0) ||
      (!c.style && committedStyle !== "all") ||
      (!c.source && committedSource !== "all") ||
      (!c.diff && committedDifficulty !== "all");
    return droppedFilterNote(
      [
        ...(c.style ? [{ row: "style" as const, label: filterOptionLabel(STYLE_OPTIONS, committedStyle) }] : []),
        ...(c.source ? [{ row: "source" as const, label: filterOptionLabel(SOURCE_OPTIONS, committedSource) }] : []),
        ...(c.diff ? [{ row: "diff" as const, label: filterOptionLabel(DIFFICULTY_OPTIONS, committedDifficulty) }] : []),
      ],
      { multiChapter: isMultiTopic, othersApply },
    );
  }, [chipServedPool, committedStyle, committedSource, committedDifficulty, committedMarks, committedMarksRange, subtopicHint, conceptFocusLabel, strictFocus, focusBankIds, isMultiTopic]);
  const presetFallbackPending = presetFallbackNote !== null;
  const shownDroppedFilterLine = presetFallbackNote ?? droppedFilterLine;
  useEffect(() => {
    if (!chipServedPool) return;
    if (presetFallbackNote) setDroppedFilterLine(presetFallbackNote);
    const c = filtersTheChapterLacks(chipServedPool, { style: committedStyle, source: committedSource, diff: committedDifficulty });
    const p = filtersTheChapterLacks(chipServedPool, { style: pendingStyle, source: pendingSource, diff: pendingDifficulty });
    if (c.style) setCommittedStyle("all");
    if (c.source) setCommittedSource("all");
    if (c.diff) {
      setCommittedDifficulty("all");
      // #1302 review: a Weak Area / nav difficulty preset also drives the ENGINE draw (`difficulty`);
      // left behind, the engine would keep drawing that level. Reset both together.
      setDifficulty("All");
    }
    if (p.style) setPendingStyle("all");
    if (p.source) setPendingSource("all");
    if (p.diff) setPendingDifficulty("all");
    if (!(c.style || c.source || c.diff)) return;
    const next = new URLSearchParams(location.search);
    const drop = [
      ...(c.style ? ["style", "questionType"] : []),
      ...(c.source ? ["pyq"] : []),
      ...(c.diff ? ["diff", "difficulty"] : []),
    ];
    // `source` is only a FILTER when it holds a filter value (`source=practice` is an origin tag).
    if (c.source && ["pyq", "ncert", "others"].includes(next.get("source") ?? "")) drop.push("source");
    const present = drop.filter((k) => next.has(k));
    if (present.length === 0) return;
    for (const k of present) next.delete(k);
    // The route element is keyed per ARRIVAL (PracticePageRoute), so dropping a param would REMOUNT
    // the page (a second build, and this fallback's line lost). The clean-up is not a new arrival:
    // hold THIS mount's route key in the history state so the page stays mounted.
    const prev = location.state && typeof location.state === "object" ? (location.state as Record<string, unknown>) : {};
    const heldKey = arrivalKey ?? practiceArrivalKey(location.search);
    setSearchParams(next, { replace: true, state: { ...prev, [QP_ARRIVAL_KEY_STATE]: heldKey } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chipServedPool, committedStyle, committedSource, committedDifficulty, pendingStyle, pendingSource, pendingDifficulty]);

  useEffect(() => {
    if (filteredQuestions.length === 0) {
      if (activeQuestionId !== null) setActiveQuestionId(null);
      return;
    }
    if (
      activeQuestionId &&
      filteredQuestions.some((q) => String(q.id) === String(activeQuestionId))
    ) {
      return;
    }
    setActiveQuestionId(String(filteredQuestions[0].id));
  }, [filteredQuestions, activeQuestionId]);

  useEffect(() => {
    // SPEED-HUB-2 (#1592 review) — the build waits for the build gate (see `buildGateOpen`): the
    // chapter loaded AND scored (bank.ready, usePredictionWarm), and the readiness effects already
    // applied. It never awaits the warm-up itself, so no promise ordering is involved. A chunk
    // that failed to load (bank.error) opens the gate too: the build then reports the failure
    // exactly as before. Until then the page shows its loading state, as trunk's build did.
    if (!buildGateOpen) {
      setIsLoading(true);
      setBuildSettled(false);
      return;
    }

    // PR-K2H-8e: clear exclusion set when filter changes so the
    // new filter cohort is not immediately excluded.
    previousQuestionKeys.current = new Set<string>();

    let cancelled = false;

    const run = async () => {
      setIsLoading(true);
      setBuildSettled(false);
      setError(null);
      setLoadConnectionDropped(false);
      let bankLoadFailed = false;

      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("__timeout__")), 15000)
      );
      // A run cancelled before it raced the timeout (or an exact / CBQ set that never races it) left
      // this rejection unhandled 15 s later. The race still sees it; this only marks it handled.
      timeout.catch(() => {});

      try {
        // BANK-SPLIT-1 PR-2 (L4): the boundary await. Every engine call below reads these
        // chapters synchronously from the per-chapter cache.
        try {
          await ensureBankChapters(isMultiTopic ? multiTopics.map((t) => t.label) : [topicLabel]);
        } catch (loadErr) {
          bankLoadFailed = true; // MOMENTS-1: the chapter chunk did not arrive
          throw loadErr;
        }
        if (cancelled) return;

        // TUTOR-Q-1 — coming back from the tutor: rebuild the set the student left from its saved ids, in
        // order, through the EXISTING exact-ids path (buildExactFocusPool, the one a strict focus list
        // uses). No draw, no rotation, no seen-set, no served record: this is not a new set. An id the pool
        // no longer holds is skipped (never replaced); if none resolve it is an ordinary visit.
        const restoreIds = restoreIdsRef.current;
        if (restoreIds) {
          const byId = new Map<string, PracticeQuestion>();
          for (const label of isMultiTopic ? multiTopics.map((t) => t.label) : [topicLabel]) {
            for (const row of buildExactFocusPool(label, restoreIds)) {
              if (!byId.has(String(row.id))) byId.set(String(row.id), row);
            }
          }
          const rows = restoreIds.map((id) => byId.get(id)).filter((r): r is PracticeQuestion => !!r);
          if (rows.length > 0) {
            if (cancelled) return;
            setQuestions(rows);
            setPoolHeadSize(undefined);
            setPoolHintTiers(undefined);
            setPoolHintConcept(undefined);
            setRestoredActive(true);
            if (restoreSnap && !restoreAppliedRef.current) {
              restoreAppliedRef.current = true;
              const here = new Set(rows.map((r) => String(r.id)));
              const keep = <T,>(m: Record<string, T>): Record<string, T> =>
                Object.fromEntries(Object.entries(m).filter(([id]) => here.has(id)));
              setMcqSelections(keep(restoreSnap.picks));
              setMcqResults(keep(restoreSnap.results));
              const solutions = keep(restoreSnap.solutions) as Record<string, StepSolutionResponse>;
              setPracticeSolutionData(solutions);
              setExpandedAnswers(Object.fromEntries(restoreSnap.open.filter((id) => here.has(id)).map((id) => [id, true])));
              setSavedAnswers(
                Object.fromEntries(
                  Object.entries(keep(restoreSnap.working)).map(([id, w]) => [
                    id,
                    { imageBase64: null, imageMimeType: null, textAnswer: w.textAnswer, kind: "typed" as const },
                  ]),
                ),
              );
              const active = restoreSnap.active && here.has(restoreSnap.active) ? restoreSnap.active : null;
              if (active) {
                setActiveQuestionId(active);
                setRestoreScrollId(active);
              }
              if (restoreSnap.scorecardDismissed) setScorecardDismissed(true);
              clearPracticeReturn(); // taken once
            }
            return;
          }
          restoreIdsRef.current = null; // nothing resolved: an ordinary visit from here on
          clearPracticeReturn();
        }

        // FRESH-SET-QP — what this draw must move past: the index state (earlier visits + the sets
        // this visit has folded in) unioned with the DEVICE copy read now, so an auto-built first set
        // (Topic Hub / tutor / MI arrival) is informed even before the load effect's state lands.
        // #1330 review — a COLD device (served history only in the cloud) must still avoid repeats
        // on its first set: wait for the cloud read, at most CLOUD_FRESHNESS_WAIT_MS, then go on with
        // the device copy (an auto-served arrival must never hang on the network).
        // #1330 re-review — only a COLD device waits (no served history of these chapters on it):
        // a warm device draws at once from its own copy; the cloud read still lands in the
        // background and is merged into the index for the next draw.
        const coldDevice = freshTopics.every((t) => readServedDevice(freshUid, t).length === 0);
        const cloudFresh = cloudFreshnessRef.current && coldDevice
          ? await withinMs(cloudFreshnessRef.current, CLOUD_FRESHNESS_WAIT_MS, EMPTY_FRESHNESS)
          : EMPTY_FRESHNESS;
        if (cancelled) return;
        const drawFresh = mergeFreshness(
          mergeFreshness(freshnessRef.current, deviceFreshness(sessionStartedAt)),
          cloudFresh,
        );
        const seenForDraw: ReadonlySet<string> = metIds(drawFresh);

        const adaptiveMix = difficulty === "All"
          ? computeAdaptiveDifficultyMix(canonicalTopicKey || topicParam)
          : undefined;
        const wrongConcepts = adaptiveMix
          ? getWrongConceptsForTopic(canonicalTopicKey || topicParam)
          : [];
        const priorityConceptKeys = wrongConcepts.length > 0
          ? wrongConcepts.map((e) => e.conceptKey)
          : undefined;

        // Engine section filter — routes the engine to fetch from the
        // correct Section directly instead of a random sample biased by
        // the default difficulty mix (which is Section-A-heavy). For the
        // "23" combo we fetch unrestricted and let the client narrow B+C.
        const engineSectionFilter = (() => {
          if (committedMarks === "1") return "A";
          if (committedMarks === "5") return "D";
          if (committedMarks === "4") return "E";
          return undefined;
        })();

        // Engine fetch count.
        //   "23" / any multi-bucket SET → 100: the client narrows from a mixed
        //               sample, so a deep pool is needed for the filter to clear.
        //   exact single section (A/D/E) → 5× requested, capped at 100: precise.
        //   "all" → just questionCount (balanced mix, no narrowing).
        const engineCount = (() => {
          // Concept-row EXACT range (PR-E1 amendment): the bucket UI is "all" here,
          // so over-fetch the full blueprint pool (100) and let the client-side
          // numeric-range narrowing trim it — otherwise a narrow band (e.g. 3-5)
          // could starve a 10-question blueprint sample.
          if (committedMarksRange) return 100;
          if (committedMarks === "all") return questionCount;
          if (committedMarks === "23" || committedMarks.includes(",")) return 100;
          return Math.min(questionCount * 5, 100);
        })();

        let next: PracticeQuestion[];

        if (cbqMode) {
          // ── CBQ-1 PR-1: a CBQ set ─────────────────────────────────────────────
          // The pool is EVERY CBQ (`isCbq`) of the chosen topic(s), all mark values,
          // interleaved by mark — real bank rows only (no canonical fallback, no AI
          // top-up, which would not be CBQs). selectInRangeFromPool then applies the
          // committed filters (style "cbq" keeps only isCbq rows) and slices to the count.
          // A topic without CBQs contributes nothing: the honest empty state.
          next = isMultiTopic
            ? mergeMultiTopicDeep({
                pools: multiTopics.map((t) => ({
                  key: t.canonicalSlug,
                  questions: buildCbqPracticePool({ subjectKey, topicKey: t.label }),
                })),
                offset: rotationOffset,
              })
            : buildCbqPracticePool({ subjectKey, topicKey: topicLabel });
        } else if (isMultiTopic) {
          // ── QP MULTI-TOPIC fan-out (shape "3c") ────────────────────────────
          // Fan out ONE unchanged single-topic fetch per chosen topic, then merge +
          // pool-and-shuffle. FLATTEN, not nest: each per-topic fetch already carries the
          // board blueprint (~50/20/30) INTERNALLY; the per-topic split only decides HOW
          // MANY each topic contributes. Two levels, never multiplied. The engine service
          // is untouched — this reuses `buildPracticeQuestionsWithAiTopup` verbatim.
          const mtExclude =
            previousQuestionKeys.current.size > 0 ? previousQuestionKeys.current : undefined;
          if (isExactFocusSet(strictFocus, focusBankIds, questionCount, committedMarks, committedMarksRange)) {
            // ME-PROGRESS-4 - ONE set across chapters ("Re-do these" on Progress): exactly these bank ids, each fetched from the
            // chapter that owns it, served in the order asked. Anything the engine adds (a top-up, a sibling) is dropped.
            const wanted = new Set((focusBankIds ?? []).map(String));
            const pools = await Promise.race([
              Promise.all(
                multiTopics.map(async (t) =>
                  (
                    await buildPracticeQuestionsWithAiTopup({
                      grade,
                      subjectKey,
                      topicLabel: t.label,
                      packTopicKey: t.packKey,
                      count: wanted.size,
                      difficulty,
                      subtopicHint,
                      focusBankIds,
                      strictFocus,
                    })
                  ).filter((q) => wanted.has(String(q.id))),
                ),
              ),
              timeout,
            ]);
            const byId = new Map<string, PracticeQuestion>();
            for (const q of pools.flat()) if (!byId.has(String(q.id))) byId.set(String(q.id), q);
            next = (focusBankIds ?? []).map((id) => byId.get(String(id))).filter((q): q is PracticeQuestion => !!q);
          } else if (committedMarks === "all") {
            // BOARD preset — each topic runs the section blueprint internally (board-shaped,
            // deep), then composeBoardMultiTopicSet enforces the ~50% competency floor
            // (HARD, wins) + the per-topic split (SOFT, bends) + pool-and-shuffle.
            const MT_BLUEPRINT: Array<{ section: "A" | "B" | "C" | "D" | "E"; share: number }> = [
              { section: "A", share: 0.30 },
              { section: "B", share: 0.20 },
              { section: "C", share: 0.20 },
              { section: "D", share: 0.20 },
              { section: "E", share: 0.10 },
            ];
            const pools = await Promise.race([
              Promise.all(
                multiTopics.map(async (t) => {
                  const sectionResults = await Promise.all(
                    MT_BLUEPRINT.map(({ section, share }) =>
                      buildPracticeQuestionsWithAiTopup({
                        grade,
                        subjectKey,
                        topicLabel: t.label,
                        packTopicKey: t.packKey,
                        count: Math.max(1, Math.round(questionCount * share)),
                        difficulty,
                        subtopicHint,
                        focusBankIds,
                        strictFocus,
                        sectionFilter: section,
                        adaptiveMix,
                        priorityConceptKeys,
                        marksFilter: engineMarksFilter,
                        pyqOnly: committedSource === "pyq" || undefined,
                        excludeKeys: mtExclude,
                        seenQuestionIds: seenForDraw,
                      }),
                    ),
                  );
                  // Deep, board-shaped, NOT trimmed to a per-topic share — the composer does
                  // the selection so it can honour the competency floor across topics.
                  return { key: t.canonicalSlug, questions: sectionResults.flat() };
                }),
              ),
              timeout,
            ]);
            next = isFullSubject
              ? // Full subject: proportional to each chapter's SERVED questions, no chapter
                // above 30% of the set, seeded by the same session offset (deterministic).
                composeFullSubjectSet({
                  pools,
                  weights: new Map(
                    multiTopics.map((t) => [t.canonicalSlug, getBankRows([t.canonicalSlug]).length]),
                  ),
                  total: questionCount,
                  seed: rotationOffset,
                })
              : composeBoardMultiTopicSet({
                  pools,
                  total: questionCount,
                  offset: rotationOffset,
                });
          } else {
            // NARROW preset (a specific mark bucket / style the student chose) — one deep
            // single-topic fetch per topic, merged + interleaved so the head spans topics;
            // selectInRangeFromPool then applies the committed filter and slices.
            const pools = await Promise.race([
              Promise.all(
                multiTopics.map(async (t) => ({
                  key: t.canonicalSlug,
                  questions: await buildPracticeQuestionsWithAiTopup({
                    grade,
                    subjectKey,
                    topicLabel: t.label,
                    packTopicKey: t.packKey,
                    count: engineCount,
                    difficulty,
                    subtopicHint,
                    focusBankIds,
                    strictFocus,
                    sectionFilter: engineSectionFilter,
                    adaptiveMix,
                    priorityConceptKeys,
                    marksFilter: engineMarksFilter,
                    pyqOnly: committedSource === "pyq" || undefined,
                    excludeKeys: mtExclude,
                    seenQuestionIds: seenForDraw,
                  }),
                })),
              ),
              timeout,
            ]);
            next = mergeMultiTopicDeep({ pools, offset: rotationOffset });
          }
        } else if (isExactFocusSet(strictFocus, focusBankIds, questionCount, committedMarks, committedMarksRange)) {
          // CONCEPT-MAP-FILL-1 PR-2 (D92a) — a strict id list that covers the whole count (a Topic Hub
          // concept's Practise, Weak Area's targeted session, a shared exact-set link) is served from
          // those ids themselves, in their order. The blueprint below would split it by section share
          // and change the set (probe: Alloys 26 requested -> 22 served, 4 outside the concept).
          next = await Promise.race([
            buildPracticeQuestionsWithAiTopup({
              grade,
              subjectKey,
              topicLabel,
              packTopicKey,
              count: questionCount,
              difficulty,
              subtopicHint,
              focusBankIds,
              strictFocus,
            }),
            timeout,
          ]);
        } else if (committedMarks === "all") {
          // CBSE Class 10 board paper blueprint:
          //   Section A (1mk) 30% · B (2mk) 20% · C (3mk) 20% · D (5mk) 20% · E (4mk) 10%
          // Fan out one engine call per section so the returned mix mirrors
          // the board's section weighting instead of generatePracticeSet's
          // default difficulty bucketing (which over-pulls from the Easy /
          // Section-A bucket and produces non-board-shaped sets).
          const BLUEPRINT: Array<{ section: "A" | "B" | "C" | "D" | "E"; share: number }> = [
            { section: "A", share: 0.30 },
            { section: "B", share: 0.20 },
            { section: "C", share: 0.20 },
            { section: "D", share: 0.20 },
            { section: "E", share: 0.10 },
          ];

          const sectionResults = await Promise.race([
            Promise.all(
              BLUEPRINT.map(({ section, share }) =>
                buildPracticeQuestionsWithAiTopup({
                  grade,
                  subjectKey,
                  topicLabel,
                  packTopicKey,
                  count: Math.max(1, Math.round(questionCount * share)),
                  difficulty,
                  subtopicHint,
                  focusBankIds,
                  strictFocus,
                  sectionFilter: section,
                  adaptiveMix,
                  priorityConceptKeys,
                  marksFilter: engineMarksFilter,
                  pyqOnly: committedSource === "pyq" || undefined,
                  excludeKeys: previousQuestionKeys.current.size > 0 ? previousQuestionKeys.current : undefined,
                  // The seen-set at the FETCH layer: the engine skips already-attempted
                  // questions BEFORE its head-take, so repeat sessions walk DOWN the
                  // predictionScore list instead of re-serving its head forever.
                  seenQuestionIds: seenForDraw,
                })
              )
            ),
            timeout,
          ]);

          // Take each section's BLUEPRINT SHARE from its own batch (A3·B2·C2·D2·E1 at
          // count=10) instead of concatenating and tail-slicing.
          //
          // The old `merged.slice(0, questionCount)` looked equivalent and was not: the
          // MIN_QUESTION_COUNT=3 floor inflates every section's request to 3 (a requested
          // 3/2/2/2/1 arrives as 3/3/3/3/3 = 15), and the tail slice then kept
          // A(3)+B(3)+C(3)+D(1)+E(0). Realised shape ≈ A30/B30/C30/D10/E0 — Section E
          // (case-based) NEVER rendered on the default path and D was starved with it,
          // against an intended 30/20/20/20/10. See blueprintTake.ts; the shape is now a
          // pinned property rather than an unguarded product claim.
          next = takeBlueprintShare(
            BLUEPRINT.map(({ section, share }, i) => ({
              section,
              share,
              questions: sectionResults[i] ?? [],
            })),
            questionCount,
            // Dedup key mirrors the old merge's (questionText, first 80 chars) so a
            // question appearing in two batches still resolves to one.
            (q) => String(q.questionText || "").trim().toLowerCase().slice(0, 80),
          );
        } else {
          next = await Promise.race([
            buildPracticeQuestionsWithAiTopup({
              grade,
              subjectKey,
              topicLabel,
              packTopicKey,
              count: engineCount,
              difficulty,
              subtopicHint,
              focusBankIds,
              strictFocus,
              sectionFilter: engineSectionFilter,
              adaptiveMix,
              priorityConceptKeys,
              marksFilter: engineMarksFilter,
              pyqOnly: committedSource === "pyq" || undefined,
              excludeKeys: previousQuestionKeys.current.size > 0 ? previousQuestionKeys.current : undefined,
              // Fetch-layer seen-set — see the blueprint branch above.
              seenQuestionIds: seenForDraw,
            }),
            timeout,
          ]);
        }

        // FRESH-SET-QP (Defect B) — the engine fills each DIFFICULTY quota from unseen rows, then from
        // seen rows OF THE SAME DIFFICULTY, before it tries another difficulty, so an answered question
        // came back while dozens of unseen ones of its section waited. Keep the draw's shape and fix
        // its freshness: a repeat slot takes the freshest row of the SAME SECTION (same difficulty,
        // then adjacent, then any; MI's weak concept preferred) from the chapter's served pool under
        // the same marks / source / range / difficulty-preset scope. A repeat stays only when its
        // section has nothing fresher. Single chapter only; a CBQ set and an exact id set keep theirs.
        if (
          !cbqMode &&
          !isMultiTopic &&
          !isExactFocusSet(strictFocus, focusBankIds, questionCount, committedMarks, committedMarksRange)
        ) {
          const scopePool = servedRowsForDraw(buildChapterServedPool({ subjectKey, topicKey: topicLabel }), difficulty)
            .filter((q) => questionMatchesFilters(q, committedMarks, "all", committedSource, "all", committedMarksRange));
          const weak = new Set((priorityConceptKeys ?? []).map((k) => String(k).toLowerCase()));
          next = refreshSectionDraw({
            draw: next,
            pool: scopePool,
            ix: drawFresh,
            idOf: (q) => String(q.id),
            sectionOf: (q) => inferBoardPatternFromQuestion(q) ?? "",
            difficultyOf: (q) => String(q.difficulty ?? ""),
            textKeyOf: (q) => String(q.questionText || "").trim().toLowerCase().slice(0, 80),
            preferred: weak.size > 0 ? (q) => weak.has(String(q.subtopic || "").toLowerCase()) : undefined,
          });
        }

        // MLT-MUTE-2 — the engine draw above is a count-sized SAMPLE, and every narrowing the
        // draw does not fully apply (a style / source / difficulty chip, an exact marks range, a
        // difficulty preset) ran over that sample: Real Numbers + Proof + count 30 drew
        // 30, kept 6, while the chapter holds 44 served proofs. So the pool selectInRangeFromPool
        // filters also holds EVERY served row of the chosen chapter(s) — for every chapter of
        // both subjects, single-topic, multi-topic and Full subject alike. The draw stays first
        // (its shape, seen-set and canonical fallback unchanged). The board / default set, a CBQ
        // set (already the whole CBQ pool) and an exact id set are untouched.
        // QP-CONCEPT-1 — a concept entry (Tutor "Practise this", HPQ "More like this", a Topic Hub card's
        // `focus` + `subtopicHint`) also draws from the whole chapter: the hint's rows were only a
        // REORDER of the draw, so a concept the draw missed was never served. Single topic only.
        const conceptHinted =
          (!!subtopicHint || !!conceptFocusLabel) && !isMultiTopic && !cbqMode &&
          !isExactFocusSet(strictFocus, focusBankIds, questionCount, committedMarks, committedMarksRange);
        let hintTiers: Array<Set<string>> | undefined;
        let hintConcept: string | undefined;
        let headSize: number | undefined;
        if (
          (fullPoolRoute || conceptHinted) &&
          !cbqMode &&
          !isExactFocusSet(strictFocus, focusBankIds, questionCount, committedMarks, committedMarksRange)
        ) {
          const served = isMultiTopic
            ? mergeMultiTopicDeep({
                pools: multiTopics.map((t) => ({
                  key: t.canonicalSlug,
                  questions: servedRowsForDraw(buildChapterServedPool({ subjectKey, topicKey: t.label }), difficulty),
                })),
                offset: rotationOffset,
              })
            : servedRowsForDraw(buildChapterServedPool({ subjectKey, topicKey: topicLabel }), difficulty);
          headSize = next.length;
          next = mergeWithServedPool(next, served);
        }
        if (conceptHinted) {
          const t = await loadConceptHintTiers(next, topicLabel, [conceptFocusLabel, subtopicHint]);
          // QP-CONCEPT-2 (F3): a Topic Hub card's own keywords lead inside its concept bucket.
          hintTiers = [t.keyword, t.onConcept, t.related];
          hintConcept = t.conceptName;
        }

        if (!cancelled) {
          setQuestions(next);
          setPoolHeadSize(headSize);
          setPoolHintTiers(hintTiers);
          setPoolHintConcept(hintConcept);
          setSessionFinished(false);
          setScorecardDismissed(false);
          setReviewMode(false);
          setReviewMcqIds({});
          setReviewSavedIds({});
          setExpandedAnswers({});
          setMcqSelections({});
          setMcqResults({});
          setQpFirstTap(null); // MOMENTS-1 (review M1): a new set has no first tap yet
          setGradedResults({});
          // QP-WORKING-AFTER-1 — a new set starts with no drafts and no gate.
          draftAnswersRef.current = {};
          setFinishGate(null);
          setWorkingAtFinish({});
          // A rebuilt/regenerated set is a NEW session: clear the write latch or the
          // new set would be silently skipped (and clear the grades with it, or they
          // would leak across the boundary into the next record).
          recordedSessionRef.current = null;
          setPracticeSolutionData({});
          setPracticeSolutionLoading({});
          setPracticeSolutionError({});
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "";
        console.error("Error generating practice questions:", err);
        if (!cancelled) {
          setQuestions([]);
          setPoolHeadSize(undefined);
          setPoolHintTiers(undefined);
          setPoolHintConcept(undefined);
          setPracticeSolutionData({});
          setPracticeSolutionLoading({});
          setPracticeSolutionError({});
          setLoadConnectionDropped(bankLoadFailed || errMsg === "__timeout__");
          setError(
            errMsg === "__timeout__"
              ? "Loading took too long. Please try again or pick a different topic."
              : "Could not generate practice questions right now. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          setBuildSettled(true);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [
    grade,
    subjectKey,
    topicLabel,
    packTopicKey,
    questionCount,
    difficulty,
    subtopicHint,
    // QP-CONCEPT-1: a Topic Hub card's `focus` names the concept its set is drawn for.
    conceptFocusLabel,
    focusBankIds,
    strictFocus,
    engineMarksFilter,
    committedMarks,
    committedMarksRange,
    committedSource,
    regenerationKey,
    // MOMENTS-1: Retry after a failed load re-runs this build.
    loadRetry,
    // CBQ-1 PR-1: switching INTO / OUT OF a CBQ set changes the pool (other style
    // changes stay client-side only, exactly as before).
    cbqMode,
    // MLT-MUTE-2: switching the whole-chapter pool ON / OFF changes the pool.
    fullPoolRoute,
    // Multi-topic fan-out deps (the single-topic path never reads these).
    isMultiTopic,
    isFullSubject,
    multiTopics,
    rotationOffset,
    // SPEED-HUB-2: the build waits for the build gate (see the top of this effect).
    buildGateOpen,
  ]);

  useEffect(() => {
    previousQuestionKeys.current.clear();
  }, [topicParam, subjectKey]);

  const regenerateQuestions = () => {
    // TUTOR-Q-1 — a real rebuild (Build / preset / fresh set / Refresh) ends the restored set.
    restoreIdsRef.current = null;
    setRestoredActive(false);
    // FRESH-SET-QP — the set the student just had is SERVED; the next draw moves past it. This is
    // also what fixes "Edit filters → Build new set" with unchanged filters (Defect C): the dead
    // `previousQuestionKeys` exclusion below is cleared by the build effect before it is ever read
    // ([FU-PRACTICE-EXCLUDEKEYS-DEAD]); the fold is what actually excludes the current set.
    foldShownIntoFreshness();
    for (const q of questions) {
      const key = String(q.questionText || "").trim().toLowerCase().slice(0, 120);
      if (key) previousQuestionKeys.current.add(key);
    }
    // MLT-MUTE-2 — every rebuild trigger (Build, a preset, Build a fresh set / Refresh) comes
    // through here, in the same event as its filter commit. Un-settle NOW, synchronously, so the
    // render before the rebuild effect cannot paint the OLD pool through the NEW filters
    // ("0 questions" / the filters-empty state for one frame).
    setBuildSettled(false);
    setRegenerationKey((prev) => prev + 1);
  };

  // ── "Build a fresh set" — the scorecard CTA's OWN trigger ──────────────────
  // ([FU-PRACTICE-FRESH-SET-NOT-FRESH], owner-reported.) A bare `regenerateQuestions()`
  // is not fresh: it re-runs the fetch with BOTH selection inputs unmoved — the rotation
  // seed (session identity never advances in-session) and the seen-set (loaded once per
  // topic/mount, so the questions just answered are still "unseen") — and the
  // unseen-first draw therefore returns the very set the student just finished.
  //
  // So this moves both, and only here:
  //   1. the set just worked joins the seen-set, so it sinks to the END of the draw's
  //      ordering. Deprioritised, never deleted: `selectInRangeFromPool` permutes the
  //      matched pool, so the "N available" hint is untouched and no question is lost.
  //   2. the rotation seed advances (see `freshSetNonce`), which is what keeps the SCARCE
  //      case honest — once everything matching has been seen there is nothing new to
  //      serve, and the draw becomes a ROTATION of real bank questions rather than an
  //      identical repeat. Owner's intent: rotate + add new; reuse seen by rotation only
  //      when availability is short. Nothing is fabricated on either path.
  //
  // Plain function (like `applyPreset` / `onBuildSet`) so it closes over the CURRENT
  // render's `filteredQuestions` and `regenerateQuestions`.
  // SCROLL-TOP-1 — a build / refresh swaps the set IN PLACE (same route), so nothing navigates and
  // the shell's <main> keeps its old scrollTop: the student landed at "Finish session". A user-
  // driven build bumps the tick; the effect below then brings the set header into view, once.
  const setStartRef = useRef<HTMLElement | null>(null);
  const [buildScrollTick, setBuildScrollTick] = useState<number>(0);
  useEffect(() => {
    if (buildScrollTick === 0) return;
    const id = window.requestAnimationFrame(() => scrollStartIntoView(setStartRef.current));
    return () => window.cancelAnimationFrame(id);
  }, [buildScrollTick]);

  const buildFreshSet = () => {
    setBuildScrollTick((n) => n + 1);
    // FRESH-SET-QP — the set on screen joins the index as SERVED (via `regenerateQuestions` →
    // `foldShownIntoFreshness`); make sure it is the set on screen now, even before it settled.
    if (filteredQuestions.length > 0) lastShownRef.current = filteredQuestions.map((q) => String(q.id));
    setFreshSetNonce((n) => n + 1);
    regenerateQuestions();
  };

  // ── "Refresh set" — the built-set toolbar's twin of the CTA above ──────────
  // ([FU-PRACTICE-CONTROLS-REFRESH-STALE].) This button used to call a BARE
  // `regenerateQuestions()`, which is the exact staleness #509 fixed on the scorecard:
  // neither selection input moves (`sessionStartedAt` is mount-once, `filterSignature`
  // only changes when the filters do, and the seen-set loader has no `regenerationKey`
  // dependency), so the rebuild re-derived the identical draw and handed back the very
  // same questions. Every OTHER caller of the bare regenerate (`applyPreset`,
  // `onBuildSet`) moves the committed filters first, which moves `filterSignature` and
  // therefore the seed — "Refresh set" was the only trigger that moved nothing.
  //
  // WHY THE SAME SEMANTICS AS "Build a fresh set", rather than a lighter re-shuffle:
  //   · the button sits in the BUILT-set toolbar next to "Edit filters". "Edit filters"
  //     is already the affordance for "different questions because I changed what I
  //     asked for"; the only meaning left for "Refresh set" is "same filters, questions
  //     I have not just been looking at".
  //   · a nonce-only advance is NOT enough to deliver that. `selectInRangeFromPool`
  //     rotates the unseen partition LEFT by the offset, so +1 on an all-unseen pool
  //     slides the window by exactly one — 4 of 5 questions come straight back. That
  //     still reads as a broken button, i.e. it would not close the follow-up.
  //   · carrying the displayed set into `seenQuestionIds` IS literally true here — the
  //     student has SEEN those questions on screen (that is the set's name and its job:
  //     deprioritise, never delete). `available` / "N available" is a count of the
  //     matched POOL and is provably untouched by the partition, so no number on screen
  //     moves and nothing is invented. The state is session-local and never persisted.
  //
  // So the two triggers share ONE implementation. Every other build path calls
  // `regenerateQuestions()`, which since FRESH-SET-QP also folds the set the student just had into
  // the served history (so "Build new set" / a preset re-pick with unchanged filters is new too);
  // only the nonce advance is particular to these two triggers.
  const refreshSet = () => buildFreshSet();

  // Alt+R is the keyboard twin of the same button, but its listener effect is mounted
  // once (`[]` deps), so it cannot close over the current render's `filteredQuestions`.
  // A ref refreshed each render gives it the live handler without re-binding the
  // listener (and without changing the shortcut's behaviour in any other way).
  const refreshSetRef = useRef<() => void>(() => {});
  refreshSetRef.current = refreshSet;

  // ── A preset = a bundle of the EXISTING setCommitted* setters + setIsBuilt(true) ──
  // The SAME build mechanism as PracticeControls' onBuildSet (below) — it just forces the
  // preset's verified filter values instead of the pending chips, then regenerates. Plain
  // function (not useCallback), like onBuildSet, so it closes over the current-render
  // regenerateQuestions/questions. PRESENTATION-ONLY: the rotation/seen-set draw, the
  // persistence path and the grader are all untouched.
  const applyPreset = (presetKey: string) => {
    const preset = QP_PRESETS.find((p) => p.key === presetKey);
    if (!preset || !preset.filters || preset.gated) return;
    if (preset.key === "comp" && !competencyAvailable) return; // gated: never build empty
    const f = preset.filters;
    trackUxEvent("practice_regenerate_click", "practice", {
      action: "build_set",
      preset: preset.key,
      topic: topicParam,
      subject: subjectKey,
      questionCount: f.count,
    });
    // FILTER-FIX-1 (#1298 review): Desktop's "PYQ only" (`pyq=1`) lands HERE — `source=practice`
    // always opens the preset chooser — so a preset with no source of its own ("all") keeps the
    // URL's source instead of discarding it. Without `pyq=1` the URL source is "all": unchanged.
    const presetSource = f.source === "all" ? initialPracticeDefaults.sourceUi : f.source;
    setDroppedFilterLine(null); // GUIDE-FILTER-1: a fresh pick; the fallback (if any) re-derives it.
    // Pending mirrors committed so a later "Edit filters" pre-fills the chips correctly.
    setPendingMarks(f.marks);
    setPendingStyle(f.style);
    setPendingSource(presetSource);
    setPendingDifficulty(f.committedDifficulty);
    setPendingMarksRange(null);
    setCommittedMarks(f.marks);
    setCommittedStyle(f.style);
    setCommittedSource(presetSource);
    setCommittedDifficulty(f.committedDifficulty);
    setCommittedMarksRange(null);
    setQuestionCount(f.count);
    setCommittedCount(f.count);
    setDifficulty(f.engineDifficulty);
    setIsBuilt(true);
    setBuildScrollTick((n) => n + 1); // SCROLL-TOP-1
    pushBuiltHistoryEntry(); // built set becomes a history entry → back returns to the chooser
    regenerateQuestions();
  };

  // CBQ-ENTRY-1 (E3) — the `preset=comp` landing selects Competency and builds it, once,
  // as soon as the chapter has loaded and has real CBQs. No taps; back returns to this
  // chapter's preset chooser with Competency selected.
  useEffect(() => {
    if (!cbqLanding || cbqAutoBuiltRef.current || !bank.ready || !competencyAvailable) return;
    cbqAutoBuiltRef.current = true;
    setCbqLandingSettled(true);
    setSelectedPresetKey("comp");
    applyPreset("comp");
  }, [cbqLanding, bank.ready, competencyAvailable]);

  // ── Optional runner timer (§2.3) — reuses the ChapterTest pattern ──────────
  // A soft, exam-realistic budget (1.2 min per mark, same formula as ChapterTest) for the
  // built set. PRESENTATION-ONLY: it never grades, never auto-submits (QP finish is
  // student-driven) — it only paces. Counts down while the runner is open and the timer
  // is on; formatClock clamps the display at 0:00 and the tick stops at the budget.
  const timerBudgetSeconds = useMemo(() => {
    const totalMarks = filteredQuestions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
    return Math.max(5, Math.round(totalMarks * 1.2)) * 60;
  }, [filteredQuestions]);

  // Fresh clock on every (re)build — keyed off regenerationKey, which every build path
  // (preset, onBuildSet, Refresh set) bumps.
  useEffect(() => {
    setElapsedSeconds(0);
  }, [regenerationKey]);

  // LIMITS-1: the weekly download limit (dark until VITE_LIMITS_ENABLED).
  const { guard: guardDownload, wall: downloadWall } = useLimitedDownload();
  const handleDownloadWorksheet = async () => {
    // The guard ignores a second tap while it is asking (its own in-flight latch), so a double tap is a no-op.
    if (!(await guardDownload("practice-set", () => practiceSetPaperKey(filteredQuestions.map((q) => String(q.id))), undefined, { cbq: cbqMode, subject: subjectKey === "Science" ? "science" : "maths" }))) return;
    const scope = uiMarksToSectionScope(committedMarks);
    await downloadWorksheet({
      topicLabel: topicLabel || topicParam,
      subjectKey,
      grade,
      difficulty,
      sectionFilter: scope === "All" ? "All" : [scope],
      questions: filteredQuestions,
    });
  };

  const [linkCopied, setLinkCopied] = useState(false);
  const linkCopiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (linkCopiedTimerRef.current) clearTimeout(linkCopiedTimerRef.current);
    };
  }, []);

  const handleCopyLink = useCallback(() => {
    const ids = filteredQuestions.map((q) => String(q.id)).filter(Boolean);
    if (ids.length === 0) return;

    const base = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    params.set("topic", topicParam);
    if (difficulty !== "All") params.set("difficulty", difficulty);
    if (committedMarks !== "all") params.set("marks", committedMarks);
    if (committedStyle !== "all") params.set("style", committedStyle);
    if (committedSource !== "all") params.set("source", committedSource);
    if (committedDifficulty !== "all") params.set("diff", committedDifficulty);
    params.set("count", String(ids.length));
    params.set("focusBankIds", ids.join(","));
    params.set("strictFocus", "true");

    const url = `${base}?${params.toString()}`;

    navigator.clipboard.writeText(url).then(() => {
      setLinkCopied(true);
      if (linkCopiedTimerRef.current) clearTimeout(linkCopiedTimerRef.current);
      linkCopiedTimerRef.current = setTimeout(() => setLinkCopied(false), 2500);
    }).catch(() => {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setLinkCopied(true);
        if (linkCopiedTimerRef.current) clearTimeout(linkCopiedTimerRef.current);
        linkCopiedTimerRef.current = setTimeout(() => setLinkCopied(false), 2500);
      } catch {}
    });
  }, [filteredQuestions, topicParam, difficulty, committedMarks, committedStyle, committedSource, committedDifficulty]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey) return;
      if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        refreshSetRef.current(); // same semantics as the "Refresh set" button
        return;
      }
      const presetMap: Record<string, number> = {
        "1": 10,
        "2": 20,
        "3": 40,
        "4": 60,
        "5": 100,
      };
      const next = presetMap[event.key];
      if (!next) return;
      event.preventDefault();
      setQuestionCount(Math.max(MIN_QUESTION_COUNT, Math.min(MAX_QUESTION_COUNT, next)));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleToggleAnswer = async (id: string, q?: PracticeQuestion) => {
    const willOpen = !expandedAnswers[id];
    setExpandedAnswers((prev) => ({
      ...prev,
      [id]: willOpen,
    }));

    if (willOpen && q && !practiceSolutionData[id] && !practiceSolutionLoading[id]) {
      setPracticeSolutionLoading((prev) => ({ ...prev, [id]: true }));
      setPracticeSolutionError((prev) => ({ ...prev, [id]: undefined }));
      try {
        const result = await fetchStepSolution({
          subject: subjectKey,
          topic: topicParam || "",
          question: q.questionText,
          marks: q.marks || 1,
          type: q.format || "",
          section: q.section || "",
          answer: q.answer || "",
          explanation: q.explanation || "",
          solutionSteps: q.solutionSteps?.length ? q.solutionSteps : undefined,
          finalAnswer: q.finalAnswer || undefined,
        });
        setPracticeSolutionData((prev) => ({ ...prev, [id]: result }));
      } catch (err) {
        setPracticeSolutionError((prev) => ({
          ...prev,
          [id]:
            signInAgainMessage(err) ??
            "Solution steps are unavailable right now. You can still check your work or try again.",
        }));
      } finally {
        setPracticeSolutionLoading((prev) => ({ ...prev, [id]: false }));
      }
    }
  };


  const title = useMemo(() => {
    if (!rawTopicParam || rawTopicParam.toLowerCase() === "generic") {
      return `Practice - Class ${grade} ${subjectKey}`;
    }
    return `Practice - ${topicLabel}`;
  }, [rawTopicParam, topicLabel, grade, subjectKey]);

  const activeQuestion = useMemo(() => {
    if (filteredQuestions.length === 0) return null;
    if (!activeQuestionId) return filteredQuestions[0];
    const hit = filteredQuestions.find((q) => String(q.id) === String(activeQuestionId));
    return hit || filteredQuestions[0];
  }, [filteredQuestions, activeQuestionId]);

  const activeQuestionNumber = useMemo(() => {
    if (!activeQuestion) return null;
    const idx = filteredQuestions.findIndex(
      (q) => String(q.id) === String(activeQuestion.id)
    );
    return idx >= 0 ? idx + 1 : null;
  }, [filteredQuestions, activeQuestion]);

  const sessionStats = useMemo<SessionStats>(() => {
    // An attempt is EITHER path: clicking an MCQ option, OR getting a written answer
    // graded. `gradedResults` was previously absent here, so a student who worked out
    // an answer and had it graded saw "0 of 10 attempted" — the set said they had done
    // nothing. That is backwards: working a question out is the BETTER behaviour, and
    // it was the only one we discarded. (The attempts stream already recorded it; only
    // this local scorecard was blind.)
    // PRACTICE-REVIEW-HONEST-1 — a pick made in review mode is not an attempt: no number moves.
    const countedMcqIds = Object.keys(mcqSelections).filter((id) => !reviewMcqIds[id]);
    const attemptedIds = new Set<string>([
      ...countedMcqIds,
      ...Object.keys(gradedResults),
    ]);
    const localMcqAnswered = countedMcqIds.length;
    return {
      // The set the student WORKS is `filteredQuestions` (the committed pool sliced to
      // the chosen count), NOT the raw `questions` pool. The engine deliberately
      // over-fetches when a marks/section/range filter is active (engineCount = count*5,
      // cap 100), so `questions.length` is the POOL (varies — the owner's screenshot was
      // 75), while the student only ever sees `filteredQuestions.length` (the chosen 5).
      // Reading the pool here reported a 5-question session as "of 75"
      // ([FU-QP-SCORECARD-ATTEMPTS-WIPED]).
      total: filteredQuestions.length,
      attemptedInSet: attemptedIds.size,
      localMcqAnswered,
      localMcqCorrect: Object.entries(mcqResults).filter(([id, r]) => r === "correct" && !reviewMcqIds[id]).length,
    };
  }, [filteredQuestions.length, mcqSelections, gradedResults, mcqResults, reviewMcqIds]);

  // Scorecard trigger. `sessionFinished` (the explicit "Finish session" tap) is
  // the primary, always-available trigger; `allDone` (every question attempted)
  // is a convenience auto-offer. Either surfaces the same scorecard. Both count the
  // DISPLAYED set (`filteredQuestions`), never the over-fetched pool — otherwise the
  // auto-offer could never fire (attempts of the 5 shown never reach the pool's 50).
  const allDone =
    filteredQuestions.length > 0 && sessionStats.attemptedInSet >= filteredQuestions.length;
  const showScorecard =
    (sessionFinished || allDone) && filteredQuestions.length > 0 && !scorecardDismissed;
  // LIMITS-1 PR-2 — "one graded set a day". The set key is the displayed question ids; the same
  // set within the IST day is the same spend. Off (flag unset) -> always "open", nothing changes.
  const qpSetKey = practiceSetPaperKey(committedPoolSelection.displayed.map((q) => q.id));
  const qpGate = useQpGate(showScorecard, qpSetKey);
  // GATE-QP-1 (owner ruling 19 Nov 2026) — written practice answers marked is Board Pass only for Basic / Test Series-only accounts (the trial keeps it).
  const qpWall = useQpWrittenWall();

  // Optional runner countdown tick (§2.3). Runs 1/s only while the runner is open, the
  // timer is on, and the session isn't finished. Functional guard stops the tick at the
  // budget (no runaway); `elapsedSeconds` is intentionally NOT a dep so the interval is
  // created once per (isBuilt/timerEnabled/scorecard/budget) change, not per second.
  const showRunnerClock = isBuilt && timerEnabled && filteredQuestions.length > 0;
  useEffect(() => {
    if (!showRunnerClock || showScorecard) return;
    const id = setInterval(() => {
      setElapsedSeconds((e) => (e >= timerBudgetSeconds ? e : e + 1));
    }, 1000);
    return () => clearInterval(id);
  }, [showRunnerClock, showScorecard, timerBudgetSeconds]);

  /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
     WIRE-2 \u00b7 THE COLLECT-AND-BATCH FLOW
     \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */

  /** ONE saved answer per DISPLAYED question, in displayed order \u2014 the exact shape
   *  `gradeQuickPracticeBatch` consumes. `qNumber` is the DISPLAYED position, which is
   *  also the reply's only join key and the index `buildQuickPracticeResponse` uses. */
  const sessionAnswers = useMemo<QuickPracticeSavedAnswer[]>(() => {
    return committedPoolSelection.displayed.map((q, index) => {
      const qId = String(q.id);
      const saved = savedAnswers[qId];
      const opts = Array.isArray(q.options) ? q.options.map(String) : null;
      const pickedIdx = mcqSelections[qId];
      // PRACTICE-REVIEW-HONEST-1 (verifier FU) — a pick made in review mode must not set the
      // mark of working saved BEFORE Finish (a recorded answer): `applyLocalObjectiveMark`
      // reads `pickedOption`, so it is withheld there and the answer is marked as it stood
      // at Finish. A review pick on a review answer (or with no working) is unaffected.
      // QP-NO-REVIEW-GRADE-1 — working saved after the scorecard is NOT sent: the answer is graded
      // as it stood at Finish (if it had working then), else it carries no working at all.
      const gradable = reviewSavedIds[qId] ? workingAtFinish[qId] : saved;
      const reviewPickOnRecordedAnswer = !!reviewMcqIds[qId] && !!gradable;
      const pickedOption =
        !reviewPickOnRecordedAnswer && opts && pickedIdx != null && pickedIdx >= 0 ? opts[pickedIdx] ?? null : null;
      const mcq = mcqResults[qId];
      return {
        questionId: qId,
        qNumber: index + 1,
        marks: Number(q.marks) || 0,
        questionText: String(q.questionText || ""),
        topicLabel,
        topicKey: q.topicKey || canonicalTopicKey || topicParam,
        section: q.section,
        format: q.format,
        answer: q.answer ?? null,
        options: opts,
        // \u2605 Objectivity is forwarded EXPLICITLY, mirroring the server's own
        // `isObjectiveType(qType || format, section)`. `buildBatchQuestionInput` carries
        // `section` but has no field for `format`/`qType`, so a bank MCQ outside Section A
        // would otherwise arrive unclassified and could be step-marked \u2014 exactly the
        // fractional-mark-on-a-1-marker case CBSE does not allow.
        objective: isObjectiveQuestion(q.format, q.section, opts),
        solutionSteps: q.solutionSteps ?? null,
        finalAnswer: q.finalAnswer ?? null,
        pickedOption,
        pickedCorrect: mcq ? mcq === "correct" : null,
        imageBase64: gradable?.imageBase64 ?? null,
        imageMimeType: gradable?.imageMimeType ?? null,
        textAnswer: gradable?.textAnswer ?? null,
      };
    });
  }, [committedPoolSelection.displayed, savedAnswers, mcqSelections, mcqResults, topicLabel, canonicalTopicKey, topicParam, reviewMcqIds, reviewSavedIds, workingAtFinish]);

  // TUTOR-PRACTICE-RETURN-1 — in the tutor's panel only: keep the host's handback getter current, so whichever
  // way the panel closes the tutor reads the student's picks, typed working (saved, else the unsaved draft) and
  // the grader's result for the questions that were marked. Reads state + refs at CLOSE time; computes nothing
  // until then.
  const handbackSlot = overlay?.handback;
  useEffect(() => {
    if (!handbackSlot) return;
    handbackSlot.current = () =>
      buildPracticeHandback(
        committedPoolSelection.displayed.map((q, index) => {
          const qId = String(q.id);
          const opts = Array.isArray(q.options) ? q.options.map(String) : null;
          const pickedIdx = mcqSelections[qId];
          const verdict = mcqResults[qId];
          const typed = (w: SolutionCheckerSavedWorking | null | undefined) =>
            w && w.kind === "typed" && typeof w.textAnswer === "string" && w.textAnswer.trim() ? w.textAnswer : null;
          const graded = batchResult?.entries[index]?.graded ?? gradedResults[qId] ?? null;
          return {
            qNumber: index + 1,
            questionId: qId,
            questionText: String(q.questionText || ""),
            options: opts,
            pickIndex: typeof pickedIdx === "number" && pickedIdx >= 0 ? pickedIdx : null,
            keyIndex: opts ? resolveCorrectOptionIndex(undefined, q.answer ? String(q.answer) : undefined, opts) : null,
            pickCorrect: verdict === "correct" ? true : verdict === "wrong" ? false : null,
            typedWorking: typed(savedAnswers[qId]) ?? typed(draftAnswersRef.current[qId]),
            // TUTOR-PRACTICE-PHOTO-1 - only the fact of an upload; the image never leaves this page.
            uploadedWorking: [savedAnswers[qId], draftAnswersRef.current[qId]].some((w) => !!w && (w.kind === "photo" || w.kind === "pdf")),
            graded,
          };
        }),
      );
    return () => {
      handbackSlot.current = null;
    };
  }, [handbackSlot, committedPoolSelection.displayed, mcqSelections, mcqResults, savedAnswers, batchResult, gradedResults]);

  /** \u2605\u2605 INCLUSION IS BY WORKING, NEVER BY TYPE \u2014 and the decision is the SERVICE's, not
   *  this page's. `selectQuickPracticeBatch` inspects only what the student produced. */
  const qpSetKey4Reveal = `${filterSignature}::${sessionIdentityAt}::${freshSetNonce}`;
  const revealedById = useMemo(() => (qpRevealed.key === qpSetKey4Reveal ? qpRevealed.byId : {}), [qpRevealed, qpSetKey4Reveal]);
  /** REVEAL-ANSWER-1 — a revealed question is never sent for grading again (the server refuses it too). */
  const batchSelection = useMemo(
    () => selectQuickPracticeBatch(sessionAnswers.filter((a) => !(String(a.questionId) in revealedById))),
    [sessionAnswers, revealedById],
  );
  /** SCORECARD-HONEST-1 R1 - the answers that carry working (to be checked, or held back over the photo cap): the ONLY questions
   *  with no outcome yet that are NOT "Not attempted · 0" when the set is final at Finish. */
  const qpWorkIds = useMemo(
    () => new Set([...batchSelection.batch, ...batchSelection.overCap].map((a) => String(a.questionId))),
    [batchSelection.batch, batchSelection.overCap],
  );
  /** Displayed labels for the questions with nothing saved at all \u2014 named at the
   *  confirmation step so a student can go back rather than pay for a second call. */
  const unansweredLabels = useMemo(
    () => batchSelection.skipped.filter((a) => !(String(a.questionId) in revealedById)).map((a) => `Q${a.qNumber}`),
    [batchSelection.skipped, revealedById],
  );
  /** ★ The SAME naming shape as `unansweredLabels`, deliberately — a student who is
   *  over the photo cap is told WHICH questions were held back, not a count. */
  const overCapLabels = useMemo(
    () => batchSelection.overCap.map((a) => `Q${a.qNumber}`),
    [batchSelection.overCap],
  );

  /** "Marked now \u00b7 free" \u2014 EVERY option pick, whether or not working was also saved.
   *  \u2605 An MCQ with working appears in BOTH halves deliberately: the MARK came from the
   *  local compare and cost nothing; the DIAGNOSIS came from the batch. Collapsing them
   *  would hide which half the student paid for. */
  const markedNowRows = useMemo<ScorecardSplitRow[]>(
    () =>
      sessionAnswers
        .filter((a) => a.pickedCorrect != null)
        .map((a) => {
          const marks = Number(a.marks) || 0;
          const picked = optionLetter(a.options, a.pickedOption);
          const correct = optionLetter(a.options, a.answer);
          const detail = a.pickedCorrect
            ? `Correct \u00b7 ${marks} mark${marks === 1 ? "" : "s"}`
            : picked && correct
              ? `Chose (${picked}) \u00b7 answer is (${correct}) \u00b7 0 / ${marks}`
              : `Not quite \u00b7 0 / ${marks}`;
          return {
            tag: `Q${a.qNumber}`,
            // PRACTICE-REVIEW-HONEST-1 — shown, labelled, and left out of `mcqMarks` below.
            detail: reviewMcqIds[String(a.questionId)] ? `Review attempt \u00b7 ${detail}` : detail,
            tone: a.pickedCorrect ? "good" : "miss",
          } as ScorecardSplitRow;
        }),
    [sessionAnswers, reviewMcqIds],
  );

  /** PRACTICE-HONESTY-1 — the MCQ marks the student has ALREADY earned, from the local
   *  option compare (free, instant). CBSE never step-marks an MCQ, so each answered MCQ
   *  contributes its whole mark or nothing. `total` is the marks on the MCQs ANSWERED —
   *  an unanswered MCQ is not counted against the student. */
  const mcqMarks = useMemo(() => {
    let awarded = 0;
    let total = 0;
    for (const a of sessionAnswers) {
      if (a.pickedCorrect == null) continue;
      if (reviewMcqIds[String(a.questionId)]) continue; // PRACTICE-REVIEW-HONEST-1
      const marks = Number(a.marks) || 0;
      total += marks;
      if (a.pickedCorrect) awarded += marks;
    }
    return { awarded, total };
  }, [sessionAnswers, reviewMcqIds]);

  /** PRACTICE-HONESTY-1 · THE STEPS LOCK. A question's solution steps stay locked until the
   *  student has TRIED it (picked an option, saved working, or had working checked) or the
   *  session is finished — and stay unlocked in review mode (see `reviewMode`). */
  const isStepsLocked = useCallback(
    (qId: string) =>
      !(mcqResults[qId] || savedAnswers[qId] || gradedResults[qId]) && !sessionFinished && !reviewMode,
    [mcqResults, savedAnswers, gradedResults, sessionFinished, reviewMode],
  );
  /** "Back to this set (see the steps)" — reopen the SAME set with every step unlocked.
   *  The scorecard is DISMISSED (not merely un-finished): on a set where every question is
   *  attempted, `allDone` alone would re-raise it at once and the student could never get
   *  back to the list. "Finish session" un-dismisses it, so the result is one tap away. */
  // PDF-FEEDBACK-1 - the graded-sheet download's busy / progress / failure line (used further down). PDF-FEEDBACK-2: a failure
  // line belongs to the scorecard it happened on - it is cleared whenever a scorecard opens or closes, never carried onto the next.
  const qpPdf = usePdfDownload();
  // PDF-LIGHT-1: a Quick Practice result on screen -> fetch the PDF engine when idle on a fast connection.
  usePdfPreload(batchResult !== null);
  // DEPLOY-MIDTEST-1: a Quick Practice set being answered, graded or its result on screen -> hold the sitting guard + warm its chunks.
  useSittingGuard(sessionAnswers.length > 0 || batchGrading || batchResult !== null);
  const qpClearPdfError = qpPdf.clearError;
  /** Show the scorecard (the Finish tap's own work; the gate's Continue / Skip lands here too). */
  const finishNow = useCallback(() => {
    qpClearPdfError();
    // QP-NO-REVIEW-GRADE-1 — the gradable working is fixed at the first Finish (never in review).
    if (!reviewMode) setWorkingAtFinish({ ...savedAnswers });
    setFinishGate(null);
    setScorecardDismissed(false);
    setSessionFinished(true);
    setReviewMode(true);
  }, [reviewMode, savedAnswers, qpClearPdfError]);
  /**
   * QP-WORKING-AFTER-1 (owner design) — "Finish session": if any WRITTEN (subjective) question has
   * no saved working, the gate first (once per Finish tap; never a loop — its Continue and Skip go
   * straight to the scorecard). Only BEFORE the scorecard: once it has been seen (review mode) or
   * the set is graded, Finish shows the scorecard as it always did.
   */
  const requestFinish = useCallback(() => {
    // GATE-QP-1: no written answers are collected on a walled account, so there is nothing for the Finish gate to ask for.
    if (!reviewMode && !batchResult && !qpWall) {
      const items: FinishGateItem[] = [];
      filteredQuestions.forEach((q, index) => {
        const id = String(q.id);
        const opts = Array.isArray(q.options) ? q.options.map(String) : null;
        if (isObjectiveQuestion(q.format, q.section, opts) || savedAnswers[id]) return;
        items.push({ q, qNumber: index + 1, draft: draftAnswersRef.current[id] ?? null });
      });
      if (items.length > 0) {
        setFinishGate(items);
        return;
      }
    }
    finishNow();
  }, [reviewMode, batchResult, qpWall, filteredQuestions, savedAnswers, finishNow]);

  const backToSetForReview = useCallback(() => {
    setReviewMode(true);
    setSessionFinished(false);
    setScorecardDismissed(true);
  }, []);

  /** The post-grade split rows, under the heading RESULTS-1 shipped as "Ready to grade"
   *  and \u00a79a corrects to "Diagnosed from your working" \u2014 because by the time this renders
   *  the grading has HAPPENED. Honest-or-silent: an answer the grader could not read
   *  contributes no row here; it appears on the sheet below in its ungraded state. */
  const diagnosedRows = useMemo<ScorecardSplitRow[]>(() => {
    if (!batchResult || batchResult.outcome !== "graded") return [];
    const rows: ScorecardSplitRow[] = [];
    for (const saved of batchSelection.batch) {
      const graded = batchResult.entries[saved.qNumber - 1]?.graded;
      if (!graded) continue;
      const kind = dominantMistakeKind(graded);
      rows.push({
        tag: `Q${saved.qNumber}`,
        detail: (saved.objective
          ? kind
            ? isHabitOnlyQuestion(graded)
              // MCQ-TYPE-2 — right option, flawed working: the habit, with the kept mark.
              ? (questionChipText(graded) ?? MISTAKE_KIND_LABEL[kind])
              : `${MISTAKE_KIND_LABEL[kind]} \u2014 read from your working`
            : "Working read \u2014 no mistake type found"
          : `${graded.marksAwarded} / ${graded.totalMarks}${kind ? ` \u00b7 ${MISTAKE_KIND_LABEL[kind]}` : ""}`),
        tone: saved.objective ? "diagnose" : "pending",
      });
    }
    return rows;
  }, [batchResult, batchSelection.batch]);

  /** PRACTICE-REVIEW-HONEST-1 — the batch's entries with every review-mode outcome removed:
   *  a review answer's `graded` (working saved in review) and a review pick's `mcq`. What is
   *  left is what the student did BEFORE seeing the steps. Feeds the persisted session record
   *  and the graded sheet's totals; a stripped entry carries no outcome, so it is omitted
   *  from the record's results exactly like an unanswered question (never a fabricated 0). */
  const scoredBatchEntries = useMemo<QuickPracticeEntry[] | null>(() => {
    if (!batchResult) return null;
    return finaliseQuickPracticeEntries(withQpReveals(batchResult.entries.map((e) => {
      const id = String(e.questionId);
      // QP-NO-REVIEW-GRADE-1 — no review WORKING is ever graded (it is never sent), so only a review
      // PICK is stripped here; a graded entry is always working as it stood at Finish.
      if (!reviewMcqIds[id]) return e;
      const next: QuickPracticeEntry = { ...e };
      if (reviewMcqIds[id]) {
        delete next.mcq;
        delete next.pickedOption; // FOLLOWUPS-1 C1 — a review pick is never stored either
      }
      return next;
    }), revealedById), qpWorkIds);
  }, [batchResult, reviewMcqIds, revealedById, qpWorkIds]);

  const handleSaveAnswer = useCallback((qId: string, working: SolutionCheckerSavedWorking) => {
    setSavedAnswers((prev) => ({ ...prev, [qId]: working }));
    // PRACTICE-REVIEW-HONEST-1 — working saved after the steps were seen is a review attempt
    // (a pre-Finish answer RE-saved in review becomes one too: the working sent is post-steps).
    if (reviewMode) setReviewSavedIds((prev) => (prev[qId] ? prev : { ...prev, [qId]: true }));
  }, [reviewMode]);
  /** QP-WORKING-AFTER-1 — a box's unsaved draft (no API call; null once saved / cleared). */
  const handleDraftAnswer = useCallback((qId: string, working: SolutionCheckerSavedWorking | null) => {
    if (working) draftAnswersRef.current[qId] = working;
    else delete draftAnswersRef.current[qId];
  }, []);
  const handleRemoveAnswer = useCallback((qId: string) => {
    setSavedAnswers((prev) => {
      if (!(qId in prev)) return prev;
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  }, []);

  /**
   * \u2605\u2605 THE ONE PAID CALL. Fired by the student's explicit "Grade my N answers" tap and
   * by nothing else \u2014 not by Finish, not by a mount, not by an effect. `batchGrading`
   * guards a double tap, so one confirmed session issues EXACTLY ONE call.
   */
  const runGradeBatch = useCallback(async (limitTo: number | null, continueFrom?: GradingJobInterruptedError) => {
    // BUGFIX-1 (B1): only a GRADED result ends the flow. A `skipped-error` result is kept
    // (its free MCQ marks still feed the session record below) but it must NOT block the
    // retry its own copy promises: the button stays enabled after a failure, and before
    // this guard read `batchResult` alone, the tap did nothing at all.
    if (batchGrading || batchResult?.outcome === "graded") return;
    if (batchSelection.batch.length === 0) return;
    setBatchGrading(true);
    setBatchStage(null);
    setBatchError(null);
    fairUse.clearLimit();
    qpLastLimitRef.current = limitTo;
    if (!continueFrom) qpJob.reset();
    // FAIR-USE-UI-1 (UI2): the student agreed to "we'll mark the first R" - so EXACTLY the
    // first R batched answers, in their displayed order, keep their working. Every other
    // answer is sent without it, so the service's own selection (by working) batches
    // those R and nothing else; the grading service itself is untouched.
    let answersToSend = sessionAnswers;
    if (limitTo !== null) {
      const keep = new Set(batchSelection.batch.slice(0, limitTo).map((a) => a.qNumber));
      answersToSend = sessionAnswers.map((a) =>
        keep.has(a.qNumber) ? a : { ...a, imageBase64: null, imageMimeType: null, textAnswer: null },
      );
    }
    const worksheetId = quickPracticeBatchId(filterSignature, sessionIdentityAt);
    // J2 — stored with the job (text only) so a reload can finish THIS grade: the session's
    // record identity, the same values the record effect below writes with.
    const mtId = isMultiTopic
      ? multiTopicSessionIdentity(multiTopics.map((t) => ({ slug: t.canonicalSlug, label: t.label })))
      : null;
    const jobContext: QuickPracticeJobContext = {
      worksheetId,
      subject: subjectKey,
      answers: storableAnswers(answersToSend),
      persist: {
        title: mtId
          ? isFullSubject
            ? `Full ${subjectKey} · Practice set`
            : mtId.title
          : topicLabel
            ? `${topicLabel} · Practice set`
            : "Practice set",
        subject: toSessionSubject(subjectKey),
        topicSlug: mtId ? mtId.topicSlug : canonicalTopicKey || topicParam,
        ...(mtId ? { topicKeys: mtId.topicKeys } : {}),
        filterSignature,
        startedAt: sessionIdentityAt,
      },
    };
    // QP-NO-REVIEW-GRADE-1 (owner ruling 23 Oct 22:48) — working saved after the scorecard is never
    // sent (see `sessionAnswers`), so every answer in this batch is a real attempt, recorded as
    // usual. (Replaces PRACTICE-REVIEW-HONEST-1's "graded but not recorded" review attempts.)
    const result = await gradeQuickPracticeBatch({
      worksheetId,
      subject: subjectKey,
      answers: answersToSend,
      user: authUserForJourney,
      onStage: setBatchStage,
      job: {
        store: qpJobStore,
        paperKey: worksheetId,
        context: jobContext,
        onProgress: qpJob.onProgress,
        ...(continueFrom ? { continueFrom } : {}),
      },
    });
    setBatchGrading(false);
    setBatchStage(null);
    if (result.outcome === "graded") qpJob.reset();
    if (result.outcome === "skipped-signin-required") {
      // ★★ NO CALL WAS MADE — the service refused before the network (`calls: 0`). The
      // student meets an OFFER, not the 402 they would otherwise have earned. Their MCQ
      // marks stay on screen behind it, exactly as on the premium path.
      setSignInToGrade(true);
      return;
    }
    if (result.outcome === "skipped-premium-required") {
      // \u2605\u2605 \u00a74b \u2014 GATE-2's sheet, NOT the error box. The student learns the boundary and
      // keeps everything they scored for free; nothing red, nothing about a fault.
      setPremiumBlock(result.premiumRequired ?? { feature: "unknown", trialEndedAt: null });
      return;
    }
    setBatchResult(result);
    if (result.outcome === "graded") {
      fairUse.noteGraded();
      // ACTIVATION-1 · L4 — once per graded set; the bare event name only.
      trackPracticeGraded(worksheetId);
      // SHW-3: the student now has graded work - re-read the type-first signal (local, no cloud).
      setGradedBatchesThisMount((n) => n + 1);
    }
    // J2 §6 — interrupted: the marked rows stay on screen with "grade the remaining N"; the
    // free MCQ marks still feed today's record (the result above), and no error box.
    if (result.jobInterrupted) {
      qpJob.captureInterrupted(result.jobInterrupted);
      return;
    }
    if (result.outcome === "skipped-error") {
      // FAIR-USE-UI-1 (UI1): a fair-use refusal (carried through the service by NAME) shows
      // the calm limit panel instead of the error box. Dark -> today's path, unchanged.
      if (result.errorName === "FairUseLimitError" && (await fairUse.handleRefusal({ name: result.errorName }))) return;
      // BUGFIX-1 (B2, P3): a SignInAgainError (by NAME, carried through the service as
      // `errorName`) shows its own sign-in-again message; every other failure keeps
      // today's copy.
      setBatchError(
        (result.errorName === "SignInAgainError" || result.errorName === "UploadTooLargeError") && result.error
          ? result.error
          : "We could not grade your answers just now. Your MCQ marks are safe \u2014 try grading again in a moment.",
      );
    }
  }, [batchGrading, batchResult, batchSelection.batch, filterSignature, sessionIdentityAt, subjectKey, sessionAnswers, authUserForJourney, isMultiTopic, multiTopics, isFullSubject, topicLabel, canonicalTopicKey, topicParam, qpJobStore, qpJob.reset, qpJob.onProgress, qpJob.captureInterrupted, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal]);

  /** The student's "Grade my N answers" tap. FAIR-USE-UI-1 (UI2): with fewer checks left
   *  than answers, ask first; with none left, show the limit panel and send nothing.
   *  Reads the snapshot already on the page - never waits on the usage endpoint. */
  const handleGradeBatch = useCallback(async () => {
    if (batchGrading || batchResult?.outcome === "graded") return;
    const plan = fairUse.planGrade(batchSelection.batch.length);
    if (plan.action === "blocked") {
      fairUse.showLimit(plan.limit);
      return;
    }
    if (plan.action === "confirm") {
      setFairUseConfirm(plan.remaining);
      return;
    }
    await runGradeBatch(null);
  }, [batchGrading, batchResult, batchSelection.batch.length, fairUse.planGrade, fairUse.showLimit, runGradeBatch]);

  // \u2500\u2500 The QP session record (LOCKED \u00a71a as amended \u2014 NON-COUNTING) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  // Written when the scorecard FIRST appears, not on the "Finish session" click alone:
  // `showScorecard` is (sessionFinished || allDone), so a student who answers every
  // question reaches the scorecard WITHOUT ever tapping Finish — hanging the write off
  // the click would silently miss exactly the most-complete sessions. Either route is a
  // finish; both land here.
  //
  // Latched by session identity (the scorecard re-renders), so the write is one-shot.
  // Nothing is written before this point: an ABANDONED session allocates no id and
  // leaves no record (owner ruling), and there is no unmount/beforeunload hook — a
  // closed tab writes nothing, by design.
  useEffect(() => {
    if (!showScorecard) return;
    // LIMITS-1 PR-2 — a set that is not today's allowed graded set is not saved as a session record.
    if (qpGate.status !== "open") return;
    const displayed = committedPoolSelection.displayed;
    if (displayed.length === 0) return;
    // ★ WAIT FOR THE SESSION'S OUTCOME TO BE FINAL. With answers awaiting the batch, the
    // marks do not exist yet — writing here would durably record a set as MCQ-only and,
    // because the id is idempotent, the graded write would then OVERWRITE with the right
    // figures only if it ever came. Holding the write until the student has confirmed (or
    // until there is nothing to confirm) means the record is written once, correct.
    if (!batchResult && batchSelection.batch.length > 0) return;
    // BUGFIX-1: the latch carries the batch OUTCOME as well as the session identity. A
    // failed grade still writes today's MCQ-only record; a successful RETRY must then be
    // allowed to write again (same idempotent doc id, now with the graded marks) instead
    // of being latched out by the failure. A second failure repeats no write.
    // REVEAL-ANSWER-1: a reveal changes the set's result, so it re-writes the SAME record (the latch carries the revealed ids).
    // QP-MISSING-PAGE-1: a missing-page merge re-writes the SAME record (the latch carries its revision).
    const identityKey = `${filterSignature}::${displayed.map((q) => String(q.id)).join(",")}::${batchResult?.outcome ?? "none"}::rv${Object.keys(revealedById).sort().join("|")}::mp${qpMissingRev}`;
    if (recordedSessionRef.current === identityKey) return;
    recordedSessionRef.current = identityKey;

    /* ★★ §4c · #606's CONTRACT, PRESERVED THROUGH THE FLIP. ONE graded set writes ONE
       SessionRecord and ONE perQuestion payload, idempotent by doc id, with EVERY
       DISPLAYED question id on the record while the payload stays sparse — a batch
       grades a subset, and a question with no outcome carries neither `graded` nor `mcq`
       so it is OMITTED from the results rather than padded with a fabricated 0.

       ★ WHAT MOVED: the entries now come from the BATCHED result when there was one.
       `gradeQuickPracticeBatch` returns one entry per displayed question in displayed
       order (its `baseEntries` are built from the same array this page passed in), with
       the local MCQ outcome already folded in — so the record shape is identical to what
       the per-question path produced, and the latch below still fires exactly once. */
    // PRACTICE-REVIEW-HONEST-1 — review-mode outcomes are never persisted (both branches).
    const pickById = new Map(
      sessionAnswers.filter((a) => a.pickedOption).map((a) => [String(a.questionId), String(a.pickedOption).trim()] as const),
    );
    const entries: QuickPracticeEntry[] = scoredBatchEntries
      ? scoredBatchEntries
      : finaliseQuickPracticeEntries(displayed.map((q) => {
          const qId = String(q.id);
          return {
            questionId: qId,
            marks: Number(q.marks) || 0,
            section: q.section,
            format: q.format,
            // A graded result carries real working; a bare MCQ click carries none. Keyed
            // off which INTERACTION produced the outcome, never off `format === "mcq"` —
            // a student can submit written working for an MCQ, and that working is real.
            ...(gradedResults[qId] && !reviewSavedIds[qId] ? { graded: gradedResults[qId] } : {}),
            ...(mcqResults[qId] && !reviewMcqIds[qId] ? { mcq: mcqResults[qId] } : {}),
            // FOLLOWUPS-1 C1 — the pick's option text, STORED ONLY (never a review pick).
            ...(!reviewMcqIds[qId] && pickById.get(qId) ? { pickedOption: pickById.get(qId)! } : {}),
            // REVEAL-ANSWER-1 — a question the student gave up: its final 0, with the answer shown.
            ...(qId in revealedById ? { revealed: { model: revealedById[qId] } } : {}),
          };
        }), qpWorkIds);

    // Multi-topic: a mixed set has no single topic — build an honest joined identity
    // ("mixed:a+b" slug, "Mixed: A, B · Practice set" title, ALL topicKeys). Per-question
    // attribution to the tutor still flows through each question's own `q.topicKey` on the
    // live objects (see askTutorAboutQuestion) — this is the session-level label only.
    const mtIdentity = isMultiTopic
      ? multiTopicSessionIdentity(
          multiTopics.map((t) => ({ slug: t.canonicalSlug, label: t.label })),
        )
      : null;
    persistQuickPracticeSession({
      user: authUserForJourney,
      title: mtIdentity
        ? isFullSubject
          ? `Full ${subjectKey} · Practice set`
          : mtIdentity.title
        : topicLabel
          ? `${topicLabel} · Practice set`
          : "Practice set",
      subject: toSessionSubject(subjectKey),
      topicSlug: mtIdentity ? mtIdentity.topicSlug : canonicalTopicKey || topicParam,
      // Carry EVERY chosen topic on the record (single-topic → undefined → the record's
      // existing `[slug]` default, byte-identical).
      topicKeys: mtIdentity ? mtIdentity.topicKeys : undefined,
      filterSignature,
      startedAt: sessionIdentityAt,
      entries,
      // IQ-RESULTS-1 - a set opened from Important Questions ("practise more like this" -> navigateToPractice,
      // whose source is "hpq_similar" / "hpq") carries a display tag; every other set is unchanged.
      ...(/^hpq/.test(String(navState.source ?? "")) ? { practiceSource: "important-questions" as const } : {}),
    });
  }, [
    showScorecard, committedPoolSelection.displayed, gradedResults, mcqResults,
    authUserForJourney, topicLabel, subjectKey, canonicalTopicKey, topicParam,
    filterSignature, sessionIdentityAt, isMultiTopic, isFullSubject, multiTopics,
    batchResult, batchSelection.batch.length, scoredBatchEntries, reviewSavedIds, reviewMcqIds,
    sessionAnswers, qpGate.status, navState.source, revealedById, qpMissingRev, qpWorkIds,
  ]);

  // ── START-HERE-1 ────────────────────────────────────────────────────────────────────
  // (a) The id of THIS set's session record — the very code the write above derives
  // (quickPracticeCode of the same identity) — so a scorecard question can hand the tutor
  // `from=<record id>`. Single-topic sets only: a mixed set has no one topic to open the tutor on.
  const sessionRecordId = useMemo(() => {
    const displayed = committedPoolSelection.displayed;
    if (isMultiTopic || displayed.length === 0) return null;
    return quickPracticeCode(toSessionSubject(subjectKey), {
      topicSlug: canonicalTopicKey || topicParam,
      filterSignature,
      questionIds: displayed.map((q) => String(q.id)),
      startedAt: sessionIdentityAt,
    });
  }, [committedPoolSelection.displayed, isMultiTopic, subjectKey, canonicalTopicKey, topicParam, filterSignature, sessionIdentityAt]);

  // (b) `start_here_graded`, ONCE per Start-here set, when its scorecard first shows with at
  // least one counted answer. Counts only — no id, no text.
  const startHereSet = qp.get("src") === START_HERE_SRC;
  // SHW-2 — the answer box's first-selected tab: "type" on a Start-here WRITTEN set or for a
  // zero-graded student; otherwise undefined (upload, unchanged). Display only.
  const answerBoxDefault = typeFirstAnswerMode(zeroGradedForAnswerBox, {
    startHereWritten: startHereSet && qp.get("qt") === "written",
  });

  // MOMENTS-1 — who sees Byte & Ziggy on this page (components/guide/moments). DISPLAY ONLY: the
  // MCQ is graded by the card exactly as before; nothing here touches a mark or a record.
  //   M3 (first session): a signed-in GUIDE-arm student with ZERO graded results on the SERVER's
  //     answer (`qpMomentGraded`), on a built five-question MCQ set ("1 of 5" is then true). Byte asks
  //     for a tap; after the FIRST tap of this mount, Ziggy cheers in his place only if it was
  //     correct (and goes at the next tap); a wrong first tap → Byte simply goes.
  //   M8 (problem): the set failed to load on the bank chunk / the timeout, guide arm, every time.
  //     No answer exists yet on this page, so Ziggy never says "Your answer is safe" here.
  const qpMomentUid = authUserForJourney && !authUserForJourney.isLocalSession ? authUserForJourney.uid : null;
  const qpM3Eligible =
    !overlay &&
    isBuilt &&
    !reviewMode &&
    !isLoading &&
    !error &&
    filteredQuestions.length === 5 &&
    filteredQuestions.every((q) => Array.isArray(q.options) && q.options.length > 0) &&
    firstSessionAudience(qpMomentUid, qpMomentGraded);
  // Review M1: Ziggy's "1 of 5" needs EXACTLY ONE recorded answer on screen, and it must be the
  // stored first tap, correct. After a refresh (0 answers) nobody speaks until a new first tap.
  const qpAnswered = Object.keys(mcqResults);
  const qpM3Step: "byte" | "ziggy" | null = !qpM3Eligible
    ? null
    : qpFirstTap === null
      ? qpM3Asked || qpAnswered.length > 0
        ? null
        : "byte"
      : qpFirstTap.result === "correct" &&
          qpAnswered.length === 1 &&
          qpAnswered[0] === qpFirstTap.id &&
          mcqResults[qpFirstTap.id] === "correct"
        ? "ziggy"
        : null;
  const qpLoadMoment = inGuideArm(qpMomentUid);
  useEffect(() => {
    if (!startHereSet || !showScorecard || startHereGradedRef.current) return;
    // START-HERE-WRITTEN: a written answer is graded in the batch at Finish (it never lands in
    // `gradedResults`), so a graded batch also counts as the set's first graded result.
    if (sessionStats.attemptedInSet <= 0 && batchResult?.outcome !== "graded") return;
    startHereGradedRef.current = true;
    trackOnboardingEvent("start_here_graded", {
      subject: analyticsSubject(subjectKey),
      correct: sessionStats.localMcqCorrect,
      total: filteredQuestions.length,
    });
  }, [startHereSet, showScorecard, sessionStats.attemptedInSet, sessionStats.localMcqCorrect, filteredQuestions.length, subjectKey, batchResult?.outcome]);

  // ── QP-SCORECARD-2 B + C ─────────────────────────────────────────────────────────────
  // A SAVED session's scorecard, reopened READ-ONLY from the student's own stored record +
  // perQuestion payload (+ the bank's own rows for the right option and the steps). Reached
  // from "Your past sessions" (this page, or the hub via `review=<id>`) and from the tutor's
  // back arrow (C: the scorecard's tutor hop carries `returnTo=<this page>&review=<id>`).
  // ★ READ-ONLY: nothing here writes a record, an attempt or a mistake, or fires an event —
  //   `persistQuickPracticeSession` / `recordAttempt` / `recordMistake` / `trackPracticeGraded`
  //   / `start_here_graded` are unreachable from it (the effects above key off the LIVE set).
  // ★ Local-first (works offline on this device), then the cloud. An unreadable record, a
  //   record of another account, or another surface's record → the plain page, silently.
  type BankRow = ReturnType<typeof getBankRows>[number];
  const [qpReopen, setQpReopen] = useState<{
    record: SessionRecord;
    payload: SessionPerQuestionPayload | null;
    bank: Map<string, BankRow>;
  } | null>(null);
  // QP-GRADED-SHEET-1 — "Download graded answer sheet (PDF)" on the live, batch-graded and
  // reopened scorecards. Display / export only: it renders the response already on screen through
  // the SHARED graded print doc; nothing is graded, scored or recorded. One download at a time.
  // PDF-FEEDBACK-1: the button says "Making your PDF… page X of N" while the sheet is made, and a PDF that could not be made
  // says so on the scorecard (was a silent catch: the student tapped and nothing happened). `qpPdf` is declared above `finishNow`.
  const qpSheetDownloading = qpPdf.busy;
  const qpPdfRun = qpPdf.run;
  const downloadQpGradedSheet = useCallback((sheet: QuickPracticeGradedSheet | null) => {
    if (!sheet) return;
    void qpPdfRun((onProgress) => downloadQuickPracticeGradedSheet(sheet, onProgress));
  }, [qpPdfRun]);
  const reopenSeqRef = useRef(0);
  const reopenUid = !overlay && authUserForJourney?.uid && !authUserForJourney.isLocalSession ? authUserForJourney.uid : null;
  // QP-HISTORY-1 - one loader for "reopen" and "download": the student's OWN stored record (local-first,
  // then the cloud), its perQuestion payload and the bank's rows. Null = unreadable / another account's
  // / another surface's record (callers stay silent, as before).
  const loadSavedSession = useCallback(async (recordId: string) => {
    if (!reopenUid || !recordId) return null;
    let record = loadLocalSessionRecords(reopenUid).find((r) => r.id === recordId) ?? null;
    if (!record) record = (await getSessionRecordsFromCloud(reopenUid)).find((r) => r.id === recordId) ?? null;
    if (!record || record.surface !== "quick-practice" || !recordBelongsToUid(record, reopenUid)) return null;
    const payload = await getSessionPerQuestion(reopenUid, record.perQuestionRef).catch(() => null);
    const bank = new Map<string, BankRow>();
    try {
      const slugs = bankChaptersFor(record.topicKeys || []);
      await ensureBankChapters(slugs);
      for (const row of getBankRows(slugs)) bank.set(String(row.id), row);
    } catch {
      /* the bank chapter could not load (offline, not cached): the rows show what the record holds */
    }
    return { record, payload, bank };
  }, [reopenUid]);
  const openSavedSession = useCallback(async (recordId: string) => {
    if (!reopenUid || !recordId) return;
    const seq = ++reopenSeqRef.current;
    try {
      const loaded = await loadSavedSession(recordId);
      if (!loaded) return;
      if (seq !== reopenSeqRef.current) return;
      qpClearPdfError();
      setQpReopen(loaded);
    } catch {
      /* honest fallback: the plain page */
    }
  }, [reopenUid, loadSavedSession, qpClearPdfError]);

  // QP-HISTORY-1 - "Your sessions" panel (header control, lazy overlay). `?history=1` (the Practice
  // hub's "Your past sessions" link) opens it once on arrival, then the flag is stripped.
  const [qpHistoryOpen, setQpHistoryOpen] = useState(false);
  const historyParam = qp.get(QP_HISTORY_PARAM);
  const historyConsumedRef = useRef(false);
  useEffect(() => {
    if (!historyParam || authLoading || historyConsumedRef.current) return;
    historyConsumedRef.current = true;
    const sp = new URLSearchParams(location.search);
    sp.delete(QP_HISTORY_PARAM);
    const search = sp.toString();
    navigate({ pathname: location.pathname, search: search ? `?${search}` : "" }, { replace: true, state: location.state });
    if (reopenUid && historyParam === "1") setQpHistoryOpen(true);
  }, [historyParam, authLoading, reopenUid, location.pathname, location.search, location.state, navigate]);
  // A row's "Download graded sheet": the SAME sheet the reopened scorecard offers, built from the stored
  // payload + the bank's rows, through the SAME download path and progress / failure lines.
  const downloadSavedSessionSheet = useCallback(async (record: SessionRecord) => {
    qpClearPdfError();
    const ok = await qpPdfRun(async (onProgress) => {
      const loaded = await loadSavedSession(record.id);
      const response = loaded?.payload?.response ?? null;
      if (!loaded || !quickPracticeHasGradedSheet(response)) throw new Error("no graded sheet");
      const sheet = buildQuickPracticeGradedSheet({
        questions: (loaded.record.questionIds || []).map((qid) => loaded.bank.get(qid) ?? { id: qid }),
        response,
        name: loaded.record.title,
        code: loaded.record.id,
        subject: loaded.record.subject === "science" ? "Science" : "Maths",
        grade: String(grade),
        createdAt: new Date(loaded.record.gradedAt).toISOString(),
        // The reopened scorecard's own note (variant.note): marks lost on a tap-only set with no typed four-type.
        note:
          (storedTapMarksLost(response?.results) ?? 0) > 0 &&
          !(loaded.record.fourType && (loaded.record.fourType.conceptual || loaded.record.fourType.calculation || loaded.record.fourType.silly || loaded.record.fourType.presentation))
            ? UNTYPED_MARKS_NOTE
            : null,
      });
      if (!sheet) throw new Error("no graded sheet");
      await downloadQuickPracticeGradedSheet(sheet, onProgress);
    });
    return ok;
  }, [loadSavedSession, qpClearPdfError, qpPdfRun, grade]);

  // C — ONE reopen per return: the `review` param is consumed once, then stripped with
  // `replace` (no extra history entry). Waits for auth to resolve; signed-out / overlay → just
  // stripped (the page is otherwise unchanged).
  const reviewParam = qp.get(SCORECARD_REVIEW_PARAM);
  const reviewConsumedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!reviewParam || authLoading) return;
    if (reviewConsumedRef.current === reviewParam) return;
    reviewConsumedRef.current = reviewParam;
    const sp = new URLSearchParams(location.search);
    sp.delete(SCORECARD_REVIEW_PARAM);
    const search = sp.toString();
    navigate({ pathname: location.pathname, search: search ? `?${search}` : "" }, { replace: true, state: location.state });
    void openSavedSession(reviewParam);
  }, [reviewParam, authLoading, location.pathname, location.search, location.state, navigate, openSavedSession]);

  // ── QP-UPLOAD-LATER ──────────────────────────────────────────────────────────────────
  // "Upload later" for the written questions with nothing checked yet: the record is written
  // NOW with the outcomes so far (same id), plus a text-only snapshot of what is waiting. The
  // later grade (QuickPracticeLaterUploadPanel) re-serves only those questions and replaces the
  // SAME record. Its own latch (`uploadLaterSaved`), separate from the one-shot graded guard in
  // `runGradeBatch` and from the record effect's `recordedSessionRef`. Never in the tutor overlay.
  const [laterPanel, setLaterPanel] = useState<QuickPracticePaperSnapshot | null>(null);
  const [laterNotice, setLaterNotice] = useState<string | null>(null);
  const [awaitingRefresh, setAwaitingRefresh] = useState(0);
  const [uploadLaterSaved, setUploadLaterSaved] = useState<{ key: string; code: string } | null>(null);
  const [reopenSnapshot, setReopenSnapshot] = useState<QuickPracticePaperSnapshot | null>(null);
  const laterGradedCodeRef = useRef<string | null>(null);
  const uploadLaterSyncRef = useRef<string | null>(null);

  /** The record identity — the same values `runGradeBatch`'s job context carries. */
  const liveRecordIdentity = useMemo<QuickPracticePersistIdentity>(() => {
    const mtId = isMultiTopic
      ? multiTopicSessionIdentity(multiTopics.map((t) => ({ slug: t.canonicalSlug, label: t.label })))
      : null;
    return {
      title: mtId
        ? isFullSubject
          ? `Full ${subjectKey} · Practice set`
          : mtId.title
        : topicLabel
          ? `${topicLabel} · Practice set`
          : "Practice set",
      subject: toSessionSubject(subjectKey),
      topicSlug: mtId ? mtId.topicSlug : canonicalTopicKey || topicParam,
      ...(mtId ? { topicKeys: mtId.topicKeys } : {}),
      filterSignature,
      startedAt: sessionIdentityAt,
    };
  }, [isMultiTopic, multiTopics, isFullSubject, subjectKey, topicLabel, canonicalTopicKey, topicParam, filterSignature, sessionIdentityAt]);

  /** The outcomes the record holds right now, one per displayed question — the same derivation
   *  (and the same review-mode exclusions) as the record effect above. */
  // REVEAL-ANSWER-1 — record on the server FIRST (the set's own grading id), then the questions are given up in this set; the
  // set's record is re-written by the save effect below (its latch carries the revealed ids). Signed-in students only.
  const canRevealQp = !!authUserForJourney?.uid && !authUserForJourney.isLocalSession && !isRevealAnswerDisabled();
  const revealQp = useCallback(
    async (view: WorksheetGradeResponse, indexes: number[]) => {
      if (!canRevealQp || qpRevealBusy) return;
      const displayed = committedPoolSelection.displayed;
      const picked = revealPick(view, indexes, displayed.map((q, i) => ({ qNumber: i + 1, questionText: q.questionText })));
      if (!picked) return;
      setQpRevealBusy(true);
      setQpRevealError(null);
      try {
        const server = await recordRevealOnServer({ worksheetId: quickPracticeBatchId(filterSignature, sessionIdentityAt), questions: picked.questions });
        if (!server.ok) {
          setQpRevealError(server.message);
          return;
        }
        const add: Record<string, RevealedModel | null> = {};
        for (const pq of picked.questions) {
          const q = displayed[pq.qNumber - 1];
          if (q) add[String(q.id)] = bankModelOf(q);
        }
        setQpRevealed((prev) => ({ key: qpSetKey4Reveal, byId: { ...(prev.key === qpSetKey4Reveal ? prev.byId : {}), ...add } }));
      } finally {
        setQpRevealBusy(false);
      }
    },
    [canRevealQp, qpRevealBusy, committedPoolSelection.displayed, filterSignature, sessionIdentityAt, qpSetKey4Reveal],
  );
  /** QP-MISSING-PAGE-1 — grade ONLY the listed answers from the one page; merged into the set (only real grades replace a row), MI
   *  for the newly graded answers once each, and the set's record re-written (same id) from the merged entries. */
  const submitQpMissing = async (image: { imageBase64: string; imageMimeType: string }) => {
    if (!batchResult || batchResult.outcome !== "graded" || qpMissingBusy) return;
    const byId = new Map(sessionAnswers.map((a) => [String(a.questionId), a.qNumber] as const));
    const listed = qpMissingListRef.current.ids.map((id) => byId.get(id)).filter((n): n is number => typeof n === "number");
    setQpMissingBusy(true);
    setQpMissingError(null);
    fairUse.clearLimit();
    try {
      const out = await gradeQuickPracticeMissingPage({
        worksheetId: quickPracticeBatchId(filterSignature, sessionIdentityAt),
        subject: subjectKey,
        answers: sessionAnswers,
        entries: batchResult.entries,
        listed,
        image,
        user: authUserForJourney,
      });
      if (out.kind === "unread") {
        setQpMissingError(out.earlierPage ? MISSING_PAGE_EARLIER_COPY : MISSING_PAGE_STILL_COPY);
        return;
      }
      fairUse.noteGraded();
      setBatchResult((r) => (r ? { ...r, entries: out.entries } : r));
      setQpMissingRev((n) => n + 1);
      if (out.earlierPage) setQpMissingError(MISSING_PAGE_EARLIER_COPY);
      else setQpMissingOpen(false);
    } catch (e) {
      if (await fairUse.handleRefusal(e)) return;
      setQpMissingError(e instanceof Error && (e.name === "GradingNetworkError" || e.name === "UploadTooLargeError" || e.name === "SignInAgainError") ? e.message : MISSING_PAGE_FAILED_COPY);
    } finally {
      setQpMissingBusy(false);
    }
  };
  const withQpRevealBlock = (variant: ScorecardVariant, entries: QuickPracticeEntry[]): ScorecardVariant => {
    const view = qpRevealView(committedPoolSelection.displayed, entries, revealedById);
    // MISSING-PAGE-1 (owner rulings A): the set's answers whose photo could not be read (never a timeout or another reason) are
    // named in the box's own words — "Q3 · Page too blurry to read". Listed only on this surface (see the PR: a Quick Practice
    // merged re-grade of just those answers is a follow-up), never a guessed mark.
    const unread: WorksheetQuestionGrade[] = committedPoolSelection.displayed.flatMap((q, i) => {
      const e = entries[i];
      // REVIEW S2: an answer also given in the app (an MCQ pick) is never flagged as missing from the photo.
      if (String(q.id) in revealedById || !e || e.pickedOption) return [];
      const totalMarks = Number(q.marks) || 0;
      // not found on the photo: "Not attempted · 0" (graded), listed as "No answer found on your pages"
      if (e.notFoundOnPages) return [asNotFoundNotAttempted({ qNumber: i + 1, couldNotRead: true, totalMarks, note: "not found on the uploaded pages" } as WorksheetQuestionGrade)];
      const st = !e.graded ? e.notGraded : undefined;
      return st === "could-not-read" || st === "unread-option" ? [{ qNumber: i + 1, couldNotRead: true, totalMarks } as WorksheetQuestionGrade] : [];
    });
    const listed = { ok: true as const, results: unread, totalQuestions: unread.length, gradedCount: 0, pendingCount: unread.length, gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 0 };
    // QP-MISSING-PAGE-1 — the box's button: on a GRADED set, signed in, only for the listed answers (never a tap-only card).
    const sum = missingPageSummary(listed);
    const canUpload = !!sum && batchResult?.outcome === "graded" && !!authUserForJourney?.uid && !authUserForJourney.isLocalSession;
    if (canUpload) {
      qpMissingListRef.current = {
        ids: unread.map((r) => String(committedPoolSelection.displayed[r.qNumber - 1]?.id ?? "")).filter(Boolean),
        lines: [sum!.notFound.length ? notFoundBoxLine(sum!.notFound, sum!.notFoundCounted) : "", sum!.unreadable.length ? unreadableBoxLine(sum!.unreadable) : ""].filter(Boolean),
      };
    }
    return withMissingPage(withRevealAnswer(variant, view, {
      onReveal: canRevealQp ? (i: number) => void revealQp(view, [i]) : null,
      onRevealAll: canRevealQp ? (ix: number[]) => void revealQp(view, ix) : null,
      busy: qpRevealBusy,
      error: qpRevealError,
    }), listed, canUpload ? { onUpload: () => { setQpMissingError(null); setQpMissingOpen(true); }, busy: qpMissingBusy } : {});
  };

  const liveEntriesSoFar = useMemo<QuickPracticeEntry[]>(() => {
    if (scoredBatchEntries) return scoredBatchEntries;
    const pickById = new Map(
      sessionAnswers.filter((a) => a.pickedOption).map((a) => [String(a.questionId), String(a.pickedOption).trim()] as const),
    );
    return finaliseQuickPracticeEntries(committedPoolSelection.displayed.map((q) => {
      const qId = String(q.id);
      return {
        questionId: qId,
        marks: Number(q.marks) || 0,
        section: q.section,
        format: q.format,
        ...(gradedResults[qId] && !reviewSavedIds[qId] ? { graded: gradedResults[qId] } : {}),
        ...(mcqResults[qId] && !reviewMcqIds[qId] ? { mcq: mcqResults[qId] } : {}),
        ...(!reviewMcqIds[qId] && pickById.get(qId) ? { pickedOption: pickById.get(qId)! } : {}),
        ...(qId in revealedById ? { revealed: { model: revealedById[qId] } } : {}),
      };
    }), qpWorkIds);
  }, [scoredBatchEntries, sessionAnswers, committedPoolSelection.displayed, gradedResults, mcqResults, reviewSavedIds, reviewMcqIds, revealedById, qpWorkIds]);

  /** Written questions with no check yet. An answer already graded in review mode is not waiting. */
  const pendingWrittenNow = useMemo(
    () =>
      pendingWrittenAnswers(sessionAnswers, liveEntriesSoFar).filter(
        (a) => !batchResult?.entries[a.qNumber - 1]?.graded && !gradedResults[String(a.questionId)],
      ),
    [sessionAnswers, liveEntriesSoFar, batchResult, gradedResults],
  );
  /** FOLLOWUPS-4 A — whether the set has "marks so far": the SAME count the record write gates on
   *  (`buildQuickPracticeResponse(...).gradedCount`, persistQuickPracticeSession's own rule — a
   *  graded or tapped question). Copy only; nothing is scored or recorded differently. */
  const hasMarksSoFar = useMemo(() => liveEntriesSoFar.some(hasQuickPracticeOutcome), [liveEntriesSoFar]);
  const uploadLaterKey = `${filterSignature}::${committedPoolSelection.displayed.map((q) => String(q.id)).join(",")}::${pendingWrittenNow.map((a) => a.qNumber).join(",")}`;

  const handleUploadLater = useCallback(() => {
    if (overlay) return;
    const out = saveQuickPracticeUploadLater({
      user: authUserForJourney,
      worksheetId: quickPracticeBatchId(filterSignature, sessionIdentityAt),
      subject: subjectKey,
      persist: liveRecordIdentity,
      answers: sessionAnswers,
      entries: liveEntriesSoFar,
      pending: pendingWrittenNow,
    });
    if (out.outcome === "signed-out") {
      setLaterNotice("Sign in to keep this set and upload your written answers later. Nothing from this set is kept on this device.");
      return;
    }
    if (out.outcome !== "saved") return;
    setUploadLaterSaved({ key: uploadLaterKey, code: out.code });
    // This exact waiting list is already saved: the sync effect below acts only when it changes.
    uploadLaterSyncRef.current = uploadLaterKey;
    setAwaitingRefresh((n) => n + 1);
    const photosDropped = pendingWrittenNow.some((a) => !!a.imageBase64);
    const photosNote = photosDropped ? " Photos you added are not kept, so add them again then." : "";
    // Review nit: claim the history write only when a record was actually written.
    setLaterNotice(
      out.recorded
        ? `Saved for later. Your marks so far are in your history now. When your written answers are ready, open "Awaiting your written answers" on the practice page.${photosNote}`
        : `Your set is saved. Upload your written answers when you're ready.${photosNote}`,
    );
  }, [overlay, authUserForJourney, filterSignature, sessionIdentityAt, subjectKey, liveRecordIdentity, sessionAnswers, liveEntriesSoFar, pendingWrittenNow, uploadLaterKey]);

  // Kept in step: a set saved for later and then graded here after all — the snapshot follows
  // (cleared when nothing waits, else the waiting list shrinks). Same ids, so nothing doubles.
  useEffect(() => {
    if (!uploadLaterSaved || batchResult?.outcome !== "graded") return;
    if (uploadLaterSyncRef.current === uploadLaterKey) return;
    uploadLaterSyncRef.current = uploadLaterKey;
    if (pendingWrittenNow.length === 0) {
      deleteQuickPracticePaper(authUserForJourney, uploadLaterSaved.code);
    } else {
      saveQuickPracticeUploadLater({
        user: authUserForJourney,
        worksheetId: quickPracticeBatchId(filterSignature, sessionIdentityAt),
        subject: subjectKey,
        persist: liveRecordIdentity,
        answers: sessionAnswers,
        entries: liveEntriesSoFar,
        pending: pendingWrittenNow,
      });
    }
    setAwaitingRefresh((n) => n + 1);
  }, [uploadLaterSaved, batchResult?.outcome, uploadLaterKey, pendingWrittenNow, authUserForJourney, filterSignature, sessionIdentityAt, subjectKey, liveRecordIdentity, sessionAnswers, liveEntriesSoFar]);

  // The reopened scorecard offers "Upload written answers" when its set is still waiting.
  useEffect(() => {
    setReopenSnapshot(null);
    if (!qpReopen || !authUserForJourney?.uid || authUserForJourney.isLocalSession) return;
    let cancelled = false;
    void loadQuickPracticePaper(authUserForJourney, qpReopen.record.id).then((s) => {
      if (!cancelled && s && s.pending.length > 0) setReopenSnapshot(s);
    });
    return () => {
      cancelled = true;
    };
  }, [qpReopen, authUserForJourney, awaitingRefresh]);

  const openLaterPanel = useCallback((s: QuickPracticePaperSnapshot) => {
    setLaterPanel(s);
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      /* jsdom / old browsers: the panel is still at the top */
    }
  }, []);

  /** The "Upload later" block on the confirmation screen and the scorecard. */
  const uploadLaterBlock =
    !overlay && (pendingWrittenNow.length > 0 || laterNotice) ? (
      <div className="qp-ul" data-testid="qp-upload-later-block" style={{ marginTop: 12 }}>
        <style>{QP_CONFIRM_CSS}</style>
        {pendingWrittenNow.length > 0 && uploadLaterSaved?.key !== uploadLaterKey && (
          <>
            <button
              type="button"
              className="qp-cf__cta qp-cf__cta--sec"
              data-testid="qp-upload-later"
              onClick={handleUploadLater}
              style={{ width: "100%" }}
            >
              Upload later
            </button>
            <p style={{ margin: "6px 0 0", fontSize: "0.78rem", color: "hsl(220, 15%, 42%)", lineHeight: 1.5 }}>
              {qpUploadLaterLine(pendingWrittenNow, qpWorkIds, hasMarksSoFar)}
            </p>
          </>
        )}
        {laterNotice && (
          <p role="status" data-testid="qp-upload-later-notice" style={{ margin: "6px 0 0", fontSize: "0.8rem", lineHeight: 1.5 }}>
            {laterNotice}
          </p>
        )}
      </div>
    ) : null;
  const withChallengeNode = (node: React.ReactNode, challenge: React.ReactNode): React.ReactNode =>
    challenge ? <>{node}{challenge}</> : node;
  const withUploadLater = (node: React.ReactNode): React.ReactNode =>
    node || uploadLaterBlock ? <>{node}{uploadLaterBlock}</> : undefined;

  /* START-HERE-1 - the Start-here next steps (src=start_here graded scorecards only).
     QP-SCORECARD-2 E4 - "Explore LazyTopper" first, PRIMARY: the natural exit after the tutor
     round trip, to the app's Home ("/": DesktopHome on desktop; RootEntry sends a phone to
     /browse, MobileHome). Nothing is stored: the first graded record already ends Start-here. */
  function startHereExtras(chapter: string): ScorecardAction[] | undefined {
    if (!startHereSet) return undefined;
    return [
      { label: "Explore LazyTopper", tag: "Home", tone: "primary", onClick: () => navigate("/") },
      {
        label: "Try 5 more in this chapter",
        tag: "New",
        tone: "secondary",
        onClick: () => {
          const ft = (qp.get("qt") === "ar" ? "ar" : "mcq") as StartHereQType;
          void import("../components/startHere/startHereBank")
            .then((m) => m.pickStartHereSet({ subject: subjectKey, chapter, qtype: ft, rotation: Date.now() }))
            .then((ids) => {
              if (ids.length >= 5) {
                navigate(startHerePracticePath({ subject: subjectKey, chapter, ids, qtype: ft, returnTo: qp.get("returnTo") || "/practice-hub" }));
              } else {
                buildFreshSet();
              }
            })
            .catch(() => buildFreshSet());
        },
      },
      { label: "See all your progress", tag: "Me", tone: "secondary", onClick: () => navigate("/me") },
    ];
  }


  const activeQuestionStrategyDetails = useMemo(
    () => getQuestionStrategyDetails(activeQuestion),
    [getQuestionStrategyDetails, activeQuestion]
  );
  const activeQuestionMeta = activeQuestionStrategyDetails?.meta || null;
  const activeQuestionLearningObjects = activeQuestionStrategyDetails?.learningObjects || [];
  const whyCommonMistakes = activeQuestionStrategyDetails?.commonMistakes || [];
  const whyBoardWritingTip = activeQuestionStrategyDetails?.boardWritingTip || "";
  return (
    <div
      className="dark-page"
      style={{
        "--bg": "hsl(210, 40%, 98%)",
        "--bg-card": "#ffffff",
        "--bg-card-border": "hsl(220, 18%, 90%)",
        "--text": "hsl(220, 25%, 12%)",
        "--text-muted": "hsl(220, 15%, 42%)",
        minHeight: "100vh",
        background: "hsl(210, 40%, 98%)",
        color: "hsl(220, 25%, 12%)",
        paddingBottom: "80px",
      } as React.CSSProperties}
    >
      {/* J2 — a background grade of the last practice set, still running after a reload. */}
      <QuickPracticeJobResume user={authUserForJourney} />
      {/* QP-UPLOAD-LATER — sets saved with "Upload later", and the later upload itself. */}
      {!overlay && (laterPanel && qpWall ? (
        <QpBoardPassWall testId="qp-board-pass-wall-later" />
      ) : laterPanel ? (
        <QuickPracticeLaterUploadPanel
          user={authUserForJourney}
          snapshot={laterPanel}
          defaultAnswerMode={answerBoxDefault}
          onGraded={(code) => {
            laterGradedCodeRef.current = code;
            setAwaitingRefresh((n) => n + 1);
          }}
          onClose={() => {
            setLaterPanel(null);
            const graded = laterGradedCodeRef.current;
            laterGradedCodeRef.current = null;
            // Graded: show the updated scorecard (the SAME record, now with the written grades).
            if (graded) void openSavedSession(graded);
          }}
        />
      ) : (
        <QuickPracticeAwaitingStrip user={authUserForJourney} refreshKey={awaitingRefresh} onOpen={openLaterPanel} />
      ))}
      <UsageWarning scope="practice" snapshot={fairUse.snapshot} />
      {/* ACTIVATION-1 · L1 — the non-blocking "verify your email" strip (unverified email accounts only). */}
      <EmailVerifyReminder />
      {/* QP-GUEST-SIGNIN-1 — the set's score from before a same-tab sign-in, shown once. */}
      {restoredGuestScore && (
        <div className="lt-qp-signin lt-qp-signin--restored" data-testid="qp-guest-score-restored">
          <style>{QP_SIGNIN_CSS}</style>
          <p className="lt-qp-signin__p">
            Your set before you signed in: {restoredGuestScore.correct} / {restoredGuestScore.attempted} correct.
          </p>
        </div>
      )}
      {/* Overlay-mode pinned close-bar (tutor⇄QP overlay). Sticky to the panel top; its ✕
          returns to the tutor via overlayReturn. overlay-GATED — absent on a direct visit, so
          the page is byte-identical there (additive guarantee). */}
      {overlay && (
        <div style={overlayCloseBarStyle}>
          <span style={overlayCloseEyebrowStyle}>Quick Practice</span>
          <div style={overlayCloseActionsStyle}>
            <button type="button" style={overlayReturnLabelStyle} onClick={overlayReturn}>
              Back to your tutor &rarr;
            </button>
            <button
              type="button"
              style={overlayCloseButtonStyle}
              aria-label="Close and return to your tutor"
              onClick={overlayReturn}
            >
              &times;
            </button>
          </div>
        </div>
      )}
      {/* Scoped entry styles (preset cards, mobile carousel, runner clock) — one injected
          stylesheet, class-driven, @media reflow; no useIsDesktop, no inline-style objects (§7). */}
      <style>{QP_ENTRY_CSS}</style>
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "28px clamp(20px, 4vw, 32px) 56px",
        }}
      >
        {/* Breadcrumb — suppressed in overlay mode: a panel has no back-stack to manage, the
            pinned ✕ is the only "back". overlay-GATED (direct visit renders it, unchanged). */}
        {!overlay && (
        <nav
          aria-label="Practice context"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 10,
            marginBottom: 18,
            fontSize: "0.8rem",
            color: "hsl(220, 15%, 42%)",
          }}
        >
          {/* ME-PROGRESS-4: from Progress the page-level "← Progress" (RouteNavBar) is the ONE back; no second Back here. */}
          {!meBack && (
          <button
            type="button"
            onClick={handleBreadcrumbBack}
            style={{
              border: "1px solid hsl(220, 18%, 90%)",
              background: "#ffffff",
              color: "hsl(220, 25%, 12%)",
              borderRadius: 8,
              padding: "7px 11px",
              fontSize: "0.78rem",
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
            }}
          >
            {breadcrumbBackLabel}
          </button>
          )}
          {!meBack && <span aria-hidden="true">/</span>}
          <span style={{ fontWeight: 700, color: "hsl(220, 25%, 12%)" }}>Practice</span>
          <span aria-hidden="true">/</span>
          <span>Class {grade} - {subjectTitle}</span>
          {/* QP-HISTORY-1 - "Your sessions" (graded sheets + upload reminder), up here like Worksheet's. */}
          {reopenUid && (
            <QuickPracticeHistoryButton
              user={authUserForJourney}
              refreshKey={awaitingRefresh + (qpReopen ? 1 : 0) + (sessionFinished ? 1 : 0)}
              onOpen={() => setQpHistoryOpen(true)}
            />
          )}
        </nav>
        )}

        {/* Applied-band indicator (PR-E1 amendment item 6/7) — concept-row entry
            ONLY: shown when this session arrived from the Topic Hub with an exact
            mark range (conceptMarksRange). Honestly surfaces the pre-applied band
            and that it is changeable via the advanced filter. The hub entry never
            emits marksMin/marksMax, so this never renders there (neutral). */}
        {conceptMarksRange && committedMarksRange && (
          <div
            style={{
              margin: "0 0 14px 0",
              padding: "9px 13px",
              borderRadius: 10,
              background: "hsl(152, 45%, 96%)",
              border: "1px solid hsl(152, 45%, 84%)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 8,
              fontSize: "0.78rem",
              color: "hsl(152, 45%, 26%)",
            }}
          >
            <span style={{ fontWeight: 800 }}>
              {conceptFocusLabel
                ? `Practising ${conceptFocusLabel}`
                : "Practising this concept"}
            </span>
            <span aria-hidden="true">{"·"}</span>
            <span style={{ fontWeight: 700 }}>
              {committedMarksRange.min === committedMarksRange.max
                ? `${committedMarksRange.min} marks`
                : `${committedMarksRange.min}–${committedMarksRange.max} marks`}
            </span>
            <span aria-hidden="true">{"·"}</span>
            <span style={{ fontWeight: 600, color: "hsl(220, 15%, 42%)" }}>
              edit filters to change
            </span>
          </div>
        )}

        {/* ME-PROGRESS-4 - an EXACT-ids arrival (Progress "Fix this" / "Re-do these", a Topic Hub concept): name what is being
            practised and where it came from. The retry band above covers the marks-range arrival; this covers focus / focusBankIds. */}
        {!(conceptMarksRange && committedMarksRange) && strictFocus && focusBankIds && focusBankIds.length > 0 && (
          <div
            data-testid="qp-focus-banner"
            style={{
              margin: "0 0 14px 0",
              padding: "9px 13px",
              borderRadius: 10,
              background: "hsl(152, 45%, 96%)",
              border: "1px solid hsl(152, 45%, 84%)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 8,
              fontSize: "0.78rem",
              color: "hsl(152, 45%, 26%)",
            }}
          >
            <span style={{ fontWeight: 800 }}>
              {conceptFocusLabel ? `Practising ${conceptFocusLabel}` : "Practising the questions you slipped on"}
            </span>
            <span aria-hidden="true">{"·"}</span>
            <span style={{ fontWeight: 700 }}>
              {focusBankIds.length} {focusBankIds.length === 1 ? "question" : "questions"}
            </span>
            {meBack ? (
              <>
                <span aria-hidden="true">{"·"}</span>
                <span style={{ fontWeight: 600, color: "hsl(220, 15%, 42%)" }}>from Progress</span>
              </>
            ) : null}
            <span aria-hidden="true">{"·"}</span>
            <span style={{ fontWeight: 600, color: "hsl(220, 15%, 42%)" }}>edit filters to change</span>
          </div>
        )}

        <PracticeHero
          grade={grade}
          subjectKey={subjectKey}
          title={title}
          topicParam={topicParam}
          // MLT-MUTE-2: once the set has settled, the rows actually in it (a short bank serves a
          // short set; 0 is a real 0). Before that, the count being asked for.
          questionCount={practiceSetSizeCount(setSettled, questionCount, filteredQuestions.length)}
        />

        {isTargetedSession && ((() => {
          // SCORECARD-MI-1 — ONE name per stored type, from lib/mistakeDisplay.
          const mistakeLabel = mistakeTypeLabel(targetMistakeType) || targetMistakeType;
          const displayTopic = topicLabel || rawTopicParam;
          return (
            <div style={{
              margin: "0 0 14px 0", padding: "12px 14px",
              borderRadius: 12, background: "hsl(215, 75%, 95%)",
              border: "1px solid hsl(215, 65%, 84%)",
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <div>
                <span style={{ fontSize: 12, fontWeight: 800, color: "hsl(215, 65%, 32%)" }}>Targeted session</span>
                <span style={{ fontSize: 12, color: "hsl(220, 25%, 12%)", fontWeight: 500 }}>
                  {" - focusing on "}
                  <strong>{displayTopic}</strong>
                  {mistakeLabel ? ` (${mistakeLabel} mistakes)` : ""}
                </span>
              </div>
            </div>
          );
        })())}

        {/* Progressive-disclosure entry (§2): a DIRECT visit in preset mode shows the
            preset picker; the full five-dimension filter (PracticeControls) is one tap
            behind "Customise" (entryMode "custom"). A targeted/tutor entry (arrivedTargeted)
            or an already-built set falls straight through to PracticeControls — its
            auto-build path is byte-identical (§3). */}
        {/* BANK-SPLIT-1 PR-2 (L4): until the topic's chapter has loaded, no count, preset
            gate or "N available" is shown — those would be untrue. A built set already
            shows the list's own "Preparing your questions..." (the build awaits the same
            load); the preset entry shows that same existing loading card. */}
        {!bank.ready || (cbqLanding && !cbqLandingSettled && !isBuilt && competencyAvailable) ? (
          isBuilt ? null : (
            <>
            {/* MOMENTS-1 M8 — the chapter chunk did not arrive (guide arm; no answer exists yet). */}
            <GuideMomentSlot show={qpLoadMoment && !!bank.error} moment="m8" step="plain" />
            <PracticeQuestionList
              isLoading={!bank.error}
              error={bank.error ? "We couldn’t load the questions. Check your connection and reload the page." : null}
              onRetry={bank.error ? retryBankLoad : undefined}
              retrying={bankRetrying}
              questions={[]}
              filteredQuestions={[]}
              subjectKey={subjectKey}
              topicLabel={topicLabel}
              expandedAnswers={{}}
              mcqSelections={{}}
              mcqResults={{}}
              practiceSolutionLoading={{}}
              practiceSolutionError={{}}
              practiceSolutionData={{}}
              onSetActiveQuestion={() => {}}
              onToggleAnswer={() => {}}
              onMcqSelect={() => {}}
              onMcqResult={() => {}}
            />
            </>
          )
        ) : cbqLanding && !cbqLandingSettled && !isBuilt ? (
          // CBQ-ENTRY-1 (E3) — this chapter has no real CBQs: say so, never an empty set.
          <section className="qp-entry" aria-label="Competency-based questions">
            <div className="qp-eyebrow">Competency-based questions</div>
            <h2 className="qp-title">No CBQs for this chapter yet</h2>
            <p className="qp-lede">
              {topicLabel || rawTopicParam} has no competency-based questions (CBQs) yet.
              You can still practise the chapter.
            </p>
            <div className="qp-start">
              <button
                type="button"
                className="qp-start-btn"
                onClick={() => setCbqLandingSettled(true)}
              >
                Practise this chapter
              </button>
            </div>
          </section>
        ) : shouldShowPresetEntry(isBuilt, arrivedTargeted, entryMode) ? (
          <QuickPracticePresets
            presets={QP_PRESETS}
            selectedKey={selectedPresetKey}
            onSelect={setSelectedPresetKey}
            competencyAvailable={competencyAvailable}
            onStart={(presetKey) => {
              // QP-CARDS-1 — a card tap starts ITS set; the Start button starts the selected one.
              const key = presetKey ?? selectedPresetKey;
              setSelectedPresetKey(key);
              applyPreset(key);
            }}
            onCustomise={() => setEntryMode("custom")}
            timerEnabled={timerEnabled}
            onToggleTimer={() => setTimerEnabled((p) => !p)}
            weakAreas={weakAreasCard}
          />
        ) : (
        <>
        {!isBuilt && !arrivedTargeted && entryMode === "custom" && (
          <div className="qp-entry">
            <div className="qp-custom-toprow">
              <button type="button" className="qp-back-picks" onClick={() => setEntryMode("preset")}>
                ← Back to quick picks
              </button>
              {/* Same optional timer as the preset screen — kept reachable in the drawer. */}
              <button
                type="button"
                className="qp-timer-toggle"
                aria-pressed={timerEnabled}
                onClick={() => setTimerEnabled((p) => !p)}
              >
                <span className={`qp-switch${timerEnabled ? " on" : ""}`} aria-hidden="true" />
                Timer <span className="qp-timer-muted">(optional)</span>
              </button>
            </div>
          </div>
        )}
        <PracticeControls
          pendingMarks={pendingMarks}
          pendingStyle={pendingStyle}
          pendingSource={pendingSource}
          pendingDifficulty={pendingDifficulty}
          pendingCount={questionCount}
          availableCount={bankAvailableCount}
          chipCounts={filterChipCounts}
          onSetMarks={setPendingMarks}
          onSetStyle={handleSetStyle}
          onSetSource={setPendingSource}
          onSetDifficulty={(v) => {
            setPendingDifficulty(v);
            setDifficulty(v === "all" ? "All" : (v as DifficultyChoice));
          }}
          onSetCount={setQuestionCount}
          onClearFilters={handleClearFilters}
          committedMarks={committedMarks}
          committedStyle={committedStyle}
          committedSource={committedSource}
          committedDifficulty={committedDifficulty}
          committedCount={committedCount}
          setSizeCount={displayedSetSize}
          onBuildSet={() => {
            setDroppedFilterLine(null); // GUIDE-FILTER-1: the student's own pick replaces the fallback line.
            trackUxEvent("practice_regenerate_click", "practice", {
              action: "build_set",
              topic: topicParam,
              subject: subjectKey,
              questionCount,
            });
            setCommittedMarks(pendingMarks);
            setCommittedStyle(pendingStyle);
            setCommittedSource(pendingSource);
            setCommittedDifficulty(pendingDifficulty);
            setCommittedMarksRange(pendingMarksRange);
            setCommittedCount(questionCount);
            setIsBuilt(true);
            setBuildScrollTick((n) => n + 1); // SCROLL-TOP-1
            pushBuiltHistoryEntry(); // built set becomes a history entry → back returns to the entry
            regenerateQuestions();
          }}
          isBuilt={isBuilt}
          onEditFilters={handleEditFilters}
          onRegenerate={() => {
            trackUxEvent("practice_regenerate_click", "practice", {
              action: "regenerate_set",
              topic: topicParam,
              subject: subjectKey,
              questionCount,
            });
            // NOT a bare regenerate — that returned the identical set. See `refreshSet`.
            refreshSet();
          }}
          onDownloadPdf={handleDownloadWorksheet}
          onCopyLink={handleCopyLink}
          linkCopied={linkCopied}
          hasQuestions={filteredQuestions.length > 0}
          visibleQuestionCount={filteredQuestions.length}
          // GUIDE-FILTER-1 — only decides whether Byte is drawn beside the filter explainer.
          guideUid={qpMomentUid}
          // #1302 review: a Topic Hub concept band limits the chip counts; Byte's greyed line names it.
          marksRange={pendingMarksRange}
          // #1302 review: the honest line when a requested filter was dropped (the chapter has none).
          droppedNote={isBuilt ? shownDroppedFilterLine : null}
        />
        </>
        )}

        {isWhyThisQuestionEnabled && (
          <WhyThisQuestionPanel
            isOpen={isWhyPanelOpen}
            onToggle={() => setIsWhyPanelOpen((prev) => !prev)}
            activeQuestionNumber={activeQuestionNumber}
            meta={activeQuestionMeta}
            learningObjects={activeQuestionLearningObjects}
            commonMistakes={whyCommonMistakes}
            boardWritingTip={whyBoardWritingTip}
          />
        )}

        {isBuilt && (
        <section
          ref={setStartRef}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 14,
            flexWrap: "wrap",
            margin: "18px 0 12px",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.25rem",
                fontWeight: 600,
                letterSpacing: "-0.01em",
                color: "hsl(220, 25%, 12%)",
                margin: 0,
              }}
            >
              Practice workspace
            </h2>
            <p
              style={{
                margin: "4px 0 0",
                color: "hsl(220, 15%, 42%)",
                fontSize: "0.84rem",
                lineHeight: 1.5,
              }}
            >
              Solve in your own order. Check my answer gives real feedback;
              step solutions are for comparison and learning.
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {/* Optional countdown (§2.3) — presentation-only pacing; never auto-submits.
                "low" tints the last two minutes, mirroring ChapterTest. */}
            {showRunnerClock && (
              <span className={`qp-run-clock${timerBudgetSeconds - elapsedSeconds < 120 ? " low" : ""}`}>
                {"⏱ "}{formatClock(timerBudgetSeconds - elapsedSeconds)}
              </span>
            )}
            {filteredQuestions.length > 0 && (
              <span
                style={{
                  borderRadius: 999,
                  border: "1px solid hsl(220, 18%, 90%)",
                  background: "hsl(210, 33%, 96%)",
                  color: "hsl(220, 15%, 42%)",
                  padding: "4px 10px",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                }}
              >
                {filteredQuestions.length} visible question{filteredQuestions.length === 1 ? "" : "s"}
              </span>
            )}
          </div>
        </section>
        )}

        {isBuilt && reviewMode && (
          <>
            <style>{QP_REVIEW_LINE_CSS}</style>
            <p className="qp-review-line" data-testid="qp-review-mode-line">
              {"Review mode: answers here aren't added to your score."}
            </p>
          </>
        )}

        {/* MOMENTS-1 M3 / M8 — above the question (display only). */}
        {isBuilt && qpM3Step ? <GuideMomentSlot show moment="m3" step={qpM3Step} /> : null}
        {isBuilt ? (
          <GuideMomentSlot show={qpLoadMoment && !!error && !isLoading && loadConnectionDropped} moment="m8" step="plain" />
        ) : null}
        {/* GATE-QP-1 — before any writing: a Basic / Test Series-only student is told, once and calmly, that marking written
            practice answers comes with the Board Pass. Only on a set that has a written question; MCQ taps stay instant. */}
        {isBuilt && qpWall && !reviewMode && filteredQuestions.some((q) => !isObjectiveQuestion(q.format, q.section, Array.isArray(q.options) ? q.options.map(String) : null)) ? (
          <QpBoardPassWall />
        ) : null}
        {isBuilt && (
        <PracticeAttemptCountingProvider value={!reviewMode}>
        <PracticeQuestionList
          openStepsFor={stepsRequest} // QP-WORKING-AFTER-1 — Byte's "first one I missed" opens its solution
          isLoading={isLoading}
          error={error}
          onRetry={error && !isLoading ? () => setLoadRetry((n) => n + 1) : undefined}
          // MLT-MUTE-1 - the set came back SHORTER than asked: the verified bank has no more like
          // these (the AI top-up is muted). Say so honestly, with real next steps. Not in the
          // tutor overlay, whose own close returns the student to the tutor.
          // MLT-MUTE-2: only when it is TRUE - `available` counts the filter's matches in the
          // chapter's whole served pool (a narrowed set no longer runs over a sample) - and only
          // for 1..N-1 questions: 0 is the filters-empty state below, not "the bank ran out".
          bankEnd={
            !overlay &&
            shouldShowBankEnd(filteredQuestions.length, committedPoolSelection.available, committedCount)
              ? {
                  chapterTestHref: isMultiTopic
                    ? undefined
                    : `/chapter-test/${grade}/${subjectKey}/${encodeURIComponent(canonicalTopicKey || topicParam)}`,
                  practiceHubHref: "/practice-hub",
                }
              : undefined
          }
          // MLT-MUTE-2 - the filters matched NOTHING in a pool that has questions: say so, and
          // offer the filter editor. (The old "No questions found" card keys on the unfiltered
          // pool being empty, so it never showed here.) In the tutor overlay, no hub link.
          filtersEmpty={
            // GUIDE-FILTER-1: never while a hidden-chip filter is about to fall back to "all".
            setSettled && questions.length > 0 && filteredQuestions.length === 0 && !presetFallbackPending
              ? {
                  onEditFilters: handleEditFilters,
                  practiceHubHref: overlay ? undefined : "/practice-hub",
                  // GUIDE-FILTER-1 — Ziggy beside this 0-result state (guide experience only).
                  guideUid: qpMomentUid,
                }
              : undefined
          }
          conceptEnd={conceptEnd}
          repeatsNote={repeatsLine ?? undefined}
          questions={questions}
          filteredQuestions={filteredQuestions}
          subjectKey={subjectKey}
          topicLabel={topicLabel}
          difficultyFilter={difficulty}
          expandedAnswers={expandedAnswers}
          mcqSelections={mcqSelections}
          mcqResults={mcqResults}
          practiceSolutionLoading={practiceSolutionLoading}
          practiceSolutionError={practiceSolutionError}
          practiceSolutionData={practiceSolutionData}
          onSetActiveQuestion={setActiveQuestionId}
          onToggleAnswer={handleToggleAnswer}
          onMcqSelect={(qId, oi) => {
            setMcqSelections((prev) => ({ ...prev, [qId]: oi }));
            // PRACTICE-REVIEW-HONEST-1 — a pick after the steps were seen: shown, not counted.
            if (reviewMode) setReviewMcqIds((prev) => ({ ...prev, [qId]: true }));
          }}
          onMcqResult={(qId, result) => {
            setMcqResults((prev) => ({ ...prev, [qId]: result }));
            // MOMENTS-1 M3 — remember only the FIRST tap of this mount (display only).
            setQpFirstTap((prev) => prev ?? { id: qId, result });
            setQpM3Asked(true);
          }}
          onGraded={(qId, result) => setGradedResults((prev) => ({ ...prev, [qId]: result }))}
          onAskTutor={overlay ? undefined : askTutorAboutQuestion}
          // ★★ WIRE-2 · COLLECT MODE. The answer panel SAVES; nothing on this page grades
          // per question any more. The ONE paid call is `handleGradeBatch`, below.
          collectMode
          defaultAnswerMode={answerBoxDefault}
          savedAnswers={savedAnswers}
          onSaveAnswer={handleSaveAnswer}
          onRemoveAnswer={handleRemoveAnswer}
          onDraftAnswer={handleDraftAnswer}
          // QP-WORKING-AFTER-1 — "Don't forget to save" before the scorecard only (not in review,
          // not in the tutor overlay): after the scorecard, written working is not graded.
          // While the Finish gate is open its own nudge gets Ziggy (the set's are behind the sheet).
          saveNudgeUid={!reviewMode && !overlay && !finishGate ? qpMomentUid : undefined}
          // QP-WORKING-AFTER-1 / owner ruling 23 Oct 22:48 ("after the final scorecard, working isn't
          // graded") — in review there is no answer box at all: nothing is collected or sent.
          answerBoxOff={reviewMode || qpWall}
          writtenLocked={qpWall}
          isStepsLocked={isStepsLocked}
        />
        </PracticeAttemptCountingProvider>
        )}

        {finishGate && !showScorecard ? (
          <FinishGate
            items={finishGate}
            savedAnswers={savedAnswers}
            subjectKey={String(subjectKey)}
            topicLabel={topicLabel}
            uid={qpMomentUid}
            defaultAnswerMode={answerBoxDefault}
            onSave={handleSaveAnswer}
            onRemove={handleRemoveAnswer}
            onContinue={finishNow}
          />
        ) : null}
        {isBuilt && filteredQuestions.length > 0 && !showScorecard && (
          <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 8 }}>
            <button
              type="button"
              onClick={() => {
                trackUxEvent("practice_finish_session_click", "practice", {
                  topic: topicParam,
                  subject: subjectKey,
                  attempted: sessionStats.attemptedInSet,
                  total: filteredQuestions.length, // the DISPLAYED set, not the pool
                });
                requestFinish();
              }}
              style={{
                width: "100%",
                padding: "13px 16px",
                borderRadius: 12,
                border: "1px solid hsl(152, 45%, 32%)",
                background: "hsl(152, 45%, 32%)",
                color: "#ffffff",
                fontSize: "0.92rem",
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: "0 1px 2px rgba(15, 23, 42, 0.06)",
              }}
            >
              Finish session
            </button>
            <p style={{ margin: 0, fontSize: "0.76rem", color: "hsl(220, 15%, 42%)", textAlign: "center", lineHeight: 1.5 }}>
              See your scorecard for what you've done so far - attempt as many or as few as you like.
            </p>
          </div>
        )}

{(() => {
  if (!showScorecard || qpGate.status !== "open") return null;
  const topicK = canonicalTopicKey || topicParam;
  const back = { state: { back: location.pathname + location.search, backLabel: "Back to practice" } };
  // GUIDE-SCORE-1 — Byte's link: this ONE chapter's weak-pattern practice (a multi-topic set → the
  // Quick Practice hub). And, on a tap-only card with missed MCQs, the in-page way back to them:
  // the set in review (the existing "Back to this set"), scrolled to the first missed question.
  const qpBaseTarget = multiTopics.length > 0 ? null : singleChapterPracticeTarget(String(subjectKey), [topicK], () => topicLabel);
  // FEEDBACK-2 - the set's REAL difficulty (the committed filter, else the preset), for "Was this useful?".
  const qpStep = (d: string): "Easy" | "Medium" | "Hard" | null => (d === "Easy" || d === "Medium" || d === "Hard" ? d : null);
  const qpGuideTarget = qpBaseTarget ? { ...qpBaseTarget, difficulty: qpStep(committedDifficulty) ?? qpStep(difficulty) } : null;
  const firstMissedId =
    filteredQuestions.map((q) => String(q.id)).find((id) => mcqResults[id] === "wrong" && !reviewMcqIds[id]) ?? null;
  // QP-WORKING-AFTER-1 (owner ruling 23:11 "B") — back to the set (review: the existing "Back to
  // this set"), THAT question's SOLUTION open, scrolled to and focused. No working box: after the
  // scorecard, written working is not graded. Changes no mark.
  const openSolutionFor = (id: string) => {
    backToSetForReview();
    setStepsRequest((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }));
  };
  const showMissed = firstMissedId && !overlay ? () => openSolutionFor(firstMissedId) : null;
  const closeScorecard = () => {
    qpClearPdfError(); // PDF-FEEDBACK-2: never carry a failure line onto the next result
    setScorecardDismissed(true);
    setSessionFinished(false);
    setSignInToGrade(false);
    setSignupAsk(null);
  };
  // TUTOR-FIX-2 T12 - a visitor with no account at all (a local session is not "signed out").
  const signedOutVisitor = !authLoading && !authUserForJourney?.uid;
  /* QP-GRADED-SHEET-1 · the live set's graded sheet: the scorecard's own outcomes (the SAME entries
     and the SAME record code `persistQuickPracticeSession` uses), the displayed questions, and the
     scorecard's own note. Built at tap time; null when nothing is graded (no row is offered). */
  const liveSheetFor = (
    entries: QuickPracticeEntry[],
    note: string | null | undefined,
    ungraded: QuickPracticeUngradedRow[] = [],
  ) =>
    buildQuickPracticeGradedSheet({
      questions: filteredQuestions,
      // The scorecard's own response, the picks joined the way the stored payload joins them, and
      // (written-answer scorecard) its not-graded answers as non-scored rows. Display only.
      response: withQuickPracticeUngradedRows(withStoredPicks(buildQuickPracticeResponse(entries), entries), ungraded),
      name: liveRecordIdentity.title,
      code: quickPracticeCode(liveRecordIdentity.subject, {
        topicSlug: liveRecordIdentity.topicSlug,
        filterSignature,
        questionIds: entries.map((e) => e.questionId),
        startedAt: sessionIdentityAt,
      }),
      subject: subjectKey,
      grade: String(grade),
      createdAt: new Date().toISOString(),
      note,
    });

  /* START-HERE-1 \u00b7 the scorecard's tutor hop. The tutor reads the student's OWN stored record
     (`from`) and the question (`q`), so nothing about the answer travels in the URL. Only for a
     signed-in student whose set has a record id, and never inside the tutor's own overlay. */
  // TUTOR-FIX-2 T12 - a SIGNED-OUT visitor (with `signedOut` = the row's position + pick) gets the
  // same button; the tap only opens the sign-up prompt: no navigation, no network, nothing stored.
  const tutorAskFor = (
    q: PracticeQuestion,
    signedOut?: { qNumber: number; pick: string | null },
  ): ScorecardTutorAsk | null => {
    if (!overlay && signedOutVisitor && signedOut) {
      const to = signedOutTutorPath({
        subject: subjectKey,
        topicKey: q.topicKey || canonicalTopicKey || topicParam,
        grade: String(grade),
        questionId: String(q.id),
      });
      if (!to) return null;
      return {
        onAsk: () => setSignupAsk({ to, q: String(q.id), qNumber: signedOut.qNumber, pick: signedOut.pick }),
      };
    }
    if (overlay || !sessionRecordId || !authUserForJourney?.uid || authUserForJourney.isLocalSession) return null;
    return {
      onAsk: () => {
        trackOnboardingEvent("tutor_from_scorecard", { surface: "quick_practice" });
        navigate(
          buildTutorPath({
            subject: subjectKey,
            topicKey: q.topicKey || canonicalTopicKey || topicParam,
            grade: String(grade),
            source: "scorecard",
            // QP-SCORECARD-2 C - the back arrow reopens THIS record's scorecard (the live
            // defect: it used to land on a fresh practice page, the scorecard gone).
            returnTo: withScorecardReviewParam(location.pathname + location.search, sessionRecordId),
            questionId: String(q.id),
            from: sessionRecordId,
          }),
        );
      },
    };
  };

  /* \u2550\u2550 1 \u00b7 THE GRADED ANSWER SHEET (RESULTS-1's surface, now reachable) \u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
  if (batchResult && batchResult.outcome === "graded") {
    // PRACTICE-REVIEW-HONEST-1 — the totals exclude review attempts; their rows still show.
    const response = buildQuickPracticeResponse(scoredBatchEntries ?? batchResult.entries);
    const answers: ScorecardGradedAnswer[] = [];
    // QP-GRADED-SHEET-1 — the answers this scorecard lists as NOT graded, for the graded sheet.
    const sheetUngraded: QuickPracticeUngradedRow[] = [];
    for (const saved of batchSelection.batch) {
      const entry = batchResult.entries[saved.qNumber - 1];
      const graded = entry?.graded;
      const marks = Number(saved.marks) || 0;
      const label = `Question ${saved.qNumber}`;
      const objective = saved.objective === true;
      const descriptor = marksDescriptor(marks, objective);
      if (!graded && entry?.notGraded) {
        // SCORECARD-MI-1 PR-2 (B8 + owner addendum) — the grader answered but did NOT grade it
        // (could not read it, could not read the option, or the answer does not match the
        // question): the owner's sentence, no mark, nothing recorded.
        answers.push(notGradedAnswer(label, descriptor, {
          couldNotRead: entry.notGraded === "could-not-read",
          answerMismatch: entry.notGraded === "answer-mismatch" ? true : null,
          objectiveResolved: entry.notGraded === "unread-option" ? false : null,
          // notGraded (A's PR-3; owner-approved 2026-10-05) — the server's own reason decides the
          // sentence ("please try again"), so a timeout never reads "retake the photo".
          notGraded: entry.notGradedReason ?? (entry.notGraded === "not-graded" ? "error" : null),
        }));
        // QP-GRADED-SHEET-1 — the same row on the graded sheet: not graded, no mark (display only).
        sheetUngraded.push({ qNumber: saved.qNumber, totalMarks: marks, state: entry.notGraded, reason: entry.notGradedReason ?? null });
        continue;
      }
      if (!graded) {
        sheetUngraded.push({ qNumber: saved.qNumber, totalMarks: marks, state: "could-not-read" });
        // ★ HONEST-UNGRADED. The grader could not read this answer, so there is NO mark.
        // Rendering a 0 would be the fabrication (CLAUDE.md §5).
        answers.push(ungradedAnswer(
          label, descriptor,
          "could-not-read",
          "We could not read this one",
          "Your working did not come back readable. Nothing has been scored 0 for it.",
        ));
        continue;
      }
      // ★ THE SHARED ASSEMBLY. The objective binary clamp and the honest-ungraded
      // conversion live in `gradedAnswerAssembly` now, so Quick Practice, Chapter Test and
      // Full Mock cannot drift apart on the rules that decide what a student is shown.
      // ★★ BOTH FLAGS ON, MATCHING CHAPTER TEST AND FULL MOCK EXACTLY. `#696` built the
      // shared assembly and set both for CT/FM (`gradedAnswerAssembly.ts:252-253`) while
      // deliberately leaving Quick Practice byte-identical, so its own lane would not widen
      // its scope. That was correct then; this lane closes it, and QP now reaches the sheet
      // through the SAME two switches rather than any logic of its own.
      // ⇒ CLOSES [FU-QP-COULD-ADOPT-STEP-BLOCK] and [FU-QP-LOSTDETAIL-DUPLICATES-VERDICT].
      //
      // ⚠ `lostFromStepsOnly` — 6a, AND IT WAS LIVE. Without it `buildGradedAnswer` falls back
      // to `stepDetail || teacherNote` (`gradedAnswerAssembly.ts:153`), and `teacherNote` is
      // ALREADY rendered as the row's `verdict`. On a fully-correct answer that printed the
      // nonsense line "Where the mark went: Fully correct." — telling a student who got the
      // question RIGHT where their mark went — and on any answer it printed the same sentence
      // twice under two labels. With the flag set, the detail comes from `firstMistakeDetail`
      // ALONE: the annotation on the first step that actually LOST marks, and null when every
      // step is clean, so a clean answer renders no "Where the mark went" block at all.
      //
      // ⚠ `includeSteps` — 7a. The student's own working, per-step marks and per-step
      // annotations. The honest empty state travels WITH the flag and needs nothing here:
      // `gradedAnswerAssembly.ts:174-178` attaches steps ONLY when the grader actually
      // returned some, and `steps: []` / `steps: null` are indistinguishable to the shell, so
      // no steps renders NOTHING EXTRA — no placeholder, no empty panel. ★ AN MCQ ANSWERED
      // WITH NO WORKING LEGITIMATELY HAS NO STEPS; that is D-PROG-2, not a gap to fill.
      answers.push(buildGradedAnswer({
        label,
        descriptor,
        objective,
        marksAwarded: graded.marksAwarded,
        totalMarks: graded.totalMarks,
        teacherNote: graded.teacherNote,
        mistakeSummary: graded.mistakeSummary,
        annotatedSteps: graded.annotatedSteps,
        includeSteps: true,
        lostFromStepsOnly: true,
        // PR-2 (B7/B8) — this answer's marks lost per type, and how it was marked.
        marksLostByType: graded.marksLostByType,
        rubric: graded.rubric,
      }));
    }
    // ★★ OVER THE PHOTO CAP: saved, honestly NOT in this grade. One call takes at most
    // MAX_BATCH_UPLOADS answer photos and the server refuses the whole batch above it, so
    // these are held back BY NAME rather than costing the student every other grade.
    for (const over of batchSelection.overCap) {
      const marks = Number(over.marks) || 0;
      // QP-GRADED-SHEET-1 — on the sheet: not graded this time, no mark (display only).
      sheetUngraded.push({ qNumber: over.qNumber, totalMarks: marks, state: "not-graded", reason: "error" });
      answers.push(ungradedAnswer(
        `Question ${over.qNumber}`,
        `${marks} mark${marks === 1 ? "" : "s"}`,
        "over-upload-cap",
        "Not included in this grade",
        `One grade takes up to ${MAX_BATCH_UPLOADS} answer photos. Grade this one in a second round — nothing has been scored 0.`,
      ));
    }
    sortGradedAnswers(answers);
    // START-HERE-1 — "Ask the tutor why I lost this mark" on every answer that lost marks.
    for (const a of answers) {
      const n = Number(/^Question (\d+)/.exec(a.label)?.[1]);
      const q = Number.isInteger(n) && n > 0 ? filteredQuestions[n - 1] : undefined;
      if (q) a.tutorAsk = tutorAskFor(q);
    }

    const gradedVariant: ScorecardVariant = quickPracticeGradedScorecardVariant({
          subtitle: "Quick practice",
          marksAwarded: response.gradedMarksAwarded,
          marksTotal: response.gradedMarksTotal,
          gradedCount: response.gradedCount,
          totalQuestions: response.totalQuestions,
          response, // SCORECARD-SECTION-TYPE-1 - section + type lenses (each row stamped from the bank question)
          markedNow: markedNowRows,
          readyToGrade: diagnosedRows,
          nothingSaved: unansweredLabels,
          answers,
          fourType: aggregateFourType(response),
          // PR-2 (B7) — "Where your marks went" in MARKS when the grade carries them.
          marksLost: aggregateMarksLost(response),
          // QP-WORKING-AFTER-1 — the grade is KEPT. Clearing it re-offered the SAME working for a
          // second grade at the next Finish (never grade the same working twice).
          onKeepPracticing: () => backToSetForReview(),
          onFreshSet: () => buildFreshSet(),
          // QP-SCORECARD-2 A - the rest of the what-next floor (hidden in the tutor overlay).
          appNav: {
            onChapterTest: () => navigate(`/chapter-test/${grade}/${subjectKey}/${topicK}`, back),
            onPredicted: () => navigate(`/highly-probable/${grade}/${subjectKey}?topic=${encodeURIComponent(topicK)}`, back),
            onStudy: () => navigate(`/topic-hub/${grade}/${subjectKey}/${topicK}`, back),
            overlayMode: !!overlay,
          },
          returnTicket: overlay
            ? { label: "Back to your tutor", onReturn: overlay.onClose }
            : undefined,
          // QP-GRADED-SHEET-1 — offered only when at least one question came back graded. The
          // sheet is the response above (review attempts excluded, as in the totals) plus the
          // not-graded answers listed above as non-scored rows, and this scorecard's own note.
          ...(quickPracticeHasGradedSheet(response)
            ? {
                onDownloadGraded: () =>
                  downloadQpGradedSheet(
                    liveSheetFor(scoredBatchEntries ?? batchResult.entries, gradedVariant.note, sheetUngraded),
                  ),
                downloading: qpSheetDownloading,
              }
            : {}),
        });

    return (
      <>
      <ResultsScorecard
        askFirstFeedback={!overlay} // FIRST-FEEDBACK-1 — live, just-graded scorecard only
        limitKey={{ kind: "quick-practice", resultKey: qpSetKey }} // LIMITS-1 PR-2 — Quick Practice (graded batch)
        pdfProgress={qpPdf.progress} // PDF-FEEDBACK-1
        pdfError={qpPdf.error}
        variant={withQpRevealBlock(withGuideTarget(gradedVariant, qpGuideTarget), scoredBatchEntries ?? withQpReveals(batchResult.entries, revealedById))}
        onClose={closeScorecard}
        // QP-UPLOAD-LATER — written questions with nothing checked can be uploaded later.
        belowScore={uploadLaterBlock ?? undefined}
      />
      {/* QP-MISSING-PAGE-1 — upload just the missing / clearer page; only the listed answers are graded and merged into this set. */}
      {qpMissingOpen && (
        <Suspense fallback={null}>
          <MissingPageDialog
            lines={qpMissingListRef.current.lines}
            busy={qpMissingBusy}
            error={qpMissingError}
            onSubmit={(image) => void submitQpMissing(image)}
            onClose={() => {
              if (!qpMissingBusy) {
                setQpMissingOpen(false);
                setQpMissingError(null);
              }
            }}
          />
        </Suspense>
      )}
      </>
    );
  }

  /* \u2550\u2550 2 \u00b7 THE CONFIRMATION STEP \u2014 instant MCQ marks, then ONE deliberate tap \u2550\u2550\u2550\u2550
     \u2605 It earns its place because batching is ONE SHOT: a student who forgot a question
     would otherwise pay for a second call. The gaps are NAMED, not counted. */
  if (batchSelection.batch.length > 0) {
    return (
      <div className="qp-cf" data-testid="qp-confirm">
        <style>{QP_CONFIRM_CSS}</style>
        <div className="qp-cf__top">
          <div className="qp-cf__k">Session scorecard</div>
          <div className="qp-cf__kk">Quick practice</div>
          {/* PRACTICE-HONESTY-1 — the Chapter Test / Full Mock model: the big number is the
              MCQ MARKS already scored; the written answers are not scored until checked.
              A written-only session has no MCQ marks, so no "0 / 0" is shown (honest empty). */}
          {mcqMarks.total > 0 && (
            <div className="qp-cf__big" data-testid="qp-mcq-marks">
              {mcqMarks.awarded}<small>{` / ${mcqMarks.total} MCQ mark${mcqMarks.total === 1 ? "" : "s"}`}</small>
            </div>
          )}
          <p className="qp-cf__lede">
            {sessionStats.localMcqAnswered > 0
              ? "Your MCQs are scored. Get your written answers checked for the full result."
              : "Get your written answers checked for the full result."}
          </p>
        </div>
        <div className="qp-cf__body">
          {markedNowRows.length > 0 && (
            <>
              <div className="qp-cf__lbl">{"Marked now \u00b7 free"}</div>
              {markedNowRows.map((r) => (
                <div key={`now-${r.tag}`} className={`qp-cf__row qp-cf__row--${r.tone}`}>
                  <span className="qp-cf__tag">{r.tag}</span>
                  <span>{r.detail}</span>
                </div>
              ))}
            </>
          )}
          <div className="qp-cf__lbl">Ready to grade</div>
          {batchSelection.batch.map((a) => (
            <div
              key={`rtg-${a.qNumber}`}
              className={`qp-cf__row qp-cf__row--${a.objective ? "diagnose" : "pending"}`}
            >
              <span className="qp-cf__tag">{`Q${a.qNumber}`}</span>
              <span>
                {/* \u2605 NAME WHAT WAS SAVED. Typed working now rides the batch, so calling
                    every row "Photo" would be a label that lies about the student's own
                    work. Both is both \u2014 the grader is sent both. */}
                {a.imageBase64
                  ? (a.textAnswer
                    ? (a.imageMimeType === "application/pdf" ? "PDF + typed" : "Photo + typed")
                    : (a.imageMimeType === "application/pdf" ? "PDF" : "Photo"))
                  : "Typed"}
                {a.objective
                  ? " \u00b7 diagnose only"
                  : ` \u00b7 ${Number(a.marks) || 0} mark${(Number(a.marks) || 0) === 1 ? "" : "s"}`}
              </span>
            </div>
          ))}
          {/* \u2605\u2605 THE CAP, NAMED BEFORE THE CALL. Above MAX_BATCH_UPLOADS photos the server
              returns 400 and grades NOTHING, so these are held out and listed by number
              instead of costing the student the whole grade. The server keeps its own
              refusal \u2014 this is the courtesy, never the guard. */}
          {batchSelection.overCap.length > 0 && (
            <>
              <div className="qp-cf__lbl">Not in this grade</div>
              <p className="qp-cf__note">
                {`One grade takes up to ${MAX_BATCH_UPLOADS} answer photos. ${overCapLabels.join(" and ")} ${overCapLabels.length === 1 ? "is" : "are"} saved and not included \u2014 grade ${overCapLabels.length === 1 ? "it" : "them"} in a second round.`}
              </p>
              {batchSelection.overCap.map((a) => (
                <div key={`cap-${a.qNumber}`} className="qp-cf__row">
                  <span className="qp-cf__tag">{`Q${a.qNumber}`}</span>
                  <span>{"Saved \u00b7 not in this grade"}</span>
                </div>
              ))}
            </>
          )}
          {unansweredLabels.length > 0 && (
            <p className="qp-cf__note">
              {`${unansweredLabels.join(" and ")} ${unansweredLabels.length === 1 ? "has" : "have"} nothing saved \u2014 ${unansweredLabels.length === 1 ? "it counts" : "they count"} as Not attempted \u00b7 0 (never a mistake).`}
            </p>
          )}
          <GradingJobRows
            progress={qpJob.progress}
            interrupted={qpJob.interrupted}
            expectation="short"
            onGradeRemaining={
              qpJob.interrupted ? () => void runGradeBatch(qpLastLimitRef.current, qpJob.interrupted!) : undefined
            }
            busy={batchGrading}
          />
          {batchError && <div className="qp-cf__err" role="alert">{batchError}</div>}
          {fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} /> : null}
          {fairUseConfirm !== null ? (
            <FairUseConfirm
              remaining={fairUseConfirm}
              onConfirm={() => {
                const r = fairUseConfirm;
                setFairUseConfirm(null);
                void runGradeBatch(r);
              }}
              onCancel={() => setFairUseConfirm(null)}
            />
          ) : null}
          <button
            type="button"
            className="qp-cf__cta"
            data-testid="qp-grade-batch"
            disabled={batchGrading}
            onClick={() => { void handleGradeBatch(); }}
          >
            {batchGrading ? (batchStage?.kind === "retrying" ? gradingStageLabel(batchStage) : "Grading your answers\u2026") : "Check my written answers"}
          </button>
          {!batchGrading && uploadLaterBlock}
          <button
            type="button"
            className="qp-cf__cta qp-cf__cta--sec"
            data-testid="qp-back-to-set"
            onClick={backToSetForReview}
          >
            Back to this set (see the steps)
          </button>
          {overlay && (
            <button
              type="button"
              className="qp-cf__cta qp-cf__cta--sec"
              onClick={overlay.onClose}
            >
              Back to your tutor
            </button>
          )}
        </div>
      </div>
    );
  }

  /* \u2550\u2550 3 \u00b7 NOTHING WRITTEN \u2014 today's scorecard, byte-identical \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
     \u2605 ZERO grade calls: `handleGradeBatch` is unreachable from here. Quick Practice for a
     pure-MCQ session stays free, exactly as it is today. */
  // QP-GRADED-SHEET-1 — the outcomes this scorecard counts (the record's own entries); the sheet's
  // coaching carries the variant's own note (read back from the built variant).
  const mcqSheetResponse = buildQuickPracticeResponse(liveEntriesSoFar);
  const mcqVariant: ScorecardVariant = quickPracticeScorecardVariant({
        response: mcqSheetResponse, // SCORECARD-SECTION-TYPE-1 - section + type lenses
        ...(quickPracticeHasGradedSheet(mcqSheetResponse)
          ? {
              onDownloadGraded: () => downloadQpGradedSheet(liveSheetFor(liveEntriesSoFar, mcqVariant.note)),
              downloading: qpSheetDownloading,
            }
          : {}),
        attempted: sessionStats.attemptedInSet,
        totalInSet: filteredQuestions.length,
        mcqAnswered: sessionStats.localMcqAnswered,
        mcqCorrect: sessionStats.localMcqCorrect,
        allDone,
        // SCORECARD-HONEST-1 R1 - a FINAL set scores out of the WHOLE set's marks (unanswered = Not attempted · 0), so "1 / 14", not "1 / 1".
        mcqMarksAwarded: qpNotAttemptedLine(mcqSheetResponse.results) ? mcqSheetResponse.gradedMarksAwarded : mcqMarks.awarded,
        mcqMarksTotal: qpNotAttemptedLine(mcqSheetResponse.results) ? mcqSheetResponse.gradedMarksTotal : mcqMarks.total,
        onKeepPracticing: () => setSessionFinished(false),
        onReviewSet: backToSetForReview,
        onFreshSet: () => buildFreshSet(),
        onChapterTest: () => navigate(`/chapter-test/${grade}/${subjectKey}/${topicK}`, back),
        onPredicted: () => navigate(`/highly-probable/${grade}/${subjectKey}?topic=${encodeURIComponent(topicK)}`, back),
        onStudy: () => navigate(`/topic-hub/${grade}/${subjectKey}/${topicK}`, back),
        overlayMode: !!overlay,
        returnTicket: overlay
          ? { label: "Back to your tutor", onReturn: overlay.onClose }
          : undefined,
        // START-HERE-1 — the MCQs got wrong: what the student picked, the right option, and the
        // bank's own solution steps; each with the tutor hop. Picks made after the steps were
        // seen (review mode) were never scored, so they are not listed.
        wrongAnswers: filteredQuestions.flatMap((q, i): ScorecardWrongAnswer[] => {
          const id = String(q.id);
          // A local session sees the scorecard exactly as before.
          // TUTOR-FIX-2 (v3 small): the tutor overlay now shows the SAME rows as standalone QP, so
          // the tutor's "Go through them" matches what the student saw. Display only: the rows'
          // tutor hop is already null in the overlay (tutorAskFor), nothing is recorded.
          // TUTOR-FIX-2 T12 (owner ruling) - a SIGNED-OUT visitor now sees these rows too (display
          // only, from the set on screen: nothing is persisted or graded), each with the tutor button
          // that opens the sign-up prompt.
          if (!signedOutVisitor && (!authUserForJourney?.uid || authUserForJourney.isLocalSession)) return [];
          if (mcqResults[id] !== "wrong" || reviewMcqIds[id]) return [];
          const opts = Array.isArray(q.options) ? q.options.map(String) : [];
          const picked = mcqSelections[id];
          const correct = resolveCorrectOptionIndex(
            (q as PracticeQuestion & { correctOption?: string }).correctOption,
            q.answer,
            opts,
          );
          const yourAnswer = typeof picked === "number" && opts[picked] ? opts[picked] : null;
          return [{
            label: `Question ${i + 1}`,
            yourAnswer,
            correctAnswer: correct >= 0 && opts[correct] ? opts[correct] : null,
            steps: (Array.isArray(q.solutionSteps) ? q.solutionSteps : []).map((s) => stripStepMarks(String(s))).filter((s) => s.trim()),
            tutorAsk: tutorAskFor(q, { qNumber: i + 1, pick: yourAnswer }),
          }];
        }),
        extraActions: startHereExtras(topicK),
      });
  const tapOnlyVariant: ScorecardVariant = {
    ...withGuideTarget(mcqVariant, qpGuideTarget),
    onShowMissed: showMissed,
    // QP-WORKING-AFTER-1 (owner 23:11 "B") — no post-scorecard working box: Byte looks forward.
  };
  // FRIEND-CHALLENGE-1 - "Challenge a friend" beside "Share result": the MCQs this set got right (scored taps only,
  // not review picks). The button resolves the first that is a served board MCQ and renders nothing otherwise.
  const challengeIds = filteredQuestions.map((q) => String(q.id)).filter((id) => mcqResults[id] === "correct" && !reviewMcqIds[id]);
  const challengeNode =
    !isGuest && !overlay && challengeIds.length > 0 && canShareScore(tapOnlyVariant) ? (
      <ChallengeFriendButton placement="quick-practice" candidateIds={challengeIds} />
    ) : null;
  // GUIDE-SCORE-2 (cofounder ruling, #1322 re-review) — where Byte's OBJECTIVE line shows ("Add
  // working to one…" / "N questions wrong. Add working…": the owner-approved 17:57 lines, true
  // under §13), MOMENTS-1 M11 is SUPPRESSED. Its owner copy promises step-by-step marking, which a
  // tap-only set's MCQ working never gets (§13), and it is the same nudge twice.
  const objectiveLineShows = (() => {
    const step = scoreGuidePlan(tapOnlyVariant)?.byteStep;
    return step === "objective" || step === "objectiveWrong";
  })();
  return (
    <ResultsScorecard
      askFirstFeedback={!overlay && !isGuest} // FIRST-FEEDBACK-1 — live, just-graded scorecard only
      limitKey={{ kind: "quick-practice", resultKey: qpSetKey }} // LIMITS-1 PR-2 — Quick Practice (taps only)
      pdfProgress={qpPdf.progress} // PDF-FEEDBACK-1
      pdfError={qpPdf.error}
      variant={withQpRevealBlock(tapOnlyVariant, liveEntriesSoFar)}
      onClose={closeScorecard}
      hideShare={isGuest} // SHARE-SCORE-1 — no "Share my score" on a signed-out guest's scorecard
      // QP-UPLOAD-LATER — the guest card (unchanged) plus the "Upload later" block when written
      // questions have nothing saved.
      belowScore={withChallengeNode(withUploadLater(
        isGuest && !overlay && guestCardDismissedForSet !== freshSetNonce ? (
          <div className="lt-qp-signin lt-qp-signin--sc" data-testid="qp-guest-signin-card">
            <style>{QP_SIGNIN_CSS}</style>
            <h3 className="lt-qp-signin__t">Want to keep going?</h3>
            <p className="lt-qp-signin__p">
              Sign in free: your practice from now on is saved, and the 3-day trial marks your
              written answers the way a CBSE examiner does.
            </p>
            <Link
              className="lt-qp-signin__cta"
              data-testid="qp-guest-signin"
              to="/login"
              state={{ from: `${location.pathname}${location.search}` }}
              onClick={() =>
                stashGuestScore({
                  path: `${location.pathname}${location.search}`,
                  attempted: sessionStats.localMcqAnswered,
                  correct: sessionStats.localMcqCorrect,
                  total: filteredQuestions.length,
                })
              }
            >
              Sign in free
            </Link>
            <button
              type="button"
              className="lt-qp-signin__dismiss"
              onClick={() => setGuestCardDismissedForSet(freshSetNonce)}
            >
              Not now
            </button>
          </div>
        ) : !isGuest && !overlay && qpMomentUid && !objectiveLineShows && !qpWall ? (
          // GATE-QP-1: no Byte line inviting a written answer "marked step by step" on an account that cannot have one marked.
          // MOMENTS-1 M11 — the MCQ-only (tap-only) scorecard ONLY: never a written / C&I result.
          // GUIDE-SCORE-2 — its button opens THIS set's working box (first question), never another page.
          <M11Nudge uid={qpMomentUid} mcqAnswered={sessionStats.localMcqAnswered} onOpenWorking={null} />
        ) : undefined,
      ), challengeNode)}
    />
  );
})()}

{/* QP-SCORECARD-2 B + C - a SAVED session's scorecard, reopened READ-ONLY (see `openSavedSession`). */}
{qpReopen && (() => {
  const { record, payload, bank } = qpReopen;
  const here = location.pathname + location.search;
  const recTopic = (record.topicKeys || []).find((k) => k && !k.startsWith("mixed:")) || canonicalTopicKey || topicParam;
  const recSubject: "Maths" | "Science" = record.subject === "science" ? "Science" : "Maths";
  const navBack = { state: { back: here, backLabel: "Back to practice" } };
  const close = () => {
    qpClearPdfError(); // PDF-FEEDBACK-2
    setQpReopen(null);
  };
  // "Where marks slipped": every stored result that lost marks, with the bank's right option and
  // steps. "Your answer" is the STORED pick (FOLLOWUPS-1 C2); an older record has none, so the line is left out.
  const rows: ScorecardWrongAnswer[] = [];
  for (const r of payload?.response?.results ?? []) {
    if (!isGradedQuestion(r)) continue;
    // SCORECARD-HONEST-1 R1 - a question left unanswered at Finish is named on the card's Not-attempted line, not listed as a slip.
    if (r.teacherNote === QP_NOT_ATTEMPTED_NOTE) continue;
    const total = Number(r.totalMarks) || 0;
    if (!(total > 0 && (Number(r.marksAwarded) || 0) < total)) continue;
    const qid = (record.questionIds || [])[r.qNumber - 1];
    const row = qid ? bank.get(qid) : undefined;
    const opts = Array.isArray(row?.options) ? row!.options!.map(String) : [];
    const correct = row
      ? resolveCorrectOptionIndex((row as { correctOption?: string }).correctOption, row.answer, opts)
      : -1;
    rows.push({
      label: `Question ${r.qNumber}`,
      yourAnswer: storedPickedOption(r),
      correctAnswer: correct >= 0 && opts[correct] ? opts[correct] : null,
      steps: (Array.isArray(row?.solutionSteps) ? row!.solutionSteps! : []).map((t) => stripStepMarks(String(t))).filter((t) => t.trim()),
      tutorAsk: qid
        ? {
            onAsk: () => {
              trackOnboardingEvent("tutor_from_scorecard", { surface: "quick_practice" });
              navigate(withScorecardReviewParam(here, record.id), { replace: true });
              navigate(
                buildTutorPath({
                  subject: recSubject,
                  topicKey: row?.topicKey || recTopic,
                  grade: String(grade),
                  source: "scorecard",
                  returnTo: withScorecardReviewParam(here, record.id),
                  questionId: qid,
                  from: record.id,
                }),
              );
            },
          }
        : null,
    });
  }
  // QP-GRADED-SHEET-1 — the reopened set's graded sheet, from the STORED payload (picks included)
  // and the bank's own rows in the record's question order; offered only when the payload holds a
  // graded question. A row the bank could not load still prints its stored result (no text).
  const reopenResponse = payload?.response ?? null;
  const reopenSheet = (note: string | null | undefined) =>
    buildQuickPracticeGradedSheet({
      questions: (record.questionIds || []).map((qid) => bank.get(qid) ?? { id: qid }),
      response: reopenResponse,
      name: record.title,
      code: record.id,
      subject: recSubject,
      grade: String(grade),
      createdAt: new Date(record.gradedAt).toISOString(),
      note,
    });
  const reopenVariant: ScorecardVariant = reopenedQuickPracticeScorecardVariant(record, {
        ...(quickPracticeHasGradedSheet(reopenResponse)
          ? {
              onDownloadGraded: () => downloadQpGradedSheet(reopenSheet(reopenVariant.note)),
              downloading: qpSheetDownloading,
            }
          : {}),
        gradedDateLabel: new Date(record.gradedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
        gradedCount: typeof payload?.response?.gradedCount === "number" ? payload.response.gradedCount : undefined,
        // FOLLOWUPS-4 D — the live scorecard's tap-the-answer note: read from the stored payload.
        tapMarksLost: storedTapMarksLost(payload?.response?.results),
        // SCORECARD-SECTION-TYPE-1 - the stored rows (stamped at grading) plus, for an older record, the
        // bank row's own section and format by the record's question order. Same lens as the live card.
        response: reopenResponse
          ? stampLens(reopenResponse, (r) => {
              const row = bank.get((record.questionIds || [])[r.qNumber - 1]);
              return row ? { section: row.section, sectionBasis: "bank", format: row.format } : null;
            })
          : null,
        wrongAnswers: rows,
        menu: {
          onFreshSet: () => { close(); buildFreshSet(); },
          onChapterTest: () => navigate(`/chapter-test/${grade}/${recSubject}/${recTopic}`, navBack),
          onPredicted: () => navigate(`/highly-probable/${grade}/${recSubject}?topic=${encodeURIComponent(recTopic)}`, navBack),
          onStudy: () => navigate(`/topic-hub/${grade}/${recSubject}/${recTopic}`, navBack),
        },
        extraActions: startHereExtras(recTopic),
      });
  return (
    <ResultsScorecard
      limitKey={{ kind: "quick-practice", resultKey: practiceSetPaperKey(record.questionIds) }} // LIMITS-1 PR-2 — stored re-open
      reopened
      pdfProgress={qpPdf.progress} // PDF-FEEDBACK-1
      pdfError={qpPdf.error}
      variant={withGuideTarget(reopenVariant, singleChapterPracticeTarget(recSubject, record.topicKeys || []))}
      onClose={close}
      // QP-UPLOAD-LATER — this set still has written questions waiting.
      belowScore={
        reopenSnapshot && reopenSnapshot.code === record.id ? (
          <div data-testid="qp-reopen-upload-later" style={{ marginTop: 12 }}>
            <style>{QP_CONFIRM_CSS}</style>
            <p style={{ margin: "0 0 6px", fontSize: "0.82rem", lineHeight: 1.5 }}>
              {`${reopenSnapshot.pending.length} written question${reopenSnapshot.pending.length === 1 ? " is" : "s are"} waiting for your answer${reopenSnapshot.pending.length === 1 ? "" : "s"}.`}
            </p>
            {qpWall ? <QpBoardPassWall testId="qp-board-pass-wall-reopen" /> : (
            <button
              type="button"
              className="qp-cf__cta"
              data-testid="qp-reopen-upload"
              style={{ width: "100%" }}
              onClick={() => {
                const s = reopenSnapshot;
                close();
                openLaterPanel(s);
              }}
            >
              Upload written answers
            </button>
            )}
          </div>
        ) : undefined
      }
    />
  );
})()}

{/* QP-HISTORY-1 - "Your sessions": the lazy overlay behind the header control (was the bottom "Your
    past sessions" list). Signed-in only; never in the tutor overlay (reopenUid is null there). */}
{reopenUid && qpHistoryOpen && (
  <QuickPracticeHistoryPanel
    uid={reopenUid}
    onClose={() => setQpHistoryOpen(false)}
    onFailed={() => setQpHistoryOpen(false)}
    onOpen={(r) => {
      setQpHistoryOpen(false);
      void openSavedSession(r.id);
    }}
    onUpload={async (r) => {
      const snap = await loadQuickPracticePaper(authUserForJourney, r.id).catch(() => null);
      if (!snap || snap.pending.length === 0) return false;
      setQpHistoryOpen(false);
      openLaterPanel(snap);
      return true;
    }}
    download={{
      onDownload: (r) => void downloadSavedSessionSheet(r),
      busy: qpSheetDownloading,
      progress: qpPdf.progress,
      error: qpPdf.error,
    }}
  />
)}

{/* \u2605\u2605 \u00a74b \u00b7 THE 402 REACHES THE STUDENT. GATE-2's sheet \u2014 the SAME component
    SolutionChecker opens \u2014 mounted ONLY while blocked (it calls router hooks). Nothing
    red, no error code, and everything scored for free is still on screen behind it. */}
{downloadWall}
{qpGate.wall}

{premiumBlock && (
  <UpgradeSheet
    featureLabel={labelForFeature(premiumBlock.feature)}
    trialEndedAt={premiumBlock.trialEndedAt}
    onClose={() => setPremiumBlock(null)}
  />
)}

{/* ★★ AUTH-GATE-MOVE-1 · THE SIGNED-OUT STUDENT AT THE GRADE BOUNDARY.
    This lane opened Quick Practice to signed-out students, which created a state that
    could not exist before it: a student who batches answers and presses Grade with no
    account. Since #787 the server denies that caller a 402, so without this they would
    meet a red error at the moment of highest intent — the lane's headline change handing
    a student a failure. The wording is SolutionChecker's, pluralised for a whole session,
    so the same offer greets them on every surface. */}
{signInToGrade && (
  <div className="lt-qp-signin">
    <style>{QP_SIGNIN_CSS}</style>
    <h3 className="lt-qp-signin__t">Sign in to check your answers</h3>
    <p className="lt-qp-signin__p">
      Everything you scored on the multiple-choice questions is yours already and stays on
      screen. CBSE examiner style marking of your written working needs an account — and a
      new one can start a free 3-day trial with every Premium feature on.
    </p>
    <Link
      className="lt-qp-signin__cta"
      data-testid="qp-signin-to-grade"
      to="/login"
      state={{ from: `${location.pathname}${location.search}` }}
    >
      Sign in to check your answers
    </Link>
    <button type="button" className="lt-qp-signin__dismiss" onClick={() => setSignInToGrade(false)}>
      Not now
    </button>
  </div>
)}

{/* TUTOR-FIX-2 T12 - the signed-out scorecard's "Ask the tutor why I lost this mark": the sign-up
    prompt. Only Sign up stores the one-shot (q + pick, never the uid) and goes to /login, which
    returns to /tutor/<grade>/<Subject>/<chapter>?source=scorecard&q=<id>. */}
{signupAsk && (
  <TutorSignupPrompt
    to={signupAsk.to}
    onSignUp={() => stashSignedOutAsk({ q: signupAsk.q, qNumber: signupAsk.qNumber, pick: signupAsk.pick })}
    onDismiss={() => setSignupAsk(null)}
  />
)}


      </div>
    </div>
  );
};

const QP_SIGNIN_CSS = `
  .lt-qp-signin {
    margin-top: 16px; padding: 18px 16px; text-align: center;
    border-radius: 14px; border: 1px solid rgba(22, 185, 106, 0.26);
    background: rgba(22, 185, 106, 0.06);
  }
  .lt-qp-signin__t { margin: 0 0 6px; font-size: 1rem; font-weight: 800; color: #0f2743; }
  .lt-qp-signin__p { margin: 0; font-size: 0.78rem; line-height: 1.55; color: #49627f; }
  .lt-qp-signin__cta {
    display: inline-block; margin-top: 14px; padding: 12px 24px;
    border-radius: 12px; background: hsl(152, 45%, 32%); color: #fff;
    font-size: 0.88rem; font-weight: 700; text-decoration: none;
  }
  .lt-qp-signin__cta:focus-visible { outline: 2px solid #16b96a; outline-offset: 2px; }
  .lt-qp-signin__dismiss {
    display: block; margin: 10px auto 0; background: none; border: none;
    font: inherit; font-size: 0.76rem; font-weight: 600; color: #49627f;
    text-decoration: underline; cursor: pointer;
  }
  /* QP-GUEST-SIGNIN-1 — inside the scorecard's navy body the card needs its own solid
     surface for the dark text to read; the restored-score note is a slim top banner. */
  .lt-qp-signin--sc { margin: 14px 0 4px; background: #f3fbf7; border-color: rgba(22, 185, 106, 0.4); }
  .lt-qp-signin--restored { margin: 12px 16px 0; padding: 10px 14px; }
  .lt-qp-signin--restored .lt-qp-signin__p { font-size: 0.85rem; font-weight: 600; color: #0f2743; }
`;

/**
 * WEAK-AREA-DIRECT — a NEW arrival on the same route opens fresh. The page reads its URL into
 * state ONCE per mount (`didInitFromUrlRef`), so a link from the page to another set on this
 * route (the "My weak areas" card on the chooser, Back from that set to the chooser) used to keep
 * the old screen. The route element is keyed by the arrival: the search minus the page's own
 * history markers (`built`, which a hub-flow build pushes, and the scorecard `review` param, which
 * the page strips) - so those never remount it, and a different topic / focus / source always
 * does, exactly as an arrival from another route. Inside the Tutor overlay nothing is keyed.
 */
export const practiceArrivalKey = (search: string): string => {
  const sp = new URLSearchParams(search);
  sp.delete(QP_BUILT_PARAM);
  sp.delete(SCORECARD_REVIEW_PARAM);
  sp.delete(QP_HISTORY_PARAM); // QP-HISTORY-1: the hub link's one-shot "open Your sessions" flag, stripped by the page
  sp.sort();
  return sp.toString();
};

/**
 * GUIDE-FILTER-1 — history-state field holding the ARRIVAL's key across the page's own URL clean-up
 * (a dropped filter the chapter holds none of, replaced in place). Only PracticePage writes it, and
 * only on a `replace` of its own entry, so a real new arrival (a link, back/forward to another entry)
 * still carries its own search as the key.
 */
export const QP_ARRIVAL_KEY_STATE = "qpArrivalKey";

/** A held key is `<arrival key>` or `<arrival key>@<navigation key>`; '@' never occurs in an encoded search. */
const arrivalBaseOf = (heldKey: string): string => heldKey.split("@")[0];

/**
 * The route key, decided ONCE per navigation (`location.key`):
 *   · our own clean-up (a `replace` carrying QP_ARRIVAL_KEY_STATE) → the held key: NO remount;
 *   · a NEW navigation to the same arrival while the page is on its cleaned entry (the student taps
 *     the same `…&style=proof` link again; #1302 re-review) → `<arrival>@<this navigation's key>`:
 *     a remount, so a FRESH set is built and the URL is cleaned again;
 *   · anything else → the arrival key (unchanged behaviour: built markers, back / forward, refresh).
 */
const PracticePageRoute: React.FC<{ overlay?: PracticeOverlayProps }> = ({ overlay }) => {
  const location = useLocation();
  const { loading: routeAuthLoading } = useAuth();
  const decided = useRef<{ locKey: string; key: string; base: string; held: boolean } | null>(null);
  if (overlay) return <PracticePage overlay={overlay} />;
  // TUTOR-Q-1: a return snapshot belongs to one account, so the page waits for auth to resolve before it
  // mounts (and reads it); otherwise its owner could not be checked. Only when a snapshot is waiting.
  if (routeAuthLoading && hasPracticeReturn()) return null;
  const heldRaw = (location.state as Record<string, unknown> | null)?.[QP_ARRIVAL_KEY_STATE];
  const held = typeof heldRaw === "string" ? heldRaw : null;
  const last = decided.current;
  let key: string;
  if (last && last.locKey === location.key) {
    key = last.key;
  } else {
    const base = practiceArrivalKey(location.search);
    if (held) key = held;
    else if (last && last.held && last.base === base) key = `${base}@${location.key}`;
    else key = base;
    decided.current = { locKey: location.key, key, base: held ? arrivalBaseOf(held) : base, held: Boolean(held) };
  }
  return <PracticePage key={key} arrivalKey={key} />;
};

export default PracticePageRoute;
