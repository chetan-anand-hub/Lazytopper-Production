import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { meBackFromSearch } from "../../lib/nav/meBack";
import { useActiveTime } from "../meProgress/useActiveTime";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { RequirePremium } from "../auth/RequireAuth";
import { PageGuide } from "../guide/pages/pageGuides";
import { useSubjectContext } from "../../hooks/useSubjectContext";
import { useLimitedDownload } from "../../hooks/useLimitedDownload";
import LimitChip from "../limits/LimitChip";
import type { LTSubjectKey } from "../../data/predictionTypes";
import type { DifficultyChoice } from "../../data/predictionDataService";
import { sectionScopeLabel } from "../practice/worksheetGenerator";
import type { SectionScope } from "../practice/worksheetGenerator";
import {
  getTopics,
  planWorksheet,
  generateFromPlan,
  miCapFractionFor,
  type PaperScope,
  type ScienceStream,
  type WorksheetTopic,
} from "./worksheetModel";
import {
  mintWorksheetId,
  saveWorksheetSession,
  listStoredWorksheetsLite,
  getWorksheetSession,
  type PersistedWorksheet,
  type PersistedWorksheetQuestion,
} from "../../services/worksheetSessionStore";
import {
  getSessionPerQuestion,
  getSessionRecordsFromCloud,
  type SessionRecord,
} from "../../services/sessionRecords";
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import type { ScorecardTutorAsk } from "../results/scorecardVariants";
import { trackOnboardingEvent } from "../../analytics/analytics";
import { buildTutorPath } from "../../pages/tutor/tutorPath";
import {
  SCORECARD_REVIEW_PARAM,
  recordBelongsToUid,
  savedPaperQuestionHop,
  searchWithoutReview,
  withScorecardReviewParam,
} from "../../pages/tutor/tutorRoundTrip";
import { canonicalSlugMatches, resolveCanonicalSlug, resolveCanonicalSlugSet } from "../../data/syllabus/canonicalTopicSlug";
import { getSurfaceHistory } from "../../services/progressStore";
import { useBankChapters } from "../../data/bankChapters/useBankChapters";
import {
  readWorksheetMi,
  restrictToWeakAreas,
  weakestTopic,
  rankedInScopeWeakTopics,
  weakSections,
  sectionBoostsFor,
  type MistakeSection,
} from "./worksheetMiSelector";
import { exportWorksheetPdf } from "./worksheetPdfExport";
import { readyShortfallText } from "./worksheetShape";
import {
  attemptsLogged,
  countRepeats,
  freshnessLine,
  loadServedLog,
  mintDrawSeed,
  recordServed,
  servedAtFor,
  servedOwner,
  servedShare,
} from "../../lib/freshSet/servedHistory";
import { MathText } from "../question/MathText";
import WorksheetGradePanel, { type WorksheetReopenGrade } from "./WorksheetGradePanel";
import WorksheetHistoryPanel from "./WorksheetHistoryPanel";
import {
  recordWorksheetDownload,
  mintUniqueWorksheetCode,
  WorksheetCodeCheckError,
  CODE_CHECK_FAILED_LINE,
  type WorksheetDownloadSave,
  fetchWorksheetPaperSnapshot,
  reapGradedWorksheetSnapshots,
} from "../../services/worksheetPaperStore";
import { loadWorksheetRebuild, worksheetQuestionFromBankRow } from "../../services/paperRebuild";
import WorksheetPendingBanner from "./WorksheetPendingBanner";
import PaperReminderActions from "../papers/PaperReminderActions";
import "../papers/papers.css";
// FAIR-USE-UI-1 (UI3) — dark unless /api/usage/me says `enforced: true`.
import FairUseLimitPanel from "../usage/FairUseLimitPanel";
import UsageWarning from "../usage/UsageWarning";
import { useFairUse } from "../usage/useFairUse";
// FAIRUSE-TS-OWNER-1 (owner 24 Nov 23:11): a Board Pass holder is never shown the trial worksheet wall.
import { paperWallVerdict, tsOwnerWallExemptDisabled } from "../usage/fairUseGate";
import { useSubscription } from "../../hooks/useSubscription";
import { isPaidPremium } from "../../services/subscriptionService";
import { useScrollTopOnChange } from "../../hooks/useScrollTopOnRouteChange";

// SESSIONS-PICKER-1 - a VERBATIM copy of SESSIONS_BTN_CSS (components/results/sessionsButtonStyle.ts),
// pinned byte-for-byte by sessionsButtonStyle.test.tsx. Copied, not imported: a module shared by
// several route chunks becomes its own chunk, whose name lands in the entry's preload map (PERF-3).
const SESSIONS_BTN = "lt-sesbtn";
const SESSIONS_BTN_CSS = `
.lt-sesbtn {
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  min-height: 44px; padding: 10px 15px 10px 13px; margin: 0 0 4px;
  border: 1px solid hsl(156, 68%, 21%); border-radius: 13px;
  background: linear-gradient(180deg, hsl(152, 55%, 33%) 0%, hsl(155, 64%, 26%) 100%);
  color: #fff; font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 13.5px; font-weight: 700; line-height: 1.1; letter-spacing: 0.005em; white-space: nowrap;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.18); cursor: pointer;
  -webkit-tap-highlight-color: transparent; user-select: none;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 4px 0 hsl(157, 70%, 18%),
    0 7px 14px rgba(14, 48, 34, 0.28);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.lt-sesbtn::before {
  content: ""; flex: none; width: 16px; height: 16px; background: currentColor;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center / contain no-repeat;
}
.lt-sesbtn:hover {
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 5px 0 hsl(157, 70%, 18%),
    0 10px 18px rgba(14, 48, 34, 0.3);
}
.lt-sesbtn:active {
  transform: translateY(4px);
  box-shadow:
    inset 0 2px 3px rgba(0, 0, 0, 0.22),
    0 0 0 hsl(157, 70%, 18%),
    0 2px 4px rgba(14, 48, 34, 0.22);
}
.lt-sesbtn:focus { outline: none; }
.lt-sesbtn:focus-visible { outline: 3px solid hsl(222, 52%, 20%); outline-offset: 3px; }
.lt-sesbtn .lt-sesbtn__cnt { color: rgba(255, 255, 255, 0.9); font-weight: 600; }
.lt-sesbtn .lt-sesbtn__await {
  font-size: 11px; font-weight: 800; color: hsl(222, 58%, 26%); background: #fff;
  padding: 3px 7px; border-radius: 7px; text-shadow: none; box-shadow: 0 1px 0 rgba(0, 0, 0, 0.18);
}
.lt-sesbtn .lt-sesbtn__caret { color: rgba(255, 255, 255, 0.9); font-size: 12px; }
@media (prefers-reduced-motion: reduce) {
  .lt-sesbtn { transition: none; }
  .lt-sesbtn:hover, .lt-sesbtn:active { transform: none; }
}
`;

/**
 * WorksheetGenerator — the ONE responsive worksheet builder. Redesigned to the
 * LOCKED "A · Smart default" prototype (LazyTopper_WorksheetFlow_endtoend_prototype_
 * 2026-07-08.html):
 *
 *   • BUILD view — a smart-default HERO ("Board exam mix · {Topic}") carrying the
 *     REAL chip line (count · sections · difficulty · marks) next to a primary
 *     "Preview worksheet →". Every other control (subject / scope / topic / build
 *     mode / advanced custom filters) is progressively disclosed behind "Customise"
 *     — nothing is removed, just pre-set to the sensible default. MI personalisation
 *     is one honest toggle (default ON when it can apply; OFF + disabled with an
 *     honest hint otherwise — never a toggle that silently does nothing).
 *   • PREVIEW step (new) — the exact drawn set shown BEFORE anything is created: a
 *     proportional section bar + per-section counts/marks, the (computed, never
 *     fabricated) enrichment callout, 3 real sample questions, an honest bank-shortfall
 *     line, and Generate / Change settings / Shuffle.
 *   • GENERATED view — UNCHANGED (download buttons + <WorksheetGradePanel>).
 *   • History lives in a HEADER CONTROL + overlay panel (FIX B); a pending banner
 *     (FIX C) deep-links ungraded worksheets to their upload flow.
 *
 * ONE responsive component, class-driven scoped styling with a pure-CSS
 * @media(max-width:1023px) reflow — SAME markup desktop → 360px, no inline style
 * objects, no JS width branch. Honest counts throughout: the number shown is exactly
 * the number generated (the preview IS the set that Generate persists).
 */

type Mode = "preset" | "custom";
type View = "build" | "preview" | "generated";

interface PresetConfig {
  key: string;
  label: string;
  desc: string;
  sections: SectionScope;
  difficulty: DifficultyChoice;
  count: number;
  /** WS-DRAW-1 ("CBQ mix"): every row is a competency-based question. */
  cbqOnly?: boolean;
}

const PRESETS: PresetConfig[] = [
  { key: "board-mix", label: "Board exam mix", desc: "All sections A–E · all difficulty · 25 questions", sections: "All", difficulty: "All", count: 25 },
  { key: "quick-drill", label: "Quick drill", desc: "Sections A–B · all difficulty · 15 questions", sections: ["A", "B"], difficulty: "All", count: 15 },
  { key: "marks-focus", label: "High-marks focus", desc: "Sections C–E · hard · 20 questions", sections: ["C", "D", "E"], difficulty: "Hard", count: 20 },
  { key: "cbq-mix", label: "CBQ mix", desc: "Competency-based questions across all marks, like the board paper.", sections: "All", difficulty: "All", count: 25, cbqOnly: true },
];

const ALL_SECTIONS = ["A", "B", "C", "D", "E"] as const;
type SectionId = (typeof ALL_SECTIONS)[number];
const SECTION_RANK: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, E: 4 };
const SECTION_MARK_LABEL: Record<SectionId, string> = {
  A: "A · MCQ / AR (1m)",
  B: "B · Short I (2m)",
  C: "C · Short II (3m)",
  D: "D · Long (5m)",
  E: "E · Case (4m)",
};
const SECTION_NAME: Record<SectionId, string> = {
  A: "MCQ / AR",
  B: "Short I",
  C: "Short II",
  D: "Long",
  E: "Case study",
};
const DIFFICULTIES: DifficultyChoice[] = ["All", "Easy", "Medium", "Hard"];

/** Round a fraction (0..1) to a 5%-step width for the class-driven section bar. */
function widthStep(fraction: number): number {
  return Math.max(0, Math.min(100, Math.round(fraction * 20) * 5));
}

/** "C" · "C & D" · "C, D & E" — human-readable list for enrichment copy (sections or
 *  topic names). */
function formatNameList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} & ${items[items.length - 1]}`;
}

const VALID_SUBJECTS: LTSubjectKey[] = ["Maths", "Science"];
const VALID_SCOPES: PaperScope[] = ["topic", "multi-topic", "full-subject"];
const VALID_STREAMS: ScienceStream[] = ["All", "Physics", "Chemistry", "Biology"];

/** Stable empty reference for the derived `multiTopics` when the scope isn't multi-topic —
 *  keeps every downstream useMemo/useEffect dep referentially stable across renders. */
const EMPTY_TOPICS: string[] = [];

interface EntryContext {
  subject: LTSubjectKey | null;
  stream: ScienceStream;
  scope: PaperScope;
  singleTopic: string; // "" when none
  multiTopics: string[];
  /** true when the URL carries a valid subject + topic(s) (or full-subject) to build
   *  from — the builder opens autofiltered. false → the caller redirects once to the hub. */
  hasContext: boolean;
}

/**
 * PACKS-LIMIT-1 — the chapters the GENERATED paper actually draws from (canonical slugs), sent with the
 * download mint so a paper wholly inside owned chapter packs is not counted. Empty -> no cover (counted as today).
 */
export function worksheetCover(questions: Array<{ topicKey: string }>): { chapters: string[] } | undefined {
  if (questions.length === 0) return undefined;
  // resolveCanonicalSlugSet silently DROPS an unresolvable key, which would overstate coverage: any miss -> no cover.
  if (questions.some((q) => !resolveCanonicalSlug(q.topicKey))) return undefined;
  const chapters = Array.from(resolveCanonicalSlugSet(questions.map((q) => q.topicKey)));
  return chapters.length > 0 && chapters.length <= 26 ? { chapters } : undefined;
}

/** PAPER-REBUILD-1 — the generator's topic label for a key (the same catalogue `labelFor` reads). */
function labelForTopic(subject: string, key: string): string {
  return getTopics(subject === "science" ? "Science" : "Maths", "All").find((t) => t.key === key)?.label ?? key;
}

/**
 * FIX-1 — the worksheet builder NEVER invents a topic. It reads subject + topic(s) from
 * the URL (the single source of truth: survives reload / back / share), extending the
 * existing `buildDesktopWorksheetPath` param idiom (scope · subject · stream · topic ·
 * topics). Every incoming topic key is validated against the real catalogue (topics.ts
 * via getTopics); unknown keys are dropped. `hasContext` is false when nothing valid
 * remains — the component then redirects ONCE to the hub instead of guessing topics[0].
 */
function parseEntryContext(search: string): EntryContext {
  const p = new URLSearchParams(search);
  const rawSubject = p.get("subject");
  const subject: LTSubjectKey | null =
    rawSubject && VALID_SUBJECTS.includes(rawSubject as LTSubjectKey) ? (rawSubject as LTSubjectKey) : null;
  const rawStream = p.get("stream");
  const stream: ScienceStream =
    rawStream && VALID_STREAMS.includes(rawStream as ScienceStream) ? (rawStream as ScienceStream) : "All";

  // Validate topic keys against the real catalogue for this subject (+ Science stream).
  const universe = subject ? getTopics(subject, subject === "Science" ? stream : "All") : [];
  const keyset = new Set(universe.map((t) => t.key));
  const validSingle = (() => {
    const t = (p.get("topic") ?? "").trim();
    return keyset.has(t) ? t : "";
  })();
  const validMulti = (p.get("topics") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((k) => keyset.has(k));

  const rawScope = p.get("scope");
  let scope: PaperScope =
    rawScope && VALID_SCOPES.includes(rawScope as PaperScope) ? (rawScope as PaperScope) : "topic";
  if (!rawScope) {
    // No explicit scope → infer from the topic params.
    if (validMulti.length > 1) scope = "multi-topic";
    else scope = "topic";
  }

  let singleTopic = "";
  let multiTopics: string[] = [];
  if (scope === "topic") singleTopic = validSingle || validMulti[0] || "";
  else if (scope === "multi-topic") multiTopics = validMulti.length ? validMulti : validSingle ? [validSingle] : [];

  const hasContext =
    !!subject &&
    (scope === "full-subject" ||
      (scope === "topic" && !!singleTopic) ||
      (scope === "multi-topic" && multiTopics.length > 0));

  return { subject, stream, scope, singleTopic, multiTopics, hasContext };
}

/** WS-AWAIT-1 — the deep link that opens a pending worksheet's upload. */
export const UPLOAD_PARAM = "upload";
/** SESSIONS-PICKER-1: `?history=1` opens "My results" (worksheets) on arrival (the Practice hub's picker). */
export const HISTORY_PARAM = "history";
/** The reminder's link: this page (with its subject + scope, which the builder needs) plus `upload=<code>`. */
export function uploadReminderPath(pathname: string, search: string, code: string): string {
  const sp = new URLSearchParams(search);
  sp.delete("source");
  sp.delete("returnTo");
  sp.delete("review");
  sp.set(UPLOAD_PARAM, code);
  return `${pathname}?${sp.toString()}`;
}
const AUTH_WAIT_STEP_MS = 100;
const AUTH_WAIT_MAX_MS = 5000;

function WorksheetGeneratorInner() {
  const { user, loading: authLoading } = useAuth();
  const fairUse = useFairUse("worksheet", !!user?.uid && !user?.isLocalSession);
  const { status: subscriptionStatus } = useSubscription();
  const paidPremium = isPaidPremium(subscriptionStatus);
  const ctx = useSubjectContext();
  const location = useLocation();
  const navigate = useNavigate();

  // FIX-1 — the builder's context arrives in the URL (single source of truth). Parsed
  // ONCE at mount; the scope state below seeds from it (never from a guessed topics[0]).
  const [entry] = useState(() => parseEntryContext(location.search));
  // Stage-2 tutor round-trip (P-A): an OPTIONAL concept focus from the URL — narrows the
  // pool toward that sub-topic (best-effort + guarded in buildPools). Additive: absent for
  // every non-tutor entry, so the existing worksheet flow is byte-unchanged. Parsed once,
  // like `entry` (the concept doesn't change within a session).
  const [focus] = useState(
    () => (new URLSearchParams(location.search).get("focus") ?? "").trim() || undefined,
  );

  const isSignedIn = !!user?.uid && !user?.isLocalSession;
  const loginHref = `/login?reason=mistake-aware&redirect=${encodeURIComponent(
    location.pathname + location.search,
  )}`;

  const [subject, setSubject] = useState<LTSubjectKey>(entry.subject ?? ((ctx.subject as LTSubjectKey) || "Maths"));
  const [stream, setStream] = useState<ScienceStream>(entry.stream);

  const topics = useMemo(() => getTopics(subject, stream), [subject, stream]);

  // FIX (derive-scope) — the topic SELECTION is the single source of truth. `selectedTopics`
  // holds the ticked topics; `allTopics` is the full-subject toggle. Both seed from the
  // validated URL context (FIX-1), NOT topics[0]. There is no independent `scope` state that
  // could silently contradict the selection — scope is DERIVED just below.
  const [selectedTopics, setSelectedTopics] = useState<string[]>(() =>
    entry.scope === "multi-topic" ? entry.multiTopics : entry.singleTopic ? [entry.singleTopic] : [],
  );
  const [allTopics, setAllTopics] = useState<boolean>(entry.scope === "full-subject");

  // FIX (derive-scope) — SCOPE IS DERIVED FROM THE SELECTION, never a separately-settable
  // control. A student's ticks ARE the scope: 1 topic → "topic", 2+ → "multi-topic", the
  // "All topics" toggle → "full-subject". This deletes a whole bug class — the worksheet can
  // never be built from a subset of what was ticked (the #357 live-verify defect). `singleTopic`
  // / `multiTopics` are derived views over the same source, so every downstream consumer below
  // is UNCHANGED; only the setters and the picker UI change. `multiTopics` reuses the stable
  // `selectedTopics` / EMPTY_TOPICS reference so memo/effect deps stay referentially stable.
  const scope: PaperScope = allTopics ? "full-subject" : selectedTopics.length >= 2 ? "multi-topic" : "topic";
  const singleTopic = allTopics ? "" : selectedTopics[0] ?? "";
  const multiTopics = scope === "multi-topic" ? selectedTopics : EMPTY_TOPICS;
  const scopeHint = allTopics
    ? `all ${topics.length} · full subject`
    : selectedTopics.length >= 2
      ? `${selectedTopics.length} selected · multi-topic`
      : selectedTopics.length === 1
        ? "1 selected · single topic"
        : "pick at least one topic";

  const [mode, setMode] = useState<Mode>("preset");
  const [preset, setPreset] = useState<string>("board-mix");
  const [showCustom, setShowCustom] = useState(false); // Advanced (custom filters) inside the drawer
  const [customSections, setCustomSections] = useState<SectionId[]>([...ALL_SECTIONS]);
  const [customDifficulty, setCustomDifficulty] = useState<DifficultyChoice>("All");
  const [customCount, setCustomCount] = useState(20);
  // MI personalisation defaults ON — it only takes effect when it can apply
  // (canEnrich), so a default-ON toggle never silently does nothing.
  const [miEnrich, setMiEnrich] = useState(true);
  const [customiseOpen, setCustomiseOpen] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>("build");
  useScrollTopOnChange(view); // SCROLL-TOP-1 — each phase/view opens at the top
  const [drawNonce, setDrawNonce] = useState(0); // bumped by Shuffle to redraw the candidate
  // FRESH-SET-TESTS — bumped when a sheet is generated, so the next draw sees it as served.
  const [servedNonce, setServedNonce] = useState(0);
  const [generated, setGenerated] = useState<PersistedWorksheet | null>(null);
  useActiveTime(generated?.worksheetId ?? null);
  const meBack = meBackFromSearch(location.search);
  /** WORKSHEET-FIX-2 (b): how many questions the student asked for when this sheet was generated (null when it was
   *  re-opened from history: unknown), so the ready card can repeat the preview's "only N available" line. */
  const [askedCount, setAskedCount] = useState<number | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  // LIMITS-1: the weekly download limit (dark until VITE_LIMITS_ENABLED). A paper + its answer key share one key.
  const { guard: guardDownload, wall: downloadWall } = useLimitedDownload();
  const [downloading, setDownloading] = useState<"questions" | "answers" | null>(null);

  // History (FIX B) + pending banner (FIX C) state.
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyPendingOnly, setHistoryPendingOnly] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  // WS-AWAIT-1 — what the last questions-PDF download did to the pending card: saved (code card +
  // reminders), failed (honest line, keep the code) or signed-out (one honest line). Tied to the
  // worksheet it was made for so it never shows on another paper.
  const [paperNote, setPaperNote] = useState<
    { worksheetId: string; code: string; name: string; status: "saved" | "failed" | "signedout" } | null
  >(null);
  // The ready screen's code check: a signed-in paper is only marked once its code is verified unique.
  const [codeGate, setCodeGate] = useState<{ worksheetId: string; status: "checking" | "ok" | "unknown" } | null>(null);
  const [gateNonce, setGateNonce] = useState(0);
  const gradeSectionRef = useRef<HTMLElement | null>(null);
  // The latest auth, readable from inside an async download (a stale closure would still see `loading`).
  const authRef = useRef({ user, loading: authLoading });
  authRef.current = { user, loading: authLoading };
  const [historyNonce, setHistoryNonce] = useState(0);

  // Keep the selection valid when the visible catalogue changes via an IN-APP subject /
  // stream switch (a user action inside Customise). The URL-seeded selection is always in
  // the initial catalogue, so this is a no-op on mount (returns `prev` unchanged) — the
  // deleted topics[0] ENTRY fallback is NOT reintroduced; the topics[0] default here only
  // rescues an IN-APP switch that emptied the selection, never guesses a topic at entry (FIX-1).
  const topicKeysSig = topics.map((t) => t.key).join(",");
  useEffect(() => {
    setSelectedTopics((prev) => {
      const valid = prev.filter((k) => topics.some((t) => t.key === k));
      if (valid.length === prev.length) return prev; // all still valid → no churn
      return valid.length ? valid : topics[0] ? [topics[0].key] : [];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicKeysSig]);

  // FIX-1 (D4/D7) — keep the URL in sync with the builder's scope so the URL is the single
  // source of truth: reload / share restore the exact build, and Customise edits re-derive
  // everything. Replace (not push) so edits don't spam history; Back still returns to the
  // origin. Only in the build view, and never while redirecting (no context).
  useEffect(() => {
    if (!entry.hasContext || view !== "build") return;
    const p = new URLSearchParams(location.search);
    p.set("subject", subject);
    p.set("scope", scope);
    if (subject === "Science" && stream !== "All") p.set("stream", stream);
    else p.delete("stream");
    if (scope === "topic") {
      if (singleTopic) p.set("topic", singleTopic);
      else p.delete("topic");
      p.delete("topics");
    } else if (scope === "multi-topic") {
      if (multiTopics.length) p.set("topics", multiTopics.join(","));
      else p.delete("topics");
      p.delete("topic");
    } else {
      p.delete("topic");
      p.delete("topics");
    }
    const nextSearch = p.toString();
    if (nextSearch !== new URLSearchParams(location.search).toString()) {
      navigate(`${location.pathname}?${nextSearch}`, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, scope, stream, singleTopic, multiTopics, view]);

  const activePreset = PRESETS.find((p) => p.key === preset) ?? PRESETS[0];
  const usingCustom = mode === "custom";

  const effDifficulty: DifficultyChoice = usingCustom ? customDifficulty : activePreset.difficulty;
  const effCount = usingCustom ? customCount : activePreset.count;
  const effSections: SectionScope = usingCustom
    ? customSections.length === ALL_SECTIONS.length
      ? "All"
      : [...customSections].sort((a, b) => SECTION_RANK[a] - SECTION_RANK[b])
    : activePreset.sections;
  const sectionsArg = effSections === "All" ? undefined : (effSections as string[]);

  // In-scope topics for the active scope.
  const inScopeTopics: WorksheetTopic[] = useMemo(() => {
    if (scope === "topic") {
      const t = topics.find((x) => x.key === singleTopic);
      return t ? [t] : [];
    }
    if (scope === "multi-topic") {
      return topics.filter((t) => multiTopics.includes(t.key));
    }
    return topics;
  }, [scope, topics, singleTopic, multiTopics]);

  // BANK-SPLIT-1 PR-2 (L4): the live plan preview reads the in-scope chapters from the
  // per-chapter cache, so it waits until they have loaded (full-subject = every chapter).
  const bank = useBankChapters(inScopeTopics.map((t) => t.key));

  // ── FIX A — SCOPE-RELATIVE Mistake-Intelligence ─────────────────────────────
  // Read the student's real mistake log once against the whole subject, then resolve
  // weakness RELATIVE to what they picked — never one global hotspot compared to the
  // scope. `scopeHotspot` is the weakest topic among the in-scope topics; `globalHotspot`
  // is the weakest across the subject (used only to name the true weak area when the
  // chosen scope has none). `selectedTopicMi` powers single-topic section weighting.
  // MI-FIX-1 — ONE weak rule everywhere: the topics named and weighted here are the chapters the
  // shared weak-area rule names (knowledge gaps on attempted work, minus won back), loaded on demand.
  const [weakMarks, setWeakMarks] = useState<Map<string, number> | null>(null);
  useEffect(() => {
    const uid = user?.uid;
    setWeakMarks(null);
    if (!uid) return;
    let cancelled = false;
    import("./worksheetWeakAreas")
      .then(({ loadWorksheetWeakMarks }) => loadWorksheetWeakMarks(uid, topics))
      .then((w) => {
        if (!cancelled) setWeakMarks(w);
      })
      .catch(() => {
        if (!cancelled) setWeakMarks(new Map());
      });
    return () => {
      cancelled = true;
    };
  }, [user?.uid, topicKeysSig]); // eslint-disable-line react-hooks/exhaustive-deps
  const mi = useMemo(
    () => restrictToWeakAreas(readWorksheetMi(user?.uid, topics), weakMarks),
    [user?.uid, topicKeysSig, weakMarks], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const scopeHotspot = useMemo(() => weakestTopic(mi, inScopeTopics), [mi, inScopeTopics]);
  const globalHotspot = useMemo(() => weakestTopic(mi, topics), [mi, topics]);
  // FIX-3 — the FULL ranked set of in-scope weak topics (multi/full scope), driving the
  // between-topic proportional enrichment and the honest copy that NAMES them.
  const rankedWeak = useMemo(
    () => (scope === "topic" ? [] : rankedInScopeWeakTopics(mi, inScopeTopics)),
    [scope, mi, inScopeTopics],
  );
  // Canonical slugs of the weak topics — so the drawn-gate below matches a bank
  // question regardless of its stored spelling (P0 [FU-TOPICKEY-UNIVERSAL]).
  const rankedWeakKeys = useMemo(
    () => resolveCanonicalSlugSet(rankedWeak.map((t) => t.key)),
    [rankedWeak],
  );
  const selectedTopicMi = scope === "topic" ? mi.byTopic.get(singleTopic) ?? null : null;
  const selectedSectionBoosts = useMemo(() => sectionBoostsFor(selectedTopicMi), [selectedTopicMi]);
  const weakSecs = useMemo(() => weakSections(selectedTopicMi), [selectedTopicMi]);

  // FIX-3 — multi/full cross-TOPIC enrichment is ACTIVE when the toggle is on and at least
  // one in-scope topic has real marks lost. It feeds the plan a marks-lost weight MAP
  // (allocateMiCounts → proportional split with a floor + cap), replacing the old single-
  // target 1.5× boost. WITHIN-topic section skew is resolved BELOW (after the plan) because
  // it must gate on each topic's real drawable pool (§ section-skew).
  const enrichActive = scope !== "topic" && miEnrich && rankedWeak.length > 0;
  const miTopicWeights = useMemo(() => {
    if (!enrichActive) return null;
    const w: Record<string, number> = {};
    for (const t of rankedWeak) w[t.key] = t.marksLost;
    return w;
  }, [enrichActive, rankedWeak]);
  const miCapFraction = miCapFractionFor(inScopeTopics.length);

  // Block reasons.
  const blocker: string | null = (() => {
    if (scope === "multi-topic" && inScopeTopics.length < 2) return "Pick at least 2 topics for a multi-topic worksheet.";
    if (scope === "full-subject" && inScopeTopics.length === 0) return "No topics available for this subject + stream.";
    if (inScopeTopics.length === 0) return "Choose a topic to continue.";
    return null;
  })();

  // Live plan (honest counts + distribution) — recomputed as inputs change.
  const plan = useMemo(() => {
    if (blocker || !bank.ready) return null;
    return planWorksheet({
      subject,
      scope,
      topics: inScopeTopics,
      sections: sectionsArg,
      difficulty: effDifficulty,
      requested: effCount,
      miTopicWeights,
      miCapFraction,
      focus, // ADDITIVE (Stage-2 P-A) — undefined for every non-tutor entry → no-op
      cbqOnly: usingCustom ? undefined : activePreset.cbqOnly, // WS-DRAW-1 "CBQ mix"
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, scope, inScopeTopics, JSON.stringify(sectionsArg), effDifficulty, effCount, JSON.stringify(miTopicWeights), miCapFraction, focus, blocker, bank.ready, usingCustom, activePreset.cbqOnly]);

  // ── FIX A — WITHIN-topic section skew, GATED ON THE REAL DRAWABLE POOL ───────
  // Section weighting is only honest when the topic's filtered pool actually holds
  // questions in the weak section AND spans >1 section to skew between — otherwise the
  // toggle would promise a weighting the bank can't deliver (a silent no-op, which the
  // doctrine forbids). Derived from plan.pools; boosts only REORDER the draw, never change
  // pool membership, so reading the pool here creates no circular dependency.
  const poolSections = useMemo<Set<string>>(() => {
    if (scope !== "topic" || !plan) return new Set<string>();
    return new Set((plan.pools.get(singleTopic) ?? []).map((q) => String(q.section || "").toUpperCase()));
  }, [scope, plan, singleTopic]);

  // The skew can only CHANGE the drawn set when the plan takes FEWER than the whole pool —
  // if the topic's filtered pool is exhausted (allocated ≥ pool size) every question is
  // taken regardless of weighting, so the toggle would be a no-op. Depends on plan.rows /
  // plan.pools only (both skew-independent), so no circular dependency.
  const skewHasHeadroom = useMemo(() => {
    if (scope !== "topic" || !plan) return false;
    const poolSize = plan.pools.get(singleTopic)?.length ?? 0;
    const allocated = plan.rows.find((r) => r.key === singleTopic)?.allocated ?? 0;
    return allocated > 0 && allocated < poolSize;
  }, [scope, plan, singleTopic]);

  // The student's weak sections that are BOTH inside the section filter AND actually
  // present in the drawable pool — the only ones a single-topic skew can honestly target.
  const weakSecsInScope = useMemo<MistakeSection[]>(
    () =>
      weakSecs.filter(
        (s) => (effSections === "All" || (effSections as string[]).includes(s)) && poolSections.has(s),
      ),
    [weakSecs, effSections, poolSections],
  );
  // Skew is meaningful only when a drawable weak section exists, the pool spans >1 section
  // to skew between (mirrors orderPoolBySectionBoost's bySection.size<=1 short-circuit), AND
  // the draw doesn't take the whole pool (skewHasHeadroom) — so the toggle is never a no-op.
  const canSectionSkew =
    scope === "topic" && weakSecsInScope.length > 0 && poolSections.size > 1 && skewHasHeadroom;

  // Enrichment is available (a live toggle) when there is something honest to weight
  // toward: a weak in-scope topic (multi/full → cross-topic boost) or weak, drawable
  // sections within the chosen single topic (topic → section skew).
  const canEnrich = scope === "topic" ? canSectionSkew : rankedWeak.length > 0;
  // WITHIN-topic section skew (single topic) — injected onto the (skew-independent) plan
  // at candidate-generation time.
  const sectionBoosts =
    scope === "topic" && miEnrich && canSectionSkew ? selectedSectionBoosts : null;

  // FIX-3 — PER-TOPIC within-topic section skew for multi/full scope (level 2, stacked on
  // the level-1 between-topic allocation). For each in-scope topic, skew its OWN draw
  // toward its OWN weak sections — gated per topic on its real drawable pool (sections
  // present · >1 section to skew between · headroom so it isn't a no-op), so a boost the
  // bank can't supply is never fabricated (the #353 availability lesson, applied per topic).
  const perTopicSectionBoosts = useMemo(() => {
    if (scope === "topic" || !enrichActive || !plan) return null;
    const out: Record<string, Record<string, number>> = {};
    for (const t of inScopeTopics) {
      const boosts = sectionBoostsFor(mi.byTopic.get(t.key) ?? null);
      const boosted = Object.entries(boosts).filter(([, w]) => Number(w) > 1);
      if (boosted.length === 0) continue;
      const pool = plan.pools.get(t.key) ?? [];
      const poolSecs = new Set(pool.map((q) => String(q.section || "").toUpperCase()));
      const allocated = plan.rows.find((r) => r.key === t.key)?.allocated ?? 0;
      if (poolSecs.size <= 1 || allocated <= 0 || allocated >= pool.length) continue; // no honest headroom
      const gated: Record<string, number> = {};
      for (const [s, w] of boosted) {
        if (poolSecs.has(s) && (effSections === "All" || (effSections as string[]).includes(s))) gated[s] = Number(w);
      }
      if (Object.keys(gated).length) out[t.key] = gated;
    }
    return Object.keys(out).length ? out : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, enrichActive, plan, inScopeTopics, mi, JSON.stringify(effSections)]);

  const scopeLabel = useMemo(() => {
    if (scope === "topic") return topics.find((t) => t.key === singleTopic)?.label ?? "Topic";
    if (scope === "multi-topic") {
      const labels = inScopeTopics.map((t) => t.label);
      if (labels.length === 0) return "—";
      if (labels.length <= 2) return labels.join(" + ");
      return `${labels.slice(0, 2).join(" + ")} + ${labels.length - 2} more`;
    }
    return subject === "Science" && stream !== "All" ? `Full ${subject} · ${stream}` : `Full ${subject}`;
  }, [scope, topics, singleTopic, inScopeTopics, subject, stream]);

  const modeLabel = usingCustom ? "Custom filters" : activePreset.label;

  // ── THE CANDIDATE SET ────────────────────────────────────────────────────
  // The single drawn set that the hero chips, the preview step, and Generate all
  // read — so every number shown is exactly the number generated (honest counts).
  // Redrawn only when the plan-affecting inputs change or Shuffle bumps drawNonce.
  // FRESH-SET-TESTS — every question this student had on an earlier worksheet (the session
  // records mirrored to this device + this device's served log), newest time per id.
  const servedOwnerId = servedOwner(user?.uid && !user.isLocalSession ? user.uid : null);
  const servedLog = useMemo(
    () => loadServedLog(servedOwnerId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [servedOwnerId, servedNonce],
  );
  const servedAt = useMemo(
    () => servedAtFor({ surface: "worksheet", records: getSurfaceHistory("worksheet", user?.uid), log: servedLog }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [servedLog, user?.uid, historyNonce],
  );

  const candidate: PersistedWorksheetQuestion[] = useMemo(() => {
    if (blocker || !plan) return [];
    const labelFor = (key: string) => topics.find((t) => t.key === key)?.label ?? key;
    // Inject the within-topic section skew onto the (skew-independent) plan just for the
    // draw; plan.pools/rows are unchanged, so the honest counts and distribution hold.
    const ordered = [...generateFromPlan(
      { ...plan, sectionBoosts, topicSectionBoosts: perTopicSectionBoosts },
      {
        // Seeded (never Math.random): owner + attempt counter + clock; unseen questions first.
        seed: mintDrawSeed({
          owner: servedOwnerId,
          surface: "worksheet",
          scope: String(subject),
          attempt: drawNonce + attemptsLogged(servedLog, "worksheet", String(subject)),
        }),
        servedAt,
      },
    )].sort(
      (a, b) => (SECTION_RANK[a.section] ?? 9) - (SECTION_RANK[b.section] ?? 9),
    );
    // PAPER-REBUILD-1 (P12): the ONE bank-row -> question map, shared with the rebuild.
    return ordered.map((q, i) => worksheetQuestionFromBankRow(q, i + 1, labelFor(q.topicKey)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan, blocker, drawNonce, servedAt, JSON.stringify(sectionBoosts), JSON.stringify(perTopicSectionBoosts)]);

  const totalCount = candidate.length;
  const freshLine = useMemo(() => {
    // "most of this chapter" only when >= 75% of the sheet's scope pool really was served, and
    // any "earlier worksheets" claim only when THIS scope has history (another chapter's sheets
    // do not count).
    const share = servedShare(
      [...(plan?.pools.values() ?? [])].flatMap((list) => list.map((q) => String(q.id ?? ""))),
      servedAt,
    );
    return freshnessLine({
      repeats: countRepeats(candidate.map((q) => String(q.id ?? "")), servedAt),
      total: candidate.length,
      hasHistory: share > 0,
      servedShare: share,
      repeatSections: new Set(candidate.filter((q) => servedAt.has(String(q.id ?? ""))).map((q) => q.section)).size,
      scopeNoun: "chapter",
      setNoun: "worksheet",
    });
  }, [candidate, servedAt, plan]);
  const totalMarks = useMemo(() => candidate.reduce((s, q) => s + q.marks, 0), [candidate]);
  const shortfall = totalCount > 0 && totalCount < effCount;
  const noQuestions = !blocker && bank.ready && totalCount === 0;

  // Per-section breakdown of the candidate (real counts + marks).
  const previewSections = useMemo(() => {
    const agg = new Map<string, { count: number; marks: number }>();
    for (const q of candidate) {
      const s = q.section;
      const cur = agg.get(s) ?? { count: 0, marks: 0 };
      cur.count += 1;
      cur.marks += q.marks;
      agg.set(s, cur);
    }
    return ALL_SECTIONS.filter((s) => agg.has(s)).map((s) => ({ section: s, ...agg.get(s)! }));
  }, [candidate]);

  // 3 real sample questions, spread across the ordered set.
  const previewSamples = useMemo(() => {
    const n = candidate.length;
    if (n === 0) return [];
    if (n <= 3) return candidate;
    const picks = Array.from(new Set([0, Math.floor(n / 2), n - 1]));
    return picks.map((i) => candidate[i]);
  }, [candidate]);

  // The weak sections the DRAWN set actually targets — a pool-present, boosted section can
  // still land zero slots under a thin allocation, so the callout names ONLY these (never
  // over-states which sections the generated worksheet covers).
  const drawnWeakSecs = useMemo<MistakeSection[]>(
    () => (sectionBoosts ? weakSecsInScope.filter((s) => candidate.some((q) => q.section === s)) : []),
    [sectionBoosts, weakSecsInScope, candidate],
  );

  // Weak in-scope topics with questions in the ACTUAL drawn set — for the post-preview
  // "Enriched: N of M target …" claim, so it never over-states which topics the generated
  // worksheet covers (a weak topic can draw zero under a filter that empties its pool).
  // Mirrors the single-topic `drawnWeakSecs` drawn-gate.
  const drawnWeakTopics = useMemo(
    // P0 [FU-TOPICKEY-UNIVERSAL]: resolve BOTH sides to the canonical slug so the
    // drawn-gate matches a weak topic against a bank question of any stored spelling.
    () => rankedWeak.filter((t) => candidate.some((q) => canonicalSlugMatches(q.topicKey, t.key))),
    [rankedWeak, candidate],
  );

  // Enrichment count — how many DRAWN questions the enrichment actually targets.
  // Computed from the real set; zero (and the callout omitted) when enrich is off or
  // the bank can't honour it. Multi/full → questions from the weak in-scope topic;
  // single-topic → questions in the student's actually-drawn weak sections.
  const enrichCount = useMemo(() => {
    if (enrichActive) {
      // Questions drawn on the weak in-scope topics (the ones MI weighted up) — counted
      // from the REAL drawn set, never estimated or fabricated.
      return candidate.filter((q) => rankedWeakKeys.has(resolveCanonicalSlug(q.topicKey))).length;
    }
    if (drawnWeakSecs.length > 0) {
      return candidate.filter((q) => drawnWeakSecs.includes(q.section as MistakeSection)).length;
    }
    return 0;
  }, [candidate, enrichActive, rankedWeakKeys, drawnWeakSecs]);

  // ── History + pending (FIX B/C) ──────────────────────────────────────────
  const records = useMemo(
    () => getSurfaceHistory("worksheet", user?.uid),
    // recompute when returning from a grade (view change) or after opening the panel
    [user?.uid, view, historyNonce],
  );
  const pending = useMemo(
    () => records.filter((r) => r.status === "pending-upload" || r.status === "partial"),
    [records],
  );
  // PENDING-UPLOAD-1: on a second device the pending record lives only in the cloud until
  // the mirror is refreshed - read it once on arrival so the banner / rows can show it.
  useEffect(() => {
    if (!user?.uid || user.isLocalSession) return;
    let live = true;
    void getSessionRecordsFromCloud(user.uid).then(() => {
      if (live) setHistoryNonce((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [user?.uid, user?.isLocalSession]);
  // PENDING-UPLOAD-1: a worksheet that is now fully graded no longer needs its saved paper.
  useEffect(() => {
    reapGradedWorksheetSnapshots(user, records);
  }, [user, records]);

  function switchSubject(s: LTSubjectKey) {
    setSubject(s);
    if (s === "Maths") setStream("All");
    setMiEnrich(true);
  }
  function toggleSection(id: SectionId) {
    setCustomSections((prev) => {
      const next = prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id];
      return next.length === 0 ? prev : next;
    });
  }
  // FIX (derive-scope) — ticking a topic IS the scope. Narrowing from "all topics" collapses
  // to the ticked topic; otherwise add/remove, but never below one (0 topics is an invalid
  // build). No tick is ever silently discarded — the whole worksheet honours the selection.
  function toggleTopic(key: string) {
    if (allTopics) {
      setAllTopics(false);
      setSelectedTopics([key]);
      return;
    }
    setSelectedTopics((prev) => {
      if (prev.includes(key)) {
        const next = prev.filter((k) => k !== key);
        return next.length === 0 ? prev : next; // keep at least one selected
      }
      return [...prev, key];
    });
  }
  // One-tap "add the weak area alongside" (multi-topic remedy) — brings a topic INTO the
  // selection without dropping the rest, promoting scope to multi-topic.
  function addTopic(key: string) {
    setAllTopics(false);
    setSelectedTopics((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }
  // One-tap "focus this worksheet on the true weak area" (single-topic remedy) — replaces the
  // selection with just that topic, deriving scope back to single-topic.
  function focusSingleTopic(key: string) {
    setAllTopics(false);
    setSelectedTopics([key]);
  }
  // The "All topics" toggle → full-subject. Turning it OFF with nothing remembered falls back
  // to a single valid topic so the builder never lands in the 0-topics dead-end.
  function toggleAllTopics() {
    const next = !allTopics;
    if (!next && selectedTopics.length === 0 && topics[0]) setSelectedTopics([topics[0].key]);
    setAllTopics(next);
  }
  function pickPreset(key: string) {
    setMode("preset");
    setPreset(key);
    setShowCustom(false);
  }

  function handlePreview() {
    setError(null);
    setDownloadError(null);
    if (blocker) {
      setError(blocker);
      return;
    }
    if (totalCount === 0) {
      setError(`No questions match ${sectionScopeLabel(effSections)} in this scope. Widen the section filter, or pick "Board exam mix".`);
      return;
    }
    setView("preview");
  }

  function handleShuffle() {
    setDrawNonce((n) => n + 1);
  }

  function handleGenerate() {
    setError(null);
    setDownloadError(null);
    if (blocker || candidate.length === 0) {
      setError(blocker ?? "No questions to generate. Change the settings and try again.");
      return;
    }
    // FAIR-USE-UI-1 (UI3): this week's worksheet already used -> the panel, not the paper. FAIRUSE-TS-OWNER-1: never for a Board
    // Pass holder, even while the usage view is a stale trial one (just paid); a worksheet is never a series paper, so a Test
    // Series owner keeps today's trial rule here. The server decides every pass (fairUse.cjs handlePaperPass).
    const wall = paperWallVerdict({ disabled: tsOwnerWallExemptDisabled(), paidPremium, seriesPaper: false, ownsSeries: false, checking: false, failed: false });
    if (wall !== "exempt" && fairUse.blockPaperStart()) return;
    setGenerating(true);
    try {
      const questions = candidate;
      const ws: PersistedWorksheet = {
        worksheetId: mintWorksheetId(),
        createdAt: new Date().toISOString(),
        title: `${scopeLabel} — ${modeLabel}`,
        subject: String(subject),
        grade: "10",
        sectionFilter: sectionScopeLabel(effSections),
        totalMarks: questions.reduce((s, q) => s + q.marks, 0),
        questions,
      };
      saveWorksheetSession(ws);
      recordServed(servedOwnerId, {
        surface: "worksheet",
        scope: String(subject),
        ids: questions.map((q) => String(q.id ?? "")),
      });
      setServedNonce((n) => n + 1);
      setAskedCount(effCount);
      setGenerated(ws);
      setView("generated");
    } catch {
      setError("Worksheet generation failed. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  async function runDownload(kind: "questions" | "answers") {
    if (!generated || downloading) return;
    setDownloadError(null);
    setDownloading(kind); // busy BEFORE the guard: it can take a moment, and a second tap must do nothing
    if (!(await guardDownload("worksheet", generated.worksheetId, worksheetCover(generated.questions)))) {
      setDownloading(null);
      return;
    }
    try {
      // WS-AWAIT-1: a tap that lands while auth is still resolving used to save NOTHING, silently
      // (no user yet). Wait (bounded) for auth to settle, then use the resolved user.
      for (let waited = 0; authRef.current.loading && waited < AUTH_WAIT_MAX_MS; waited += AUTH_WAIT_STEP_MS) {
        await new Promise((r) => setTimeout(r, AUTH_WAIT_STEP_MS));
      }
      const liveUser = authRef.current.user;
      const paperId = generated.worksheetId;
      const signedInNow = !!liveUser?.uid && !liveUser?.isLocalSession;
      // The DURABLE session code, CHECKED against this student's saved papers before it is frozen,
      // stored or printed. If the check cannot be completed nothing is printed or stored: the student
      // retries (the button stays live). Any other mint miss must never block the download.
      let paperNow: PersistedWorksheet = generated;
      type Nomen = Awaited<ReturnType<typeof mintUniqueWorksheetCode>>;
      const held: { n: Nomen | null } = { n: null };
      const adopt = (n: Nomen) => {
        held.n = n;
        paperNow = { ...paperNow, code: n.code, name: n.name, sequence: n.sequence };
        // The grade panel reads THIS state: a bumped code must reach it, or an upload would grade onto the stale code.
        setGenerated((g) => (g && g.worksheetId === paperId ? { ...g, code: n.code, name: n.name, sequence: n.sequence } : g));
        setCodeGate({ worksheetId: paperId, status: "ok" });
      };
      try {
        adopt(await mintUniqueWorksheetCode(generated, liveUser, listStoredWorksheetsLite()));
      } catch (error) {
        if (error instanceof WorksheetCodeCheckError) {
          setDownloadError(CODE_CHECK_FAILED_LINE);
          return;
        }
        /* keep downloading without a code rather than fail the PDF */
      }
      const nomen = held.n;
      if (nomen && kind === "questions") {
        // PENDING-UPLOAD-1: the downloaded paper becomes a pending card + a saved copy, so "Upload later"
        // can come back to it (this device or another). WS-AWAIT-1: written BEFORE the PDF, so the printed
        // code is always the stored one; a collision re-mints the next free code and tries again.
        if (!signedInNow) {
          setPaperNote({ worksheetId: paperId, code: nomen.code, name: nomen.name, status: "signedout" });
          trackOnboardingEvent("worksheet_save_failed", { reason: "signed_out" });
        } else {
          const taken = new Set<string>();
          let outcome: WorksheetDownloadSave = await recordWorksheetDownload(liveUser, paperNow, nomen).catch(() => "failed" as const);
          for (let i = 0; outcome === "collision" && i < 3; i++) {
            taken.add(held.n!.code);
            try {
              adopt(await mintUniqueWorksheetCode(paperNow, liveUser, listStoredWorksheetsLite(), { avoid: taken }));
            } catch {
              setDownloadError(CODE_CHECK_FAILED_LINE);
              return;
            }
            outcome = await recordWorksheetDownload(liveUser, paperNow, held.n!).catch(() => "failed" as const);
          }
          if (outcome === "collision") {
            trackOnboardingEvent("worksheet_save_failed", { reason: "code_collision" });
            setDownloadError(CODE_CHECK_FAILED_LINE);
            return;
          }
          setHistoryNonce((n) => n + 1);
          const done = held.n!;
          if (outcome === "saved") setPaperNote({ worksheetId: paperId, code: done.code, name: done.name, status: "saved" });
          else if (outcome === "failed") {
            setPaperNote({ worksheetId: paperId, code: done.code, name: done.name, status: "failed" });
            trackOnboardingEvent("worksheet_save_failed", { reason: "write_failed" });
          }
          // "kept" (this same paper is already graded) and "skipped" change nothing.
        }
      }
      await exportWorksheetPdf(paperNow, kind, held.n?.code);
    } catch {
      setDownloadError("Couldn’t build the PDF — please try again.");
    } finally {
      setDownloading(null);
    }
  }

  // FIX C deep-link — re-open a pending worksheet in the (unchanged) generated view
  // so its EXISTING WorksheetGradePanel handles the upload; re-grading attaches to the
  // same session record (frozen-code idempotency, #338), never creating a new one.
  // PENDING-UPLOAD-1: this device's copy first, else the server snapshot (other device /
  // evicted from the ring); neither -> an honest message, never a rebuilt paper.
  // Returns true when it handled the tap (opened the paper, or told the student why it cannot);
  // false when there is no paper AND the record already carries a grade - the caller then keeps
  // the read-only stored scorecard so a partial grade's marks stay reachable.
  async function openUploadFor(record: SessionRecord): Promise<boolean> {
    setUploadNotice(null);
    let ws = getWorksheetSession(record.worksheetId);
    if (!ws) {
      const snap = await fetchWorksheetPaperSnapshot(user, record.id);
      if (snap) {
        ws = snap.paper;
        saveWorksheetSession(ws); // re-seed this device so the upload step behaves as on the sitting device
      }
    }
    if (!ws) {
      // PAPER-REBUILD-1 (D102/D103b): no copy anywhere -> the EXACT paper from the record's own ids
      // (every id resolves, same order, same count), then seed THIS DEVICE's copy only. D105a: the
      // server snapshot is the frozen truth — a transient read failure must never overwrite it.
      const rebuilt = await loadWorksheetRebuild(record, (key) => labelForTopic(record.subject, key)).catch(() => null);
      if (rebuilt) {
        ws = rebuilt;
        saveWorksheetSession(ws);
      }
    }
    if (ws) {
      setHistoryOpen(false);
      setAskedCount(null);
      setGenerated(ws);
      setView("generated");
      return true;
    }
    if (record.status === "partial") return false;
    setHistoryOpen(false);
    setUploadNotice(
      "We couldn’t find the saved copy of this worksheet on this device or online. Open it on the device you downloaded it on, or generate a new one.",
    );
    return true;
  }

  function openHistory(pendingOnly = false) {
    setHistoryPendingOnly(pendingOnly);
    setHistoryNonce((n) => n + 1); // fresh read on open
    setHistoryOpen(true);
  }

  // ── TUTOR-FIX-2 T9 [FU-WORKSHEET-TUTOR-RETURN] — the Chapter Test / Full Mock hop (#1196) ──
  // "Ask the tutor why I lost this mark" on a SAVED worksheet's scorecard: the tutor reads the
  // student's OWN record (`from`) and the question (`q` = its bank id), and its back arrow returns
  // here with `review=<code>`, which reopens THAT worksheet through the EXISTING `openUploadFor`
  // (this device's copy -> server snapshot -> rebuild) and shows the record's saved grade.
  // Signed-in, own record, the shown grade == the record's grade, one known chapter per question.
  const [reviewRecord, setReviewRecord] = useState<SessionRecord | null>(null);
  const [reopenGrade, setReopenGrade] = useState<WorksheetReopenGrade | null>(null);
  const reopenNonceRef = useRef(0);
  const reviewUid = isSignedIn ? user!.uid : null;
  const wsTutorAskFor = useCallback(
    (code: string, response: WorksheetGradeResponse) => {
      if (!reviewUid || !generated) return undefined;
      const record =
        getSurfaceHistory("worksheet", reviewUid).find((r) => r.id === code) ??
        (reviewRecord && reviewRecord.id === code ? reviewRecord : null);
      if (
        !record ||
        record.surface !== "worksheet" ||
        !recordBelongsToUid(record, reviewUid) ||
        record.status === "pending-upload" ||
        record.worksheetId !== generated.worksheetId ||
        record.marksAwarded !== (Number(response.gradedMarksAwarded) || 0) ||
        record.marksTotal !== (Number(response.gradedMarksTotal) || 0)
      ) {
        return undefined;
      }
      const paper = generated;
      return (qNumber: number): ScorecardTutorAsk | null => {
        const q = paper.questions.find((pq) => pq.qNumber === qNumber);
        if (!q || String(q.id) !== record.questionIds[qNumber - 1]) return null;
        // The question's OWN chapter, and only when the record names it (never a guess).
        const chapter = resolveCanonicalSlug(q.topicKey);
        const hop = savedPaperQuestionHop(record, response, qNumber, () =>
          chapter && record.topicKeys.includes(chapter) ? chapter : null,
        );
        if (!hop) return null;
        return {
          onAsk: () => {
            trackOnboardingEvent("tutor_from_scorecard", { surface: "worksheet" });
            navigate(
              buildTutorPath({
                subject: record.subject === "science" ? "Science" : "Maths",
                topicKey: hop.topicKey,
                grade: "10",
                source: "scorecard",
                returnTo: withScorecardReviewParam(location.pathname + searchWithoutReview(location.search), record.id),
                questionId: hop.questionId,
                from: record.id,
              }),
            );
          },
        };
      };
    },
    [reviewUid, generated, reviewRecord, navigate, location.pathname, location.search],
  );

  // The tutor's back arrow: `review=<code>` reopens that saved worksheet ONCE (read-only, through
  // `openUploadFor`), and the param is stripped with `replace`. Signed-out / not this student's /
  // not a worksheet -> just stripped; the page is otherwise unchanged. Never grades or records.
  const reviewParam = new URLSearchParams(location.search).get(SCORECARD_REVIEW_PARAM);
  const reviewConsumedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!reviewParam || authLoading) return;
    if (reviewConsumedRef.current === reviewParam) return;
    reviewConsumedRef.current = reviewParam;
    navigate({ pathname: location.pathname, search: searchWithoutReview(location.search) }, { replace: true, state: location.state });
    if (!reviewUid) return;
    void (async () => {
      try {
        const all = await getSessionRecordsFromCloud(reviewUid);
        const record = all.find((r) => r.id === reviewParam && r.surface === "worksheet" && recordBelongsToUid(r, reviewUid));
        if (!record) return;
        const payload = await getSessionPerQuestion(reviewUid, record.perQuestionRef);
        setReviewRecord(record);
        reopenNonceRef.current += 1;
        setReopenGrade({ response: payload?.response ?? null, nonce: reopenNonceRef.current });
        await openUploadFor(record);
      } catch {
        /* honest fallback: the plain page */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewParam, authLoading, reviewUid]);

  // ── WS-AWAIT-1 — `?upload=<code>` opens THAT worksheet's upload (Home strip, bell, reminders) ──
  // Same road as the History "Upload" button: this device's record, else the cloud list, then the
  // EXISTING `openUploadFor`. Consumed once and stripped with `replace`. Never grades or records.
  const uploadParam = new URLSearchParams(location.search).get(UPLOAD_PARAM);
  const uploadConsumedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!uploadParam || authLoading) return;
    if (uploadConsumedRef.current === uploadParam) return;
    // Signed out: keep the link as it is, so it survives the trip through login.
    if (!reviewUid) return;
    uploadConsumedRef.current = uploadParam;
    const sp = new URLSearchParams(location.search);
    sp.delete(UPLOAD_PARAM);
    const rest = sp.toString();
    navigate({ pathname: location.pathname, search: rest ? `?${rest}` : "" }, { replace: true, state: location.state });
    void (async () => {
      try {
        const own = (r: SessionRecord) => r.id === uploadParam && r.surface === "worksheet" && recordBelongsToUid(r, reviewUid);
        let record = getSurfaceHistory("worksheet", reviewUid).find(own);
        if (!record) record = (await getSessionRecordsFromCloud(reviewUid)).find(own);
        if (!record) {
          setUploadNotice("We couldn’t find that worksheet in your list. Open Worksheets → History to see your papers.");
          return;
        }
        const handled = await openUploadFor(record);
        if (!handled) openHistory(true);
      } catch {
        /* honest fallback: the plain page */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uploadParam, authLoading, reviewUid]);

  // ── SESSIONS-PICKER-1 — `?history=1` opens "My results" once on arrival (the Practice hub's
  // "My results" picker). Signed-in only (a signed-out visit keeps the link through login);
  // consumed once and stripped with `replace`. Opens the list only - never grades or records.
  const historyParam = new URLSearchParams(location.search).get(HISTORY_PARAM) === "1";
  const historyConsumedRef = useRef(false);
  useEffect(() => {
    if (!historyParam || authLoading || !reviewUid || historyConsumedRef.current) return;
    historyConsumedRef.current = true;
    const sp = new URLSearchParams(location.search);
    sp.delete(HISTORY_PARAM);
    const rest = sp.toString();
    navigate({ pathname: location.pathname, search: rest ? `?${rest}` : "" }, { replace: true, state: location.state });
    openHistory(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyParam, authLoading, reviewUid]);

  // WS-AWAIT-1 - a paper on the ready screen holds a code no OTHER worksheet of this student holds,
  // frozen BEFORE anything is printed or graded. A paper opened with a colliding code (minted before
  // this fix) is re-coded here, so an upload can never grade into, overwrite or merge an old record.
  const readyId = generated?.worksheetId ?? null;
  useEffect(() => {
    if (!readyId || authLoading || !generated) return;
    const live = authRef.current.user;
    if (!live?.uid || live.isLocalSession) {
      setCodeGate({ worksheetId: readyId, status: "ok" });
      return;
    }
    let cancelled = false;
    setCodeGate({ worksheetId: readyId, status: "checking" });
    void mintUniqueWorksheetCode(generated, live, listStoredWorksheetsLite())
      .then((nomen) => {
        if (cancelled) return;
        setGenerated((g) => (g && g.worksheetId === readyId && g.code !== nomen.code ? { ...g, code: nomen.code, name: nomen.name, sequence: nomen.sequence } : g));
        setCodeGate({ worksheetId: readyId, status: "ok" });
      })
      .catch(() => {
        // Could not check: nothing is frozen, and marking waits (an old graded record is never at risk).
        if (!cancelled) setCodeGate({ worksheetId: readyId, status: "unknown" });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readyId, authLoading, user?.uid, gateNonce]);
  const gateOk = !isSignedIn || (codeGate?.worksheetId === readyId && codeGate?.status === "ok");

  // ── Generated-state derived breakdowns (real counts) ──────────────────────
  const genSectionRows = useMemo(() => {
    if (!generated) return [];
    const counts = new Map<string, number>();
    for (const q of generated.questions) counts.set(q.section, (counts.get(q.section) ?? 0) + 1);
    return ALL_SECTIONS.filter((s) => counts.has(s)).map((s) => ({ section: s, count: counts.get(s) ?? 0 }));
  }, [generated]);

  const maxAlloc = plan ? Math.max(1, ...plan.rows.map((r) => r.allocated)) : 1;

  // FIX-5 — accessible MI enrich control: a real switch (role="switch", aria-checked,
  // native-button keyboard operation, visible focus) — never a bare <input type="checkbox">.
  const miSwitch = (label: ReactNode) => (
    <button
      type="button"
      role="switch"
      aria-checked={miEnrich}
      className={`lt-ws__mi-switch${miEnrich ? " on" : ""}`}
      onClick={() => setMiEnrich((v) => !v)}
    >
      <span className="lt-ws__mi-switch-track" aria-hidden="true">
        <span className="lt-ws__mi-switch-thumb" />
      </span>
      <span className="lt-ws__mi-switch-label">{label}</span>
    </button>
  );

  // The header history control renders across build + preview (shared chrome).
  const historyControl = (
    <button type="button" className={`lt-ws__histbtn ${SESSIONS_BTN}`} data-testid="ws-history-button" onClick={() => openHistory(false)}>
      <span className="lt-ws__histmain">My results</span>{" "}
      <span className="lt-ws__histcnt lt-sesbtn__cnt">· {records.length}</span>
      {pending.length > 0 && <> <span className="lt-ws__histawait lt-sesbtn__await">{pending.length} awaiting</span></>}
      <span className="lt-ws__histcaret lt-sesbtn__caret" aria-hidden="true">⌄</span>
    </button>
  );

  // FIX-1 — no valid subject + topic(s) in the URL → the builder never guesses a topic.
  // Send the student to the hub to choose (once; replace so there is no back-loop). Every
  // hook above has already run, so this conditional return respects the Rules of Hooks.
  if (!entry.hasContext) {
    return <Navigate to="/practice-hub" replace />;
  }

  return (
    <div className="lt-ws">
      <style>{WS_CSS}</style>
      <UsageWarning scope="worksheet" snapshot={fairUse.snapshot} />

      {/* View-aware Back: generated/preview return within the component; build follows returnTo. */}
      {meBack ? null /* ME-PROGRESS-4: opened from Progress - the page's ONE back is "← Progress" (RouteNavBar). */ : view === "generated" ? (
        <button type="button" className="lt-ws__back" onClick={() => setView("build")}>
          <span aria-hidden="true">←</span>
          <span>Back to generator</span>
        </button>
      ) : view === "preview" ? (
        <button type="button" className="lt-ws__back" onClick={() => setView("build")}>
          <span aria-hidden="true">←</span>
          <span>Back to builder</span>
        </button>
      ) : null /* NAV-FIX-1: the build view's own "Back to Practice" is gone — the NAV-1 header row owns Back. */}

      {uploadNotice && (
        <div className="lt-ws__note lt-ws__note--err" role="alert">{uploadNotice}</div>
      )}

      {view === "build" && (
        <>
          <header className="lt-ws__head">
            <div className="lt-ws__headrow">
              <div className="lt-ws__headtx lt-ws__headtx--guide">
                {/* GUIDE-PAGES-1 — Byte's "?" helper, in this block's reserved top-right corner
                    (first visit opens once; the card is fixed, so nothing moves). */}
                <PageGuide id="ws_entry" step="page" uid={user && !user.isLocalSession ? user.uid : null} placement="corner" />
                <div className="lt-ws__crumb">Practice · Worksheet</div>
                <h1 className="lt-ws__title">{scopeLabel} worksheet</h1>
                <p className="lt-ws__lead">A board-pattern worksheet, ready to generate. Solve on paper, upload, get it graded.</p>
              </div>
              {historyControl}
            </div>
          </header>

          {pending.length > 0 && !bannerDismissed && (
            <WorksheetPendingBanner
              pending={pending}
              onUpload={(r) => void openUploadFor(r).then((handled) => { if (!handled) openHistory(true); })}
              onSeeAll={() => openHistory(true)}
              onDismiss={() => setBannerDismissed(true)}
            />
          )}

          {/* ── Smart-default hero ─────────────────────────────────────────── */}
          <section className="lt-ws__hero">
            <div className="lt-ws__herotop">
              <h2 className="lt-ws__heroh">{modeLabel} · {scopeLabel}</h2>
              <p className="lt-ws__herosub">The default most students want — a full board-pattern set across every section.</p>
              <div className="lt-ws__herochips">
                {/* BANK-SPLIT-1 PR-2: no count until the in-scope chapters have loaded. */}
                {bank.ready && <span className="lt-ws__pvchip lt-ws__pvchip--count">{totalCount}<span className="lt-ws__u-full"> question{totalCount === 1 ? "" : "s"}</span><span className="lt-ws__u-abbr"> Q</span></span>}
                <span className="lt-ws__pvchip">{sectionScopeLabel(effSections)}</span>
                <span className="lt-ws__pvchip">{effDifficulty === "All" ? "All difficulty" : effDifficulty}</span>
                {totalMarks > 0 && <span className="lt-ws__pvchip lt-ws__pvchip--n">{totalMarks} marks</span>}
              </div>
            </div>
            <div className="lt-ws__herobot">
              <button type="button" className="lt-ws__gen" onClick={handlePreview} disabled={!!blocker || noQuestions || !bank.ready}>
                Preview worksheet →
              </button>
              <button type="button" className="lt-ws__btnt" onClick={() => setCustomiseOpen((o) => !o)} aria-expanded={customiseOpen}>
                {customiseOpen ? "Done customising" : "Customise"}
              </button>
            </div>
          </section>

          {/* FIX A — MI personalise, SCOPE-RELATIVE with SPLIT honest states. Never one
              "grade a worksheet first" message for three different situations: the copy
              names the TRUE reason (no data at all / weak area is elsewhere / this topic
              is the weak area / enrich here) and, where the weak area sits outside the
              chosen scope, offers a one-tap remedy. The toggle only appears when there
              is something real to weight toward — never a no-op. */}
          <div className={`lt-ws__mi${canEnrich || !bank.ready ? "" : " locked"}`} data-testid="mi-enrich-box">
            <div className="lt-ws__mi-title"><span aria-hidden="true">⚡</span> Personalise this worksheet</div>
            {!isSignedIn ? (
              <>
                <p className="lt-ws__mi-hint">Weight it toward the topics &amp; sections you&rsquo;ve lost the most marks on (from your Mistake Intelligence).</p>
                <Link to={loginHref} className="lt-ws__mi-cta">Sign in to personalise →</Link>
              </>
            ) : !mi.hasData ? (
              // (1) No mistake data for THIS subject — the only honest place for the "do it
              //     first" copy. Named by subject so it stays accurate even for a student
              //     whose graded history is all in the other subject (nothing to weight a
              //     {subject} worksheet toward yet).
              <p className="lt-ws__mi-hint">
                Grade a {subject} worksheet or use Answer Checker first — then this focuses the worksheet on the {subject} topics &amp; sections you&rsquo;ve lost the most marks on.
              </p>
            ) : !bank.ready && scope === "topic" ? (
              // BANK-SPLIT-1 PR-2: the section-skew signal reads the chapter's pool; until it
              // has loaded, say so instead of showing a locked/"already targets it" state.
              <p className="lt-ws__mi-hint">Loading questions…</p>
            ) : scope === "topic" ? (
              canSectionSkew ? (
                // (2a) The chosen topic is a weak area with skewable sections → section-skew toggle.
                <>
                  {miSwitch(
                    <>
                      Focus on your weak spots in <strong>{selectedTopicMi?.label}</strong> — weight toward Section{weakSecsInScope.length === 1 ? "" : "s"} {formatNameList(weakSecsInScope)}.
                    </>,
                  )}
                  <p className="lt-ws__mi-hint">From your Mistake Intelligence — the sections of this topic where you&rsquo;ve lost the most marks.</p>
                </>
              ) : selectedTopicMi ? (
                // (2b) The chosen topic IS a weak area but has no skewable section signal.
                <p className="lt-ws__mi-hint">
                  <strong>{selectedTopicMi.label}</strong> is one of your weak areas — the whole worksheet already targets it.
                </p>
              ) : globalHotspot ? (
                // (2c) The chosen single topic is NOT a weak area; name the true one + one-tap remedy.
                // [FU-WS-MI-COPY] — locked wording: state the honest fact (no marks lost here yet)
                // before naming the real weak area; the one-tap remedy (behaviour unchanged) focuses there.
                <>
                  <p className="lt-ws__mi-hint">
                    You haven&rsquo;t lost marks in <strong>{scopeLabel}</strong> yet. Right now your weak area is <strong>{globalHotspot.label}</strong> — focus this worksheet there, or add it alongside.
                  </p>
                  <button type="button" className="lt-ws__mi-cta" onClick={() => focusSingleTopic(globalHotspot.key)}>
                    Focus on {globalHotspot.label} →
                  </button>
                </>
              ) : (
                // Safety fallback (has data, nothing resolvable in this subject) — never assert "do it first".
                <p className="lt-ws__mi-hint">Pick a topic you&rsquo;ve been graded on to personalise this worksheet.</p>
              )
            ) : scopeHotspot ? (
              // (3a) multi/full with a weak in-scope topic → scope-relative cross-topic boost.
              // FIX-3: name the FULL ranked set of weak in-scope topics (not just the weakest).
              <>
                {miSwitch(
                  <>
                    Enrich from my weak areas — weight toward <strong>{formatNameList(rankedWeak.map((t) => t.label))}</strong>.
                  </>,
                )}
                <p className="lt-ws__mi-hint">
                  Weighted by your Mistake Intelligence — the in-scope topic{rankedWeak.length === 1 ? "" : "s"} where you&rsquo;ve lost the most marks.
                </p>
              </>
            ) : globalHotspot ? (
              // (3b) A weak area exists but isn't in this multi-topic selection → one-tap add.
              <>
                <p className="lt-ws__mi-hint">
                  Your weak area is <strong>{globalHotspot.label}</strong>, which isn&rsquo;t in this selection. Add it to focus this worksheet there.
                </p>
                <button type="button" className="lt-ws__mi-cta" onClick={() => addTopic(globalHotspot.key)}>
                  Add {globalHotspot.label} →
                </button>
              </>
            ) : (
              <p className="lt-ws__mi-hint">Pick topics you&rsquo;ve been graded on to personalise this worksheet.</p>
            )}
          </div>

          {/* ── Customise drawer (progressive disclosure) ──────────────────── */}
          {customiseOpen && (
            <section className="lt-ws__drawer">
              <div className="lt-ws__field">
                <div className="lt-ws__lbl">Subject</div>
                <div className="lt-ws__seg">
                  {(["Maths", "Science"] as LTSubjectKey[]).map((s) => (
                    <button key={s} type="button" className={`lt-ws__segbtn${subject === s ? " on" : ""}`} onClick={() => switchSubject(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {subject === "Science" && (
                <div className="lt-ws__field">
                  <div className="lt-ws__lbl">Stream</div>
                  <div className="lt-ws__seg">
                    {(["All", "Physics", "Chemistry", "Biology"] as ScienceStream[]).map((st) => (
                      <button key={st} type="button" className={`lt-ws__segbtn${stream === st ? " on" : ""}`} onClick={() => setStream(st)}>
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* FIX (derive-scope) — ONE topic picker replaces the old three-way Scope
                  segmented control + separate topic dropdown / chip lists. Ticking topics IS
                  the scope (1 → single · 2+ → multi · "All topics" → full-subject), so a
                  control can never silently contradict the selection and no tick is ever
                  discarded. The derived scope is surfaced honestly in the label. */}
              <div className="lt-ws__field">
                <div className="lt-ws__lbl">Topics — {scopeHint}</div>
                <div className="lt-ws__chips">
                  <button
                    type="button"
                    className={`lt-ws__chip lt-ws__chip--all${allTopics ? " on" : ""}`}
                    aria-pressed={allTopics}
                    onClick={toggleAllTopics}
                  >
                    All topics ({topics.length})
                  </button>
                  {topics.map((t) => {
                    const active = allTopics || selectedTopics.includes(t.key);
                    return (
                      <button
                        key={t.key}
                        type="button"
                        className={`lt-ws__chip${active ? " on" : ""}`}
                        aria-pressed={active}
                        onClick={() => toggleTopic(t.key)}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lt-ws__field">
                <div className="lt-ws__lbl">Build mode</div>
                <div className="lt-ws__presets">
                  {PRESETS.map((p) => (
                    <button key={p.key} type="button" className={`lt-ws__preset${!usingCustom && preset === p.key ? " on" : ""}`} onClick={() => pickPreset(p.key)}>
                      <span className="lt-ws__radio" aria-hidden="true" />
                      <span className="lt-ws__pmeta">
                        <span className="lt-ws__pt">{p.label}</span>
                        <span className="lt-ws__pd">{p.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="lt-ws__customlink"
                aria-expanded={usingCustom || showCustom}
                onClick={() => {
                  const next = !(usingCustom || showCustom);
                  setShowCustom(next);
                  setMode(next ? "custom" : "preset");
                }}
              >
                {usingCustom ? "▾" : "▸"} Advanced — set your own sections, difficulty &amp; count
              </button>

              {usingCustom && (
                <div className="lt-ws__custom">
                  <div className="lt-ws__field">
                    <div className="lt-ws__lbl">Sections</div>
                    <div className="lt-ws__chips">
                      {ALL_SECTIONS.map((s) => (
                        <button key={s} type="button" className={`lt-ws__chip${customSections.includes(s) ? " on" : ""}`} onClick={() => toggleSection(s)}>
                          {SECTION_MARK_LABEL[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="lt-ws__field">
                    <div className="lt-ws__lbl">Difficulty</div>
                    <div className="lt-ws__chips">
                      {DIFFICULTIES.map((d) => (
                        <button key={d} type="button" className={`lt-ws__chip${customDifficulty === d ? " on" : ""}`} onClick={() => setCustomDifficulty(d)}>
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="lt-ws__field">
                    <div className="lt-ws__lbl">Question count: {customCount}</div>
                    <input type="range" min={5} max={50} step={5} value={customCount} onChange={(e) => setCustomCount(Number(e.target.value))} className="lt-ws__range" />
                  </div>
                </div>
              )}

              {/* FIX B — a Preview action at the FOOT of the drawer, beside "Done
                  customising", so the next step sits where the student finishes editing
                  (no scroll back up to the hero). Same handler + disabled logic as the hero. */}
              <div className="lt-ws__drawerfoot">
                <button type="button" className="lt-ws__gen" onClick={handlePreview} disabled={!!blocker || noQuestions || !bank.ready}>
                  Preview worksheet →
                </button>
                <button type="button" className="lt-ws__btnt" onClick={() => setCustomiseOpen(false)}>
                  Done customising
                </button>
              </div>
            </section>
          )}

          {noQuestions && (
            <div className="lt-ws__note lt-ws__note--warn">
              No questions match {sectionScopeLabel(effSections)} for this scope. Widen the section filter or pick &ldquo;Board exam mix&rdquo;.
            </div>
          )}
          {blocker && <div className="lt-ws__note">{blocker}</div>}
          {!blocker && !bank.ready && (
            <div className={bank.error ? "lt-ws__note lt-ws__note--err" : "lt-ws__note"} role="status">
              {bank.error
                ? "We couldn’t load the questions. Check your connection and reload the page."
                : "Loading questions…"}
            </div>
          )}
          {error && <div className="lt-ws__note lt-ws__note--err" role="alert">{error}</div>}
        </>
      )}

      {view === "preview" && (
        <>
          <header className="lt-ws__head">
            <div className="lt-ws__headrow">
              <div className="lt-ws__headtx">
                <div className="lt-ws__crumb">Practice · Worksheet · Preview</div>
                <h1 className="lt-ws__title">Here&rsquo;s what will be generated</h1>
                <p className="lt-ws__lead">Nothing is created until you press Generate. Check the mix, then go.</p>
              </div>
              {historyControl}
            </div>
          </header>

          <section className="lt-ws__pvcard">
            <div className="lt-ws__pvhead">
              <div>
                <h2 className="lt-ws__pvtitle">{scopeLabel} — {modeLabel}</h2>
                <div className="lt-ws__pvmeta">
                  {totalCount} question{totalCount === 1 ? "" : "s"} · {totalMarks} marks{enrichCount > 0 ? " · enriched from your weak areas" : ""}
                </div>
              </div>
              <span className="lt-ws__pvready">Ready</span>
            </div>

            {/* Proportional section bar + legend (real per-section counts/marks). */}
            {previewSections.length > 0 && (
              <>
                <div className="lt-ws__secbar">
                  {previewSections.map((r) => (
                    <span key={r.section} className={`lt-ws__segfill lt-ws__c--${r.section}`} data-w={widthStep(r.count / totalCount)} />
                  ))}
                </div>
                <div className="lt-ws__seclegend">
                  {previewSections.map((r) => (
                    <div key={r.section} className="lt-ws__legitem">
                      <span className={`lt-ws__legsw lt-ws__c--${r.section}`} />
                      {r.section} · {SECTION_NAME[r.section as SectionId]} — {r.count} × {r.count > 0 ? Math.round(r.marks / r.count) : 0}m
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Topic distribution (multi / full scope) — reuses the honest allocation.
                SYLLABUS-FIX-CODE F3: the full-subject split comes from LazyTopper's own
                per-chapter estimate (worksheetModel.weightFor), NOT CBSE's unit marks, so it
                is labelled as an estimate — never "board weightage" [FU-A16-WORKSHEET-WEIGHTS]. */}
            {plan && plan.rows.length > 1 && (
              <div className="lt-ws__pvbreak">
                <div className="lt-ws__bh">Topic mix ({scope === "full-subject" ? "estimated chapter weighting" : "even"}{enrichActive ? " · MI-weighted" : ""})</div>
                {plan.rows.filter((r) => r.allocated > 0).map((r) => (
                  <div key={r.key} className="lt-ws__dist">
                    <span className="lt-ws__distnm">{r.label}</span>
                    <span className="lt-ws__distbar"><span className="lt-ws__distfill" data-w={widthStep(r.allocated / maxAlloc)} /></span>
                    <span className="lt-ws__distct">{r.allocated}</span>
                  </div>
                ))}
              </div>
            )}

            {enrichCount > 0 && enrichActive && drawnWeakTopics.length > 0 && (
              <div className="lt-ws__warn">
                <span aria-hidden="true">⚡</span> <strong>Enriched:</strong> {enrichCount} of {totalCount} question{enrichCount === 1 ? "" : "s"} target {formatNameList(drawnWeakTopics.map((t) => t.label))} — {drawnWeakTopics.length === 1 ? "where" : "the in-scope topics where"} you&rsquo;ve lost the most marks.
              </div>
            )}
            {enrichCount > 0 && drawnWeakSecs.length > 0 && (
              <div className="lt-ws__warn">
                <span aria-hidden="true">⚡</span> <strong>Enriched:</strong> {enrichCount} of {totalCount} question{enrichCount === 1 ? "" : "s"} target Section{drawnWeakSecs.length === 1 ? "" : "s"} {formatNameList(drawnWeakSecs)} — where you&rsquo;ve lost the most marks in {scopeLabel}.
              </div>
            )}

            {freshLine && (
              // FRESH-SET-TESTS — honest about repeats: only when this scope's unseen pool ran out.
              <div
                className={freshLine.tone === "repeats" ? "lt-ws__note lt-ws__note--warn" : "lt-ws__note"}
                data-testid="ws-fresh-line"
                data-tone={freshLine.tone}
              >
                {freshLine.text}
              </div>
            )}

            {shortfall && (
              <div className="lt-ws__note lt-ws__note--warn">
                Only {totalCount} unique question{totalCount === 1 ? "" : "s"} available for this scope (you asked for {effCount}). This worksheet will generate {totalCount} — honest counts, no padding.
              </div>
            )}

            <div className="lt-ws__lbl lt-ws__pvsamplbl">Sample of what&rsquo;s coming</div>
            {previewSamples.map((q) => (
              <div key={q.qNumber} className="lt-ws__qprev">
                <div className="lt-ws__qprevhead">
                  <span>Q{q.qNumber} · Section {q.section}</span>
                  <span>{q.marks} mark{q.marks === 1 ? "" : "s"}</span>
                </div>
                <div className="lt-ws__qprevtext"><MathText text={q.questionText} /></div>
              </div>
            ))}
            {totalCount > previewSamples.length && (
              <div className="lt-ws__more">…{totalCount - previewSamples.length} more question{totalCount - previewSamples.length === 1 ? "" : "s"}</div>
            )}
          </section>

          <div className="lt-ws__pvactions">
            <button type="button" className="lt-ws__gen" onClick={handleGenerate} disabled={generating || candidate.length === 0}>
              {generating ? "Generating…" : "Generate worksheet →"}
            </button>
            <button type="button" className="lt-ws__btnt" onClick={() => setView("build")}>Change settings</button>
            <button type="button" className="lt-ws__btnt" onClick={handleShuffle}>⟳ Shuffle questions</button>
          </div>
          {error && <div className="lt-ws__note lt-ws__note--err" role="alert">{error}</div>}
          {fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} onDismiss={fairUse.clearLimit} /> : null}
        </>
      )}

      {view === "generated" && (
        // ── GENERATED (UNCHANGED design + behaviour) ──────────────────────────
        <div className="lt-ws__generated">
          <section className="lt-ws__card">
            <div className="lt-ws__gtick" aria-hidden="true">✓</div>
            <h1 className="lt-ws__title">Your {generated?.title} worksheet is ready</h1>
            <p className="lt-ws__lead">{generated?.questions.length} questions · {generated?.totalMarks} marks · {generated?.sectionFilter}. Download, solve on paper, then upload your answers here for step-by-step marking.</p>

            {generated && readyShortfallText(generated.questions.length, askedCount) && (
              <div className="lt-ws__note lt-ws__note--warn" data-testid="ws-ready-shortfall">
                {readyShortfallText(generated.questions.length, askedCount)}
              </div>
            )}

            {genSectionRows.length > 0 && (
              <div className="lt-ws__gsecs">
                {genSectionRows.map((r) => (
                  <span key={r.section} className="lt-ws__pvsec">Section {r.section}: {r.count}</span>
                ))}
              </div>
            )}

            <div className="lt-ws__dlgrid">
              <button type="button" className="lt-ws__dl lt-ws__dl--primary" onClick={() => runDownload("questions")} disabled={!!downloading}>
                <span className="lt-ws__dlt">{downloading === "questions" ? "Preparing PDF…" : "↓ Worksheet (questions)"}</span>
                <span className="lt-ws__dld">{generated?.questions.length} numbered questions · sections A–E. No answers — attempt honestly.</span>
              </button>
              <button type="button" className="lt-ws__dl" onClick={() => runDownload("answers")} disabled={!!downloading}>
                <span className="lt-ws__dlt">{downloading === "answers" ? "Preparing PDF…" : "↓ Answer key + solutions"}</span>
                <span className="lt-ws__dld">Step-by-step solutions with CBSE mark weights. Open after you attempt.</span>
              </button>
              <button
              type="button"
              className="lt-ws__uploadjump"
              data-testid="ws-upload-jump"
              onClick={() => gradeSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              ↑ Solved it? Upload your answers
            </button>
            </div>
            <LimitChip />
            {downloadError && <div className="lt-ws__note lt-ws__note--err" role="alert">{downloadError}</div>}
            {downloadWall}
            {paperNote && generated && paperNote.worksheetId === generated.worksheetId && (
              <>
                {paperNote.status === "saved" && (
                  <div className="lt-paper-dl" role="status" data-testid="ws-paper-note">
                    <p className="lt-paper-dl__p">
                      Your paper: <span className="lt-paper-dl__code">{paperNote.code}</span>. Write this code on top of
                      your answer sheet. Upload your answers here when done.
                    </p>
                    <PaperReminderActions
                      code={paperNote.code}
                      label={generated.title}
                      path={uploadReminderPath(location.pathname, location.search, paperNote.code)}
                      surface="worksheet"
                    />
                  </div>
                )}
                {paperNote.status === "failed" && (
                  <div className="lt-paper-dl lt-paper-dl--signedout" role="alert" data-testid="ws-paper-save-failed">
                    We couldn’t save this paper to your list — keep the code {paperNote.code}; upload it from Worksheets →
                    History.
                  </div>
                )}
                {paperNote.status === "signedout" && (
                  <div className="lt-paper-dl lt-paper-dl--signedout" role="status" data-testid="ws-paper-signedout">
                    Sign in to keep this paper and upload your answers later.
                  </div>
                )}
              </>
            )}
          </section>

          {/* ── The entitlement boundary (AUTH-GATE-MOVE-1) ──────────────────
              ★ THIS is where LazyTopper spends money, and so this is where the gate sits.
              `WorksheetGradePanel` is the only control on this page that reaches
              `/api/grade-worksheet` — a Gemini VISION call, one of the three most
              expensive endpoints the product has. Everything above it (choosing a scope,
              generating the paper, and BOTH PDF downloads) is client-side work on static
              bank data and stays free for everyone, signed in or not.

              The gate used to wrap this entire component, which charged premium for the
              free part and hid the worksheet itself. Moving it here — rather than to the
              route — keeps `exportWorksheetPdf` outside the wrapper by construction: the
              download buttons are siblings above, so no future edit can gate a download
              by accident without moving this element. */}
          {generated && (
            <section className="lt-ws__card" ref={gradeSectionRef} id="ws-upload-section">
              {user ? (
                /* Signed in: the EXISTING premium path, unchanged. A free student gets
                   the trial/plans block `RequirePremium` already renders. */
                isSignedIn && !gateOk ? (
                <div className="lt-ws__note" role="status" data-testid="ws-code-gate">
                  {codeGate?.status === "unknown" ? (
                    <>
                      {CODE_CHECK_FAILED_LINE} We won’t mark this paper until we can, so an earlier result is never overwritten.{" "}
                      <button type="button" className="lt-ws__btnt" onClick={() => setGateNonce((n) => n + 1)}>Try again</button>
                    </>
                  ) : (
                    "Checking your saved papers…"
                  )}
                </div>
                ) : (
                <RequirePremium featureLabel="Worksheet marking">
                  <WorksheetGradePanel
                    ws={generated}
                    reopen={reviewRecord && reviewRecord.worksheetId === generated.worksheetId ? reopenGrade : null}
                    tutorAskFor={wsTutorAskFor}
                  />
                </RequirePremium>
                )
              ) : (
                /* ★ SIGNED OUT: AN INLINE OFFER, NEVER `RequirePremium`.
                   `RequirePremium` answers `!user` with `<Navigate to="/login">` — a
                   whole-page redirect. Mounted inline here that would throw a signed-out
                   student off the worksheet the instant it generated, which is exactly
                   the wall this lane removed, reintroduced one level down. The student
                   keeps the paper and both downloads; only marking asks them to sign in. */
                <div className="lt-ws__signin">
                  <h3 className="lt-ws__signint">Sign in to get this marked</h3>
                  <p className="lt-ws__note">
                    Your worksheet and both PDF downloads are yours already — no account
                    needed. CBSE examiner style marking needs an account — and a new one
                    can start a free 3-day trial.
                  </p>
                  <Link
                    className="lt-ws__signinbtn"
                    to="/login"
                    state={{ from: `${location.pathname}${location.search}` }}
                  >
                    Sign in to get this marked
                  </Link>
                </div>
              )}
            </section>
          )}

          <button type="button" className="lt-ws__buildanother" onClick={() => { setView("build"); setGenerated(null); }}>
            ← Build another worksheet
          </button>
        </div>
      )}

      {historyOpen && (
        <WorksheetHistoryPanel
          uid={user?.uid}
          count={records.length}
          pendingOnly={historyPendingOnly}
          onClose={() => setHistoryOpen(false)}
          onUpload={openUploadFor}
        />
      )}
    </div>
  );
}

const WS_CSS = `
/* ── Signed-out marking offer (AUTH-GATE-MOVE-1) ─────────────────────────── */
.lt-ws__signin { text-align: center; padding: 4px 0 2px; }
.lt-ws__signint { margin: 0 0 6px; font-size: 1rem; font-weight: 800; color: var(--text); }
.lt-ws__signinbtn {
  display: inline-block; margin-top: 12px; padding: 12px 24px;
  border-radius: 12px; background: var(--primary); color: #fff;
  font-size: 0.9rem; font-weight: 700; text-decoration: none;
}
.lt-ws__signinbtn:focus-visible { outline: 2px solid #16b96a; outline-offset: 2px; }
.lt-ws {
  --ws-green: hsl(152, 55%, 45%);
  --ws-green-soft: hsl(152, 55%, 96%);
  --ws-green-b: hsl(152, 45%, 80%);
  --ws-green-fg: hsl(152, 55%, 28%);
  --ws-fg: hsl(220, 25%, 12%);
  --ws-muted: hsl(220, 15%, 42%);
  --ws-hint: hsl(220, 12%, 58%);
  --ws-line: hsl(220, 18%, 90%);
  --ws-line-soft: hsl(220, 20%, 94%);
  --ws-surface: #ffffff;
  --ws-surface-2: hsl(210, 33%, 97%);
  --ws-amber-bg: hsl(38, 92%, 95%);
  --ws-amber-b: hsl(38, 60%, 82%);
  --ws-amber-fg: hsl(33, 70%, 32%);
  --ws-blue: hsl(222, 64%, 53%);
  --ws-fd: "Fraunces", Georgia, serif;
  --ws-fb: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-family: var(--ws-fb);
  color: var(--ws-fg);
  max-width: 820px;
  margin: 0 auto;
  padding: 22px clamp(16px, 4vw, 32px) 64px;
}
.lt-ws__back {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 13px; font-weight: 600; color: var(--ws-muted);
  text-decoration: none; margin-bottom: 14px;
  appearance: none; border: none; background: none; padding: 0; cursor: pointer;
  font-family: var(--ws-fb);
}
.lt-ws__back:hover { color: var(--ws-fg); }
.lt-ws__head { margin-bottom: 16px; }
.lt-ws__headrow { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }
.lt-ws__headtx { min-width: 0; }
/* GUIDE-PAGES-1 — the "?" corner is reserved whether or not it shows, so it never moves the title. */
.lt-ws__headtx--guide { position: relative; padding-right: 42px; }
.lt-ws__headtx--guide > .lt-pg-door--corner { top: 0; right: 0; }
.lt-ws__crumb { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ws-green-fg); margin-bottom: 6px; }
.lt-ws__title { font-family: var(--ws-fd); font-size: 25px; font-weight: 600; margin: 0 0 6px; letter-spacing: -0.01em; }
.lt-ws__lead { font-size: 13.5px; color: var(--ws-muted); margin: 0; max-width: 560px; line-height: 1.55; }

/* Header history control (FIX B) - SESSIONS-PICKER-1: the shared raised green key; placement only here. */
.lt-ws__histbtn { flex-shrink: 0; }
${SESSIONS_BTN_CSS}

/* ── Smart-default hero ─────────────────────────────────────────────────── */
.lt-ws__hero {
  background: var(--ws-surface); border: 1px solid var(--ws-line); border-radius: 18px;
  overflow: hidden; margin-bottom: 14px; box-shadow: 0 1px 3px rgba(21, 35, 58, 0.05), 0 4px 16px rgba(21, 35, 58, 0.04);
}
.lt-ws__herotop { padding: 22px 22px 18px; }
.lt-ws__heroh { font-family: var(--ws-fd); font-size: 20px; font-weight: 600; margin: 0 0 3px; }
.lt-ws__herosub { font-size: 13.5px; color: var(--ws-muted); margin: 0 0 15px; line-height: 1.5; }
.lt-ws__herochips { display: flex; flex-wrap: wrap; gap: 7px; }
.lt-ws__herobot {
  background: var(--ws-surface-2); border-top: 1px solid var(--ws-line);
  padding: 15px 22px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
}
.lt-ws__herobot .lt-ws__gen { width: auto; margin-top: 0; }

.lt-ws__pvchip { display: inline-block; background: var(--ws-green-soft); border: 1px solid var(--ws-green-b); color: var(--ws-green-fg); font-size: 12.5px; font-weight: 600; padding: 5px 11px; border-radius: 999px; }
.lt-ws__pvchip--count { background: var(--ws-green); border-color: var(--ws-green); color: #fff; }
.lt-ws__pvchip--n { background: var(--ws-surface-2); border-color: var(--ws-line); color: var(--ws-muted); }

/* ── MI personalise (navy dark card → a toggle + one hint line) ─────────── */
.lt-ws__mi { margin: 0 0 14px; border: 1px solid hsl(220, 25%, 12%); border-radius: 14px; padding: 15px 17px; background: hsl(220, 25%, 12%); }
.lt-ws__mi-title { display: flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 700; color: #ffffff; margin-bottom: 9px; }
/* Shared by the sign-in <Link> and the one-tap-remedy <button> — button-safe resets
   so both render identically (FIX A). */
.lt-ws__mi-cta { display: inline-block; margin-top: 4px; border: 1px solid var(--ws-green); background: var(--ws-green); color: #fff; border-radius: 9px; padding: 8px 13px; font-size: 12.5px; font-weight: 700; text-decoration: none; appearance: none; cursor: pointer; font-family: var(--ws-fb); }
.lt-ws__mi-cta:hover { background: hsl(152, 60%, 40%); }
.lt-ws__mi-hint { margin: 8px 0 0; font-size: 12px; color: hsl(220, 18%, 82%); line-height: 1.5; }
/* FIX-5 — accessible enrich switch (role="switch"): keyboard-operable native button,
   visible focus ring; replaces the bare <input type="checkbox">. */
.lt-ws__mi-switch {
  display: flex; align-items: flex-start; gap: 11px; width: 100%; text-align: left;
  appearance: none; border: none; background: none; padding: 0; cursor: pointer;
  font-family: var(--ws-fb); font-size: 13px; color: hsl(220, 18%, 88%);
}
.lt-ws__mi.locked .lt-ws__mi-switch { cursor: not-allowed; }
.lt-ws__mi-switch-track {
  position: relative; flex: 0 0 auto; width: 38px; height: 22px; margin-top: 1px;
  border-radius: 999px; background: hsl(220, 12%, 45%); transition: background 0.15s;
}
.lt-ws__mi-switch.on .lt-ws__mi-switch-track { background: var(--ws-green); }
.lt-ws__mi-switch-thumb {
  position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;
  background: #fff; transition: left 0.15s;
}
.lt-ws__mi-switch.on .lt-ws__mi-switch-thumb { left: 19px; }
.lt-ws__mi-switch-label { flex: 1; min-width: 0; line-height: 1.45; }
.lt-ws__mi-switch-label strong { color: #ffffff; }
.lt-ws__mi-switch:focus-visible { outline: 2px solid var(--ws-green); outline-offset: 3px; border-radius: 8px; }

/* ── Customise drawer + fields ──────────────────────────────────────────── */
.lt-ws__drawer { background: var(--ws-surface); border: 1px solid var(--ws-line); border-radius: 16px; padding: 18px 20px; margin-bottom: 14px; display: flex; flex-direction: column; gap: 16px; }
.lt-ws__lbl { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--ws-muted); margin-bottom: 8px; }

.lt-ws__seg { display: inline-flex; flex-wrap: wrap; border: 1px solid var(--ws-line); border-radius: 10px; overflow: hidden; }
.lt-ws__segbtn { appearance: none; border: none; background: var(--ws-surface); padding: 9px 16px; font-size: 13.5px; cursor: pointer; color: var(--ws-muted); border-right: 1px solid var(--ws-line); font-family: var(--ws-fb); }
.lt-ws__segbtn:last-child { border-right: none; }
.lt-ws__segbtn.on { background: var(--ws-green-soft); color: var(--ws-green-fg); font-weight: 600; }

.lt-ws__chips { display: flex; flex-wrap: wrap; gap: 7px; }
.lt-ws__chip { appearance: none; border: 1px solid var(--ws-line); background: var(--ws-surface); border-radius: 999px; padding: 6px 13px; font-size: 13px; cursor: pointer; color: var(--ws-muted); font-family: var(--ws-fb); }
.lt-ws__chip.on { background: var(--ws-green-soft); border-color: var(--ws-green-b); color: var(--ws-green-fg); font-weight: 600; }
/* FIX (derive-scope) — the "All topics" (full-subject) toggle leads the unified topic picker. */
.lt-ws__chip--all { font-weight: 600; }

.lt-ws__presets { display: flex; flex-direction: column; gap: 9px; }
.lt-ws__preset { display: flex; align-items: center; gap: 13px; border: 1px solid var(--ws-line); border-radius: 10px; padding: 13px 15px; cursor: pointer; background: var(--ws-surface); text-align: left; font-family: var(--ws-fb); }
.lt-ws__preset.on { border-color: var(--ws-green); background: var(--ws-green-soft); }
.lt-ws__radio { width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--ws-line); flex-shrink: 0; position: relative; }
.lt-ws__preset.on .lt-ws__radio { border-color: var(--ws-green); }
.lt-ws__preset.on .lt-ws__radio::after { content: ""; position: absolute; inset: 3px; border-radius: 50%; background: var(--ws-green); }
.lt-ws__pmeta { display: flex; flex-direction: column; }
.lt-ws__pt { font-size: 14px; font-weight: 600; color: var(--ws-fg); }
.lt-ws__pd { font-size: 12px; color: var(--ws-muted); margin-top: 2px; }

.lt-ws__customlink { appearance: none; border: none; background: none; display: flex; align-items: center; gap: 7px; font-size: 13px; color: var(--ws-green-fg); cursor: pointer; font-weight: 600; font-family: var(--ws-fb); padding: 0; }
.lt-ws__custom { border-top: 1px solid var(--ws-line-soft); padding-top: 14px; display: flex; flex-direction: column; gap: 14px; }
.lt-ws__range { width: 100%; accent-color: var(--ws-green); }
/* FIX B — drawer-foot actions (Preview + Done customising). */
.lt-ws__drawerfoot { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; border-top: 1px solid var(--ws-line-soft); padding-top: 16px; }
.lt-ws__drawerfoot .lt-ws__gen { width: auto; }

/* ── Buttons ────────────────────────────────────────────────────────────── */
.lt-ws__gen { border: none; background: var(--ws-green); color: #fff; border-radius: 11px; padding: 13px 22px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: var(--ws-fd); }
.lt-ws__gen:hover { background: hsl(152, 60%, 38%); }
.lt-ws__gen:disabled { background: hsl(152, 25%, 78%); cursor: not-allowed; }
.lt-ws__btnt { background: var(--ws-surface); border: 1px solid var(--ws-line); color: var(--ws-fg); border-radius: 11px; padding: 12px 16px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: var(--ws-fb); }
.lt-ws__btnt:hover { border-color: var(--ws-hint); }

.lt-ws__note { font-size: 12px; line-height: 1.5; border-radius: 9px; padding: 9px 11px; margin: 8px 0; color: var(--ws-muted); background: var(--ws-surface-2); }
.lt-ws__note--warn { background: var(--ws-amber-bg); border: 1px solid var(--ws-amber-b); color: var(--ws-amber-fg); }
.lt-ws__note--err { background: hsl(0, 75%, 97%); border: 1px solid hsl(0, 70%, 88%); color: hsl(0, 65%, 38%); }

/* ── Preview step ───────────────────────────────────────────────────────── */
.lt-ws__pvcard { background: var(--ws-surface); border: 1px solid var(--ws-line); border-radius: 18px; padding: 20px 22px; margin-bottom: 14px; box-shadow: 0 1px 3px rgba(21, 35, 58, 0.05); }
.lt-ws__pvhead { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.lt-ws__pvtitle { font-family: var(--ws-fd); font-size: 17px; font-weight: 600; margin: 0 0 3px; }
.lt-ws__pvmeta { font-size: 12.5px; color: var(--ws-muted); }
.lt-ws__pvready { flex-shrink: 0; font-size: 11.5px; font-weight: 700; color: var(--ws-green-fg); background: var(--ws-green-soft); border: 1px solid var(--ws-green-b); border-radius: 999px; padding: 4px 11px; }

.lt-ws__secbar { display: flex; gap: 2px; height: 9px; margin: 4px 0 12px; overflow: hidden; border-radius: 5px; }
.lt-ws__segfill { flex: 0 0 auto; height: 100%; border-radius: 3px; min-width: 4px; }
.lt-ws__c--A { background: hsl(222, 64%, 53%); }
.lt-ws__c--B { background: var(--ws-green); }
.lt-ws__c--C { background: hsl(38, 80%, 50%); }
.lt-ws__c--D { background: hsl(348, 72%, 58%); }
.lt-ws__c--E { background: hsl(265, 50%, 58%); }
.lt-ws__seclegend { display: flex; flex-wrap: wrap; gap: 9px 16px; margin-bottom: 16px; }
.lt-ws__legitem { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ws-muted); }
.lt-ws__legsw { width: 11px; height: 11px; border-radius: 3px; flex-shrink: 0; }

.lt-ws__pvbreak { background: var(--ws-surface-2); border-radius: 10px; padding: 10px 12px; margin: 0 0 14px; }
.lt-ws__bh { font-size: 10.5px; font-weight: 700; color: var(--ws-muted); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 8px; }
.lt-ws__dist { display: flex; align-items: center; gap: 8px; font-size: 12px; margin-bottom: 6px; }
.lt-ws__dist:last-child { margin-bottom: 0; }
.lt-ws__distnm { width: 120px; color: var(--ws-muted); flex-shrink: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lt-ws__distbar { flex: 1; height: 7px; background: var(--ws-line); border-radius: 4px; overflow: hidden; }
.lt-ws__distfill { display: block; height: 100%; background: var(--ws-green); width: 0; }
.lt-ws__distct { width: 20px; text-align: right; font-weight: 600; color: var(--ws-fg); }

.lt-ws__warn { background: var(--ws-amber-bg); border: 1px solid var(--ws-amber-b); border-radius: 11px; padding: 11px 13px; font-size: 12.5px; color: var(--ws-amber-fg); margin-bottom: 14px; line-height: 1.5; }
.lt-ws__warn strong { color: hsl(33, 75%, 26%); }

.lt-ws__pvsamplbl { margin-bottom: 8px; }
.lt-ws__qprev { border: 1px solid var(--ws-line); border-radius: 12px; padding: 12px 14px; margin-bottom: 8px; background: var(--ws-surface-2); }
.lt-ws__qprevhead { display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; color: var(--ws-hint); text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 5px; }
.lt-ws__qprevtext { font-size: 13.5px; color: var(--ws-fg); line-height: 1.5; }
.lt-ws__more { font-size: 12.5px; color: var(--ws-hint); font-style: italic; text-align: center; padding: 6px; }

.lt-ws__pvactions { display: flex; gap: 10px; flex-wrap: wrap; }

/* ── Generated state (UNCHANGED) ────────────────────────────────────────── */
.lt-ws__card { background: var(--ws-surface); border: 1px solid var(--ws-line); border-radius: 16px; padding: 18px 20px; }
.lt-ws__generated { display: flex; flex-direction: column; gap: 16px; max-width: 760px; }
.lt-ws__gtick { width: 44px; height: 44px; border-radius: 50%; background: var(--ws-green-soft); color: var(--ws-green-fg); display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 700; margin-bottom: 10px; }
.lt-ws__gsecs { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 14px; }
.lt-ws__pvsec { font-size: 12px; color: var(--ws-muted); }
.lt-ws__dlgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.lt-ws__uploadjump { appearance: none; display: block; width: 100%; grid-column: 1 / -1; min-height: 44px; padding: 10px 14px; border: 1px solid var(--ws-line); border-radius: 12px; background: var(--ws-surface); color: var(--ws-fg); font-size: 14px; font-weight: 700; font-family: var(--ws-fb); cursor: pointer; }
.lt-ws__uploadjump:focus-visible { outline: 2px solid #16b96a; outline-offset: 2px; }
.lt-ws__dl { display: flex; flex-direction: column; gap: 4px; border: 1px solid var(--ws-line); border-radius: 10px; padding: 15px; cursor: pointer; background: var(--ws-surface); text-align: left; font-family: var(--ws-fb); }
.lt-ws__dl--primary { border-color: var(--ws-green-b); background: var(--ws-green-soft); }
.lt-ws__dlt { font-size: 14px; font-weight: 600; color: var(--ws-fg); }
.lt-ws__dld { font-size: 12px; color: var(--ws-muted); line-height: 1.45; }
.lt-ws__buildanother { appearance: none; border: 1px solid var(--ws-line); background: var(--ws-surface); color: var(--ws-fg); border-radius: 10px; padding: 11px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: var(--ws-fb); }

/* distribution / section-bar fill widths via data-w (0..100, step 5) — no inline styles */
.lt-ws__distfill[data-w="0"]{width:0}.lt-ws__segfill[data-w="0"]{width:0}
.lt-ws__distfill[data-w="5"]{width:5%}.lt-ws__segfill[data-w="5"]{width:5%}
.lt-ws__distfill[data-w="10"]{width:10%}.lt-ws__segfill[data-w="10"]{width:10%}
.lt-ws__distfill[data-w="15"]{width:15%}.lt-ws__segfill[data-w="15"]{width:15%}
.lt-ws__distfill[data-w="20"]{width:20%}.lt-ws__segfill[data-w="20"]{width:20%}
.lt-ws__distfill[data-w="25"]{width:25%}.lt-ws__segfill[data-w="25"]{width:25%}
.lt-ws__distfill[data-w="30"]{width:30%}.lt-ws__segfill[data-w="30"]{width:30%}
.lt-ws__distfill[data-w="35"]{width:35%}.lt-ws__segfill[data-w="35"]{width:35%}
.lt-ws__distfill[data-w="40"]{width:40%}.lt-ws__segfill[data-w="40"]{width:40%}
.lt-ws__distfill[data-w="45"]{width:45%}.lt-ws__segfill[data-w="45"]{width:45%}
.lt-ws__distfill[data-w="50"]{width:50%}.lt-ws__segfill[data-w="50"]{width:50%}
.lt-ws__distfill[data-w="55"]{width:55%}.lt-ws__segfill[data-w="55"]{width:55%}
.lt-ws__distfill[data-w="60"]{width:60%}.lt-ws__segfill[data-w="60"]{width:60%}
.lt-ws__distfill[data-w="65"]{width:65%}.lt-ws__segfill[data-w="65"]{width:65%}
.lt-ws__distfill[data-w="70"]{width:70%}.lt-ws__segfill[data-w="70"]{width:70%}
.lt-ws__distfill[data-w="75"]{width:75%}.lt-ws__segfill[data-w="75"]{width:75%}
.lt-ws__distfill[data-w="80"]{width:80%}.lt-ws__segfill[data-w="80"]{width:80%}
.lt-ws__distfill[data-w="85"]{width:85%}.lt-ws__segfill[data-w="85"]{width:85%}
.lt-ws__distfill[data-w="90"]{width:90%}.lt-ws__segfill[data-w="90"]{width:90%}
.lt-ws__distfill[data-w="95"]{width:95%}.lt-ws__segfill[data-w="95"]{width:95%}
.lt-ws__distfill[data-w="100"]{width:100%}.lt-ws__segfill[data-w="100"]{width:100%}

/* FIX-6 — width-conditional chip text (pure CSS, no JS width branch): the full label
   shows on desktop, the abbreviation on the mobile reflow. */
.lt-ws__u-abbr { display: none; }

/* ── Mobile reflow (same markup) ─────────────────────────────────────────── */
@media (max-width: 1023px) {
  .lt-ws { padding-bottom: 48px; }
  .lt-ws__headrow { flex-direction: column; }
  .lt-ws__histbtn { align-self: flex-start; }
  /* FIX-4 + FIX-6 — the hero + drawer-foot are now the ONLY Preview CTAs (sticky bar
     removed), so the hero button must STAY visible on mobile; both hero actions stack
     full-width so the primary CTA is thumb-reachable. */
  .lt-ws__herobot { flex-direction: column; align-items: stretch; }
  .lt-ws__herobot .lt-ws__gen, .lt-ws__herobot .lt-ws__btnt { width: 100%; }
  /* Drawer foot stacks with the primary Preview at the bottom (thumb-reachable). */
  .lt-ws__drawerfoot { flex-direction: column-reverse; align-items: stretch; }
  .lt-ws__drawerfoot .lt-ws__gen, .lt-ws__drawerfoot .lt-ws__btnt { width: 100%; }
  .lt-ws__pvactions { flex-direction: column; }
  .lt-ws__pvactions .lt-ws__gen, .lt-ws__pvactions .lt-ws__btnt { width: 100%; flex: none; }
  .lt-ws__dlgrid { grid-template-columns: 1fr; }
  .lt-ws__uploadjump { order: 2; }
  .lt-ws__dlgrid > .lt-ws__dl:not(.lt-ws__dl--primary) { order: 3; }
  .lt-ws__seg { display: flex; width: 100%; }
  .lt-ws__segbtn { flex: 1; padding: 9px 6px; }
  /* Shorten the count chip at mobile width via pure CSS (no JS width branch). */
  .lt-ws__u-full { display: none; }
  .lt-ws__u-abbr { display: inline; }
}
`;

/**
 * ★ NO ENTITLEMENT WRAPPER HERE (AUTH-GATE-MOVE-1). The gate moved INWARDS, onto
 * `WorksheetGradePanel` — the one control that reaches `/api/grade-worksheet`. Building a
 * worksheet and downloading it are free; marking it is Premium.
 *
 * TWO CLAIMS THAT STOOD IN THIS COMMENT WERE FALSE, and both were generating wrong
 * decisions, so they are corrected rather than deleted:
 *
 *   1. "Worksheet generation reaches `/api/grade-worksheet`." IT DOES NOT. This file
 *      imports no AI client at all — generation is pure client-side assembly over static
 *      bank data. The grading call is made by `WorksheetGradePanel` →
 *      `gradeWorksheetAndRecord` → `worksheetGradeService` → `aiClient.gradeWorksheet`.
 *      That false premise is what put a premium wall in front of the free half of the
 *      page and hid the generator from every signed-out student.
 *
 *   2. "Route-level gating is unavailable: `App.tsx` is frozen by two ops gates that
 *      assert zero diff against the PR base." NOT TRUE SINCE 2026-08-04. Both gates
 *      (`check_improve_overlay_additive_acceptance.mjs`,
 *      `quick_practice_overlay_additive_acceptance.mjs`) lifted the App.tsx ban in
 *      FORBID-4 and now assert the OPPOSITE — that App.tsx is absent from the guarded
 *      set. The protection was re-formed as GUARD 3 plus `App.routing.contract.test.tsx`,
 *      not removed.
 *
 * In-component gating is still the right call here, but now on its merits and not on a
 * constraint that no longer exists: the panel is one element inside this file, so the
 * gate sits on the exact control that spends, and the free half cannot be swept in.
 */
export default function WorksheetGenerator() {
  return <WorksheetGeneratorInner />;
}
