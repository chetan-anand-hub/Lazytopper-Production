// src/pages/tutor/TutorPage.tsx
// FRESH tutor surface (D-TUT-12) — the /tutor route entry. NOT TeachFlow /
// ConceptTeachDrawer / TutorDrawerV2.
//
// Stage 2 (the round-trip): the durable session (useTutorSession) makes the thread
// survive close/reopen AND a round-trip to C&I / Practice; the tutor offers the
// round-trip CTAs (earned), shows a "holding your place" cue on the away-leg, and
// injects the reframed graded-sheet opener on return (D-TUT-6). Math renders through
// the shared <MathText> (KaTeX) — the model emits \(...\)/\[...\], not raw source.
//
// Bare full-screen route: the tutor owns its whole viewport (position:fixed + dvh,
// stream-only-scroll, pinned composer — no empty gap at 360px). Product grammar:
// light, green hsl(152,55%,45%), Fraunces + Inter. Two-panel scaffold; the
// explanation panel stays a CLOSED Stage-3 placeholder.

import { Fragment, Suspense, lazy, useEffect, useMemo, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
// TUTOR-FIX-2 (S-C) — chapter-first cold entry, the deterministic offer rule, typed errors.
import { ChapterPickerModal } from "../../lib/desktop/homeDestinations";
import type { DesktopSubject } from "../../lib/desktop/navigation";
import { offerForTutorTurn } from "./tutorIntent";
import { renameLegacyToolName } from "./tutorLegacyName";
import TutorErrorView from "./TutorErrorView";
import CbqTutorBonusBanner from "./CbqTutorBonusBanner";
import { useAuth } from "../../context/AuthContext";
import { resolveCanonicalSlug } from "../../data/syllabus/canonicalTopicSlug";
import { desktopTopicBySlug } from "../../lib/desktop/topics";
import { FORMATIVE_ONLY_TOPICS, isBoardChapterKey } from "../../config/syllabus2026-27";
import { MathText } from "../../components/question/MathText";
import { checkToKeep, keepsCheckInThread } from "./tutorQuickCheck";
import { TutorText } from "./TutorText";
// TUTOR-STICKY-1 — the daily "Fix 3 lost marks" opener, the one-tap check after an explanation, and the
// trial-ending summary at the top of the thread.
import DailyFixCard from "../../components/tutorSticky/DailyFixCard";
import TrialTutorSummary from "../../components/tutorSticky/TrialTutorSummary";
import TutorCheckCard, { TutorCheckRecap, TutorNextFix } from "../../components/tutorSticky/TutorCheckCard";
import { checkExcludeIds } from "./tutorQuickCheck";
// LOW-END-1: maths on the first screen — KaTeX up front, never a plain-text stand-in.
import "../../components/question/katexEager";
import NcertPageModal, { type NcertPageRef } from "../../components/notes/NcertPageModal";
import { useTutorSession } from "./useTutorSession";
// TUTOR-IMAGE-1 - attach a photo of a question/page: Answer Checker's own upload step (crop, upright, compress, guard).
import PageTray, { usePageTray, type TrayPayload } from "../../components/upload/PageTray";
import { checkUploadFile } from "../../services/uploadLimits";
// TUTOR-PASTE-1: the crop dialog names what the TUTOR wants (Answer Checker keeps its own default line).
const TUTOR_CROP_COPY = "Drag the corners to just the question you want explained — or use the whole photo.";
import { TUTOR_IMAGE_ONLY_TEXT, isTutorImageDisabled } from "../../ai/tutorImage";
import TutorCheckImproveOverlay from "./TutorCheckImproveOverlay";
import TutorQuickPracticeOverlay from "./TutorQuickPracticeOverlay";
import { safeInternalReturnTo } from "./tutorPath";
import ExplanationPanel from "./ExplanationPanel";
import { arrivalDividerIndex, arrivalDividerText, starterChips } from "./conceptArrival";
import { ncertFigurePageLink, tutorNcertLinks } from "./tutorNcert";
import { inlineFigureFor } from "./tutorFigureAssets";
import { PROGRESS_BACK_LABEL, matchChapterConcept, returnsToProgress } from "./progressArrival";
import { selectBankQuestions } from "../../data/bankQuery";
import { ensureBankChapters } from "../../data/bankChapters/loader";
import type { TutorTurn, TutorTurnCheck } from "../../ai/tutorClient";
import UsageWarning from "../../components/usage/UsageWarning";
import {
  resolveConceptVisual,
  conceptKeyForLabel,
  type NcertPageRefData,
} from "./conceptVisualCatalogue";
// TUTOR-VISUAL-1 V6 - loaded only when a reply carries a drawing.
const TutorDrawing = lazy(() => import("../../components/tutorDraw/TutorDrawing"));

// Language layer (Teach-Contract §5): explanation language is the student's choice;
// exam content stays English (enforced in the system prompt). Real selector.
const LANGUAGES = [
  "English",
  "Hindi",
  "Tamil",
  "Telugu",
  "Bengali",
  "Kannada",
  "Marathi",
  "Malayalam",
  "Gujarati",
] as const;

function prettify(slug: string): string {
  return slug
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/**
 * SYLLABUS-FIX-CODE F5 — the tutor only opens on one of the 26 board chapters of CBSE's
 * 2026-27 syllabus (the one reference, src/config/syllabus2026-27.ts). A topic key that
 * resolves to anything else — a whole chapter CBSE dropped or made formative-only, an old
 * slug, a typo — gets an honest screen instead of a tutor session that would teach it.
 * The cold entry `/tutor/:grade/:subject` (no topic key) is unchanged. The SERVER does not
 * check the key yet [FU-A16-TUTOR-SERVER-KEYCHECK]; the prompt's syllabus gate still applies.
 */
export function isTutorTopicKeyAllowed(topicKeyRaw: string): boolean {
  if (!topicKeyRaw) return true;
  return isBoardChapterKey(resolveCanonicalSlug(topicKeyRaw) || topicKeyRaw);
}

function fixKeyOf(search: string): string {
  try {
    return new URLSearchParams(search).get("fix") || "";
  } catch {
    return "";
  }
}

/** TUTOR-MI-FIX-1 A4 - the chapter's own spelling of `raw` when it is one of the chapter's concepts, else
 *  null; null while the lists load and whenever `topicKey` is null. */
function useChapterConcept(topicKey: string | null, raw: string | undefined): string | null {
  const [hit, setHit] = useState<{ key: string; value: string | null } | null>(null);
  const want = topicKey && raw ? `${topicKey}|${raw}` : "";
  useEffect(() => {
    if (!want || !topicKey) return;
    let live = true;
    void (async () => {
      const names: string[] = [];
      try {
        const m = await import("../../data/concepts/conceptLabelMap");
        const list = (m.EXAM_TRENDS_CONCEPTS as Readonly<Record<string, readonly string[]>>)[topicKey];
        if (list) names.push(...list);
      } catch {
        /* no Exam Trends list */
      }
      try {
        await ensureBankChapters([topicKey]);
        for (const r of selectBankQuestions({ topicKeys: [topicKey] })) {
          const sub = (r as { subtopic?: unknown }).subtopic;
          if (typeof sub === "string" && sub.trim()) names.push(sub);
        }
      } catch {
        /* no bank rows */
      }
      if (live) setHit({ key: want, value: matchChapterConcept(raw, names) });
    })();
    return () => {
      live = false;
    };
  }, [want, topicKey, raw]);
  return hit && hit.key === want ? hit.value : null;
}

export default function TutorPage() {
  const location = useLocation();
  const params = useParams<{ grade?: string; subject?: string; topicKey?: string }>();
  const topicKeyRaw = params.topicKey || "";
  if (!isTutorTopicKeyAllowed(topicKeyRaw)) {
    return <TutorTopicNotInSyllabus topicKeyRaw={topicKeyRaw} />;
  }
  // TUTOR-FIX-2 T5 — the cold entry /tutor/:grade/:subject (no chapter) picks a chapter FIRST:
  // no tutor session (so no thread under an empty topic key, no "this topic" opener) starts
  // until one is chosen. Deep links that carry a chapter are unchanged.
  if (!topicKeyRaw) return <TutorChapterFirst />;
  // TUTOR-STICKY-1 — hopping to the NEXT daily-fix lost mark is a new thread (another chapter or question):
  // keyed by the chapter and the fix item, so it opens fresh. Every other visit keeps one mounted session.
  return <TutorSession key={`${topicKeyRaw}|${fixKeyOf(location.search)}`} />;
}

/** "Maths" / "Science" for the route's subject segment, or null when it is neither. */
function desktopSubjectOf(subjectParam: string): DesktopSubject | null {
  const s = subjectParam.toLowerCase();
  return s === "maths" ? "Maths" : s === "science" ? "Science" : null;
}

/** The tutor's name before a chapter exists: "Maths tutor" — never "this topic". */
// eslint-disable-next-line react-refresh/only-export-components
export function subjectTutorTitle(subjectParam: string): string {
  const subject = desktopSubjectOf(subjectParam) ?? prettify(subjectParam);
  return subject ? `${subject} tutor` : "Your tutor";
}

/**
 * TUTOR-FIX-2 T5 — the chapter picker the cold entry opens on: the EXISTING ChapterPickerModal
 * (one chooser, one chapter list), on the route's subject with that subject locked. Choosing a
 * chapter REPLACES this URL with the chapter's own tutor URL (query kept: source / returnTo), so
 * the session that starts is exactly the deep-linked one. Closing the picker leaves a calm page
 * with a button to reopen it — never a tutor thread.
 */
function TutorChapterFirst() {
  const params = useParams<{ grade?: string; subject?: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const grade = params.grade || "10";
  const subjectParam = params.subject || "";
  const lockedSubject = desktopSubjectOf(subjectParam);
  const title = subjectTutorTitle(subjectParam);
  const backHref = safeInternalReturnTo(searchParams.get("returnTo")) || "/exam-trends";
  const [pickerOpen, setPickerOpen] = useState(true);

  const openChapter = (subject: DesktopSubject, topicKey: string) => {
    const seg = lockedSubject ? subjectParam : subject;
    navigate(`/tutor/${grade}/${encodeURIComponent(seg)}/${encodeURIComponent(topicKey)}${location.search}`, {
      replace: true,
    });
  };

  return (
    <div className="lt-tutor">
      <style>{TUTOR_CSS}</style>
      <header className="lt-tutor__top">
        <Link to={backHref} className="lt-tutor__back" aria-label="Back">
          <span aria-hidden="true">&larr;</span>
        </Link>
        <div className="lt-tutor__ttl">
          <div className="lt-tutor__c">{title}</div>
          <div className="lt-tutor__s2">Class 10 · pick a chapter to start</div>
        </div>
      </header>
      <div className="lt-tutor__notin" data-testid="tutor-chapter-first">
        <p className="lt-tutor__notin-p">Pick the chapter you want help with. The tutor opens on that chapter.</p>
        <button type="button" className="lt-tutor__action" onClick={() => setPickerOpen(true)}>
          Pick a chapter
        </button>
      </div>
      <ChapterPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title={title}
        sub="Pick a chapter. The tutor opens on it."
        goLabel="Open tutor →"
        testId="tutor-chapter-first-picker"
        idPrefix="lt-tutor-first"
        initialSubject={lockedSubject ?? undefined}
        lockSubject={!!lockedSubject}
        onGo={openChapter}
      />
    </div>
  );
}

function TutorTopicNotInSyllabus({ topicKeyRaw }: { topicKeyRaw: string }) {
  const resolved = resolveCanonicalSlug(topicKeyRaw) || topicKeyRaw;
  const formative = FORMATIVE_ONLY_TOPICS.find((t) => t.parentKey === null && t.slug === resolved);
  const name = formative?.name || prettify(topicKeyRaw);
  return (
    <div className="lt-tutor">
      <style>{TUTOR_CSS}</style>
      <div className="lt-tutor__notin" role="alert">
        <h1 className="lt-tutor__notin-h">This topic isn&rsquo;t in your 2027 board exam</h1>
        <p className="lt-tutor__notin-p">
          {formative
            ? `${name} is assessed only in school this year (CBSE 2026-27 syllabus) — it is not in your 2027 board exam.`
            : `The tutor covers the 26 chapters of CBSE's 2026-27 Class 10 syllabus. "${name}" isn't one of them.`}
        </p>
        <Link to="/topic-hub" className="lt-tutor__action">
          Pick a chapter
        </Link>
      </div>
    </div>
  );
}

function TutorSession() {
  const params = useParams<{ grade?: string; subject?: string; topicKey?: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { user } = useAuth();

  const grade = params.grade || "10";
  const subjectParam = params.subject || "";
  const subject: "maths" | "science" | "" =
    subjectParam.toLowerCase() === "science"
      ? "science"
      : subjectParam.toLowerCase() === "maths"
        ? "maths"
        : "";

  const topicKeyRaw = params.topicKey || "";
  const canonicalTopicKey = resolveCanonicalSlug(topicKeyRaw) || topicKeyRaw;
  const topicLabel = useMemo(
    // TUTOR-FIX-2 T5: never "this topic" — the session only mounts with a chapter now, and the
    // last-resort label is the subject's tutor name.
    () => desktopTopicBySlug(topicKeyRaw)?.name || prettify(topicKeyRaw) || subjectTutorTitle(subjectParam),
    [topicKeyRaw, subjectParam],
  );

  // TUTOR-MI-FIX-1 A4 - from Progress (`source=me`) the concept is accepted ONLY when it is one of this
  // chapter's concepts (Exam Trends names or the chapter's bank subtopics), in the chapter's spelling;
  // an unknown one is dropped (the chapter tutor opens). Every other source keeps its concept as before.
  const rawConcept = searchParams.get("concept") || undefined;
  const fromProgress = searchParams.get("source") === "me";
  const progressConcept = useChapterConcept(fromProgress ? canonicalTopicKey : null, rawConcept);
  const concept = fromProgress ? progressConcept ?? undefined : rawConcept;
  // Stage 3 seam: the specific bank question the student came from (e.g. a Practice question).
  // Used ONLY to prefer that question's own exam figure over the concept's generic one, and
  // ONLY for the concept the student arrived on (never a mismatched question figure).
  const questionId = searchParams.get("q") || undefined;
  const backHref =
    safeInternalReturnTo(searchParams.get("returnTo")) ||
    (subjectParam && topicKeyRaw
      ? `/topic-hub/${grade}/${subjectParam}/${encodeURIComponent(topicKeyRaw)}`
      : "/exam-trends");

  // The tutor's own URL — the round-trip passes it as returnTo so C&I / Practice
  // bring the student back to THIS thread.
  const selfHref = `${location.pathname}${location.search}`;

  const [language, setLanguage] = useState<string>("English");
  const [draft, setDraft] = useState("");

  const {
    opener,
    messages,
    status,
    error,
    errorState,
    pending,
    returnFollow,
    send: sendToTutor,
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
  } = useTutorSession({
    user,
    topicKey: canonicalTopicKey,
    topicLabel,
    subject,
    concept,
    language,
    selfHref,
    // START-HERE-1 — a scorecard hop opens on the question that lost marks.
    fromRecordId: searchParams.get("from") || undefined,
    fromQuestionId: questionId,
    progressArrival: fromProgress && (!!concept || (!searchParams.get("from") && !searchParams.get("fix"))),
    fixKey: searchParams.get("fix") || undefined,
  });

  // TUTOR-UX-1 (B) — arriving on a RESTORED thread with a `concept` param. Today the concept-aware
  // opener shows only while messages.length === 0, so on an existing thread the new concept is
  // visible only in the header. When the restored thread's last turn is not already about the
  // concept we add a DISPLAY-ONLY divider (render state: never a message, never persisted, never
  // sent to the model) and two starter chips that FILL the composer. Decided once, from the thread
  // as restored; a student who has already sent something this visit never gets it (fresh-thread
  // and no-concept paths are untouched). No automatic model call.
  const studentSentRef = useRef(false);
  const [arrivalIdx, setArrivalIdx] = useState<number | null>(null);
  const [arrivalDecided, setArrivalDecided] = useState(false);
  useEffect(() => {
    if (arrivalDecided || messages.length === 0 || studentSentRef.current) return;
    setArrivalDecided(true);
    setArrivalIdx(arrivalDividerIndex({ concept, messages, pending }));
  }, [arrivalDecided, messages, concept, pending]);
  const send = (text: string, image?: TutorTurn["image"], check?: TutorTurnCheck) => {
    studentSentRef.current = true;
    return check ? sendToTutor(text, image, check) : image ? sendToTutor(text, image) : sendToTutor(text);
  };
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  // TUTOR-IMAGE-1: one photo per message, held until Send. A PDF is refused here (the tutor reads photos).
  const imageEnabled = !isTutorImageDisabled();
  const [photo, setPhoto] = useState<TrayPayload | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const photoTray = usePageTray({
    allowMultiPage: false,
    check: (file) =>
      file.type === "application/pdf"
        ? { ok: false, message: "Please attach a photo (JPG or PNG), not a PDF." }
        : checkUploadFile(file, "question"),
    onPayload: (p) => {
      setPhoto(p);
      if (p) setPhotoError(null);
    },
    onError: setPhotoError,
  });
  // TUTOR-PASTE-1: a pasted clipboard IMAGE goes through the same tray as the camera button (crop, upright,
  // compress, guard; one photo, a second paste replaces the first). Text paste is never intercepted: with no
  // image file on the clipboard we return without preventDefault.
  const onComposerPaste = (e: ClipboardEvent<HTMLFormElement>) => {
    if (!imageEnabled || status === "sending" || photoTray.busy) return;
    const cd = e.clipboardData;
    const fromFiles = cd?.files ? Array.from(cd.files) : [];
    let img = fromFiles.find((f) => f.type.startsWith("image/"));
    if (!img && cd?.items) {
      // Android keyboards (Gboard, Samsung) can expose a pasted image only as a clipboard item.
      for (const it of Array.from(cd.items)) {
        if (it.kind === "file" && it.type.startsWith("image/")) {
          const f = it.getAsFile();
          if (f) {
            img = f;
            break;
          }
        }
      }
    }
    if (!img) return;
    e.preventDefault();
    setPhotoError(null);
    photoTray.addFiles([img], { replace: true });
  };
  // TUTOR-INPUT-1: the composer grows with the text (1 line -> ~6 lines, then scrolls).
  useEffect(() => {
    const el = composerRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [draft]);
  // Enter sends only with a mouse/keyboard (fine pointer); on touch it is a newline and Send sends.
  // Shift+Enter is always a newline.
  const onComposerKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    let fine = false;
    try {
      fine = typeof window.matchMedia === "function" && window.matchMedia("(pointer: fine)").matches;
    } catch {
      fine = false;
    }
    if (!fine) return;
    e.preventDefault();
    e.currentTarget.form?.requestSubmit();
  };

  // ── TUTOR-STICKY-1 — every explanation ends in a one-tap check ─────────────────────────────────────────
  // A LIVE reply (the status went sending -> idle) is followed by ONE similar objective bank question, graded
  // on the device. `liveReplyAt` is the thread length at that moment: the check belongs to that reply and goes
  // away as soon as the thread moves on (a restored thread, an away-cue or a return opener never earns one).
  // When the thread was opened from the daily "Fix 3 lost marks" card (`fix`), the next lost mark is offered
  // once the check is done (or when the bank has no honest question to ask).
  const fixKey = searchParams.get("fix") || "";
  const [prevStatus, setPrevStatus] = useState(status);
  const [liveReplyAt, setLiveReplyAt] = useState<number | null>(null);
  const [checkDoneAt, setCheckDoneAt] = useState<number | null>(null);
  const offeredCheckIdsRef = useRef<string[]>([]);
  // TUTOR-QUICKCHECK-CTX-1 - the check on screen right now (and its tap). A message sent while it is there carries
  // it, so the tutor can see the question its own chat is showing.
  const liveCheckRef = useRef<(TutorTurnCheck & { at: number }) | null>(null);
  if (prevStatus !== status) {
    setPrevStatus(status);
    if (prevStatus === "sending" && status === "idle") setLiveReplyAt(messages.length);
  }
  const lastTurn = messages[messages.length - 1];
  const checkOffered =
    liveReplyAt !== null &&
    liveReplyAt === messages.length &&
    status === "idle" &&
    !pending &&
    !!lastTurn &&
    lastTurn.role === "tutor" &&
    lastTurn.kind !== "away-cue" &&
    lastTurn.kind !== "return-result" &&
    !lastTurn.truncated;
  // TUTOR-LOOP-1 - after a hint the same card stays for the student to try; its copy in the thread is hidden meanwhile.
  const keptCheckId = checkOffered ? checkToKeep(messages) : null;
  const sendWithCheck = (text: string, image?: TutorTurn["image"]) => {
    const live = checkOffered ? liveCheckRef.current : null;
    if (!live || live.at !== messages.length) return send(text, image);
    const { at: _at, ...check } = live;
    void _at;
    return send(text, image, check);
  };
  const arrivalDivider =
    arrivalIdx !== null && concept ? (
      <div className="lt-tutor__now" role="separator" data-testid="tutor-concept-divider">
        <span>{arrivalDividerText(concept)}</span>
      </div>
    ) : null;
  // Chips only while nothing has been added to the thread since arrival.
  const showArrivalChips = arrivalIdx !== null && !!concept && messages.length === arrivalIdx && status === "idle";

  const streamRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = streamRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, status, pending]);

  // Fix 3: the round-trip CTA is gated on the LATEST tutor turn's intent signal — the
  // model raises `offer` only when it has just offered practice (student expected to accept)
  // or the student has agreed to show working for C&I. One CTA at a time, tied to what was
  // said — never a standing pair. No offer → no CTA (D-TUT-4/5, the v4 prototype).
  //
  // TUTOR-FIX-2 T11 — deterministic first, model second: when the model omitted the tag but the
  // STUDENT asked to have work checked / marked or asked for practice, the same CTA shows
  // (offerForTutorTurn mirrors the server's intent table). The model's own tag still wins.
  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const latestTutor = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.role === "tutor" && m.kind !== "away-cue") return { index: i, figure: m.figure ?? null };
    }
    return null;
  }, [messages]);
  const latestOffer = useMemo(
    () => (latestTutor ? offerForTutorTurn(messages, latestTutor.index) : null),
    [messages, latestTutor],
  );

  // ── Explanation panel (Stage 3, D-TUT-13/14) ──────────────────────────────
  // The model signals a curated diagram per turn via `figure` (a conceptKey, validated
  // server-side). `shownKey` is the concept currently in the panel; a NEW signalled figure
  // opens the panel to it, an explicit close respects the student's choice until the NEXT new
  // figure (never re-yanks them back to the same one). Resolution is exact-match-or-nothing.
  const [shownKey, setShownKey] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [ncertRef, setNcertRef] = useState<NcertPageRef | null>(null);

  // Seed from a restored thread WITHOUT auto-opening (open-closed on mount, per the locked
  // prototype — the "Diagram" reopen button surfaces it).
  //
  // TUTOR-FIX-2 T4 — thereafter EVERY figure-bearing REPLY opens the panel, the SAME key a second
  // time included (it used to open only on a NEW key, so "look at the diagram again" left it shut
  // while the model said "the diagram beside us"). Keyed on the tutor TURN, not the figure key:
  // each new reply opens it once; a close the student makes after that reply is respected until
  // the next figure-bearing reply. Only a LIVE reply opens it (the turn arrived after a send) — a
  // cloud re-hydration of an old thread updates the shown key without popping the panel open.
  const sawSendingRef = useRef(false);
  useEffect(() => {
    if (status === "sending") sawSendingRef.current = true;
  }, [status]);
  const handledTutorIndexRef = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    const index = latestTutor?.index ?? null;
    if (handledTutorIndexRef.current === undefined) {
      handledTutorIndexRef.current = index;
      setShownKey(latestTutor?.figure ?? null);
      return;
    }
    if (index === handledTutorIndexRef.current) return;
    handledTutorIndexRef.current = index;
    const live = sawSendingRef.current;
    sawSendingRef.current = false;
    if (!latestTutor?.figure) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts once per new tutor turn (index-guarded above)
    setShownKey(latestTutor.figure);
    // TUTOR-INLINE-FIG-1: a reply that shows its figure inline does not also pop the panel open.
    const inlineShown = !!inlineFigureFor({ subject, topicKey: canonicalTopicKey, conceptKey: latestTutor.figure });
    if (live && !inlineShown) setPanelOpen(true);
  }, [latestTutor, subject, canonicalTopicKey]);

  // The questionId figure override is only ever correct for the concept the student arrived
  // on — apply it solely when the shown concept IS that arrival concept.
  const arrivalKey = useMemo(
    () => (concept ? conceptKeyForLabel({ topicKey: canonicalTopicKey, conceptLabel: concept }) : null),
    [concept, canonicalTopicKey],
  );

  const resolvedVisual = useMemo(() => {
    if (!shownKey) return null;
    return resolveConceptVisual({
      subject,
      topicKey: canonicalTopicKey,
      conceptKey: shownKey,
      questionId: questionId && shownKey === arrivalKey ? questionId : undefined,
    });
  }, [shownKey, subject, canonicalTopicKey, questionId, arrivalKey]);

  const showPanel = panelOpen && !!resolvedVisual;

  // TUTOR-VISUAL-1 V1/V4 - the NCERT Hub rows of this chapter (codes jemh1NN / jesc1NN come from the Hub's
  // own source); a resolved figure with a real NCERT page opens the reader AT that page.
  // TUTOR-AUTO-FIG-1 §1.3: before any figure is shown, the arrival concept's page (when it has one) moves the button too.
  const arrivalPage = useMemo(
    () => (arrivalKey ? resolveConceptVisual({ subject, topicKey: canonicalTopicKey, conceptKey: arrivalKey })?.ncertPage ?? null : null),
    [arrivalKey, subject, canonicalTopicKey],
  );
  const ncertLinks = useMemo(
    () => tutorNcertLinks(canonicalTopicKey, selfHref, resolvedVisual?.ncertPage ?? arrivalPage),
    [canonicalTopicKey, selfHref, resolvedVisual, arrivalPage],
  );

  const openFigure = (key: string) => {
    setShownKey(key);
    setPanelOpen(true);
  };
  const openNcert = (ref: NcertPageRefData) => setNcertRef(ref);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if ((!text && !photo) || status === "sending") return;
    // Clear the draft and the photo only once the message was accepted (never a silent drop).
    if (photo && (photo.imageMimeType === "image/jpeg" || photo.imageMimeType === "image/png")) {
      const image = { imageBase64: photo.imageBase64, imageMimeType: photo.imageMimeType };
      if (sendWithCheck(text || TUTOR_IMAGE_ONLY_TEXT, image) === false) return;
      setDraft("");
      photoTray.clear();
      setPhoto(null);
      return;
    }
    if (sendWithCheck(text) === false) return;
    setDraft("");
  };

  // TUTOR-FIX-2 T4.3 — at phone width the diagram is a BOTTOM SHEET docked ABOVE the composer
  // (never over the input): the dock's live height is published as --lt-dock-h, which the sheet's
  // `bottom` reads. ResizeObserver tracks the composer growing (tools row wrap, keyboard).
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const root = rootRef.current;
    const dock = dockRef.current;
    if (!root || !dock) return;
    const publish = () => {
      const h = Math.ceil(dock.getBoundingClientRect().height);
      if (h > 0) root.style.setProperty("--lt-dock-h", `${h}px`);
    };
    publish();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(publish);
    ro.observe(dock);
    return () => ro.disconnect();
  }, []);

  // TUTOR-FIX-2 T3 — "Continue" on a reply the model cut at its token limit: a normal message.
  const continueTurn = () => send("Please continue from where you stopped.");

  // TUTOR-UX-1 — one thread turn (moved out of the JSX unchanged so the arrival divider can sit
  // between two turns).
  const renderTurn = (m: TutorTurn, i: number) => {
      if (m.role === "user") {
        return (
          <Fragment key={i}>
          {m.check && keepsCheckInThread(m) && m.check.q !== keptCheckId && !messages.slice(i + 1).some((x) => x.check?.q === m.check!.q && keepsCheckInThread(x)) && <TutorCheckRecap topicKey={canonicalTopicKey} check={m.check} />}
          <div className="lt-tutor__s">
            <span>
              {m.image ? (
                <img
                  className="lt-tutor__simg"
                  src={`data:${m.image.imageMimeType};base64,${m.image.imageBase64}`}
                  alt="The photo you attached"
                />
              ) : m.hasImage ? (
                <em className="lt-tutor__simgnote">Photo attached</em>
              ) : null}
              <MathText text={m.content.trim()} />
            </span>
          </div>
          </Fragment>
        );
      }
      if (m.kind === "away-cue") {
        // Fix 2 (de-dupe): while a holding banner is live it carries the same
        // "holding your place" line — render exactly one, so suppress the away
        // bubble here. Resolved round-trips (pending cleared) still show it as history.
        if (pending) return null;
        return (
          <div key={i} className="lt-tutor__away">
            <span aria-hidden="true">⏸</span> {m.content}
          </div>
        );
      }
      // TUTOR-INLINE-FIG-1: the figure image itself, right in the bubble (no panel needed; works on a phone).
      let inlineFig: ReturnType<typeof inlineFigureFor> = null;
      let figNcertLink: ReturnType<typeof ncertFigurePageLink> = null;
      if (m.figure) {
        let ask = "";
        for (let j = i - 1; j >= 0; j--) {
          if (messages[j].role === "user") { ask = messages[j].content; break; }
        }
        inlineFig = inlineFigureFor({ subject, topicKey: canonicalTopicKey, conceptKey: m.figure, ask });
        // TUTOR-AUTO-FIG-1: the exact NCERT page of this concept (its own chapter), or nothing - never page 1 in its place.
        const page = resolveConceptVisual({ subject, topicKey: canonicalTopicKey, conceptKey: m.figure })?.ncertPage ?? null;
        figNcertLink = ncertFigurePageLink(page, selfHref);
      }
      return (
        <div
          key={i}
          className={m.kind === "return-result" ? "lt-tutor__t lt-tutor__t--return" : "lt-tutor__t"}
        >
          <TutorText text={renameLegacyToolName(m.content)} />
          {/* TUTOR-FIX-2 T3 — the LATEST cut-off reply carries a "Continue" button (a
              normal message); an older one keeps only the honest note. */}
          {m.truncated && (
            <p className="lt-tutor__cutnote">
              This answer was cut short.
              {latestTutor?.index === i && status !== "sending" && (
                <button
                  type="button"
                  className="lt-tutor__continue"
                  data-testid="tutor-continue"
                  onClick={continueTurn}
                >
                  Continue
                </button>
              )}
            </p>
          )}
          {/* TUTOR-VISUAL-1 V6 - the accurate drawing the server validated for this turn. */}
          {m.drawing && (
            <Suspense fallback={null}>
              <TutorDrawing spec={m.drawing} />
            </Suspense>
          )}
          {m.figure && inlineFig && (
            <figure className="lt-tutor__figure" data-testid="tutor-inline-figure">
              <img className="lt-tutor__figimg" src={inlineFig.src} alt={inlineFig.alt} loading="lazy" decoding="async" />
              <figcaption className="lt-tutor__figcap">
                <span>{inlineFig.caption}</span>
                {figNcertLink && (
                  <Link className="lt-tutor__figlink" to={figNcertLink.to} data-testid="tutor-inline-figure-ncert">
                    {inlineFig.preview && figNcertLink.page ? figNcertLink.label.replace("See Fig. on", "Open") : figNcertLink.label}
                  </Link>
                )}
              </figcaption>
            </figure>
          )}
          {/* TUTOR-AUTO-FIG-1 §1.2: no image but the NCERT page is known -> one tap opens the reader AT that page. */}
          {m.figure && !inlineFig && figNcertLink && (
            <Link className="lt-tutor__refchip" to={figNcertLink.to} data-testid="tutor-figure-ncert-page">
              <span aria-hidden="true">&#128214;</span> {figNcertLink.label}
            </Link>
          )}
          {m.figure && !inlineFig && !figNcertLink && (
            <button
              type="button"
              className="lt-tutor__refchip"
              onClick={() => m.figure && openFigure(m.figure)}
            >
              <span aria-hidden="true">&#128196;</span> See the diagram
            </button>
          )}
        </div>
      );
  };

  return (
    <div className="lt-tutor" ref={rootRef}>
      <style>{TUTOR_CSS}</style>

      {/* Nameless, warm header — back + concept + Class 10 + language */}
      <header className="lt-tutor__top">
        {/* TUTOR-MI-FIX-1 A4 - back to Progress names it ("← Progress"); every other return keeps the arrow. */}
        {returnsToProgress(searchParams.get("returnTo")) ? (
          <Link to={backHref} className="lt-tutor__back lt-tutor__back--named" aria-label={`Back to ${PROGRESS_BACK_LABEL}`} data-testid="tutor-back-progress">
            <span aria-hidden="true">&larr;</span> {PROGRESS_BACK_LABEL}
          </Link>
        ) : (
          <Link to={backHref} className="lt-tutor__back" aria-label="Back">
            <span aria-hidden="true">&larr;</span>
          </Link>
        )}
        <div className="lt-tutor__ttl">
          <div className="lt-tutor__c">{concept ? `${topicLabel} · ${concept}` : topicLabel}</div>
          <div className="lt-tutor__s2">Class 10 · ask anything on this chapter</div>
        </div>
        {resolvedVisual && !panelOpen && (
          <button
            type="button"
            className="lt-tutor__reopen"
            onClick={() => setPanelOpen(true)}
          >
            <span aria-hidden="true">&#128196;</span> Diagram
          </button>
        )}
        <label className="lt-tutor__lang">
          <span className="lt-tutor__lang-lbl">Language</span>
          <select
            className="lt-tutor__lang-sel"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Explanation language"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div className="lt-tutor__body">
        {/* Chat panel — primary, full-width when the explanation panel is closed */}
        <section className="lt-tutor__chat">
          <UsageWarning scope="tutor" selfRead refreshKey={status === "sending" ? null : messages.length} />
          <div className="lt-tutor__stream" ref={streamRef} role="log" aria-live="polite">
            {/* TUTOR-STICKY-1 — the last days of a trial: what the tutor did for this student (real counts only).
                Inside the stream, so it scrolls away with the thread and never pins space over the composer. */}
            <TrialTutorSummary surface="tutor" />
            {/* Opener shows only for a fresh session (no persisted thread) */}
            {messages.length === 0 && (
              <>
                {/* TUTOR-STICKY-1 — arriving with no question to anchor on: offer today's lost marks. */}
                {!questionId && !searchParams.get("from") && <DailyFixCard surface="tutor" />}
                <div className="lt-tutor__t">
                  <MathText text={opener.text} />
                </div>
                <div className="lt-tutor__forks">
                  {opener.forks.map((f) => (
                    <button
                      key={f.label}
                      type="button"
                      className="lt-tutor__fork"
                      onClick={() => send(f.send)}
                    >
                      {f.label}
                    </button>
                  ))}
                  {/* TUTOR-FIX-2 T11 — the two round trips as opener chips: they open the
                      overlays directly, no model turn needed. */}
                  <button
                    type="button"
                    className="lt-tutor__fork lt-tutor__fork--go"
                    data-testid="tutor-chip-check"
                    onClick={openCheckImproveOverlay}
                  >
                    Get my answer marked
                  </button>
                  <button
                    type="button"
                    className="lt-tutor__fork lt-tutor__fork--go"
                    data-testid="tutor-chip-practice"
                    onClick={openQuickPracticeOverlay}
                  >
                    Practise this chapter
                  </button>
                </div>
              </>
            )}

            {messages.map((m, i) => (
              <Fragment key={i}>
                {i === arrivalIdx ? arrivalDivider : null}
                {renderTurn(m, i)}
              </Fragment>
            ))}
            {arrivalIdx === messages.length ? arrivalDivider : null}

            {/* TUTOR-STICKY-1 — the one-tap check under the latest live reply, then the next lost mark. */}
            {checkOffered && (
              <TutorCheckCard
                key={liveReplyAt}
                topicKey={canonicalTopicKey}
                topicLabel={topicLabel}
                subject={subject}
                concept={concept}
                anchorId={questionId}
                excludeIds={checkExcludeIds(offeredCheckIdsRef.current, messages)}
                keepId={keptCheckId}
                fixKey={fixKey || null}
                uid={user && !user.isLocalSession ? user.uid : null}
                user={user}
                onOffered={(id) => {
                  offeredCheckIdsRef.current = [...offeredCheckIdsRef.current, id];
                  liveCheckRef.current = { q: id, at: liveReplyAt };
                }}
                onPicked={(pick, correct) => {
                  if (liveCheckRef.current) liveCheckRef.current = { ...liveCheckRef.current, pick, correct };
                }}
                onAsk={sendWithCheck}
                onResolved={() => setCheckDoneAt(liveReplyAt)}
              />
            )}
            {checkOffered && fixKey && checkDoneAt === liveReplyAt && <TutorNextFix fixKey={fixKey} />}

            {/* One-shot follow-up quick-reply after a reframed return-opener */}
            {returnFollow && !pending && (
              <div className="lt-tutor__forks">
                <button type="button" className="lt-tutor__fork" onClick={() => send(returnFollow.send)}>
                  {returnFollow.label}
                </button>
              </div>
            )}

            {/* Pending round-trip — ONE actionable, dismissable holding banner (Fix 2).
                Never an indefinite "still waiting": re-engaging (send), checking, or the
                dismiss all clear it. */}
            {pending && (
              <div className="lt-tutor__pending">
                <span>
                  Back from your {pending.note || "practice"}? I&rsquo;ll read the result — or just tell me how it
                  went.
                </span>
                <button type="button" className="lt-tutor__retry" onClick={recheckPending}>
                  I&rsquo;m back — check
                </button>
                <button
                  type="button"
                  className="lt-tutor__dismiss"
                  onClick={dismissPending}
                  aria-label="Dismiss"
                >
                  &times;
                </button>
              </div>
            )}

            {status === "sending" && (
              <div className="lt-tutor__typing" aria-label="Tutor is typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}
            {status === "error" && (
              <TutorErrorView
                state={errorState ?? { kind: "failed", message: error || "The tutor is unavailable right now." }}
                onRetry={retry}
                selfHref={selfHref}
              />
            )}
          </div>

          {/* TUTOR-FIX-2 T4.3 — the dock (offer CTA + composer); its height positions the phone
              diagram sheet ABOVE it. */}
          <div className="lt-tutor__dock" ref={dockRef}>
          <CbqTutorBonusBanner />
          {/* Round-trip CTA (Fix 3 / D-TUT-4/5). TUTOR-FIX-2 integration: the permanent pair
              below opens the SAME overlays with the SAME handlers, so the old under-reply
              "Practise this" / "Get my attempt marked" button would be a duplicate. Keep one:
              when the latest turn earns an offer (model tag or the intent rule), the matching
              permanent control is marked as the offer (`--offered`) instead. */}

          {showArrivalChips && concept && (
            <div className="lt-tutor__starters" role="group" aria-label="Ways to start" data-testid="tutor-concept-starters">
              {starterChips(concept).map((c) => (
                <button
                  key={c.text}
                  type="button"
                  className="lt-tutor__fork"
                  onClick={() => {
                    setDraft(c.text);
                    composerRef.current?.focus();
                  }}
                >
                  {c.text}
                </button>
              ))}
            </div>
          )}

          <form className="lt-tutor__composer" onSubmit={onSubmit} onPaste={onComposerPaste}>
            {/* TUTOR-FIX-2 T11 — the two round trips, PERMANENT, next to the composer at every
                width: they open the overlays directly, never waiting on the model's wording. */}
            <div className="lt-tutor__tools" role="group" aria-label="Your work">
              <button
                type="button"
                className={`lt-tutor__tool${!pending && latestOffer === "check-improve" ? " lt-tutor__tool--offered" : ""}`}
                data-testid="tutor-tool-check"
                data-offered={!pending && latestOffer === "check-improve" ? "true" : undefined}
                onClick={openCheckImproveOverlay}
              >
                Get my answer marked
              </button>
              <button
                type="button"
                className={`lt-tutor__tool${!pending && latestOffer === "practice" ? " lt-tutor__tool--offered" : ""}`}
                data-testid="tutor-tool-practice"
                data-offered={!pending && latestOffer === "practice" ? "true" : undefined}
                onClick={openQuickPracticeOverlay}
              >
                Practise this chapter
              </button>
              {/* TUTOR-VISUAL-1 V1 - the chapter's NCERT book, PERMANENT, every chapter: opens the NCERT Hub reader
                  (at the diagram's page when the panel shows one) and closing the reader returns to THIS thread. */}
              {ncertLinks.map((l) => (
                <Link key={l.code} to={l.to} className="lt-tutor__tool lt-tutor__tool--ncert" data-testid={`tutor-tool-ncert-${l.code}`}>
                  {l.label}
                </Link>
              ))}
            </div>
            {imageEnabled && <PageTray tray={photoTray} disabled={status === "sending"} cropCopy={TUTOR_CROP_COPY} />}
            {imageEnabled && photo && photoTray.pages.length === 0 && (
              <div className="lt-tutor__prev" data-testid="tutor-photo-preview">
                <img
                  src={`data:${photo.imageMimeType};base64,${photo.imageBase64}`}
                  alt="The photo you are sending"
                  className="lt-tutor__previmg"
                />
                <span className="lt-tutor__prevname">Photo ready to send</span>
                <button
                  type="button"
                  className="lt-tutor__prevdel"
                  data-testid="tutor-photo-remove"
                  aria-label="Remove the photo"
                  onClick={() => {
                    photoTray.clear();
                    setPhoto(null);
                  }}
                  disabled={status === "sending"}
                >
                  &times;
                </button>
              </div>
            )}
            {imageEnabled && photoError && (
              <p className="lt-tutor__photoerr" role="alert" data-testid="tutor-photo-error">
                {photoError}
              </p>
            )}
            {imageEnabled && !photo && photoTray.pages.length === 0 && (
              <p className="lt-tutor__phint" data-testid="tutor-paste-hint">
                Photo or paste a screenshot
              </p>
            )}
            <div className="lt-tutor__cbar">
              {imageEnabled && (
                <>
                  <button
                    type="button"
                    className="lt-tutor__attach"
                    data-testid="tutor-attach"
                    aria-label="Attach a photo of a question or page"
                    title="Attach a photo"
                    disabled={status === "sending" || photoTray.busy || Boolean(photo)}
                    onClick={() => photoInputRef.current?.click()}
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
                      <circle cx="12" cy="12.5" r="3.5" />
                    </svg>
                  </button>
                  {/* No `capture`, never `multiple`: a phone offers Camera or Gallery, a desktop its file picker. */}
                  <input
                    ref={photoInputRef}
                    className="lt-tutor__file"
                    type="file"
                    accept="image/jpeg,image/png"
                    data-testid="tutor-attach-input"
                    onChange={(e) => {
                      const files = e.target.files ? Array.from(e.target.files) : [];
                      e.target.value = "";
                      setPhotoError(null);
                      photoTray.addFiles(files.slice(0, 1), { replace: true });
                    }}
                  />
                </>
              )}
              <textarea
                ref={composerRef}
                className="lt-tutor__input"
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onComposerKeyDown}
                placeholder="Ask a doubt — English, Hindi or Hinglish"
                aria-label={`Ask about ${topicLabel}`}
                disabled={status === "sending"}
                autoComplete="off"
              />
              <button
                type="submit"
                className="lt-tutor__send"
                aria-label="Send"
                disabled={status === "sending" || (!draft.trim() && !photo)}
              >
                <span aria-hidden="true">&uarr;</span>
              </button>
            </div>
            <div className="lt-tutor__foot">
              CBSE Class-10 · NCERT-grounded · graded work stays in Answer Checker / Practice
            </div>
          </form>
          </div>
        </section>

        {/* Explanation panel (Stage 3, D-TUT-13 panel 2). Split on desktop, overlay on
            mobile — width toggled by --closed (CSS-driven). Renders the resolved visual;
            closed when there is nothing to show, so it never occupies space empty. */}
        <aside
          className={showPanel ? "lt-tutor__panel" : "lt-tutor__panel lt-tutor__panel--closed"}
          aria-hidden={!showPanel}
        >
          {showPanel && resolvedVisual && (
            <ExplanationPanel
              visual={resolvedVisual}
              onClose={() => setPanelOpen(false)}
              onOpenNcert={openNcert}
            />
          )}
        </aside>
      </div>

      {/* Exact NCERT page (D-TUT-14 #1) — the shared modal, opened from the panel. */}
      <NcertPageModal pageRef={ncertRef} onClose={() => setNcertRef(null)} />

      {/* Tutor⇄C&I overlay (build v1.1). The "Get my attempt marked" CTA opens the REAL
          DesktopCheckImprovePage as an in-tree panel over the dimmed tutor — the student
          never leaves the thread. On close it hands the graded record + the in-memory
          question straight back (closeCheckImprove → the poll-free return-opener). Fixed
          positioning means it renders above the tutor shell regardless of its overflow. */}
      <TutorCheckImproveOverlay open={checkImproveOverlayOpen} onClose={closeCheckImprove} />

      {/* Tutor⇄Quick-Practice overlay (the C&I overlay's twin). The "Practise this" CTA opens
          the REAL PracticePage as an in-tree panel over the dimmed tutor — a nested MemoryRouter
          seeded with the round-trip URL, so the student practises a scoped set WITHOUT leaving the
          thread. On close the tutor reads back the graded set (closeQuickPractice → the shipped
          composePracticeRecordReturnOpener storage round-trip). */}
      <TutorQuickPracticeOverlay
        open={quickPracticeOverlayOpen}
        onClose={closeQuickPractice}
        seedUrl={quickPracticeHref}
      />
    </div>
  );
}

const TUTOR_CSS = `
.lt-tutor {
  --lt-green: hsl(152, 55%, 45%);
  --lt-green-deep: hsl(152, 60%, 30%);
  --lt-green-tint: hsl(152, 50%, 96%);
  --lt-green-line: hsl(152, 42%, 86%);
  --lt-ink: hsl(220, 25%, 14%);
  --lt-soft: hsl(220, 15%, 42%);
  --lt-faint: hsl(220, 15%, 60%);
  --lt-line: hsl(220, 20%, 92%);
  --lt-bg: hsl(210, 30%, 99%);
  --lt-amber-ink: hsl(35, 55%, 38%);
  --lt-amber-bg: hsl(42, 90%, 96%);
  --lt-amber-line: hsl(40, 60%, 84%);
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  color: var(--lt-ink);
  background: #fff;
  /* Lock the shell to the visible viewport so the composer stays pinned and there is
     no empty gap below it at mobile width (100dvh tracks the mobile URL bar). */
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 100vh;
  height: 100dvh;
  z-index: 40;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.lt-tutor__top {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px clamp(14px, 3vw, 24px);
  border-bottom: 1px solid var(--lt-line);
  flex: none;
}
.lt-tutor__back {
  color: var(--lt-faint);
  font-size: 20px;
  line-height: 1;
  text-decoration: none;
  padding: 4px 6px;
  border-radius: 8px;
}
.lt-tutor__back:hover { color: var(--lt-ink); background: var(--lt-bg); }
.lt-tutor__back--named { width: auto; padding: 0 10px; gap: 4px; font-size: 13px; font-weight: 600; white-space: nowrap; }
.lt-tutor__ttl { flex: 1; min-width: 0; }
.lt-tutor__c {
  font-family: var(--font-display, "Fraunces", Georgia, serif);
  font-weight: 600;
  font-size: 16px;
  color: hsl(215, 45%, 16%);
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.lt-tutor__s2 { font-size: 11.5px; color: var(--lt-faint); }
.lt-tutor__lang { display: inline-flex; align-items: center; gap: 6px; flex: none; }
.lt-tutor__lang-lbl { font-size: 11px; color: var(--lt-faint); font-weight: 600; }
.lt-tutor__lang-sel {
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 12.5px;
  font-weight: 500;
  color: var(--lt-soft);
  background: var(--lt-bg);
  border: 1px solid var(--lt-line);
  border-radius: 8px;
  padding: 5px 8px;
  cursor: pointer;
}
.lt-tutor__body { flex: 1; display: flex; min-height: 0; }
.lt-tutor__chat { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.lt-tutor__stream {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px clamp(14px, 4vw, 40px) 10px;
  max-width: 860px;
  width: 100%;
  margin: 0 auto;
}
.lt-tutor__t {
  max-width: 92%;
  margin: 0 0 15px;
  font-size: 15px;
  line-height: 1.62;
  color: var(--lt-ink);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.lt-tutor__t--return {
  border-left: 3px solid var(--lt-green);
  padding-left: 12px;
  background: var(--lt-green-tint);
  border-radius: 0 10px 10px 0;
  padding-top: 10px;
  padding-bottom: 10px;
  padding-right: 12px;
  max-width: 96%;
}
.lt-tutor__s { display: flex; justify-content: flex-end; margin: 0 0 15px; }
.lt-tutor__simg { display: block; max-width: 100%; max-height: 180px; border-radius: 10px; margin: 0 0 6px; object-fit: contain; background: rgba(255,255,255,0.15); }
.lt-tutor__simgnote { display: block; font-size: 12.5px; opacity: 0.9; margin: 0 0 4px; }
.lt-tutor__attach {
  flex: none; width: 34px; height: 34px; border-radius: 10px; border: none; background: transparent;
  color: var(--lt-ink); display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
}
.lt-tutor__attach:disabled { opacity: 0.4; cursor: default; }
.lt-tutor__file { display: none; }
.lt-tutor__attach { margin-left: -8px; }
.lt-tutor__prev { display: flex; align-items: center; gap: 10px; margin: 0 0 6px; padding: 6px; border: 1px solid var(--lt-line); border-radius: 12px; background: #fff; }
.lt-tutor__previmg { width: 48px; height: 48px; object-fit: cover; border-radius: 8px; }
.lt-tutor__prevname { flex: 1; font-size: 13px; color: var(--lt-ink); }
.lt-tutor__prevdel { flex: none; width: 34px; height: 34px; border-radius: 10px; border: 1px solid var(--lt-line); background: #fff; font-size: 18px; line-height: 1; cursor: pointer; color: var(--lt-ink); }
.lt-tutor__phint { margin: 0 0 4px 2px; font-size: 12px; line-height: 1.3; color: var(--lt-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lt-tutor__photoerr { margin: 0 0 6px; font-size: 13px; line-height: 1.4; color: #b42318; font-weight: 600; }
/* TUTOR-FIX-1219 ([FU-TUTOR-STUDENT-BUBBLE-NESTED-SPAN]): the bubble is the ONE direct child span. A descendant selector
   also styled MathText's own spans as nested bubbles (each block, padded, max-width 82% of the one around it), so "hi"
   came out one letter per line. Inner spans stay plain inline text. */
.lt-tutor__s > span {
  display: block;
  width: fit-content;
  min-width: 0;
  background: var(--lt-green);
  color: #fff;
  font-size: 14.5px;
  line-height: 1.5;
  padding: 9px 13px;
  border-radius: 15px;
  border-bottom-right-radius: 5px;
  max-width: 82%;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.lt-tutor__away {
  display: flex;
  align-items: center;
  gap: 7px;
  justify-content: center;
  width: fit-content;
  margin: 4px auto 15px;
  font-size: 12px;
  font-weight: 600;
  color: var(--lt-amber-ink);
  background: var(--lt-amber-bg);
  border: 1px solid var(--lt-amber-line);
  border-radius: 999px;
  padding: 7px 14px;
  text-align: center;
}
.lt-tutor__pending {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--lt-amber-ink);
  background: var(--lt-amber-bg);
  border: 1px solid var(--lt-amber-line);
  border-radius: 12px;
  padding: 11px 14px;
  margin: 2px 0 14px;
}
.lt-tutor__forks { display: flex; flex-wrap: wrap; gap: 8px; margin: 2px 0 14px; }
.lt-tutor__now {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 14px 0 6px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--lt-green-deep);
}
.lt-tutor__now::before,
.lt-tutor__now::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--lt-green-line);
}
.lt-tutor__now span { max-width: 80%; text-align: center; overflow-wrap: anywhere; }
.lt-tutor__starters { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 12px 0; }
.lt-tutor__fork {
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 13px;
  font-weight: 500;
  color: var(--lt-green-deep);
  background: #fff;
  border: 1px solid var(--lt-green-line);
  border-radius: 999px;
  padding: 8px 14px;
  cursor: pointer;
}
.lt-tutor__fork:hover { background: var(--lt-green-tint); }
.lt-tutor__typing { display: flex; gap: 5px; padding: 4px 2px 12px; }
.lt-tutor__typing span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--lt-faint);
  animation: lt-tutor-bounce 1.2s infinite ease-in-out;
}
.lt-tutor__typing span:nth-child(2) { animation-delay: 0.15s; }
.lt-tutor__typing span:nth-child(3) { animation-delay: 0.3s; }
@keyframes lt-tutor-bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
  30% { transform: translateY(-4px); opacity: 1; }
}
.lt-tutor__notin {
  margin: auto;
  max-width: 520px;
  padding: 32px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: flex-start;
}
.lt-tutor__notin-h {
  font-size: 1.25rem;
  margin: 0;
}
.lt-tutor__notin-p {
  margin: 0;
  line-height: 1.5;
}
.lt-tutor__err {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 13.5px;
  color: hsl(4, 60%, 42%);
  background: hsl(4, 70%, 97%);
  border: 1px solid hsl(4, 60%, 90%);
  border-radius: 10px;
  padding: 10px 13px;
  margin: 2px 0 12px;
}
.lt-tutor__retry {
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--lt-green-deep);
  background: #fff;
  border: 1px solid var(--lt-green-line);
  border-radius: 8px;
  padding: 5px 11px;
  cursor: pointer;
}
.lt-tutor__dismiss {
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 16px;
  line-height: 1;
  color: var(--lt-amber-ink);
  background: transparent;
  border: none;
  border-radius: 8px;
  padding: 2px 6px;
  cursor: pointer;
  margin-left: auto;
}
.lt-tutor__dismiss:hover { background: rgba(0, 0, 0, 0.05); }
.lt-tutor__actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
  padding: 8px clamp(14px, 4vw, 40px) 0;
  max-width: 860px;
  width: 100%;
  margin: 0 auto;
  flex: none;
}
.lt-tutor__action {
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--lt-green-deep);
  background: var(--lt-green-tint);
  border: 1px solid var(--lt-green-line);
  border-radius: 10px;
  padding: 8px 14px;
  cursor: pointer;
}
.lt-tutor__action:hover { background: #fff; border-color: var(--lt-green); }
.lt-tutor__composer {
  padding: 10px clamp(14px, 4vw, 40px) 12px;
  border-top: 1px solid var(--lt-line);
  flex: none;
  max-width: 860px;
  width: 100%;
  margin: 0 auto;
}
.lt-tutor__cbar {
  display: flex;
  align-items: flex-end;
  gap: 9px;
  background: var(--lt-bg);
  border: 1px solid var(--lt-line);
  border-radius: 14px;
  padding: 6px 7px 6px 14px;
}
.lt-tutor__cbar:focus-within { border-color: var(--lt-green-line); background: #fff; }
.lt-tutor__input {
  flex: 1;
  border: none;
  background: transparent;
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 14px;
  line-height: 1.45;
  color: var(--lt-ink);
  outline: none;
  resize: none;
  min-height: 22px;
  max-height: 144px;
  overflow-y: auto;
  padding: 6px 0;
}
.lt-tutor__input::placeholder { color: var(--lt-faint); }
.lt-tutor__send {
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: none;
  background: var(--lt-green);
  color: #fff;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
}
.lt-tutor__send:disabled { opacity: 0.45; cursor: default; }
.lt-tutor__foot { font-size: 10.5px; color: var(--lt-faint); text-align: center; margin-top: 7px; }
.lt-tutor__panel {
  flex: none;
  width: 340px;
  border-left: 1px solid var(--lt-line);
  background: var(--lt-bg);
  transition: width 0.2s ease;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.lt-tutor__panel--closed { width: 0; border-left: none; overflow: hidden; }

/* Header "Diagram" reopen (shown when a figure exists but the panel is closed). */
.lt-tutor__reopen {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 12px;
  font-weight: 600;
  color: var(--lt-green-deep);
  background: var(--lt-green-tint);
  border: 1px solid var(--lt-green-line);
  border-radius: 8px;
  padding: 6px 10px;
  cursor: pointer;
}
.lt-tutor__reopen:hover { background: #fff; border-color: var(--lt-green); }

/* TUTOR-INLINE-FIG-1: the NCERT figure rendered inside the reply bubble. */
.lt-tutor__figure { margin: 8px 0 2px; max-width: 520px; }
.lt-tutor__figimg {
  display: block;
  width: 100%;
  max-width: 520px;
  height: auto;
  background: #fff;
  border: 1px solid var(--lt-green-line);
  border-radius: 10px;
}
.lt-tutor__figcap {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 12px;
  margin-top: 5px;
  font-size: 12.5px;
  color: var(--lt-soft);
}
.lt-tutor__figlink { font-weight: 600; color: var(--lt-green-deep); text-decoration: underline; }

/* Inline "See the diagram" chip under a tutor turn that signalled a figure. */
.lt-tutor__refchip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--lt-green-deep);
  background: #fff;
  border: 1px dashed var(--lt-green-line);
  border-radius: 9px;
  padding: 7px 11px;
  margin-top: 4px;
  cursor: pointer;
}
.lt-tutor__refchip:hover { background: var(--lt-green-tint); }
a.lt-tutor__refchip { text-decoration: none; min-height: 40px; box-sizing: border-box; }

/* TUTOR-FIX-1: honest note under a tutor turn the model stopped at its token limit. */
.lt-tutor__cutnote {
  margin: 6px 0 0;
  font-size: 12.5px;
  font-style: italic;
  color: var(--lt-soft);
}

/* TUTOR-FIX-2 T3: the "Continue" on a cut-off reply. */
.lt-tutor__continue {
  margin-left: 8px;
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 12.5px;
  font-style: normal;
  font-weight: 600;
  color: var(--lt-green-deep);
  background: var(--lt-green-tint);
  border: 1px solid var(--lt-green-line);
  border-radius: 8px;
  padding: 5px 11px;
  cursor: pointer;
}

/* TUTOR-FIX-2 T11: the permanent pair next to the composer, and the opener chips. */
.lt-tutor__dock { flex: none; }
.lt-tutor__tools { display: flex; gap: 8px; margin: 0 0 8px; }
.lt-tutor__tool {
  flex: 1 1 0;
  min-width: 0;
  min-height: 36px;
  font-family: var(--font-body, "Inter", system-ui, sans-serif);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--lt-green-deep);
  background: #fff;
  border: 1px solid var(--lt-green-line);
  border-radius: 10px;
  padding: 7px 10px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lt-tutor__tool:hover { background: var(--lt-green-tint); border-color: var(--lt-green); }
.lt-tutor__tool--ncert { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }
/* TUTOR-VISUAL-1 V1 (review): the row WRAPS. Under 480px the two round trips share the first line in full and the
   NCERT link(s) take their own line, so no label is cut (Trigonometry has two NCERT chapters). */
.lt-tutor__tools { flex-wrap: wrap; }
@media (max-width: 480px) {
  .lt-tutor__tool { flex: 1 1 calc(50% - 4px); }
  .lt-tutor__tool--ncert { flex: 1 1 calc(50% - 4px); }
}
/* The tutor's latest turn offered this round trip: the permanent control carries the offer. */
.lt-tutor__tool--offered { background: var(--lt-green-deep); color: #fff; border-color: var(--lt-green-deep); }
.lt-tutor__tool--offered:hover { background: var(--lt-green-deep); border-color: var(--lt-green-deep); }
.lt-tutor__fork--go { background: var(--lt-green-tint); font-weight: 600; }

/* TUTOR-FIX-2 T7: the typed failure states. */
.lt-tutor__upgrade {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  background: var(--lt-green-tint);
  border: 1px solid var(--lt-green-line);
  border-radius: 12px;
  padding: 13px 15px;
  margin: 2px 0 12px;
}
.lt-tutor__upgrade-h { margin: 0; font-weight: 700; font-size: 14.5px; color: var(--lt-ink); }
.lt-tutor__upgrade-p { margin: 0; font-size: 13.5px; color: var(--lt-soft); line-height: 1.5; }
.lt-tutor__upgrade .lt-tutor__action { text-decoration: none; }
.lt-tutor__limit {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 13.5px;
  color: var(--lt-amber-ink);
  background: var(--lt-amber-bg);
  border: 1px solid var(--lt-amber-line);
  border-radius: 10px;
  padding: 10px 13px;
  margin: 2px 0 12px;
}
.lt-tutor__limit .lt-tutor__retry { text-decoration: none; }
.lt-tutor__bonus {
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 1.4;
  color: var(--lt-soft);
  overflow-wrap: anywhere;
}

/* KaTeX: keep long display math from forcing a horizontal page scroll on mobile. */
.lt-tutor__t .katex-display { overflow-x: auto; overflow-y: hidden; margin: 0.4em 0; }

/* Mobile reflow — pure CSS, no JS width branch. The explanation panel (Stage 3)
   overlays instead of splitting; the chat stays full-viewport.
   TUTOR-FIX-2 T4.3 — the panel is a BOTTOM SHEET docked ABOVE the composer (bottom =
   --lt-dock-h, the dock's measured height), so the input and the two tools stay visible and
   usable while the diagram is open; its own close (x) and the header "Diagram" toggle it. */
@media (max-width: 1023px) {
  .lt-tutor__stream { padding: 16px 16px 8px; }
  .lt-tutor__composer { padding: 10px 16px 12px; }
  .lt-tutor__actions { padding: 8px 16px 0; }
  .lt-tutor__panel {
    position: absolute;
    left: 0;
    right: 0;
    top: auto;
    bottom: var(--lt-dock-h, 132px);
    width: 100%;
    height: min(58%, 560px);
    border-left: none;
    border-top: 1px solid var(--lt-line);
    border-radius: 16px 16px 0 0;
    box-shadow: 0 -12px 32px rgba(8, 14, 24, 0.18);
    overflow: hidden;
    z-index: 6;
    transform: translateY(0);
    transition: transform 0.2s ease;
  }
  .lt-tutor__panel--closed {
    width: 100%;
    transform: translateY(calc(100% + var(--lt-dock-h, 132px)));
    visibility: hidden;
    box-shadow: none;
  }
  .lt-tutor__lang-lbl { display: none; }
}
`;
