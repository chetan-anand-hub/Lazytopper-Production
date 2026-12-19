/**
 * GUIDE-SCORE-1 — Byte & Ziggy on EVERY graded scorecard (owner ruling, 22 Oct 2026 23:32 IST).
 * PURE: no React, no storage, no network.
 *
 * Ziggy REACTS to the result (celebrate / encourage / steady); then Byte gives the ONE most useful
 * next step from Mistake Intelligence, with a link to an EXISTING route. They never stand side by
 * side: Ziggy speaks first, Byte replaces him in the same spot (the MOMENTS-1 grammar).
 *
 * ★★ TRUE BY CONSTRUCTION. Every value a line may carry is read from what the scorecard ITSELF
 * prints (ResultsScorecard.tsx), formatted the way it prints it:
 *   {got}/{total}  the score hero (marks, through the hero's own formatScoreNumber) or the
 *                  "x/y MCQs correct" line;
 *   {loss}         the biggest MI type, from "Where your marks went" (marks, marksWithUnit) or, on a
 *                  count-only grade, the mistakes block (countWithUnit);
 *   {lead}         "Biggest loss" ONLY when that type's marks are ≥ every other lost-marks row
 *                  (Not attempted and reason-not-recorded included); else "Most marks lost to a
 *                  mistake"; on a count-only grade "Most common mistake";
 *   {option}       the marks on the card's "Option only — no working to diagnose" row (wrong MCQ / A-R picks),
 *                  used only when that row is the biggest loss the card prints;
 *   {pending}      the "N questions couldn't be read" strip;
 *   {delta}        the card's own "▲ N marks …" line (Full Mock vs an earlier mock; Chapter Test
 *                  since the last same-total test of the chapter) — nothing is fetched for this.
 * A value the scorecard does not print is never used. No checkable number → no line at all.
 *
 * VARIED, NOT RANDOM. Each situation has a small template set; the pick is a hash of the result id
 * (the record's code — "WS-…", "CT-…", "FM-…", "CI-…" — else the result's own content), so a
 * refresh or a re-open shows the same line, and two results rarely do.
 *
 * Display only: nothing here reads or changes a grade, a mark, a prompt or a mistake type.
 */
import { customPaperOfWorksheetId, isCustomPaperName } from "../../lib/fullmock/customPaper";
import type { Pose } from "./rig";
import type { ScorecardSurface, ScorecardVariant } from "../results/scorecardVariants";
import { formatScoreNumber } from "../results/scoreNumber";
import { gradedTotalOf } from "../results/scoreTotals";
import { countWithUnit, marksWithUnit } from "../../lib/mistakeDisplay";
import { companionScoreMoment, scorePct } from "./companion/companionModel";
import type { ScoreGuideMomentSituation, ScoreGuideMomentSurface } from "../../analytics/analytics";
import { ahaLines, type AhaFact, type AhaType } from "./ahaModel";

/** The situations a scorecard can be in (the analytics `situation`). */
export type ScoreSituation = ScoreGuideMomentSituation;

/** The six grading surfaces, as analytics names them (CLAUDE.md §4a). */
export type ScoreGuideSurface = ScoreGuideMomentSurface;

/** Which of Byte's line sets answered — the MI next step. */
export type ByteStep =
  | "conceptual"
  | "calculation"
  | "silly"
  | "presentation"
  | "optionPicks"
  | "clean"
  | "untyped"
  | "objective"
  | "objectiveWrong"
  | "pending"
  | "allPending"
  | "awaitingSheet"
  | "blank";

export type ZiggySet = "great" | "mixed" | "low" | "improved" | "allPending" | "awaitingSheet" | "blank";

export interface GuideLine {
  pose: Pose;
  text: string;
  /** MOMENTS-3 (two-beat reaction): the pose Ziggy opens with, before settling into `pose` in the same
   *  moment (low result: `down` → determined). Reduced motion shows `pose` only. */
  from?: Pose;
}

/**
 * ★ THE COPY — ONE table, for the owner's review. Rules: ≤ 22 words each, plain English for a
 * Class 10 student, warm, never shaming, no "Ask" wording, no "½" glyph, NO literal digits (every
 * number comes from a {placeholder} the scorecard prints). Tests pin all of this.
 */
export const SCORE_GUIDE_LINES = {
  ziggy: {
    great: [
      { pose: "excited", text: "{got} out of {total}! I'm doing a happy dance over here." },
      { pose: "cheer", text: "Yes! {got} out of {total}. You really know this one." },
      { pose: "proud", text: "{got} out of {total}. That's a score to be proud of!" },
    ],
    mixed: [
      { pose: "determined", text: "{got} out of {total}. Solid work, with a few marks still to grab." },
      { pose: "happy", text: "{got} out of {total}. Good base, and the missing marks are fixable." },
      { pose: "determined", text: "Nice effort: {got} out of {total}. Let's go after the rest together." },
    ],
    // MOMENTS-3: Ziggy opens `down` and turns determined in the same moment (sad only about his own result).
    low: [
      { from: "down", pose: "determined", text: "{got} out of {total} this time. Now we know exactly where to start." },
      { from: "down", pose: "detective", text: "Tough one: {got} out of {total}. Every lost mark is a clue for next time." },
      { from: "down", pose: "determined", text: "{got} out of {total}. Hard papers teach the most. We'll fix it step by step." },
    ],
    improved: [
      // {prev}: "your last mock" on Full Mock, "your last test on this chapter" on Chapter Test (an
      // earlier test of the same chapter, which may be a different paper).
      { pose: "excited", text: "Up {delta} on {prev}! Keep it going." },
      { pose: "proud", text: "{delta} more than {prev}. That's real progress!" },
    ],
    allPending: [
      { pose: "confused", text: "Hmm, nothing got marked this time. So nothing is lost either." },
      { pose: "confused", text: "No score yet, and that's okay. These answers just need another go." },
    ],
    awaitingSheet: [
      { pose: "happy", text: "Objective part done! Your written answers will complete the picture." },
      { pose: "determined", text: "That's the objective part scored. Your written answers come next." },
    ],
    // MOMENTS-3: answers left blank — Ziggy hides, then Byte says the formula earns marks.
    blank: [
      { pose: "hide", text: "Some questions stayed blank this time. I hide from those too." },
      { pose: "hide", text: "A few blanks this time. I skip the scary ones too." },
    ],
  },
  byte: {
    conceptual: [
      { pose: "explain", text: "{lead}: Concept gap, {loss}. Go back to the idea once, then practise more like these." },
      { pose: "think", text: "{lead}: Concept gap ({loss}). Learn the idea properly, then try a fresh set." },
    ],
    calculation: [
      { pose: "explain", text: "{lead}: Calculation slip, {loss}. Write every step and recheck the numbers before the final answer." },
      { pose: "technique", text: "{lead}: Calculation slip ({loss}). Slow down on the working and check each line." },
    ],
    silly: [
      { pose: "point", text: "{lead}: Silly slip, {loss}. Re-check signs and copying before moving on." },
      { pose: "explain", text: "{lead}: Silly slip ({loss}). You know this, so read each line once more." },
    ],
    presentation: [
      { pose: "technique", text: "{lead}: Presentation, {loss}. Write units, labels and a clear final answer, the way CBSE marks it." },
      { pose: "explain", text: "{lead}: Presentation ({loss}). Add units, labels and a neat final line every time." },
    ],
    // SCORECARD-SECTION-TYPE-1 (owner ruling 5 Nov 2026): when wrong MCQ / Assertion-Reason picks with no
    // working are the biggest loss, lead with THEM, in honest words. {option} is the marks the card
    // prints on its "Option only" row.
    optionPicks: [
      { pose: "explain", text: "{option} went on option picks (MCQ / A-R). No working to diagnose. Add working to one and I'll find why." },
      { pose: "think", text: "{option} went on option picks (MCQ / A-R), with no working. Save working on one and I'll check your method." },
    ],
    // MOMENTS-3 (great result): Byte cheers, plus one stretch tip.
    clean: [
      { pose: "cheer", text: "No mistake pattern to fix here. Stand up and stretch, then try a fresh set." },
      { pose: "stretch", text: "Nothing stood out to fix. Roll your shoulders, then try a fresh set." },
    ],
    blank: [
      { pose: "explain", text: "On written questions, even the formula earns marks. Have a go at every one." },
      { pose: "point", text: "Even a written formula earns marks. Next time, write something for every question." },
    ],
    untyped: [
      { pose: "explain", text: "Practise a fresh set, then check one written answer. I'll show which step earns each mark." },
      { pose: "think", text: "Keep going with a fresh set. Written answers show me exactly where marks slip." },
    ],
    // QP-WORKING-AFTER-1 (owner ruling 23 Oct 23:11, "B"): after the scorecard, working is no longer
    // graded, so these look FORWARD — working is saved while answering (Ziggy asks on a wrong tap),
    // and graded at Finish. MCQ working sets the mistake type only, never the mark (CLAUDE.md §13).
    objective: [
      { pose: "point", text: "Taps done! Next time, add working to one as you answer, and I'll check your method too." },
      { pose: "explain", text: "Taps show the right option, not why. Next time, save working on one and I'll check your reasoning." },
    ],
    // {wrong} reads "1 question wrong" / "3 questions wrong". "Show me the first one I missed" now
    // opens that question's SOLUTION (no working box).
    objectiveWrong: [
      { pose: "detective", text: "{wrong}. Next time, add working when Ziggy asks. I'll say: concept gap or slip?" },
      { pose: "explain", text: "{wrong}. Next time Ziggy asks, save your working and I'll find what went wrong." },
    ],
    pending: [
      { pose: "point", text: "First, re-upload the {pending} that couldn't be read. Then your score is complete." },
      { pose: "explain", text: "A clearer photo for {pending} will finish your score. Flat page, good light." },
    ],
    allPending: [
      { pose: "explain", text: "Read the note below, then send the answers again. I'll check every written step." },
      { pose: "think", text: "Check the note below, fix that one thing, and try again. I'll be ready." },
    ],
    awaitingSheet: [
      { pose: "point", text: "Upload your written answers to see where marks went." },
      { pose: "explain", text: "Upload your written answers to see where marks went. I'll check every step." },
    ],
  },
  lead: {
    biggest: "Biggest loss",
    mostMistake: "Most marks lost to a mistake",
    mostCommon: "Most common mistake",
  },
  cta: {
    practise: "Practise more like these",
    practiseChapter: "Practise {chapter} →",
    check: "Check a written answer",
    showMissed: "Show me the first one I missed →",
    addWorking: "Add working to one →",
  },
} as const satisfies {
  ziggy: Record<ZiggySet, readonly GuideLine[]>;
  byte: Record<ByteStep, readonly GuideLine[]>;
  lead: Record<"biggest" | "mostMistake" | "mostCommon", string>;
  cta: Record<"practise" | "practiseChapter" | "check" | "showMissed" | "addWorking", string>;
};

/** Byte's link — an EXISTING internal route only (the host's own practice link, the Quick
 *  Practice hub, or Check & Improve), or the host's own IN-PAGE action (`action`, no route). */
export interface ScoreGuideCta {
  label: string;
  to?: string;
  action?: () => void;
}

export interface ScoreGuidePlan {
  situation: ScoreSituation;
  surface: ScoreGuideSurface;
  /** The stable seed (result id, or the result's own content). */
  seed: string;
  ziggy: GuideLine;
  byte: GuideLine;
  byteStep: ByteStep;
  cta: ScoreGuideCta | null;
  /**
   * SCENE HOOK (owner ruling 23 Oct 2026 16:40 IST): the two situations where Byte and Ziggy MAY
   * appear together in one short scene — once COMPANION-1 ships the duet poses and its session
   * guard (canShowScene / markSceneShown). Null → the default one-at-a-time sequence.
   *   "comfort"     — a low score: below 40 % on the scorecard's own numbers;
   *   "improvement" — the card's own printed ▲ delta (Full Mock vs an earlier same-total mock;
   *                   Chapter Test vs the last same-total test of the chapter) is ≥ 10 points.
   * The scene renderer itself is registered from outside (lazyGuide.registerScoreScene).
   */
  scene: ScoreScene | null;
  /** This result's whole percentage (COMPANION-1 scorePct over the card's own marks), or null. */
  pct: number | null;
  /** The previous same-total result's whole percentage, from the card's own ▲ line, or null. */
  previousPct: number | null;
  /** MOMENTS-3: set when Ziggy's "aha" + Byte's nod replace this plan's two lines (a repeated
   *  mistake type stopped). The host marks it shown (once per type per week). Null otherwise. */
  aha: AhaType | null;
}

export type ScoreScene = "comfort" | "improvement";

export interface ScoreGuideOptions {
  /** The host draws its own "couldn't read any answers" moment (MOMENTS-1 M6) inside the
   *  all-pending block: Byte & Ziggy are already there, so this slot stays empty for it. */
  hostOwnsUnreadAllPending?: boolean;
  /** MOMENTS-3: an established "repeated mistake type stopped" fact (./ahaModel.ahaFor), or null. */
  aha?: AhaFact | null;
}

/**
 * ★ COMPANION-1 SEAM (the parallel lane supplies a low-score "comfort" pose and line; this lane
 * does not build it). Register a provider once (e.g. from COMPANION-1's own module); on a LOW
 * result (score below half, not "improved") Ziggy's reaction comes from it instead of the table.
 * The provider returns a TEMPLATE: any number must come through the same placeholders
 * ({got}, {total}) so the truth rule still holds; null → the table's line. Byte's next step is
 * never replaced. Unregister with `setScoreComfortProvider(null)`.
 */
export interface ScoreComfortInput {
  surface: ScoreGuideSurface;
  seed: string;
  got: string;
  total: string;
}
export type ScoreComfortProvider = (input: ScoreComfortInput) => GuideLine | null;
let comfortProvider: ScoreComfortProvider | null = null;
export function setScoreComfortProvider(p: ScoreComfortProvider | null): void {
  comfortProvider = p;
}

/** The scorecard's own all-pending title for an unreadable paper (= moments.UNREAD_ALL_TITLE). */
const UNREAD_ALL_TITLE = "We couldn’t read any answers";

const MI_ORDER = ["conceptual", "calculation", "silly", "presentation"] as const;
type MiType = (typeof MI_ORDER)[number];
/** Every lost-marks row "Where your marks went" can print (MarksLostByType's six buckets). */
const LOST_ROWS = ["conceptual", "calculation", "silly", "presentation", "unattempted", "untyped"] as const;

/** The lost-marks rows the card PRINTS, as separate numbers: "reason not recorded" is the untyped marks LESS
 *  the "Option only" row (SCORECARD-SECTION-TYPE-1 prints those apart), so each is compared on its own. */
function printedLostRows(pm: NonNullable<ScorecardVariant["marksLost"]>): Record<(typeof LOST_ROWS)[number] | "optionOnly" | "incomplete", number> {
  const by = pm.byType;
  const option = Math.min(Number(pm.optionOnly) || 0, Number(by.untyped) || 0);
  return {
    conceptual: Number(by.conceptual) || 0,
    calculation: Number(by.calculation) || 0,
    silly: Number(by.silly) || 0,
    presentation: Number(by.presentation) || 0,
    unattempted: Number(by.unattempted) || 0,
    untyped: Math.max(0, (Number(by.untyped) || 0) - option),
    optionOnly: option,
    // NA-INCOMPLETE-1 - the card's "Left incomplete" row (skipped parts of answered questions), printed apart.
    incomplete: Number(pm.incomplete) || 0,
  };
}

/** FNV-1a, 32-bit — a stable, tiny hash for the template pick. */
export function seedHash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const RESULT_CODE = /\b(?:WS|CT|FM|CI|QP)-[A-Za-z0-9-]+/;

/** The result id: the saved record's ref, else the code the subtitle prints, else the result's
 *  own content (surface, title, score, MI) — never the clock, never a random draw. */
export function scoreGuideSeed(v: ScorecardVariant): string {
  if (v.parentResultRef) return v.parentResultRef;
  const code = RESULT_CODE.exec(v.subtitle ?? "")?.[0];
  if (code) return code;
  const s = v.score;
  const scorePart = s.kind === "marks" ? `m${s.awarded}/${s.total}` : `a${s.attempted}/${s.ofN}/${s.mcqCorrect}/${s.mcqAnswered}`;
  const mi = v.marksLost ? MI_ORDER.map((t) => v.marksLost!.byType[t]).join(",") : v.fourType ? MI_ORDER.map((t) => v.fourType![t]).join(",") : "";
  return `${v.surface}|${v.title}|${scorePart}|${mi}`;
}

/** The analytics surface. Check & Improve's single-question path adapts ONE question into the
 *  paper shape (singleCheckToWorksheetResponse), so its scorecard counts exactly one question. */
export function scoreGuideSurface(v: ScorecardVariant): ScoreGuideSurface {
  const map: Record<Exclude<ScorecardSurface, "check-improve">, ScoreGuideSurface> = {
    worksheet: "worksheet",
    "quick-practice": "quick_practice",
    "chapter-test": "chapter_test",
    "full-mock": "full_mock",
  };
  if (v.surface === "check-improve") {
    return v.score.kind === "marks" && v.score.totalQuestions === 1 ? "check_improve_single" : "check_improve_multi";
  }
  return map[v.surface];
}

/** The unreadable count the pending strip PRINTS ("N questions couldn't be read"), else 0. */
function printedUnread(v: ScorecardVariant): number {
  const p = v.pending;
  if (!p) return 0;
  const mismatch = (p.mismatch ?? []).length;
  const notGraded = (p.items ?? []).filter((it) => it.state === "not-graded").length;
  // GRADE-RESULT-COPY-1 — questions not answered on the uploaded pages are not "unreadable".
  const notFound = p.notFound ?? 0;
  return Math.max(0, p.count - mismatch - notGraded - notFound);
}

/** The biggest MI loss the scorecard PRINTS, and the honest lead for it: marks from "Where your
 *  marks went" when that block renders, else mistake counts from the count block; null otherwise. */
function printedBiggestLoss(v: ScorecardVariant): { type: MiType; text: string; lead: string } | null {
  const L = SCORE_GUIDE_LINES.lead;
  if (v.marksLost) {
    if (!(v.marksLost.lost > 0)) return null; // neither block renders
    const by = v.marksLost.byType;
    let best: MiType | null = null;
    for (const t of MI_ORDER) if (by[t] > 0 && (best === null || by[t] > by[best])) best = t;
    if (!best) return null;
    const top = by[best];
    // "Biggest loss" only when no other lost-marks row (Not attempted, reason not recorded, the
    // other types) is larger; a tie still makes it (one of) the biggest.
    const rows = printedLostRows(v.marksLost);
    const dominant = rows.optionOnly <= top && rows.incomplete <= top && LOST_ROWS.every((k) => k === best || !(rows[k] > top));
    return { type: best, text: marksWithUnit(top), lead: dominant ? L.biggest : L.mostMistake };
  }
  if (v.fourType) {
    const ft = v.fourType;
    let best: MiType | null = null;
    for (const t of MI_ORDER) {
      const c = Number(ft[t]) || 0;
      if (c > 0 && (best === null || c > (Number(ft[best]) || 0))) best = t;
    }
    return best ? { type: best, text: countWithUnit(Number(ft[best]) || 0), lead: L.mostCommon } : null;
  }
  return null;
}

/** SCORECARD-SECTION-TYPE-1 - the marks of wrong option picks (the card's "Option only" row) when that row is the
 *  biggest loss the card prints: strictly more than every typed bucket, and at least every other row. Else null. */
function printedOptionLead(v: ScorecardVariant): { marks: number; text: string } | null {
  const pm = v.marksLost;
  if (!pm || !(pm.lost > 0)) return null;
  const option = Number(pm.optionOnly) || 0;
  if (!(option > 0)) return null;
  const by = pm.byType;
  if (MI_ORDER.some((t) => !(option > (Number(by[t]) || 0)))) return null;
  if (option < (Number(by.unattempted) || 0)) return null;
  if (option < printedLostRows(pm).untyped) return null;
  if (option < printedLostRows(pm).incomplete) return null;
  return { marks: option, text: marksWithUnit(option) };
}

/** "Not attempted" is the largest lost-marks row the card PRINTS in "Where your marks went" (a tie counts). */
function printedBlankDominant(v: ScorecardVariant): boolean {
  if (!v.marksLost || !(v.marksLost.lost > 0)) return false;
  const by = v.marksLost.byType;
  const blank = Number(by.unattempted) || 0;
  if (!(blank > 0)) return false;
  const rows = printedLostRows(v.marksLost);
  return rows.optionOnly <= blank && rows.incomplete <= blank && LOST_ROWS.every((k) => k === "unattempted" || !(rows[k] > blank));
}

/** The card's own printed improvement ("▲ 9 marks vs …" on Full Mock, "▲ 4 marks since your last
 *  … test" on Chapter Test): the number as printed, when it went UP. */
function printedImprovement(v: ScorecardVariant): { text: string; marks: number } | null {
  if ((v.surface !== "full-mock" && v.surface !== "chapter-test") || !v.message) return null;
  const m = /^▲\s*(\d+(?:\.\d+)?)\s*marks?\b/.exec(v.message.trim());
  if (!m) return null;
  const n = Number(m[1]);
  return n > 0 ? { text: `${m[1]} mark${n === 1 ? "" : "s"}`, marks: n } : null;
}

/**
 * A tap-only (MCQ-only) Quick Practice result: the legacy attempts hero, or the MCQ-marks hero
 * (PRACTICE-HONESTY-1) with no written grade on the card — no "Where your marks went", no graded
 * answer sheet, no MCQ/written split, no typed mistake. Taps record WHICH option, never WHY, so
 * Byte's next step there is a written answer, never a claimed mistake pattern.
 */
export function isObjectiveOnly(v: ScorecardVariant): boolean {
  if (v.score.kind === "attempts") return true;
  if (v.surface !== "quick-practice") return false;
  const typed = !!v.fourType && MI_ORDER.some((t) => (Number(v.fourType![t]) || 0) > 0);
  return !v.marksLost && !(v.gradedAnswers && v.gradedAnswers.length > 0) && !v.split && !typed;
}

/** The missed taps the card PRINTS: its "Where marks slipped" rows (one per missed MCQ), else on
 *  the attempts hero the "x/y MCQs correct" line (y − x). Never estimated from marks. */
function printedWrongTaps(v: ScorecardVariant): number {
  if (v.wrongAnswers && v.wrongAnswers.length > 0) return v.wrongAnswers.length;
  const s = v.score;
  if (s.kind === "attempts" && Number.isFinite(s.mcqAnswered) && Number.isFinite(s.mcqCorrect)) {
    return Math.max(0, s.mcqAnswered - s.mcqCorrect);
  }
  return 0;
}

/** An internal, same-site route only ("/x…", never "//host", a scheme or a backslash) — else null. */
function safeInternal(to: unknown): string | null {
  return typeof to === "string" && to.startsWith("/") && !to.startsWith("//") && !to.includes("\\") ? to : null;
}

function fill(text: string, vals: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => vals[k] ?? "");
}

function pick(list: readonly GuideLine[], h: number): GuideLine {
  return list[h % list.length];
}

/**
 * The scorecard's guide plan, or null when there is nothing TRUE to say (a deferred stub, no
 * checkable number, or an all-pending state the host already covers with its own moment).
 */
export function scoreGuidePlan(v: ScorecardVariant, opts: ScoreGuideOptions = {}): ScoreGuidePlan | null {
  if (v.deferred) return null;
  const seed = scoreGuideSeed(v);
  const h = seedHash(seed);
  const hz = h;
  const hb = Math.floor(h / 7);
  const surface = scoreGuideSurface(v);
  const L = SCORE_GUIDE_LINES;
  const check: ScoreGuideCta = { label: L.cta.check, to: "/check-improve" };
  // Byte's practise link: the host's OWN practice route for this result's chapter when it has one
  // (ScorecardVariant.guideTarget), else the Quick Practice hub.
  const targetTo = safeInternal(v.guideTarget?.to);
  const chapter = typeof v.guideTarget?.chapter === "string" ? v.guideTarget.chapter.trim() : "";
  const practise: ScoreGuideCta = targetTo
    ? { label: chapter ? fill(L.cta.practiseChapter, { chapter }) : L.cta.practise, to: targetTo }
    : { label: L.cta.practise, to: "/practice-hub" };
  // On Check & Improve itself, "check a written answer" would point where the student already is;
  // Quick Practice has its OWN in-session working check (owner ruling 23 Oct 17:57), so it never
  // sends a student to Check & Improve either.
  const checkOrPractise = v.surface === "check-improve" || v.surface === "quick-practice" ? practise : check;

  if (v.allPending) {
    if (opts.hostOwnsUnreadAllPending && v.allPending.title === UNREAD_ALL_TITLE) return null;
    const z = pick(L.ziggy.allPending, hz);
    const b = pick(L.byte.allPending, hb);
    return { situation: "all-pending", surface, seed, ziggy: { ...z }, byte: { ...b }, byteStep: "allPending", cta: null, scene: null, pct: null, previousPct: null, aha: null };
  }

  // Objective part scored, written sheet awaited: nothing about mistakes is known yet, so no
  // pattern and no practice link — the card's own Upload action stays the primary step.
  if (v.awaitingSheet) {
    const z = pick(L.ziggy.awaitingSheet, hz);
    const b = pick(L.byte.awaitingSheet, hb);
    return { situation: "awaiting-sheet", surface, seed, ziggy: { ...z }, byte: { ...b }, byteStep: "awaitingSheet", cta: null, scene: null, pct: null, previousPct: null, aha: null };
  }

  const s = v.score;
  let got: number;
  let total: number;
  if (s.kind === "marks") {
    if (!Number.isFinite(s.total) || s.total <= 0 || !Number.isFinite(s.awarded) || s.awarded < 0) return null;
    got = s.awarded;
    total = s.total;
  } else {
    if (!Number.isFinite(s.mcqAnswered) || s.mcqAnswered <= 0 || !Number.isFinite(s.mcqCorrect)) return null;
    got = s.mcqCorrect;
    total = s.mcqAnswered;
  }
  // TS-BOARDSCORE-1 (owner ruling 23 Nov 2026) — a Full Mock / Chapter Test hero is out of the paper's FULL marks; marks not marked
  // yet are neither lost nor earned, so the band and the scene read the GRADED subtotal. The printed numbers stay the hero's.
  const gradedTotal = s.kind === "marks" ? gradedTotalOf(s) : total;
  if (!(gradedTotal > 0)) return null;
  const ratio = got / gradedTotal;
  const band: "great" | "mixed" | "low" = ratio >= 0.8 ? "great" : ratio >= 0.5 ? "mixed" : "low";
  const delta = printedImprovement(v);
  const objectiveOnly = isObjectiveOnly(v);
  const situation: ScoreSituation = objectiveOnly ? "objective-only" : delta ? "improved" : band;

  // The numbers EXACTLY as the card prints them (the hero's formatter; MCQ counts are integers).
  const vals: Record<string, string> = { got: formatScoreNumber(got), total: formatScoreNumber(total) };
  let comfort: GuideLine | null = null;
  if (!delta && band === "low" && comfortProvider) {
    try {
      comfort = comfortProvider({ surface, seed, got: vals.got, total: vals.total });
    } catch {
      comfort = null; // a broken provider never breaks the scorecard
    }
    // The truth rule holds for the seam too: a literal digit (a number not from a placeholder) is refused.
    if (comfort && (typeof comfort.text !== "string" || /\d/.test(comfort.text))) comfort = null;
  }
  // Only when blanks are the WHOLE typed story: a paper that also lost marks to a typed mistake keeps Byte's MI next step.
  const blankDominant = !delta && !isObjectiveOnly(v) && printedUnread(v) === 0 && printedBlankDominant(v) && printedBiggestLoss(v) === null;
  const z: GuideLine = comfort ?? (delta ? pick(L.ziggy.improved, hz) : blankDominant ? pick(L.ziggy.blank, hz) : pick(L.ziggy[band], hz));
  if (delta) {
    vals.delta = delta.text;
    // A delta is read only on Full Mock and Chapter Test (printedDelta).
    // FM-CUSTOM-1: a "Choose chapters" paper's delta is against the last paper on the SAME chapters (the host compares only those).
    vals.prev =
      v.surface === "full-mock"
        ? customPaperOfWorksheetId(v.seriesWorksheetId) || isCustomPaperName(v.title)
          ? "your last paper on these chapters"
          : "your last mock"
        : "your last test on this chapter";
  }
  // The scene: COMPANION-1's OWN rule (companionScoreMoment) over whole percentages — the previous
  // result is the card's printed ▲ (both hosts print one only for an equal paper total, so the
  // previous mark is this total's got − delta). Improvement ≥ 10 points wins; else comfort < 40 %.
  const pct = scorePct(got, gradedTotal);
  const previousPct = delta ? scorePct(got - delta.marks, gradedTotal) : null;
  const moment = companionScoreMoment(pct, previousPct);
  const scene: ScoreScene | null = moment?.moment === "improve" ? "improvement" : moment?.moment === "lowScore" ? "comfort" : null;

  let byteStep: ByteStep;
  let cta: ScoreGuideCta | null;
  const unread = printedUnread(v);
  const biggest = printedBiggestLoss(v);
  if (unread > 0) {
    byteStep = "pending";
    vals.pending = countWithUnit(unread, "question");
    cta = null; // the re-upload lives on the scorecard itself
  } else if (objectiveOnly) {
    const wrong = printedWrongTaps(v);
    if (wrong > 0) {
      byteStep = "objectiveWrong";
      vals.wrong = `${countWithUnit(wrong, "question")} wrong`;
      // The host's in-page way back to the first missed question's SOLUTION; none → no link.
      cta = typeof v.onShowMissed === "function" ? { label: L.cta.showMissed, action: v.onShowMissed } : null;
    } else {
      byteStep = "objective";
      // QP-WORKING-AFTER-1 — no post-scorecard working box any more: the host's action, if it still
      // passes one, is honoured; the Quick Practice host passes none (the line looks forward).
      cta = typeof v.onAddWorking === "function" ? { label: L.cta.addWorking, action: v.onAddWorking } : practise;
    }
  } else if (blankDominant) {
    byteStep = "blank";
    cta = practise;
  } else if (printedOptionLead(v)) {
    byteStep = "optionPicks";
    vals.option = printedOptionLead(v)!.text;
    cta = practise;
  } else if (biggest) {
    byteStep = biggest.type;
    vals.loss = biggest.text;
    vals.lead = biggest.lead;
    cta = biggest.type === "presentation" ? checkOrPractise : practise;
  } else {
    byteStep = band === "great" ? "clean" : "untyped";
    cta = practise;
  }
  const b = pick(L.byte[byteStep], hb);
  // MOMENTS-3: a repeated mistake type stopped (only on a plain result: a scene or a delta keeps its own beat).
  const ahaFact = !scene && !delta && !objectiveOnly && unread === 0 && opts.aha ? opts.aha : null;
  const ahaText = ahaFact ? ahaLines(ahaFact) : null;
  return {
    situation,
    surface,
    seed,
    ziggy: ahaText ? { pose: "aha", text: ahaText.ziggy } : { pose: z.pose, text: fill(z.text, vals), ...(z.from ? { from: z.from } : {}) },
    byte: ahaText ? { pose: "cheer", text: ahaText.byte } : { pose: b.pose, text: fill(b.text, vals) },
    aha: ahaFact ? ahaFact.type : null,
    byteStep,
    cta,
    scene,
    pct,
    previousPct,
  };
}
