/* eslint-disable @typescript-eslint/no-explicit-any */
// src/pages/HighlyProbableQuestions.tsx

import { stripStepMarks } from "../lib/marks/objectiveSteps";
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  Navigate,
  useNavigate,
  useSearchParams,
  useLocation,
  useParams,
} from "react-router-dom";

import { EVIDENCE_BASE_YEARS } from "../config/evidenceBase";
import NcertHubLink from "../components/ncert/NcertHubLink";
import ParentReturnLink from "../components/parents/ParentReturnLink";
import { navigateToPractice } from "../navigation/practiceNavigation";
import { resolveCanonicalTopicKey, normalizeTopicSlug, getRuntimeTopicCandidates } from "../data/syllabus/topicAliasMap";
import {
  type HPQTopicBucket,
  type HPQQuestion,
  type HPQSubject,
  type HPQStream,
  type HPQTier,
  type HPQDifficulty,
  getHighlyProbableQuestions,
} from "../data/highlyProbableQuestions";

import SeoFaq from "../components/seo/SeoFaq";
import { importantQuestionsFaq } from "../components/seo/faqContent";
import { useCurrentURL } from "../utils/useCurrentURL";
import { buildTopicHubUrl } from "../utils/buildUrl";

import { QuestionVisualAid } from "../components/question/QuestionVisualAid";
import { MathText } from "../components/question/MathText";
import { StepsLockedNote, StepsLockedStyleInline } from "../components/practice/StepsLockedNote";
// LOW-END-1: maths on the first screen — KaTeX up front, never a plain-text stand-in.
import "../components/question/katexEager";
import { lazyWithRetry } from "../lib/lazyWithRetry";

import {
  fetchStepSolution,
  type StepSolutionResponse,
} from "../ai/aiClient";
import ReturnContextBar from "../components/ux/ReturnContextBar";
import { useIsDesktop } from "../hooks/useIsDesktop";
import { trackUxEvent } from "../services/uxTelemetry";
import { isPacksEntryEnabled, PacksEntry } from "../lib/packs/packEntryLazy";
import ExamPracticeStrip from "../components/seoPages/ExamPracticeStrip";
import { showPackLine } from "../components/limits/packLine";
import OffersBlock from "../components/packs/OffersBlock";
import OffersSummary from "../components/packs/OffersSummary";
import { BOARD_PASS_BENEFIT } from "../components/packs/offersCopy";
import { useKnownStatus, useOptionalUid } from "../components/packs/PackPromoCard";
import IqResultsButton from "../components/importantQuestions/IqResultsButton";

// BANK-LEAN-1 (H1) — the answer checker loads ON DEMAND. It mounts only when a student
// opens "Check my answer" on one card, yet its static import put the checker (and, via
// mistakeIntelligence, the question bank) in this page's first load. The JSX name stays
// `SolutionChecker` on purpose: SolutionChecker.entitlement.test.tsx enumerates every
// `<SolutionChecker` render site, and this is still one of them.
// ⚠ lazyWithRetry's URL retry needs a DEFAULT export and SolutionChecker has only a named
// one, so on Chromium/Firefox a failed chunk is rethrown after one short wait (the WebKit
// path re-calls this factory). Recorded as a follow-up; the checker file is out of scope.
const SolutionChecker = lazyWithRetry(() =>
  import("../components/question/SolutionChecker").then((m) => ({ default: m.SolutionChecker })),
);
// DIAGRAMS-1 PR-2a — solution figure drawn from the question's own numbers (lazy; null when unbound).
const SolutionFigure = lazyWithRetry(() => import("../diagrams/SolutionFigure"));

// ---------- Local types / helpers ----------

type StreamFilterKey = "all" | HPQStream;
type TierFilter = "all" | HPQTier;
type DifficultyFilter = "all" | HPQDifficulty;
type TopicFilter = "all" | string;
/** HUB-UX-1 — the topic list's entry for a `?topics=` chapter set from the Practice hub. */
const CHOSEN_TOPICS_VALUE = "__chosen_topics__";

const EXAM_TRENDS_PATH = "/exam-trends";

const tierMeta: Record<
  HPQTier,
  { label: string; emoji: string; blurb: string }
> = {
    "must-crack": {
      label: "Must-crack",
      emoji: "",
      blurb: "High-priority board-style stack. Start here first.",
    },
    "high-roi": {
      label: "High-ROI",
      emoji: "",
      blurb: "Strong revision value for the time you invest.",
    },
    "good-to-do": {
      label: "Good-to-do",
      emoji: "",
      blurb: "Useful once core topics are complete.",
    },
  };

// Decide bucket tier from bucket.defaultTier or first question with a tier
function getBucketTier(bucket: HPQTopicBucket): HPQTier {
  if (bucket.defaultTier) return bucket.defaultTier;
  for (const q of bucket.questions) {
    if (q.tier) return q.tier;
  }
  return "good-to-do";
}

function normaliseSubject(raw: string | null | undefined): HPQSubject {
  const val = (raw || "").toLowerCase();
  if (val === "science" || val === "sci") return "Science";
  return "Maths";
}

const COMPETENCY_TYPES = new Set(["CaseBased", "AssertionReason", "SourceBased"]);

function isCompetencyQuestion(q: HPQQuestion): boolean {
  return COMPETENCY_TYPES.has(q.type || "");
}

function getCompetencyLabel(q: HPQQuestion): string | undefined {
  if (q.type === "CaseBased") return "Case-based";
  if (q.type === "AssertionReason" || q.kind === "assertion-reason") {
    return "Assertion–Reason";
  }
  if (q.type === "SourceBased") return "Source-based";
  return undefined;
}

interface HpqOption {
  label: string;
  text: string;
}

function addHpqReturnContext(url: string, returnTo: string): string {
  const params = new URLSearchParams({
    source: "hpq",
    returnTo,
  });
  return `${url}${url.includes("?") ? "&" : "?"}${params.toString()}`;
}


function topicMatchTokens(rawTopic: string): Set<string> {
  const tokens = [
    rawTopic,
    normalizeTopicSlug(rawTopic),
    resolveCanonicalTopicKey(rawTopic),
    ...getRuntimeTopicCandidates(rawTopic),
  ];
  const out = new Set<string>();
  tokens.forEach((token) => {
    const trimmed = String(token || "").trim();
    if (!trimmed) return;
    out.add(trimmed.toLowerCase());
    out.add(normalizeTopicSlug(trimmed).toLowerCase());
    out.add(resolveCanonicalTopicKey(trimmed).toLowerCase());
  });
  return out;
}

function topicsMatch(left: string, right: string): boolean {
  const leftTokens = topicMatchTokens(left);
  const rightTokens = topicMatchTokens(right);
  for (const token of leftTokens) {
    if (rightTokens.has(token)) return true;
  }
  return false;
}

function resolveTopicFilterValue(
  rawTopic: string | null | undefined,
  topicOptions: string[],
): TopicFilter {
  const trimmed = String(rawTopic || "").trim();
  if (!trimmed) return "all";
  const exact = topicOptions.find((topic) => topic.toLowerCase() === trimmed.toLowerCase());
  if (exact) return exact;
  const matched = topicOptions.find((topic) => topicsMatch(trimmed, topic));
  return matched || trimmed;
}

function getQuestionOptions(q: HPQQuestion): HpqOption[] {
  const arOptions = (q as any).aROptions;
  if (Array.isArray(arOptions) && arOptions.length > 0) {
    return arOptions
      .filter((opt) => opt && (opt.label || opt.text))
      .map((opt, index) => ({
        label: String(opt.label || String.fromCharCode(65 + index)).trim(),
        text: String(opt.text || "").trim(),
      }));
  }

  const options = (q as any).options;
  if (Array.isArray(options) && options.length > 0) {
    return options
      .filter((opt) => opt != null && String(opt).trim().length > 0)
      .map((opt, index) => ({
        label: String.fromCharCode(65 + index),
        text: String(opt).trim(),
      }));
  }

  return [];
}

function getCorrectOptionLabel(q: HPQQuestion, options: HpqOption[]): string | undefined {
  const explicit = String((q as any).correctOption || "").trim();
  if (explicit) return explicit.toUpperCase();

  const answer = String(q.answer || q.finalAnswer || "").trim();
  if (!answer) return undefined;

  const exactLabel = options.find((opt) => answer.toUpperCase() === opt.label.toUpperCase());
  if (exactLabel) return exactLabel.label;

  const exactText = options.find((opt) => answer.toLowerCase() === opt.text.toLowerCase());
  if (exactText) return exactText.label;

  const containedText = options.find((opt) => {
    const optionText = opt.text.toLowerCase();
    const answerText = answer.toLowerCase();
    return answerText.includes(optionText) || optionText.includes(answerText);
  });
  return containedText?.label;
}

function extractAnswerOnlyOptionLetter(raw: unknown): string | undefined {
  const value = String(raw || "")
    .replace(/[`*_]/g, "")
    .trim();
  if (!value) return undefined;

  const match = value.match(
    /^(?:(?:the\s+)?correct\s+)?(?:ans(?:wer)?\s*(?:is|:|-)?\s*)?(?:option\s*)?[\(\[]?\s*([A-Z])\s*[\)\].:]?$/i
  );
  return match?.[1]?.toUpperCase();
}

function getCorrectOptionLetterCandidates(
  q: HPQQuestion,
  correctOptionLabel: string | undefined
): Set<string> {
  const candidates = new Set<string>();
  [
    correctOptionLabel,
    (q as any).correctOption,
    q.answer,
    q.finalAnswer,
  ].forEach((value) => {
    const letter = extractAnswerOnlyOptionLetter(value);
    if (letter) candidates.add(letter);
  });
  return candidates;
}

function isGenericAnswerStepLabel(raw: unknown): boolean {
  const label = String(raw || "").trim().toLowerCase();
  return (
    label.length === 0 ||
    label === "answer" ||
    label === "correct answer" ||
    label === "correct option" ||
    label === "final answer" ||
    /^step\s+\d+$/.test(label)
  );
}

function isDuplicateObjectiveAnswerStep(
  step: StepSolutionResponse["steps"][number],
  correctLetters: Set<string>
): boolean {
  if (correctLetters.size === 0) return false;

  const workingLetter = extractAnswerOnlyOptionLetter(step.working);
  const descriptionLetter = extractAnswerOnlyOptionLetter(step.description);

  if (workingLetter && correctLetters.has(workingLetter)) {
    return (
      isGenericAnswerStepLabel(step.description) ||
      descriptionLetter === workingLetter
    );
  }

  if (descriptionLetter && correctLetters.has(descriptionLetter)) {
    const working = String(step.working || "").trim();
    return !working || extractAnswerOnlyOptionLetter(working) === descriptionLetter;
  }

  return false;
}

function getVisibleSolutionSteps(
  solution: StepSolutionResponse | undefined,
  q: HPQQuestion,
  correctOptionLabel: string | undefined,
  isObjective: boolean
): StepSolutionResponse["steps"] {
  if (!solution) return [];
  if (!isObjective) return solution.steps;

  const correctLetters = getCorrectOptionLetterCandidates(q, correctOptionLabel);
  return solution.steps.filter(
    (step) => !isDuplicateObjectiveAnswerStep(step, correctLetters)
  );
}

function isObjectiveQuestion(q: HPQQuestion, options: HpqOption[]): boolean {
  return (
    options.length > 0 ||
    q.section === "A" ||
    q.marks === 1 ||
    q.type === "MCQ" ||
    q.type === "AssertionReason" ||
    q.kind === "assertion-reason"
  );
}

function getSolutionUnavailableCopy(isObjective: boolean): string {
  return isObjective
    ? "Solution logic is unavailable right now. Try the correct answer feedback or revise this topic."
    : "Step solution is unavailable right now. Try Check my answer or Revise topic.";
}

/**
 * BUGFIX-1 (B2). A `SignInAgainError` (ai/paidCallHeaders.ts) carries student-facing
 * copy asking the student to sign in again, so it is shown; every other error keeps
 * `getSolutionUnavailableCopy`. Detected by NAME, never `instanceof` (a mocked or
 * duplicated module breaks class identity; `name` survives it).
 */
function signInAgainMessage(err: unknown): string | null {
  const e = err as { name?: unknown; message?: unknown } | null;
  return e && e.name === "SignInAgainError" && typeof e.message === "string" && e.message
    ? e.message
    : null;
}

/** A failed step-solution load. `signInMessage` is set only for a SignInAgainError. */
type SolutionLoadError = { signInMessage: string | null };

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        flexWrap: "wrap",
      }}
    >
      <span
        style={{
          minWidth: 110,
          fontSize: "0.74rem",
          fontWeight: 800,
          color: "hsl(220, 15%, 42%)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
        }}
      >
        {label}
      </span>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {children}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        borderRadius: 999,
        padding: "5px 11px",
        border: active
          ? "1px solid hsl(152, 55%, 45%)"
          : "1px solid hsl(220, 18%, 90%)",
        background: active ? "hsl(152, 55%, 95%)" : "#ffffff",
        color: active ? "hsl(152, 55%, 28%)" : "hsl(220, 15%, 42%)",
        fontSize: "0.76rem",
        fontWeight: active ? 700 : 600,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

type CompetencyFilter = "all" | "competency";

// ---------- Component ----------

/** BANK-LEAN-1 (H3) — the ONE grade this page serves. */
const HPQ_CANONICAL_GRADE = "10";

/** The canonical path for a subject: `/highly-probable/10/Maths` or `/highly-probable/10/Science`. */
function hpqCanonicalPath(subject: HPQSubject): string {
  return `/highly-probable/${HPQ_CANONICAL_GRADE}/${subject}`;
}

/**
 * IQ-PACKS-1 (owner, 2 Nov 2026) - the Important Questions page sells too: the SAME buying block the results show (OffersBlock). A
 * signed-out visitor (the ad traffic) and a KNOWN non-paid student see the Board Pass card and the pack rows; paid Premium sees the pack
 * rows only (Premium can buy packs); while the record is not yet known nothing shows (no flash for a paid student). Packs switch off ->
 * nothing. The chapter row follows the topic filter, when one is chosen.
 *
 * PRICING-DEDUPE-1 - REVERSES IQ-PACKS-1's "twice (under the intro, and at the end of the list)", per the owner's ruling of 6 Nov 2026:
 * ONE block, at the END of the list only, collapsed to a summary row (OffersSummary) whose Pay button stays one tap away; opening it
 * shows this same OffersBlock unchanged. The top mount (surface "important-qs") is gone; "important-qs-end" stays.
 */
function ImportantQsOffers({ subject, topic }: { subject: HPQSubject; topic: string }) {
  const uid = useOptionalUid();
  const [status, known] = useKnownStatus(uid);
  if (!isPacksEntryEnabled()) return null;
  const nonPaid = showPackLine(status, known);
  if (uid && !known) return null;
  const chapterSlug = topic !== "all" ? resolveCanonicalTopicKey(topic) : null;
  const showCard = !uid || nonPaid;
  const surface = "important-qs-end";
  return (
    <OffersSummary surface={surface} showCard={showCard}>
      <OffersBlock
        surface={surface}
        ctx={{ kind: "important-qs", subject: subject === "Science" ? "science" : "maths", chapterSlug, chapterName: topic !== "all" ? topic : null }}
        uid={uid}
        showCard={showCard}
        showPacks
        benefit={BOARD_PASS_BENEFIT["important-qs"]}
      />
    </OffersSummary>
  );
}

/**
 * SEO-SELL-2 - the subject CBQ Pack card (+ Board Pass link) and the "Exam practice" link strip at the end of the Important Questions page.
 * The card is for the SIGNED-OUT visitor only (the search / ad traffic): a signed-in student already gets ImportantQsOffers above, and nothing
 * about their page changes. Flag off: no card (PacksEntry); the strip (plain links) stays.
 */
function SeoSellHpqEnd({ subject }: { subject: HPQSubject }) {
  const uid = useOptionalUid();
  return (
    <>
      {uid ? null : <PacksEntry kind="cbq-card" subject={subject} surface="hpq" boardPass />}
      <ExamPracticeStrip />
    </>
  );
}

const HighlyProbableQuestionsPage: React.FC = () => {
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const [searchParams, setSearchParams] = useSearchParams();
  const { grade: gradeParam, subject } = useParams<"grade" | "subject">();

  // Read grade and subject from path; fall back to query params for backward compatibility.
  const grade = gradeParam || searchParams.get("grade") || "10";
  const subjectParam = subject || searchParams.get("subject");
  const subjectKey: HPQSubject = normaliseSubject(subjectParam);

  // Capture current URL for back-navigation state.
  const currentURL = useCurrentURL();

  // HUB-UX-1 — the Practice hub's step 1 travels here: `?stream=` (a Science stream) and `?topics=`
  // (a multi-chapter choice, comma-separated slugs). `?topic=` (one chapter) was already read below.
  const streamParam = searchParams.get("stream");
  const initialStream: StreamFilterKey =
    subjectKey === "Science" && (streamParam === "Physics" || streamParam === "Chemistry" || streamParam === "Biology")
      ? streamParam
      : "all";
  const topicsParam = searchParams.get("topics");
  const chosenTopics = useMemo(
    () =>
      (topicsParam ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0),
    [topicsParam],
  );

  // State for stream, tier, difficulty filters
  const [activeStream, setActiveStream] = useState<StreamFilterKey>(initialStream);
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [difficultyFilter, setDifficultyFilter] =
    useState<DifficultyFilter>("all");
  // A stream that arrived from the hub is a live filter: show the filter panel so it is visible.
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(initialStream !== "all");
  const [competencyFilter, setCompetencyFilter] = useState<CompetencyFilter>("all");

  // Topic filter (dropdown + deep-link from Trends)
  const topicParam = searchParams.get("topic");
  const initialTopic: TopicFilter = (topicParam as TopicFilter) || "all";
  const [topicFilter, setTopicFilter] = useState<TopicFilter>(initialTopic);

  // Per-chapter expand/collapse state: topic -> expanded?
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(
    {}
  );
  const [answerCheckOpen, setAnswerCheckOpen] = useState<Record<string, boolean>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  // PRACTICE-HONESTY-1 — steps/logic unlock after an ATTEMPT on that question: an option
  // pick (`selectedOptions`) or a written answer the checker actually marked
  // (`checkedAnswers`, set from SolutionChecker's onResult). "Show all solutions" at the end
  // of the list unlocks every row at once (`allSolutionsUnlocked`).
  const [checkedAnswers, setCheckedAnswers] = useState<Record<string, boolean>>({});
  // IQ-RESULTS-1 - "My results": a signed-in (cloud) student's checks are kept (see persistIqResult).
  const iqUid = useOptionalUid();
  const [iqResultsKey, setIqResultsKey] = useState(0);
  const [allSolutionsUnlocked, setAllSolutionsUnlocked] = useState<boolean>(false);
  const previousSubjectKeyRef = useRef(subjectKey);

  // If the route subject changes (Maths <-> Science), React Router may reuse the
  // same component instance. Reset local UI state here to prevent filter/state
  // leakage across subjects.
  useEffect(() => {
    if (previousSubjectKeyRef.current === subjectKey) return;
    previousSubjectKeyRef.current = subjectKey;
    setActiveStream("all");
    setTierFilter("all");
    setDifficultyFilter("all");
    setShowAdvancedFilters(false);
    setCompetencyFilter("all");
    setExpandedTopics({});
    setTopicFilter("all");
    setSolutionData({});
    setSolutionLoading({});
    setSolutionError({});
    setSolutionOpen({});
    setAnswerCheckOpen({});
    setSelectedOptions({});
    setCheckedAnswers({});
    setAllSolutionsUnlocked(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectKey]);

  const [solutionData, setSolutionData] = useState<Record<string, StepSolutionResponse>>({});
  const [solutionLoading, setSolutionLoading] = useState<Record<string, boolean>>({});
  const [solutionError, setSolutionError] = useState<Record<string, SolutionLoadError | undefined>>({});
  const [solutionOpen, setSolutionOpen] = useState<Record<string, "solve" | "explain" | undefined>>({});

  // Subject-level buckets (Maths vs Science) using engine helper
  const subjectBuckets = useMemo(
    () =>
      getHighlyProbableQuestions(subjectKey).filter(
        (bucket) => (bucket.subject ?? subjectKey) === subjectKey
      ),
    [subjectKey]
  );

  // IQ-RESULTS-1 - this page's questions (id -> text): "My results" names an older check's question.
  // IQ-RESULTS-2 - and the chapter it is listed under, so an older check joins its chapter's summary.
  const iqPageQuestions = useMemo(
    () =>
      subjectBuckets.flatMap((b) =>
        b.questions.map((q) => ({ id: String(q.id), text: String(q.question ?? ""), topic: String(b.topic ?? "") })),
      ),
    [subjectBuckets],
  );

  // Topic options for dropdown (for current subject)
  const topicOptions = useMemo(
    () =>
      Array.from(new Set(subjectBuckets.map((b) => b.topic))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [subjectBuckets]
  );

  // HUB-UX-1 — the chapter names a `?topics=` set resolved to (what the page shows as its scope).
  const chosenTopicNames = useMemo(
    () => (chosenTopics.length > 0 ? topicOptions.filter((o) => chosenTopics.some((t) => topicsMatch(t, o))) : []),
    [chosenTopics, topicOptions],
  );
  const chosenSetActive = chosenTopicNames.length > 0;

  const resolvedTopicFilter = useMemo(
    () => resolveTopicFilterValue(topicParam, topicOptions),
    [topicParam, topicOptions]
  );

  useEffect(() => {
    setTopicFilter(resolvedTopicFilter);
  }, [resolvedTopicFilter]);

  // NEW: derive "current topic" & its bucket for stats snippet
  const currentTopicKey: string | undefined =
    (topicFilter !== "all" ? topicFilter : topicParam) || undefined;

  // Handlers

  const handleSubjectToggle = (next: HPQSubject) => {
    setActiveStream("all");
    setTierFilter("all");
    setDifficultyFilter("all");
    setCompetencyFilter("all");
    setExpandedTopics({});
    setAnswerCheckOpen({});
    setSelectedOptions({});
    setTopicFilter("all");
    setSearchParams(new URLSearchParams());

    navigate(`/highly-probable/${grade}/${next}`, {
      state: { back: currentURL, backLabel: "Back to Question Patterns" },
      replace: true,
    });
  };

  const handleStreamToggle = (next: StreamFilterKey) => {
    setActiveStream(next);
  };

  const handleOpenTopicHubFromBucket = (bucket: HPQTopicBucket) => {
    trackUxEvent("hpq_open_topic_hub", "hpq", {
      topic: bucket.topic,
      subject: subjectKey,
    });
    const topicHubUrl = addHpqReturnContext(
      buildTopicHubUrl(grade, subjectKey, bucket.topic),
      currentURL
    );
    navigate(
      topicHubUrl,
      {
        state: {
          back: currentURL,
          backLabel: "Back to Question Patterns",
        },
      }
    );
  };

  const handleToggleAnswerCheck = (qId: string) => {
    const shouldOpen = !answerCheckOpen[qId];
    setAnswerCheckOpen((prev) => ({
      ...prev,
      [qId]: shouldOpen,
    }));
    if (shouldOpen) {
      setSolutionOpen((prev) => ({
        ...prev,
        [qId]: undefined,
      }));
    }
  };

  const handleInlineSolution = async (
    bucket: HPQTopicBucket,
    q: HPQQuestion,
    mode: "solve" | "explain"
  ) => {
    const qId = q.id;
    const currentMode = solutionOpen[qId];
    if (currentMode === mode) {
      setSolutionOpen((prev) => ({ ...prev, [qId]: undefined }));
      return;
    }
    setSolutionOpen((prev) => ({ ...prev, [qId]: mode }));
    setAnswerCheckOpen((prev) => (
      prev[qId] ? { ...prev, [qId]: false } : prev
    ));

    if (solutionData[qId]) return;

    setSolutionLoading((prev) => ({ ...prev, [qId]: true }));
    setSolutionError((prev) => ({ ...prev, [qId]: undefined }));
    try {
      const result = await fetchStepSolution({
        subject: subjectKey,
        topic: bucket.topic,
        question: q.question,
        marks: q.marks || 1,
        type: q.type,
        section: q.section,
        answer: q.answer,
        explanation: q.explanation,
        solutionSteps: q.solutionSteps?.length ? q.solutionSteps : undefined,
        finalAnswer: q.finalAnswer || undefined,
      });
      setSolutionData((prev) => ({ ...prev, [qId]: result }));
    } catch (err: any) {
      console.warn("HPQ step solution unavailable", err);
      setSolutionError((prev) => ({
        ...prev,
        [qId]: { signInMessage: signInAgainMessage(err) },
      }));
    } finally {
      setSolutionLoading((prev) => ({ ...prev, [qId]: false }));
    }
  };

  const handleMoreLikeThisPractice = (bucket: HPQTopicBucket, q: HPQQuestion) => {
    trackUxEvent("hpq_open_practice", "hpq", {
      topic: bucket.topic,
      subject: subjectKey,
      questionId: q.id,
      subtopic: q.subtopic,
    });
    const topicKey = bucket.topic;
    const topicName = bucket.topic;
    const backPath = currentURL;
    const recommendedCount = 10;

    navigateToPractice(navigate, {
      grade,
      subject: subjectKey as any,
      topicKey,
      topicName,
      backPath,
      backLabel: "Back to Question Patterns",
      // QP-CONCEPT-1: the concept travels as the hint; Practice serves the chapter's rows on it first.
      // No `focusBankIds`: an HPQ id (`ple-hpq-*`, `rn-hpq-*`, ...) is not a bank id and there is no
      // HPQ-to-bank id mapping, so the focus matched nothing (0/126) and only added noise to the URL.
      subtopicHint: q.subtopic || q.concept || bucket.topic,
      recommendedCount,
      difficultyPreset: "All",
      source: "hpq_similar",
    });
  };

  // Clear all filters helper
  const handleClearAllFilters = () => {
    setTierFilter("all");
    setDifficultyFilter("all");
    setCompetencyFilter("all");
    setActiveStream("all");
    setTopicFilter("all");
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete("topic");
    nextParams.delete("topics");
    nextParams.delete("stream");
    setSearchParams(nextParams);
  };

  // Core filtered data
  const filteredBuckets: HPQTopicBucket[] = useMemo(() => {
    let buckets = subjectBuckets;

    if (topicFilter !== "all") {
      buckets = buckets.filter((bucket) => topicsMatch(topicFilter, bucket.topic));
    } else if (chosenTopics.length > 0) {
      // HUB-UX-1 — the chapters chosen in the hub's "Multiple topics" step.
      buckets = buckets.filter((bucket) => chosenTopics.some((t) => topicsMatch(t, bucket.topic)));
    }

    // Stream filter - only for Science
    if (subjectKey === "Science" && activeStream !== "all") {
      buckets = buckets.filter((bucket) => {
        if (bucket.stream && bucket.stream !== "General") {
          return bucket.stream === activeStream;
        }
        // fallback: check question-level stream
        return bucket.questions.some((q) => {
          if (!q.stream || q.stream === "General") {
            return activeStream === "General";
          }
          return q.stream === activeStream;
        });
      });
    }

    // Tier filter
    if (tierFilter !== "all") {
      buckets = buckets.filter((bucket) => getBucketTier(bucket) === tierFilter);
    }

    // Difficulty filter - keep only questions of that difficulty
    if (difficultyFilter !== "all") {
      buckets = buckets
        .map((bucket) => ({
          ...bucket,
          questions: bucket.questions.filter(
            (q) => q.difficulty === difficultyFilter
          ),
        }))
        .filter((bucket) => bucket.questions.length > 0);
    }

    if (competencyFilter === "competency") {
      buckets = buckets
        .map((bucket) => ({
          ...bucket,
          questions: bucket.questions.filter(isCompetencyQuestion),
        }))
        .filter((bucket) => bucket.questions.length > 0);
    }

    return buckets;
  }, [
    subjectBuckets,
    subjectKey,
    activeStream,
    tierFilter,
    difficultyFilter,
    competencyFilter,
    topicFilter,
    chosenTopics,
  ]);


  // Keep expandedTopics in sync with filtered buckets:
  // - When a specific topic is chosen, expand that chapter by default.
  // - When showing all topics, keep prior expand state but default-open the first card.
  useEffect(() => {
    setExpandedTopics((prev) => {
      const next: Record<string, boolean> = {};
      filteredBuckets.forEach((bucket, index) => {
        const key = bucket.topic;
        if (topicFilter !== "all") {
          next[key] = true;
        } else {
          next[key] = prev[key] ?? index === 0;
        }
      });
      return next;
    });
  }, [filteredBuckets, topicFilter]);
  // ---------- Render helpers ----------

  const renderQuestionMetaChips = (q: HPQQuestion) => {
    const chips: React.ReactNode[] = [];
    const competencyLabel = getCompetencyLabel(q);

    if (q.section) {
      chips.push(
        <span
          key="sec"
          style={{
            borderRadius: 999,
            padding: "3px 8px",
            backgroundColor: "hsl(210, 33%, 96%)",
            border: "1px solid hsl(220, 18%, 90%)",
            fontSize: "0.7rem",
            color: "hsl(220, 15%, 42%)",
            fontWeight: 700,
          }}
        >
          Section {q.section}
        </span>
      );
    }

    if (typeof q.marks === "number") {
      chips.push(
        <span
          key="marks"
          style={{
            borderRadius: 999,
            padding: "3px 8px",
            backgroundColor: "hsl(215, 75%, 95%)",
            border: "1px solid hsl(215, 65%, 84%)",
            fontSize: "0.7rem",
            color: "hsl(215, 65%, 32%)",
            fontWeight: 700,
          }}
        >
          {q.marks} mark{q.marks === 1 ? "" : "s"}
        </span>
      );
    }

    if (competencyLabel) {
      chips.push(
        <span
          key="competency"
          style={{
            borderRadius: 999,
            padding: "3px 8px",
            backgroundColor: "hsl(43, 90%, 94%)",
            border: "1px solid hsl(38, 75%, 78%)",
            fontSize: "0.7rem",
            color: "hsl(35, 80%, 28%)",
            fontWeight: 700,
          }}
        >
          {competencyLabel}
        </span>
      );
    }

    return (
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          marginBottom: 4,
        }}
      >
        {chips}
      </div>
    );
  };

  // ---------- JSX ----------

  return (
    <div
      className="lt-hpq-page"
      style={{
        "--bg": "hsl(210, 40%, 98%)",
        "--bg-card": "#ffffff",
        "--bg-card-border": "hsl(220, 18%, 90%)",
        "--text": "hsl(220, 25%, 12%)",
        "--text-muted": "hsl(220, 15%, 42%)",
        minHeight: isDesktop ? "100%" : "100vh",
        background: isDesktop ? "transparent" : "hsl(210, 40%, 98%)",
        color: "hsl(220, 25%, 12%)",
        paddingBottom: isDesktop ? "48px" : "80px",
      } as React.CSSProperties}
    >
      {/* HPQ-CLS-1: the locked-steps and "Show all solutions" rules in the prerendered body (no late stylesheet, no shift). */}
      <StepsLockedStyleInline />
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: isDesktop
            ? "28px clamp(20px, 4vw, 32px) 56px"
            : "24px clamp(16px, 4vw, 32px) 48px",
        }}
      >
        <ParentReturnLink />
        {isDesktop ? (
          <div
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
            {/* NAV-FIX-1: the page-level back button is gone — the NAV-1 header row owns Back. */}
            <span style={{ fontWeight: 700, color: "hsl(220, 25%, 12%)" }}>
              Important Questions
            </span>
            <span>Class {grade} - {subjectKey}</span>
          </div>
        ) : (
          /* SEVER PR: JourneyStrip removed — it linked to the retired old /trends
             ("guide-the-student" journey is retired; the product is intent-first).
             ReturnContextBar's quick-links already point to live surfaces. */
          <ReturnContextBar
            currentLabel="Question Patterns"
            quickLinks={[
              { label: "Trends", to: EXAM_TRENDS_PATH },
              { label: "Chapter Hub", to: addHpqReturnContext(buildTopicHubUrl(grade, subjectKey, currentTopicKey && currentTopicKey !== "all" ? currentTopicKey : ""), currentURL) },
              { label: "Practice", to: `/practice/${grade}/${subjectKey}${currentTopicKey && currentTopicKey !== "all" ? `?topic=${encodeURIComponent(currentTopicKey)}` : ""}` },
            ]}
          />
        )}

        {/* Hero: HPQ hub */}
        <section
          style={{
            borderRadius: 14,
            padding: "24px",
            background: "#ffffff",
            color: "hsl(220, 25%, 12%)",
            border: "1px solid hsl(220, 18%, 90%)",
            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "stretch",
            justifyContent: "space-between",
            gap: 24,
          }}
        >
          <div style={{ flex: "1 1 560px", maxWidth: 720, containerType: "inline-size" }}>
            <div
            style={{
              fontSize: "0.7rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "hsl(152, 55%, 32%)",
              fontWeight: 800,
              marginBottom: 8,
            }}
            >
              Class {grade} · {subjectKey} · Important Questions
            </div>
            <h1
            style={{
              fontFamily: "var(--font-display)",
              // IMPQ-PAGE-1: the H1 is now the full search phrase, so it scales with the HERO
              // COLUMN (container units, not the viewport: below desktop the app is a narrow
              // column even on a tablet) — 1.5rem (three lines) on phones, 2.1rem on desktop.
              fontSize: "clamp(1.5rem, 8.5cqi, 2.1rem)",
              lineHeight: 1.15,
              fontWeight: 600,
              letterSpacing: "-0.01em",
              marginBottom: 10,
            }}
          >
              {/* IMPQ-PAGE-1 (owner ruling 23 Oct 2026): the H1 matches the search title. */}
              Class {grade} {subjectKey} Important Questions for 2027 Boards
            </h1>
            {/* IQ-RESULTS-1 - "My results · N": this student's saved answer checks (signed-in only). Right under the
                title, so a phone shows it without scrolling. */}
            <IqResultsButton
              uid={iqUid}
              subjectLabel={subjectKey}
              questions={iqPageQuestions}
              practiceHistoryHref={`/practice/${grade}/${subjectKey}?history=1`}
              refreshKey={iqResultsKey}
            />
            <p
            style={{
              fontSize: "0.95rem",
              lineHeight: 1.6,
              color: "hsl(220, 15%, 42%)",
              maxWidth: 760,
              margin: "0 0 6px",
            }}
          >
              {/* IMPQ-PAGE-1 (controller ruling 23 Oct 2026): the intro says what the page
                  offers and carries NO source claim. It used to name the paper corpus as its
                  source, which repeated the honesty line's figure and hinted these were
                  past-paper questions; they are LazyTopper-written, chosen by our model. The
                  one evidence-base figure is the honesty line below, which reads the
                  authoritative constant ([FU-EVIDENCE-BASE-CLAIM-INCONSISTENT]). */}
              Chapter-wise board-pattern questions to practise for the 2027 boards. Pick a chapter, try each question first, then check your answer against its step-wise solution.
            </p>
            <div
              style={{
                fontSize: "0.76rem",
                color: "hsl(220, 15%, 42%)",
                lineHeight: 1.45,
              }}
            >
              {/* IMPQ-PAGE-1 (owner ruling 23 Oct 2026): ONE honesty line — what chose these
                  questions, and that it is a guide, never the paper. Replaces the earlier
                  "not predictions of the exact 2027 paper" line rather than stacking a second. */}
              Chosen by our prediction model from {EVIDENCE_BASE_YEARS} years of CBSE paper trends and the{" "}
              <span style={{ whiteSpace: "nowrap" }}>2026-27</span> syllabus. A strong guide, not the actual paper.
            </div>
            {/* NCERT-HUB-1 — the chapter's NCERT Hub card when a chapter is in scope, else the subject's hub. */}
            <NcertHubLink subject={subjectKey} topic={topicParam} />
            {topicFilter !== "all" || chosenSetActive ? (
              <div
                data-testid="hpq-scoped-topic"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  marginTop: 12,
                  borderRadius: 999,
                  padding: "6px 12px",
                  background: "hsl(152, 55%, 95%)",
                  border: "1px solid hsl(152, 45%, 78%)",
                  color: "hsl(152, 60%, 28%)",
                  fontSize: "0.78rem",
                  fontWeight: 800,
                }}
              >
                {topicFilter !== "all" ? `Scoped topic: ${topicFilter}` : `Scoped topics: ${chosenTopicNames.join(" + ")}`}
              </div>
            ) : null}
          </div>

          {/* Subject + stream toggles */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: 12,
              flex: "1 1 260px",
            }}
          >
            {/* Subject toggle pill */}
            <div
              style={{
                alignSelf: "flex-end",
                borderRadius: 999,
                padding: 4,
                background: "hsl(210, 33%, 96%)",
                border: "1px solid hsl(220, 18%, 90%)",
                display: "inline-flex",
                gap: 4,
              }}
            >
              {(["Maths", "Science"] as HPQSubject[]).map((subj) => {
                const active = subj === subjectKey;
                return (
                  <button
                    key={subj}
                    aria-pressed={active}
                    onClick={() => handleSubjectToggle(subj)}
                    style={{
                      padding: "6px 16px",
                      borderRadius: 999,
                      border: "none",
                      fontSize: "0.8rem",
                      fontWeight: active ? 800 : 600,
                      cursor: "pointer",
                      background: active ? "hsl(152, 60%, 28%)" : "transparent",
                      color: active ? "#ffffff" : "hsl(220, 15%, 42%)",
                      boxShadow: active
                        ? "0 8px 18px rgba(22, 163, 74, 0.22)"
                        : "none",
                      transition: "all 0.15s ease-out",
                    }}
                  >
                    {subj}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* PRICING-DEDUPE-1 (owner, 6 Nov 2026): the top buying block is gone - the one block is at the end of the list. */}

        {/* Topic dropdown row (under hero) */}
        <section
          style={{
            marginTop: 18,
            marginBottom: 16,
            borderRadius: 14,
            padding: 18,
            background: "#ffffff",
            border: "1px solid hsl(220, 18%, 90%)",
            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 16,
              alignItems: "flex-end",
              flexWrap: "wrap",
            }}
          >
            <div style={{ flex: 1, minWidth: 260 }}>
              <h2
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.25rem",
                  fontWeight: 600,
                  color: "hsl(220, 25%, 12%)",
                  letterSpacing: "-0.01em",
                  marginBottom: 4,
                }}
              >
                Question stacks
              </h2>
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "hsl(220, 15%, 42%)",
                  lineHeight: 1.55,
                }}
              >
                {topicFilter !== "all"
                  ? `Showing important questions for ${topicFilter}.`
                  : chosenSetActive
                    ? `Showing important questions for ${chosenTopicNames.join(" + ")}.`
                    : "Showing all important questions across all topics."}
              </p>
            </div>

            <div style={{ minWidth: 260, display: "flex", flexDirection: "column", gap: 8 }}>
              <button
                type="button"
                onClick={() => setShowAdvancedFilters((prev) => !prev)}
                style={{
                  alignSelf: "flex-start",
                  borderRadius: 999,
                  padding: "6px 12px",
                  border: "1px solid hsl(220, 18%, 90%)",
                  background: showAdvancedFilters ? "hsl(152, 55%, 95%)" : "#ffffff",
                  color: showAdvancedFilters ? "hsl(152, 55%, 28%)" : "hsl(220, 25%, 12%)",
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                {showAdvancedFilters ? "Hide filters" : "Refine predictions"}
              </button>
              <label
                htmlFor="hpq-topic-filter"
                style={{
                  display: "block",
                  fontSize: "0.78rem",
                  color: "hsl(220, 15%, 42%)",
                  marginBottom: 4,
                  fontWeight: 700,
                }}
              >
                Topic:
              </label>
              <select
                id="hpq-topic-filter"
                value={topicFilter === "all" && chosenSetActive ? CHOSEN_TOPICS_VALUE : topicFilter}
                onChange={(e) => {
                  if (e.target.value === CHOSEN_TOPICS_VALUE) return;
                  const next = e.target.value as TopicFilter;
                  setTopicFilter(next);
                  const nextParams = new URLSearchParams(
                    searchParams.toString()
                  );
                  // Any pick in this list replaces the hub's chapter set (HUB-UX-1).
                  nextParams.delete("topics");
                  if (next === "all") nextParams.delete("topic");
                  else nextParams.set("topic", next);
                  setSearchParams(nextParams);
                }}
                style={{
                  width: "100%",
                  borderRadius: 10,
                  border: "1px solid hsl(220, 18%, 90%)",
                  padding: "8px 14px",
                  fontSize: "0.85rem",
                  outline: "none",
                  backgroundColor: "#ffffff",
                  color: "hsl(220, 25%, 12%)",
                  boxShadow: "none",
                  margin: 0,
                }}
              >
                {topicFilter === "all" && chosenSetActive ? (
                  <option value={CHOSEN_TOPICS_VALUE}>Your chapters ({chosenTopicNames.length})</option>
                ) : null}
                <option value="all">All topics</option>
                {topicFilter !== "all" && !topicOptions.includes(topicFilter) ? (
                  <option value={topicFilter}>{topicFilter}</option>
                ) : null}
                {topicOptions.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {showAdvancedFilters && (
            <div
              style={{
                marginTop: 14,
                paddingTop: 14,
                borderTop: "1px solid hsl(220, 18%, 90%)",
                display: "grid",
                gap: 10,
              }}
            >
              <FilterRow label="Priority">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "must-crack", label: "Must-crack" },
                    { id: "high-roi", label: "High-ROI" },
                    { id: "good-to-do", label: "Good-to-do" },
                  ] as { id: TierFilter; label: string }[]
                ).map((item) => {
                  const active = tierFilter === item.id;
                  return (
                    <FilterChip
                      key={item.id}
                      active={active}
                      onClick={() => setTierFilter(item.id)}
                    >
                      {item.label}
                    </FilterChip>
                  );
                })}
              </FilterRow>

              <FilterRow label="Focus">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "competency", label: "Competency-heavy" },
                  ] as { id: CompetencyFilter; label: string }[]
                ).map((item) => {
                  const active = competencyFilter === item.id;
                  return (
                    <FilterChip
                      key={item.id}
                      active={active}
                      onClick={() => setCompetencyFilter(item.id)}
                    >
                      {item.label}
                    </FilterChip>
                  );
                })}
              </FilterRow>

              <FilterRow label="Difficulty">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "Easy", label: "Easy" },
                    { id: "Medium", label: "Medium" },
                    { id: "Hard", label: "Hard" },
                  ] as { id: DifficultyFilter; label: string }[]
                ).map((item) => {
                  const active = difficultyFilter === item.id;
                  return (
                    <FilterChip
                      key={item.id}
                      active={active}
                      onClick={() => setDifficultyFilter(item.id)}
                    >
                      {item.label}
                    </FilterChip>
                  );
                })}
              </FilterRow>

              {subjectKey === "Science" && (
                <FilterRow label="Science stream">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "Physics", label: "Physics" },
                      { id: "Chemistry", label: "Chemistry" },
                      { id: "Biology", label: "Biology" },
                    ] as { id: StreamFilterKey; label: string }[]
                  ).map((stream) => {
                    const active = activeStream === stream.id;
                    return (
                      <FilterChip
                        key={stream.id}
                        active={active}
                        onClick={() => handleStreamToggle(stream.id)}
                      >
                        {stream.label}
                      </FilterChip>
                    );
                  })}
                </FilterRow>
              )}

              <div>
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  style={{
                    borderRadius: 999,
                    padding: "4px 10px",
                    border: "1px dashed hsl(220, 18%, 82%)",
                    background: "#ffffff",
                    color: "hsl(220, 15%, 42%)",
                    cursor: "pointer",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                  }}
                >
                  Clear filters
                </button>
              </div>
            </div>
          )}
        </section>

        {/* HPQ topic list */}
        {filteredBuckets.length === 0 ? (
          <p
            style={{
              fontSize: "0.82rem",
              color: "hsl(220, 15%, 42%)",
              padding: "18px",
              background: "#ffffff",
              border: "1px solid hsl(220, 18%, 90%)",
              borderRadius: 14,
            }}
          >
            Nothing visible with the current filters. Try switching back to{" "}
            <strong>All priority / All difficulty / All streams / All topics</strong>{" "}
            or just click{" "}
            <button
              type="button"
              onClick={handleClearAllFilters}
              style={{
                border: "none",
                background: "transparent",
                color: "#1cb0f6",
                textDecoration: "underline",
                cursor: "pointer",
                fontSize: "0.82rem",
                padding: 0,
              }}
            >
              Clear all filters
            </button>
            .
          </p>
        ) : (
          <section>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              {filteredBuckets.map((bucket, index) => {
                const tier = getBucketTier(bucket);
                const tMeta = tierMeta[tier];
                const totalQuestions = bucket.questions.length;
                const totalMarks = bucket.questions.reduce(
                  (sum, q) => sum + (q.marks ?? 0),
                  0
                );
                const competencyQuestionCount =
                  bucket.questions.filter(isCompetencyQuestion).length;
                const stackBlurb =
                  tier === "must-crack"
                    ? "High-priority pattern stack for 2027 board revision."
                    : tier === "high-roi"
                      ? "High-value pattern stack for focused 2027 revision."
                      : "Useful pattern stack for completing topic coverage.";
                const isScience =
                  (bucket.subject ?? subjectKey) === "Science";
                const streamLabel =
                  bucket.stream || (isScience ? "General" : undefined);
                const expanded =
                  expandedTopics[bucket.topic] ??
                  (topicFilter !== "all" ? true : index === 0);

                return (
                  <div
                    key={`${bucket.topic}-${bucket.subject ?? subjectKey}`}
                    style={{
                      borderRadius: 14,
                      padding: "20px",
                      backgroundColor: "#ffffff",
                      border: "1px solid hsl(220, 18%, 90%)",
                      boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
                    }}
                  >
                    {/* Header row */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                        gap: 14,
                      }}
                    >
                      <div style={{ flex: "1 1 520px", minWidth: 0 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: 8,
                            marginBottom: 8,
                          }}
                        >
                          <h3
                            style={{
                              fontFamily: "var(--font-display)",
                              fontSize: "1.12rem",
                              fontWeight: 600,
                              color: "hsl(220, 25%, 12%)",
                              margin: 0,
                            }}
                          >
                            {bucket.topic}
                          </h3>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              borderRadius: 999,
                              padding: "4px 10px",
                              fontSize: "0.75rem",
                              backgroundColor:
                                tier === "must-crack"
                                  ? "hsl(0, 80%, 96%)"
                                  : tier === "high-roi"
                                  ? "hsl(215, 75%, 95%)"
                                  : "hsl(210, 33%, 96%)",
                              color:
                                tier === "must-crack"
                                  ? "hsl(0, 65%, 42%)"
                                  : tier === "high-roi"
                                  ? "hsl(215, 65%, 32%)"
                                  : "hsl(220, 15%, 42%)",
                              border: "1px solid hsl(220, 18%, 90%)",
                              fontWeight: 700,
                            }}
                          >
                            <span>{tMeta.label}</span>
                          </span>

                          <span
                            style={{
                              borderRadius: 999,
                              padding: "4px 10px",
                              fontSize: "0.75rem",
                              backgroundColor: "hsl(210, 33%, 96%)",
                              border: "1px solid hsl(220, 18%, 90%)",
                              color: "hsl(220, 15%, 42%)",
                              fontWeight: 700,
                            }}
                          >
                            {totalQuestions} Q - {totalMarks} marks
                          </span>

                          {competencyQuestionCount > 0 && (
                            <span
                              style={{
                                borderRadius: 999,
                                padding: "4px 10px",
                                fontSize: "0.75rem",
                                backgroundColor: "hsl(43, 90%, 94%)",
                                border: "1px solid hsl(38, 75%, 78%)",
                                color: "hsl(35, 80%, 28%)",
                                fontWeight: 700,
                              }}
                            >
                              {competencyQuestionCount} competency Q
                              {competencyQuestionCount === 1 ? "" : "s"}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTopics((prev) => ({
                                ...prev,
                                [bucket.topic]: !expanded,
                              }))
                            }
                            style={{
                              marginLeft: 8,
                              borderRadius: 999,
                              border: "1px solid hsl(220, 18%, 90%)",
                              padding: "4px 10px",
                              fontSize: "0.75rem",
                              cursor: "pointer",
                              backgroundColor: "hsl(210, 33%, 96%)",
                              color: "hsl(220, 25%, 12%)",
                              fontWeight: 700,
                            }}
                            aria-label={expanded ? "Hide stack for this chapter" : "Show stack for this chapter"}
                          >
                            {expanded ? "Hide stack" : "Show stack"}
                          </button>
                          {isScience && streamLabel && (
                            <span
                              style={{
                                borderRadius: 999,
                                padding: "3px 9px",
                                fontSize: "0.7rem",
                                backgroundColor: "hsl(215, 75%, 95%)",
                                border: "1px solid hsl(215, 65%, 84%)",
                                color: "hsl(215, 65%, 32%)",
                                fontWeight: 700,
                              }}
                            >
                              {streamLabel}
                            </span>
                          )}
                        </div>

                        <p
                          style={{
                            fontSize: "0.83rem",
                            color: "hsl(220, 15%, 42%)",
                            margin: "0 0 8px",
                            lineHeight: 1.55,
                            maxWidth: 760,
                          }}
                        >
                          {stackBlurb}
                          {competencyQuestionCount > 0
                            ? ` Includes ${competencyQuestionCount} competency-style question${competencyQuestionCount === 1 ? "" : "s"}.`
                            : ""}
                        </p>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 8,
                            marginTop: 6,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenTopicHubFromBucket(bucket)
                            }
                            style={{
                              borderRadius: 999,
                              padding: "6px 11px",
                              border:
                                "1px solid hsl(220, 18%, 90%)",
                              background: "#ffffff",
                              fontSize: "0.75rem",
                              color: "hsl(220, 25%, 12%)",
                              cursor: "pointer",
                              fontWeight: 700,
                            }}
                          >
                            Revise topic
                          </button>
                        </div>

                      </div>
                    </div>

                    {/* Question list — BANK-LEAN-1 (H2): ALWAYS rendered; a collapsed
                        chapter carries the `hidden` attribute instead of being absent, so
                        every predicted question is in the DOM (a crawler reads it) while
                        the look and the default (first chapter open) are unchanged.
                        ⚠ `display` is set ONLY when expanded: an inline `display: flex`
                        would override the UA `[hidden] { display: none }` rule. */}
                    <div
                        hidden={!expanded}
                        data-hpq-chapter={bucket.topic}
                        style={{
                          marginTop: 10,
                          paddingTop: 12,
                          borderTop: "1px solid hsl(220, 18%, 90%)",
                          display: expanded ? "flex" : undefined,
                          flexDirection: "column",
                          gap: 10,
                        }}
                      >
                        {bucket.questions.map((q) => {
                        const questionOptions = getQuestionOptions(q);
                        const correctOptionLabel = getCorrectOptionLabel(q, questionOptions);
                        const selectedOption = selectedOptions[q.id];
                        const hasOptions = questionOptions.length > 0;
                        const isObjective = isObjectiveQuestion(q, questionOptions);
                        const canCheckAnswer = !isObjective;
                        const stepsLocked =
                          !(selectedOption || checkedAnswers[q.id]) && !allSolutionsUnlocked;
                        const solution = solutionData[q.id];
                        const visibleSolutionSteps = getVisibleSolutionSteps(
                          solution,
                          q,
                          correctOptionLabel,
                          isObjective
                        );
                        return (
                        <div
                          key={q.id}
                          data-hpq-question={q.id}
                          style={{
                            borderRadius: 12,
                            padding: "16px",
                            backgroundColor: "#ffffff",
                            border: "1px solid hsl(220, 18%, 90%)",
                            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.03)",
                          }}
                        >
                          {renderQuestionMetaChips(q)}
                          <div
                            style={{
                              fontSize: "0.95rem",
                              color: "hsl(220, 25%, 12%)",
                              marginBottom: 8,
                              lineHeight: 1.6,
                              fontWeight: 500,
                              // SEO-SMALL-1 §2.4 — a stem's display line renders on its
                              // own line, matching PracticeQuestionCard.tsx:518. This is a
                              // SECOND edit on purpose: Chapter Test and Full Mock share
                              // `.lt-ct__qtext`, but this surface styles its stem inline,
                              // so the one CSS rule that fixes those two cannot reach here.
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {/*
                              Assertion-Reason items often store the real prompt
                              inside `assertion` + `reason`. If we only render
                              `q.question`, the card looks empty/incomplete.
                            */}
                            {q.kind === "assertion-reason" ||
                            // Support both legacy and new schema
                            (q as any).type === "AssertionReason" ? (
                              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                <div style={{ fontWeight: 600 }}>
                                  <MathText text={q.question || "Assertion–Reason: refer to assertion and reason below."} />
                                </div>
                                {q.assertion && (
                                  <div>
                                    <strong>Assertion:</strong> <MathText text={q.assertion} />
                                  </div>
                                )}
                                {q.reason && (
                                  <div>
                                    <strong>Reason:</strong> <MathText text={q.reason} />
                                  </div>
                                )}
                              </div>
                            ) : (
                              <MathText text={q.question} />
                            )}
                          </div>
                          <QuestionVisualAid
                            subject={bucket.subject ?? subjectKey}
                            topicKey={bucket.topic}
                            questionText={q.question}
                            kind={q.type}
                            marks={q.marks}
                            questionId={q.id ? String(q.id) : undefined}
                          />
                          {hasOptions && (
                            <div
                              style={{
                                marginTop: 10,
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                                gap: 8,
                              }}
                            >
                              {questionOptions.map((opt) => {
                                const isSelected = selectedOption === opt.label;
                                const isCorrect = correctOptionLabel === opt.label;
                                const showCorrect = Boolean(selectedOption && isCorrect);
                                const showWrong = Boolean(correctOptionLabel && selectedOption && isSelected && !isCorrect);
                                return (
                                  <button
                                    key={opt.label}
                                    type="button"
                                    onClick={() =>
                                      setSelectedOptions((prev) => ({
                                        ...prev,
                                        [q.id]: opt.label,
                                      }))
                                    }
                                    style={{
                                      minHeight: 42,
                                      display: "flex",
                                      alignItems: "flex-start",
                                      gap: 10,
                                      textAlign: "left",
                                      borderRadius: 10,
                                      border: showCorrect
                                        ? "1px solid hsl(152, 55%, 45%)"
                                        : showWrong
                                          ? "1px solid hsl(0, 70%, 50%)"
                                          : isSelected
                                            ? "1px solid hsl(220, 25%, 12%)"
                                            : "1px solid hsl(220, 18%, 90%)",
                                      background: showCorrect
                                        ? "hsl(152, 55%, 95%)"
                                        : showWrong
                                          ? "hsl(0, 80%, 96%)"
                                          : "#ffffff",
                                      color: "hsl(220, 25%, 12%)",
                                      padding: "9px 11px",
                                      cursor: "pointer",
                                      fontSize: "0.82rem",
                                      lineHeight: 1.45,
                                    }}
                                  >
                                    <span
                                      style={{
                                        minWidth: 24,
                                        height: 24,
                                        borderRadius: 999,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        background: showCorrect
                                          ? "hsl(152, 55%, 45%)"
                                          : showWrong
                                            ? "hsl(0, 70%, 50%)"
                                            : "hsl(210, 33%, 96%)",
                                        color: showCorrect || showWrong ? "#ffffff" : "hsl(220, 15%, 42%)",
                                        fontWeight: 800,
                                        fontSize: "0.72rem",
                                        flexShrink: 0,
                                      }}
                                    >
                                      {opt.label}
                                    </span>
                                    <span style={{ minWidth: 0 }}>
                                      <MathText text={opt.text} />
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          {selectedOption && hasOptions && (
                            <div
                              style={{
                                marginTop: 8,
                                fontSize: "0.8rem",
                                fontWeight: 700,
                                color:
                                  selectedOption === correctOptionLabel
                                    ? "hsl(152, 55%, 30%)"
                                    : "hsl(0, 70%, 42%)",
                              }}
                            >
                              {selectedOption === correctOptionLabel
                                ? "Correct"
                                : correctOptionLabel
                                  ? `Correct answer: ${correctOptionLabel}`
                                  : "Show logic to review the answer"}
                            </div>
                          )}
                          <div
                            style={{
                              marginTop: 12,
                              paddingTop: 12,
                              borderTop: "1px solid hsl(220, 18%, 90%)",
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 10,
                              alignItems: "flex-start",
                              justifyContent: "space-between",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                gap: 8,
                                flexWrap: "wrap",
                                alignItems: "center",
                                width: "100%",
                              }}
                            >
                               {canCheckAnswer && (
                                 <button
                                   type="button"
                                  onClick={() => handleToggleAnswerCheck(q.id)}
                                  style={{
                                    borderRadius: 8,
                                    border: "1px solid hsl(152, 60%, 28%)",
                                    padding: "8px 14px",
                                    fontSize: "0.78rem",
                                    background: answerCheckOpen[q.id]
                                      ? "hsl(152, 55%, 95%)"
                                      : "hsl(152, 60%, 28%)",
                                    color: answerCheckOpen[q.id] ? "hsl(152, 55%, 28%)" : "#ffffff",
                                    cursor: "pointer",
                                    fontWeight: 800,
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {answerCheckOpen[q.id] ? "Hide check" : "Check my answer"}
                                </button>
                              )}
                              {stepsLocked ? (
                                <StepsLockedNote copy={HPQ_STEPS_LOCKED_COPY} />
                              ) : (
                              <button
                                onClick={() => handleInlineSolution(bucket, q, "solve")}
                                style={{
                                  borderRadius: 8,
                                  border: "1px solid hsl(220, 18%, 82%)",
                                  padding: "8px 12px",
                                  fontSize: "0.78rem",
                                  background: solutionOpen[q.id]
                                    ? "hsl(152, 55%, 95%)"
                                    : "#ffffff",
                                  color: solutionOpen[q.id] ? "hsl(152, 55%, 28%)" : "hsl(220, 25%, 12%)",
                                  cursor: "pointer",
                                  fontWeight: 700,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {solutionOpen[q.id]
                                  ? isObjective
                                    ? "Hide logic"
                                    : "Hide steps"
                                  : isObjective
                                    ? "Show logic"
                                    : "Show steps"}
                              </button>
                              )}
                              <button
                                onClick={() => handleMoreLikeThisPractice(bucket, q)}
                                style={{
                                  borderRadius: 8,
                                  border: "1px solid hsl(220, 18%, 82%)",
                                  padding: "8px 12px",
                                  fontSize: "0.78rem",
                                  background: "#ffffff",
                                  color: "hsl(220, 25%, 12%)",
                                  cursor: "pointer",
                                  fontWeight: 700,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Practice similar
                              </button>
                            </div>

                            {answerCheckOpen[q.id] && canCheckAnswer && (
                              <div
                                style={{
                                  width: "100%",
                                  marginTop: 10,
                                }}
                              >
                                {/* GA-39 (SCORECARD-MI-1) — a row with no mark value is never handed to
                                    the grader, which would mark it as a silent 1-mark question. */}
                                {!(typeof q.marks === "number" && q.marks > 0) ? (
                                  <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
                                    We can&rsquo;t mark this one yet &mdash; it has no mark value on record.
                                  </p>
                                ) : (
                                <Suspense fallback={<p role="status">Loading checker…</p>}>
                                  <SolutionChecker
                                    question={q.question}
                                    marks={q.marks}
                                    subject={bucket.subject ?? subjectKey}
                                    topic={bucket.topic}
                                    questionId={q.id ? String(q.id) : undefined}
                                    solutionSteps={q.solutionSteps}
                                    finalAnswer={q.finalAnswer}
                                    // PRACTICE-HONESTY-1 — a checked written answer is an
                                    // attempt: it unlocks this row's steps.
                                    onResult={(result, meta) => {
                                      setCheckedAnswers((prev) => (prev[q.id] ? prev : { ...prev, [q.id]: true }));
                                      // IQ-RESULTS-1 - keep a FRESH graded check for "My results" (never a cache restore,
                                      // never an ungraded one). Saving only: nothing here grades, charges or records an attempt.
                                      if (iqUid && meta && !meta.fromCache && q.id) {
                                        void import("../services/importantQuestionsResults")
                                          .then((m) => {
                                            const outcome = m.persistIqCheck(
                                              { uid: iqUid, isLocalSession: false },
                                              {
                                                questionId: String(q.id),
                                                questionText: q.question,
                                                subject: bucket.subject ?? subjectKey,
                                                topic: bucket.topic,
                                                result,
                                                fromCache: false,
                                                answerKey: meta.answerKey,
                                              },
                                            );
                                            if (outcome === "recorded") setIqResultsKey((k) => k + 1);
                                          })
                                          .catch(() => undefined);
                                      }
                                    }}
                                  />
                                </Suspense>
                                )}
                              </div>
                            )}

                            {solutionOpen[q.id] && !stepsLocked && (
                              <div
                                style={{
                                  marginTop: 10,
                                  width: "100%",
                                  padding: "14px 16px",
                                  border: "1px solid hsl(215, 65%, 84%)",
                                  borderRadius: 12,
                                  background: "hsl(215, 75%, 97%)",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: 10,
                                  }}
                                >
                                  <span
                                    style={{
                                      fontSize: "0.85rem",
                                      fontWeight: 700,
                                      color: "hsl(215, 65%, 32%)",
                                    }}
                                  >
                                    {isObjective ? "Solution logic" : "Solution steps"}
                                    {solution && !isObjective && (
                                      <span style={{ fontWeight: 400, color: "var(--text-muted)", marginLeft: 8 }}>
                                        ({solution.totalMarks} marks)
                                      </span>
                                    )}
                                  </span>
                                  <button
                                    onClick={() =>
                                      setSolutionOpen((prev) => ({
                                        ...prev,
                                        [q.id]: undefined,
                                      }))
                                    }
                                    style={{
                                      background: "none",
                                      border: "1px solid #cbd5e1",
                                      borderRadius: 999,
                                      padding: "2px 10px",
                                      fontSize: "0.7rem",
                                      color: "var(--text-muted)",
                                      cursor: "pointer",
                                    }}
                                  >
                                    Close
                                  </button>
                                </div>

                                {q.id && (
                                  <Suspense fallback={null}>
                                    <SolutionFigure questionId={String(q.id)} />
                                  </Suspense>
                                )}

                                {solutionLoading[q.id] && (
                                  <div style={{ fontSize: "0.82rem", color: "#1cb0f6", padding: "8px 0" }}>
                                    {isObjective ? "Loading solution logic..." : "Loading step-by-step solution..."}
                                  </div>
                                )}

                                {solutionError[q.id] && (
                                  <div style={{ fontSize: "0.82rem", color: "#ef4444", padding: "8px 0" }}>
                                    {solutionError[q.id]?.signInMessage ?? getSolutionUnavailableCopy(isObjective)}
                                  </div>
                                )}

                                {solution && (
                                  <div>
                                    {isObjective && visibleSolutionSteps.length === 0 && (
                                      <div
                                        style={{
                                          marginBottom: 8,
                                          padding: "10px 12px",
                                          background: "#ffffff",
                                          borderRadius: 10,
                                          border: "1px solid hsl(220, 18%, 90%)",
                                          fontSize: "0.78rem",
                                          color: "hsl(220, 15%, 42%)",
                                          lineHeight: 1.5,
                                        }}
                                      >
                                        Correct answer shown above. Use Revise topic for the concept explanation.
                                      </div>
                                    )}
                                    {visibleSolutionSteps.map((step, index) => (
                                      <div
                                        key={`${step.stepNumber}-${index}`}
                                        style={{
                                            display: "flex",
                                            gap: 10,
                                            marginBottom: 8,
                                            padding: "10px 12px",
                                            background: "#ffffff",
                                            borderRadius: 10,
                                            border: "1px solid hsl(220, 18%, 90%)",
                                          }}
                                      >
                                        <div
                                          style={{
                                            minWidth: 28,
                                            height: 28,
                                            borderRadius: 8,
                                            background: "hsl(152, 60%, 28%)",
                                            color: "#ffffff",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontSize: "0.75rem",
                                            fontWeight: 700,
                                            flexShrink: 0,
                                          }}
                                        >
                                          {index + 1}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                          {isObjective ? (
                                            <div
                                              style={{
                                                fontSize: "0.78rem",
                                                color: "hsl(220, 15%, 42%)",
                                                lineHeight: 1.5,
                                              }}
                                            >
                                              <MathText text={stripStepMarks(step.working)} />
                                            </div>
                                          ) : (
                                            <>
                                              <div
                                                style={{
                                                  fontSize: "0.8rem",
                                                  fontWeight: 700,
                                                  color: "hsl(220, 25%, 12%)",
                                                  marginBottom: 2,
                                                }}
                                              >
                                                <MathText text={step.description} />
                                                <span
                                                  style={{
                                                    marginLeft: 8,
                                                    fontSize: "0.7rem",
                                                    fontWeight: 700,
                                                    color: step.marks === 0 ? "hsl(220, 15%, 42%)" : "hsl(215, 65%, 32%)",
                                                    background: step.marks === 0 ? "hsl(210, 33%, 96%)" : "hsl(215, 75%, 95%)",
                                                    borderRadius: 999,
                                                    padding: "1px 7px",
                                                  }}
                                                >
                                                  {step.marks === 0 ? "Explanation" : step.marks === 0.5 ? "1/2 mark" : step.marks % 1 === 0.5 ? `${Math.floor(step.marks)} 1/2 marks` : `${step.marks} ${step.marks === 1 ? "mark" : "marks"}`}
                                                </span>
                                              </div>
                                              <div
                                                style={{
                                                  fontSize: "0.78rem",
                                                  color: "hsl(220, 15%, 42%)",
                                                  lineHeight: 1.5,
                                                }}
                                              >
                                                <MathText text={step.working} />
                                              </div>
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    ))}

                                    <button
                                      onClick={() => handleOpenTopicHubFromBucket(bucket)}
                                      style={{
                                        marginTop: 10,
                                        padding: 0,
                                        border: "none",
                                        background: "transparent",
                                        color: "hsl(215, 65%, 32%)",
                                        fontSize: "0.78rem",
                                        fontWeight: 700,
                                        cursor: "pointer",
                                        textDecoration: "underline",
                                        textUnderlineOffset: 3,
                                      }}
                                    >
                                      Revise this topic in Topic Hub
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                      })}
                    </div>

                  </div>
                );
              })}
            </div>
            {/* PRACTICE-HONESTY-1 — the end of the list: unlock every row's steps/logic at
                once. It UNLOCKS, it does not open them all — a row without authored steps
                is fetched from the paid step-solution route, so each stays one tap away. */}
            <div className="lt-show-all">
              {allSolutionsUnlocked ? (
                <p className="lt-show-all__done" role="status">
                  All solutions are unlocked. Open the steps on any question above.
                </p>
              ) : (
                <button
                  type="button"
                  className="lt-show-all__btn"
                  data-testid="hpq-show-all-solutions"
                  onClick={() => setAllSolutionsUnlocked(true)}
                >
                  Show all solutions
                </button>
              )}
            </div>
          </section>
        )}
        <ImportantQsOffers subject={subjectKey} topic={topicFilter} />
        <SeoSellHpqEnd subject={subjectKey} />
        {/* SEO-LLM-2: always-visible quick answers (the FAQPage JSON-LD in the head is these same items). */}
        <SeoFaq headingId="hpq-faq-h" heading={`Class 10 ${subjectKey} important questions: quick answers`} items={importantQuestionsFaq(subjectKey === "Science" ? "Science" : "Maths")} />
      </div>
    </div>
  );
};

/** PRACTICE-HONESTY-1 — Predicted Questions has no session to finish; the alternative to
 *  answering is the "Show all solutions" control at the end of the list. */
const HPQ_STEPS_LOCKED_COPY =
  "Try it first: answer this question (or tap Show all solutions at the end) to see the steps.";

/**
 * BANK-LEAN-1 (H3) — ONE URL per subject. The page used to render the same content at
 * every grade (`grade` only labels it), every subject spelling (`normaliseSubject` folds
 * anything non-science to Maths) and the bare legacy `/highly-probable` route: duplicate
 * URLs for one page. Any pathname other than EXACTLY the canonical one for the resolved
 * subject now redirects there, `replace`, keeping the query string, hash and history
 * state (back-navigation context). The subject resolves exactly as the page always did:
 * the path segment, else `?subject=`, through `normaliseSubject`. Done here, not in
 * App.tsx (out of scope): both routes mount this component.
 * The redirect target is itself canonical, so it cannot loop inside the app's routes.
 */
const HighlyProbableQuestions: React.FC = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { subject } = useParams<"grade" | "subject">();
  const canonical = hpqCanonicalPath(normaliseSubject(subject || searchParams.get("subject")));
  if (location.pathname !== canonical) {
    return (
      <Navigate
        replace
        to={{ pathname: canonical, search: location.search, hash: location.hash }}
        state={location.state}
      />
    );
  }
  return <HighlyProbableQuestionsPage />;
};

export default HighlyProbableQuestions;
