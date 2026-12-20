// src/components/testAnalysis/TestAnalysisPanel.tsx
//
// TS-ANALYSIS-1 — the after-test analysis under a Chapter Test / Full Mock result: re-attempt
// the lost-marks questions, time per question, the 3 weakest chapters, this week's plan and the
// mistake notebook. DISPLAY + ROUTING only (see testAnalysisModel.ts). Mounted at the END of the
// results body, so nothing above it moves when the history arrives (CLS 0).

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import type { C12PaperClass } from "../testSeries/paperClassContext";
import { withPaperSubjects } from "../../lib/paperSubject";
import { Link, useLocation } from "react-router-dom";
import { tagWhenSeriesPaper } from "../../lib/testSeries/seriesNav";
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import { getAllSessionPerQuestionFromCloud, getSessionRecordsFromCloud } from "../../services/sessionRecords";
import {
  analyseHistory,
  analyseTest,
  buildRetryPlan,
  formatDuration,
  questionTimeRows,
  tsAnalysisDisabled,
  weakestChapters,
  notAttemptedChapters,
  takenSeriesMocks,
  weekPlan,
  type AnalysedQuestion,
  WEAK_EMPTY_LINE,
  notAttemptedYetLine,
  type AnalysisSurface,
  type DisplaySubject,
} from "./testAnalysisModel";
import { loadQuestionTimes } from "./questionTimes";
import { CLASS10_NOTEBOOK_LABEL, notebookGradeIndex, type NotebookGradeIndex } from "./notebookPdfSource";
import MistakeNotebook, { formatMarks } from "./MistakeNotebook";
import { currentIstDate, seriesCalendarRows } from "./seriesCalendar";
import "./testAnalysis.css";

export interface TestAnalysisCurrent {
  worksheetId: string;
  title: string;
  /** null = nothing graded to analyse yet (the panel renders nothing). */
  response: WorksheetGradeResponse | null;
  questionIds: readonly string[];
  chapterTopicKey?: string | null;
}

export interface TestAnalysisPanelProps {
  surface: AnalysisSurface;
  subject: DisplaySubject;
  uid: string | null | undefined;
  current: TestAnalysisCurrent;
  secondsPerMark: number;
  returnTo: string;
  /** C12-ANALYSIS-1: a Class 12 Test Series paper (its PaperClassContext). Present -> the Class 12 panel (lazy), fed only from
   *  Class 12 records; absent (every Class 10 page) -> this panel, unchanged. */
  c12?: C12PaperClass | null;
}

const C12TestAnalysisPanel = lazy(() => import("./C12TestAnalysisPanel"));

const RETRY_ANCHOR = "lt-tsa-retry";

type HistoryState = { status: "idle" | "loading" | "ready" | "error"; rows: AnalysedQuestion[]; worksheetIds: string[]; grades?: NotebookGradeIndex };

const EMPTY_RESPONSE: WorksheetGradeResponse = {
  ok: true,
  results: [],
  totalQuestions: 0,
  gradedCount: 0,
  pendingCount: 0,
  gradedMarksAwarded: 0,
  gradedMarksTotal: 0,
  worksheetTotalMarks: 0,
};

/** Rows the time table shows before the toggle when no question went over time. */
const TIME_ROWS_WHEN_NONE_OVER = 3;
const shownTimeRowsMin = (overCount: number): number => (overCount > 0 ? overCount : TIME_ROWS_WHEN_NONE_OVER);

export default function TestAnalysisPanel(props: TestAnalysisPanelProps) {
  if (!props.current.response || !Array.isArray(props.current.response.results)) return null;
  if (props.c12)
    return (
      <Suspense fallback={null}>
        <C12TestAnalysisPanel {...props} c12={props.c12} />
      </Suspense>
    );
  return <TestAnalysisPanelBody {...props} />;
}

function TestAnalysisPanelBody(props: TestAnalysisPanelProps) {
  const { surface, subject, uid, secondsPerMark, returnTo } = props;
  const current = { ...props.current, response: props.current.response ?? EMPTY_RESPONSE };
  const disabled = tsAnalysisDisabled(import.meta.env.VITE_TS_ANALYSIS_DISABLED);
  // TS-NAV-1: on a series paper every practice link leaving this panel carries `from=test-series&returnTo=<paper>` (an existing
  // returnTo is kept), so the page it opens has a Back that returns to the paper. Off a series paper: the link, unchanged.
  const loc = useLocation();
  const tag = (to: string) => (to.startsWith("/practice") ? tagWhenSeriesPaper(to, loc.pathname, loc.search) : to);

  const currentRows = useMemo(
    () =>
      analyseTest({
        worksheetId: current.worksheetId,
        title: current.title,
        surface,
        subject,
        gradedAt: Number.MAX_SAFE_INTEGER, // the test on screen is always the newest
        response: current.response,
        questionIds: current.questionIds,
        chapterTopicKey: current.chapterTopicKey ?? null,
      }),
    [current, surface, subject],
  );
  const retry = useMemo(() => buildRetryPlan(currentRows, returnTo), [currentRows, returnTo]);

  const times = useMemo(() => loadQuestionTimes(current.worksheetId), [current.worksheetId]);
  const timeRows = useMemo(
    () =>
      questionTimeRows(
        current.response.results.map((r) => ({ qNumber: r.qNumber, marks: Number(r.totalMarks) || 0 })),
        times,
        secondsPerMark,
      ),
    [current.response, times, secondsPerMark],
  );
  const measured = timeRows.some((r) => r.ms !== null);
  const overCount = timeRows.filter((r) => r.over).length;
  // TS-UX-SCORE-1: the table opens on the over-time rows (the first few rows when nothing went over); the rest sit behind a toggle.
  const [allTimes, setAllTimes] = useState(false);
  const shownTimeRows = allTimes ? timeRows : timeRows.filter((r, i) => (overCount > 0 ? r.over : i < TIME_ROWS_WHEN_NONE_OVER));
  const hiddenTimeRows = timeRows.length - shownTimeRows.length;

  const [history, setHistory] = useState<HistoryState>({ status: "idle", rows: [], worksheetIds: [] });
  useEffect(() => {
    if (disabled || !uid) return;
    let live = true;
    setHistory({ status: "loading", rows: [], worksheetIds: [] });
    Promise.all([getSessionRecordsFromCloud(uid), getAllSessionPerQuestionFromCloud(uid)])
      .then(([records, payloads]) => {
        if (live)
          setHistory({
            status: "ready",
            rows: analyseHistory(withPaperSubjects(records), payloads, current.worksheetId), // REVEAL-SUBJECT-1
            worksheetIds: records.map((r) => String(r.worksheetId ?? "")),
            grades: notebookGradeIndex(records, payloads),
          });
      })
      .catch(() => {
        if (live) setHistory({ status: "error", rows: [], worksheetIds: [] });
      });
    return () => {
      live = false;
    };
  }, [uid, current.worksheetId, disabled]);

  const allRows = useMemo(() => [...currentRows, ...history.rows], [currentRows, history.rows]);
  // MISTAKE-NOTEBOOK-PDF-1: each notebook row's stored grade (history) + the paper on screen, for the PDF report.
  const pdfSource = useMemo(() => {
    const grades = new Map(history.grades ?? []);
    for (const [k, v] of notebookGradeIndex([], [], { worksheetId: current.worksheetId, response: current.response })) grades.set(k, v);
    return { classLevel: "10" as const, productLabel: CLASS10_NOTEBOOK_LABEL, grades };
  }, [history.grades, current.worksheetId, current.response]);
  const weakest = useMemo(() => (history.status === "ready" ? weakestChapters(allRows) : []), [allRows, history.status]);
  // NOT-ATTEMPTED-1: chapters met only as not-attempted questions — named honestly, never as weak.
  const notYet = useMemo(() => (history.status === "ready" ? notAttemptedChapters(allRows) : []), [allRows, history.status]);
  const plan = useMemo(
    () =>
      history.status === "ready"
        ? weekPlan({
            retry: retry.groups.length ? { count: retry.groups.reduce((n, g) => n + g.ids.length, 0), testTitle: current.title } : null,
            weakest,
            subject,
            calendar: {
              rows: seriesCalendarRows(),
              todayIso: currentIstDate(),
              takenMocks: takenSeriesMocks([...history.worksheetIds, current.worksheetId]),
            },
          })
        : [],
    [history.status, history.worksheetIds, retry, weakest, subject, current.title, current.worksheetId],
  );

  if (disabled) return null;

  const scrollToRetry = () => document.getElementById(RETRY_ANCHOR)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <section className="lt-tsa" aria-label="Test analysis">
      {/* 1 — re-attempt the lost-marks questions */}
      {/* GRADE-RESULT-COPY-1 - when the only misses are questions left unanswered, there is nothing
          to re-attempt and no lost-marks claim to make: the block is hidden, not worded around. */}
      {!(retry.missedCount === 0 && retry.notAttemptedCount > 0) && (
      <div className="lt-tsa__card" id={RETRY_ANCHOR}>
        <h2 className="lt-tsa__h">Fix what cost you marks</h2>
        {retry.missedCount === 0 ? (
          <p className="lt-tsa__p">No marks lost on the questions graded so far. Nothing to re-attempt.</p>
        ) : (
          <>
            <p className="lt-tsa__p">
              You lost marks on <b>{retry.missedCount}</b> graded question{retry.missedCount === 1 ? "" : "s"}. Re-attempt exactly
              those — objective ones are marked the moment you answer.
            </p>
            <div className="lt-tsa__btns">
              {retry.groups.map((g) => (
                <Link key={`${g.subject}-${g.chapter}`} className="lt-ct__btn lt-ct__btn--primary lt-ct__btn--sm lt-tsa__btn" to={tag(g.to)}>
                  {retry.groups.length === 1
                    ? `Re-attempt my wrong questions (${g.ids.length})`
                    : `${g.label}: re-attempt ${g.ids.length}`}
                </Link>
              ))}
            </div>
            {retry.unroutable > 0 && (
              <p className="lt-tsa__note">
                {retry.unroutable} question{retry.unroutable === 1 ? "" : "s"} can&rsquo;t be retried here yet.
              </p>
            )}
          </>
        )}
      </div>
      )}

      {/* 2 — time per question */}
      <div className="lt-tsa__card">
        <h2 className="lt-tsa__h">Time on each question</h2>
        {!measured ? (
          <p className="lt-tsa__p">Time per question was not measured for this test (sat on paper or on another device).</p>
        ) : (
          <>
            <p className="lt-tsa__p">
              Target time: {formatDuration(secondsPerMark * 1000)} min per mark.{" "}
              {overCount > 0 ? (
                <>
                  <b>{overCount}</b> question{overCount === 1 ? "" : "s"} went over.
                </>
              ) : (
                "Every measured question was within the target time."
              )}
            </p>
            <table className="lt-tsa__tbl">
              <thead>
                <tr>
                  <th className="lt-tsa__c lt-tsa__c--l">Q</th>
                  <th className="lt-tsa__c">Marks</th>
                  <th className="lt-tsa__c">Time</th>
                  <th className="lt-tsa__c">Target</th>
                </tr>
              </thead>
              <tbody>
                {shownTimeRows.map((r) => (
                  <tr key={r.qNumber} className={r.over ? "lt-tsa__r--over" : undefined}>
                    <td className="lt-tsa__c lt-tsa__c--l">Q{r.qNumber}</td>
                    <td className="lt-tsa__c">{r.marks}</td>
                    <td className="lt-tsa__c">
                      {formatDuration(r.ms)}
                      {r.over && <span className="lt-tsa__flag">Over time</span>}
                    </td>
                    <td className="lt-tsa__c">{formatDuration(r.budgetMs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(hiddenTimeRows > 0 || allTimes) && timeRows.length > shownTimeRowsMin(overCount) && (
              <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm lt-tsa__more" aria-expanded={allTimes} data-testid="tsa-time-toggle" onClick={() => setAllTimes((v) => !v)}>
                {allTimes ? "Show fewer" : `Show all ${timeRows.length} questions`}
              </button>
            )}
            <p className="lt-tsa__note">Time on screen on this device. “—” means it was not measured.</p>
          </>
        )}
      </div>

      {/* 3 + 5 — weakest chapters and this week's plan (from the student's own history) */}
      <div className="lt-tsa__card">
        <h2 className="lt-tsa__h">Your 3 weakest chapters</h2>
        {!uid ? (
          <p className="lt-tsa__p">Sign in to see your weakest chapters across all your tests.</p>
        ) : history.status === "loading" || history.status === "idle" ? (
          <p className="lt-tsa__p">Reading your tests…</p>
        ) : history.status === "error" ? (
          <p className="lt-tsa__p">Your past tests could not be read right now. Try again later.</p>
        ) : weakest.length === 0 ? (
          <p className="lt-tsa__p" data-testid="tsa-weak-empty">{WEAK_EMPTY_LINE}</p>
        ) : (
          <ol className="lt-tsa__list">
            {weakest.map((w) => (
              <li key={`${w.subject}-${w.chapter}`} className="lt-tsa__row">
                <span className="lt-tsa__rowt">
                  <b>{w.label}</b>
                  <span className="lt-tsa__muted">
                    {" "}
                    · {w.subject} · {w.pct}% ({formatMarks(w.awarded)}/{formatMarks(w.total)})
                  </span>
                </span>
                <Link className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" to={tag(w.practiseTo)}>
                  Practise this chapter
                </Link>
              </li>
            ))}
          </ol>
        )}

        {uid && history.status === "ready" && notYet.length > 0 && (
          <p className="lt-tsa__note" data-testid="tsa-not-attempted-yet">
            {notAttemptedYetLine(notYet)}
          </p>
        )}

        {plan.length > 0 && (
          <>
            <h3 className="lt-tsa__h lt-tsa__h--sub">This week’s plan</h3>
            <ol className="lt-tsa__list">
              {plan.map((t) => (
                <li key={t.key} className="lt-tsa__row">
                  <span className="lt-tsa__rowt">{t.text}</span>
                  {t.to ? (
                    <Link className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" to={tag(t.to)}>
                      Start
                    </Link>
                  ) : (
                    <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={scrollToRetry}>
                      Start
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      {/* 4 — mistake notebook */}
      {uid && history.status === "ready" && (
        <div className="lt-tsa__card">
          <MistakeNotebook rows={allRows} returnTo={returnTo} pdf={pdfSource} />
        </div>
      )}
    </section>
  );
}
