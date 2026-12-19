/**
 * HUB-TS-1 - the Practice hub's Test Series chooser (a bottom sheet on a phone, a dialog from 640 px). LAZY: the hub imports it with
 * React.lazy and mounts it only after a tap (or a `?ct=1` / `?ts=` arrival), so the landing's first paint and bundle do not grow.
 *
 *   1 Subject (Maths | Science)  2 Chapter tests | Full-length tests
 *   3a chapters in syllabus order, "k of P done" from the student's own records   3b full-length papers by the calendar's two rounds
 *   4  paper tiles 1..P for the chosen chapter (hidden while P = 1)                CTA -> the exact URLs /test-series opens
 *   + the FRESH options (today's Chapter Test / Full Mock draw, unchanged).
 *
 * Nothing here gates or grants anything: access is the routes' own (MockViewGate, the series start/written-check gates).
 *
 * TS-DIFF-2 (owner, 9 Dec 2026: "Test Series papers everywhere"): every paper tile, chapter or full-length, carries its relative
 * Easier / Standard / Harder label and each tab has the "All / Easier / Standard / Harder" filter, exactly as on /test-series. The
 * labels (paperDifficulty.json) are fetched only once this dialog is open; until then - or under VITE_TS_DIFFICULTY_DISABLED, or on a
 * failed load - the chooser is exactly as before. The FRESH options are never labelled (a fresh draw is not a pinned paper).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSubscription } from "../../hooks/useSubscription";
import { isPaidPremium } from "../../services/subscriptionService";
import { isTestSeriesPackOffered, testSeriesPriceLine } from "../../services/packs";
import { TsClockSlot } from "../packs/TestSeriesFoundingClause";
import { predictCbseExamDate } from "../../services/cbseExamDate";
import { withQuery } from "../../lib/desktop/navigation";
import { useNavigateAfterPaint } from "../../lib/useNavigateAfterPaint";
import { FREE_TESTS_ALLOWED, countTestsTaken } from "../../lib/testSeries/seriesAccess";
import { TEST_SERIES_PATH, chapterPaperCode, seriesProgress, seriesSchedule, type SeriesProgress, type SeriesSubject } from "../../lib/testSeries/testSeries";
import { chapterTestLandingPath } from "../practice/ChapterTestPicker";
import { writtenCheckGateDisabled } from "./WrittenCheckGate";
import { useTestSeriesOwnership } from "./testSeriesOwnership";
import type { SessionRecord } from "../../services/sessionRecords";
import {
  CHAPTER_PAPERS_PER_CHAPTER,
  chapterPaperHref,
  chapterPaperTiles,
  chapterRows,
  defaultChapterCode,
  defaultMockN,
  defaultPaperK,
  defaultPaperProgress,
  mockGroups,
  type PaperProgressFn,
} from "./seriesChooserModel";
import type { SeriesChooserTab } from "./hubTsFlag";
import { withReturnTo } from "../../lib/testSeries/seriesNav";
import {
  DIFFICULTY_EXPLAINER,
  DIFFICULTY_LABELS,
  filterByDifficulty,
  loadPaperDifficulty,
  noPaperOfLabelLine,
  tsDifficultyDisabled,
  type DifficultyFilter,
  type PaperDifficultyLabel,
  type PaperDifficultyMap,
} from "../../lib/testSeries/paperDifficulty";
import { paperStateOf, rowStateOf, rowStateWords, stateClass, stateWords, tileStatusText } from "./paperState";
import "./seriesChooser.css";

export interface SeriesChooserProps {
  open: boolean;
  onClose: () => void;
  /** Which tab it opens on (`?ct=1` / `?ts=1` -> chapter, `?ts=full` -> full). */
  initialTab?: SeriesChooserTab;
  initialSubject?: SeriesSubject;
  /** The hub URL the FRESH full-length test returns to (what the old "Full Test" card passed). */
  returnTo?: string;
  grade?: string;
  /** Test hooks / the multi-paper lane: papers per chapter, the URL of paper k, per-paper progress. */
  papersPerChapter?: number;
  paperHref?: (subject: SeriesSubject, topicKey: string, k: number) => string;
  paperProgress?: PaperProgressFn;
  /** Navigation that outlives this dialog (the hub's own deferred navigate): the chooser unmounts when it closes, which would cancel its own. */
  navigate?: (to: string) => void;
}

const FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
const SUBJECTS: readonly SeriesSubject[] = ["Maths", "Science"];

const DIFF_FILTERS: ReadonlyArray<{ id: DifficultyFilter; text: string }> = [{ id: "all", text: "All" }, ...DIFFICULTY_LABELS.map((l) => ({ id: l, text: l }))];

/** TS-DIFF-2: the "All / Easier / Standard / Harder" segment (same words as /test-series). */
function DiffFilter({ value, onPick, label, idPrefix }: { value: DifficultyFilter; onPick: (f: DifficultyFilter) => void; label: string; idPrefix: string }) {
  return (
    <div className="lt-tsc-seg lt-tsc-seg--4" role="group" aria-label={label} data-testid={`${idPrefix}-filter`}>
      {DIFF_FILTERS.map((f) => (
        <button key={f.id} type="button" aria-pressed={value === f.id} data-testid={`${idPrefix}-${f.id}`} onClick={() => onPick(f.id)}>
          {f.text}
        </button>
      ))}
    </div>
  );
}

function TileLabel({ label }: { label: PaperDifficultyLabel | undefined }) {
  return label ? (
    <span className={`lt-tsc-tile__d lt-tsc-tile__d--${label.toLowerCase()}`} data-testid="ts-tile-diff">
      {label}
    </span>
  ) : null;
}

export default function SeriesChooser({
  open,
  onClose,
  initialTab = "chapter",
  initialSubject = "Maths",
  returnTo = "/practice-hub",
  grade = "10",
  papersPerChapter = CHAPTER_PAPERS_PER_CHAPTER,
  paperHref = chapterPaperHref,
  paperProgress,
  navigate,
}: SeriesChooserProps) {
  const { user, loading: authLoading } = useAuth();
  const signedIn = Boolean(user?.uid) && !user?.isLocalSession;
  const uid = signedIn ? (user?.uid ?? null) : null;
  const ownNavigate = useNavigateAfterPaint();
  const navigateAfterPaint = navigate ?? ownNavigate;
  const popRef = useRef<HTMLDivElement | null>(null);

  const [subject, setSubject] = useState<SeriesSubject>(initialSubject);
  const [tab, setTab] = useState<SeriesChooserTab>(initialTab);
  const [pickedChapter, setPickedChapter] = useState<string | null>(null);
  const [pickedPaper, setPickedPaper] = useState<number | null>(null);
  const [pickedMock, setPickedMock] = useState<number | null>(null);
  // TS-DIFF-2: the labels arrive after the dialog opens (lazy chunk); null = not loaded, killed, or failed -> no chip, no filter.
  const [diff, setDiff] = useState<PaperDifficultyMap | null>(null);
  const [chFilter, setChFilter] = useState<DifficultyFilter>("all");
  const [fullFilter, setFullFilter] = useState<DifficultyFilter>("all");
  useEffect(() => {
    if (!open || diff || tsDifficultyDisabled()) return undefined;
    let live = true;
    void loadPaperDifficulty().then((m) => {
      if (live) setDiff(m);
    });
    return () => {
      live = false;
    };
  }, [open, diff]);

  // ── The student's own records (the SAME source /test-series reads); signed out -> none, no progress text ──
  const [records, setRecords] = useState<SessionRecord[] | null>(null);
  useEffect(() => {
    if (!open || authLoading || !uid) {
      setRecords(null);
      return undefined;
    }
    let live = true;
    import("../../services/sessionRecords")
      .then((m) => m.getSessionRecordsFromCloud(uid))
      .then((r) => {
        if (live) setRecords(r);
      })
      .catch(() => {
        if (live) setRecords([]);
      });
    return () => {
      live = false;
    };
  }, [open, authLoading, uid]);
  const progress: SeriesProgress | null = useMemo(() => (records ? seriesProgress(records) : null), [records]);
  const paperProg = useMemo(() => paperProgress ?? defaultPaperProgress(progress), [paperProgress, progress]);

  // ── Access (display only): a Board Pass holder or a Test Series owner has everything; the rest see the free-test tag + price ──
  const subscription = useSubscription();
  const paid = signedIn && subscription.hydrated && isPaidPremium(subscription.status);
  const ownership = useTestSeriesOwnership(signedIn && subscription.hydrated && !paid ? uid : null);
  const gateOff = writtenCheckGateDisabled();
  const accessKnown = !signedIn || (subscription.hydrated && (paid || ownership.phase === "ready"));
  const entitled = gateOff || paid || ownership.owns;
  const testsTaken = records ? countTestsTaken(records) : null;
  let freeTag: string | null = null;
  if (accessKnown && !entitled) {
    if (!signedIn) freeTag = `${FREE_TESTS_ALLOWED} free test`;
    else if (testsTaken !== null) freeTag = testsTaken < FREE_TESTS_ALLOWED ? `${FREE_TESTS_ALLOWED} free test` : "Free test used";
  }
  const priceLine = accessKnown && !entitled && isTestSeriesPackOffered() ? testSeriesPriceLine(Date.now()) : null;

  // ── Derived selections ──
  const rows = useMemo(() => chapterRows(subject, progress, papersPerChapter, paperProg), [subject, progress, papersPerChapter, paperProg]);
  const chapterKey = rows.some((r) => r.test.code === pickedChapter) ? (pickedChapter as string) : defaultChapterCode(rows, progress !== null);
  const chapter = rows.find((r) => r.test.code === chapterKey)?.test ?? null;
  const tiles = useMemo(() => (chapter ? chapterPaperTiles(chapter, papersPerChapter, paperProg, paperHref) : []), [chapter, papersPerChapter, paperProg, paperHref]);
  // TS-DIFF-2: a paper's label by its series key (TS-CT-M01-3 / TS-FM-M7); the filters narrow the tiles, never to nothing.
  const chLabel = (k: number): PaperDifficultyLabel | undefined => (diff && chapter ? diff[`TS-${chapterPaperCode(chapter.baseCode, k)}`]?.label : undefined);
  const chShown = diff ? filterByDifficulty(tiles, chFilter, (t) => chLabel(t.k)) : null;
  const chNoMatch = Boolean(diff && chFilter !== "all" && tiles.length > 0 && chShown === null);
  const shownTiles = chShown ?? tiles;
  const paperK = pickedPaper !== null && shownTiles.some((t) => t.k === pickedPaper) ? pickedPaper : defaultPaperK(shownTiles, progress !== null);
  const chapterTile = shownTiles.find((t) => t.k === paperK) ?? null;
  const allGroups = useMemo(() => mockGroups(subject, progress), [subject, progress]);
  const mockLabel = (code: string): PaperDifficultyLabel | undefined => diff?.[`TS-${code}`]?.label;
  const groups = diff && fullFilter !== "all" ? allGroups.map((g) => ({ ...g, tiles: g.tiles.filter((t) => mockLabel(t.code) === fullFilter) })).filter((g) => g.tiles.length > 0) : allGroups;
  const shownGroups = groups.length ? groups : allGroups;
  const visibleMocks = shownGroups.flatMap((g) => g.tiles);
  const mockN = pickedMock !== null && visibleMocks.some((t) => t.n === pickedMock) ? pickedMock : (visibleMocks.find((t) => t.next) ?? visibleMocks[0])?.n ?? defaultMockN(allGroups, progress);
  const mockTile = visibleMocks.find((t) => t.n === mockN) ?? null;
  const schedule = useMemo(() => seriesSchedule(predictCbseExamDate("10")), []);
  const manyPapers = tiles.length > 1;

  const pickSubject = (s: SeriesSubject) => {
    setSubject(s);
    setPickedChapter(null);
    setPickedPaper(null);
    setPickedMock(null);
    setChFilter("all");
    setFullFilter("all");
  };

  const go = useCallback(
    (href: string, opts?: { paper?: boolean }) => {
      onClose();
      // TS-UX-SCORE-1: a numbered series paper opened from here remembers the hub, so its Back row leads back (a safe internal path only).
      // The path only: the hub URL may carry ?ts=full / ?ct=1, which would re-open this chooser on return.
      navigateAfterPaint(opts?.paper ? withReturnTo(href, typeof returnTo === "string" ? returnTo.split(/[?#]/)[0] : returnTo) : href);
    },
    [onClose, navigateAfterPaint, returnTo],
  );

  // Focus into the dialog on open, back to the opener on close; Tab cycles inside; Escape closes.
  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement as HTMLElement | null;
    const pop = popRef.current;
    pop?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    return () => {
      const now = document.activeElement;
      const lost = !now || now === document.body || (pop ? pop.contains(now) : false);
      if (lost && opener && opener.isConnected && typeof opener.focus === "function") opener.focus({ preventScroll: true });
    };
  }, [open]);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
      return;
    }
    if (e.key !== "Tab" || !popRef.current) return;
    const items = Array.from(popRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (e.shiftKey && (active === first || !active || !items.includes(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !active || !items.includes(active))) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;

  const freshChapterHref = chapter ? chapterTestLandingPath(subject, chapter.topicKey) : null;
  const freshFullHref = withQuery(`/full-mock/${grade}/${subject}`, new URLSearchParams({ source: "practice", returnTo }));
  const chapterCta = chapter ? `Start ${chapter.label}${manyPapers ? ` · Paper ${paperK}` : ""} →` : "Pick a chapter";
  const fullCta = `Start ${subject} · Full-Length Test ${mockN} →`;
  const roundTitle = (id: "round1" | "round2") => schedule?.find((r) => r.id === id);

  return createPortal(
    <div
      className="lt-tsc-ov"
      data-testid="ts-chooser"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lt-tsc-pop" ref={popRef} role="dialog" aria-modal="true" aria-label="Test Series" onKeyDown={onKeyDown}>
        <div className="lt-tsc-head">
          <h2 tabIndex={-1}>Test Series</h2>
          <button type="button" className="lt-tsc-x" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" focusable="false">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>
        <div className="lt-tsc-meta" data-testid="ts-chooser-meta">
          <span className="lt-tsc-tag" data-testid="ts-free-tag">
            {freeTag ?? ""}
          </span>
          <span className="lt-tsc-price" data-testid="ts-price">
            {priceLine ? <TsClockSlot variant="line" testId="ts-price-clock">{priceLine}</TsClockSlot> : null}
          </span>
          <Link className="lt-tsc-more" to={TEST_SERIES_PATH} onClick={onClose} data-testid="ts-more">
            How it works
          </Link>
        </div>

        <div className="lt-tsc-seg" role="group" aria-label="Subject">
          {SUBJECTS.map((s) => (
            <button key={s} type="button" aria-pressed={subject === s} data-testid={`ts-subject-${s}`} onClick={() => pickSubject(s)}>
              {s}
            </button>
          ))}
        </div>
        <div className="lt-tsc-seg" role="group" aria-label="Kind of test">
          <button type="button" aria-pressed={tab === "chapter"} data-testid="ts-tab-chapter" onClick={() => setTab("chapter")}>
            Chapter tests
          </button>
          <button type="button" aria-pressed={tab === "full"} data-testid="ts-tab-full" onClick={() => setTab("full")}>
            Full-length tests
          </button>
        </div>

        <div className="lt-tsc-body">
          {tab === "chapter" ? (
            <>
              {/* TS-UX-SCORE-1: the paper 1-5 picker sits ABOVE the chapter list, so a phone user sees papers 2-5 without scrolling past 13 chapters. */}
              {manyPapers && diff ? (
                <DiffFilter value={chFilter} onPick={(f) => setChFilter(f)} label="Filter chapter papers by difficulty" idPrefix="ts-ch-diff" />
              ) : null}
              {chNoMatch && chFilter !== "all" ? (
                <p className="lt-tsc-diffnote" role="status" data-testid="ts-ch-diff-none">
                  {noPaperOfLabelLine(chFilter)}
                </p>
              ) : null}
              {manyPapers ? (
                <div className={`lt-tsc-papers lt-tsc-papers--top${diff ? " lt-tsc-tiles--diff" : ""}`} role="group" aria-label="Paper" data-testid="ts-papers">
                  {shownTiles.map((t) => (
                    <button
                      key={t.k}
                      type="button"
                      className={`lt-tsc-tile${progress ? stateClass("lt-tsc-tile", paperStateOf(t.status)) : ""}`}
                      aria-pressed={t.k === paperK}
                      aria-label={`Paper ${t.k}, ${chLabel(t.k) ? `${chLabel(t.k)}, ` : ""}${stateWords(t.status, t.score)}`}
                      data-testid={`ts-paper-${t.k}`}
                      onClick={() => setPickedPaper(t.k)}
                    >
                      <span className="lt-tsc-tile__n">{t.k}</span>
                      <span className="lt-tsc-tile__s">{tileStatusText(t.status, t.score, progress ? "New" : "")}</span>
                      <TileLabel label={chLabel(t.k)} />
                    </button>
                  ))}
                </div>
              ) : null}
              <ul className="lt-tsc-list" aria-label={`${subject} chapters`} data-testid="ts-chapters">
                {rows.map((r) => {
                  // TS-STATE-COLOUR-1: the row's state from its own papers' records (signed out / loading -> no state, no colour).
                  const rs = progress ? rowStateOf(Array.from({ length: r.total }, (_, i) => paperProg(r.test, i + 1)?.status)) : "new";
                  return (
                  <li key={r.test.code}>
                    <button
                      type="button"
                      className={`lt-tsc-row${stateClass("lt-tsc-row", rs)}`}
                      aria-pressed={r.test.code === chapterKey}
                      aria-label={`${String(r.test.index).padStart(2, "0")} ${r.test.label}${r.label ? `, ${rowStateWords(rs)}, ${r.label}` : ""}`}
                      data-testid={`ts-chapter-${r.test.topicKey}`}
                      onClick={() => {
                        setPickedChapter(r.test.code);
                        setPickedPaper(null);
                      }}
                    >
                      <span className="lt-tsc-num">{String(r.test.index).padStart(2, "0")}</span>
                      <span className="lt-tsc-name">{r.test.label}</span>
                      <span className="lt-tsc-prog" data-testid="ts-chapter-progress">
                        {r.label ?? ""}
                      </span>
                    </button>
                  </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <div data-testid="ts-fulls">
              {diff ? <DiffFilter value={fullFilter} onPick={(f) => setFullFilter(f)} label="Filter full-length papers by difficulty" idPrefix="ts-full-diff" /> : null}
              {shownGroups.map((g) => {
                const row = roundTitle(g.round.id);
                return (
                  <section key={g.round.id} className="lt-tsc-round" aria-label={row?.title ?? g.round.id}>
                    <h3>
                      {row ? `${row.title} · ${row.when}` : `Tests ${g.round.from}–${g.round.to}`}
                    </h3>
                    <div className={`lt-tsc-tiles${diff ? " lt-tsc-tiles--diff" : ""}`}>
                      {g.tiles.map((t) => (
                        <button
                          key={t.n}
                          type="button"
                          className={`lt-tsc-tile${progress ? stateClass("lt-tsc-tile", paperStateOf(t.status)) : ""}`}
                          aria-pressed={t.n === mockN}
                          aria-label={`Full-Length Test ${t.n}, ${subject}, ${mockLabel(t.code) ? `${mockLabel(t.code)}, ` : ""}${t.next ? "next, " : ""}${stateWords(t.status, t.score)}`}
                          data-testid={`ts-mock-${t.n}`}
                          data-status={t.status}
                          onClick={() => setPickedMock(t.n)}
                        >
                          <span className="lt-tsc-tile__n">{t.n}</span>
                          <span className="lt-tsc-tile__s">{tileStatusText(t.status, t.score, t.next ? "Next" : "")}</span>
                          <TileLabel label={mockLabel(t.code)} />
                        </button>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
          {diff && (tab === "full" || manyPapers) ? (
            <p className="lt-tsc-diffnote" data-testid="ts-diff-note">
              {DIFFICULTY_EXPLAINER}
            </p>
          ) : null}
        </div>

        <div className="lt-tsc-foot">
          {tab === "chapter" ? (
            <>
              <button type="button" className="lt-tsc-go" data-testid="ts-go" disabled={!chapterTile} onClick={() => chapterTile && go(chapterTile.href, { paper: true })}>
                {chapterCta}
              </button>
              <button type="button" className="lt-tsc-fresh" data-testid="ts-fresh" disabled={!freshChapterHref} onClick={() => freshChapterHref && go(freshChapterHref)}>
                Or a fresh practice test on this chapter
              </button>
            </>
          ) : (
            <>
              <button type="button" className="lt-tsc-go" data-testid="ts-go" disabled={!mockTile} onClick={() => mockTile && go(mockTile.href, { paper: true })}>
                {fullCta}
              </button>
              <button type="button" className="lt-tsc-fresh" data-testid="ts-fresh" onClick={() => go(freshFullHref)}>
                Or a fresh full-length test
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
