// src/components/testAnalysis/C12TestAnalysisPanel.tsx
//
// C12-ANALYSIS-1 — the TS-ANALYSIS-1 panel on a Class 12 Test Series result (same cards, same classes, same notebook component),
// fed ONLY from the student's Class 12 records (sessionRecordsC12) of THIS product and the product's own Class 12 bank.
// Lazy: TestAnalysisPanel imports it only when a Class 12 paper class is in context. DISPLAY + ROUTING; nothing is written.
//
// No "Fix what cost you marks" re-attempt card: Class 12 has no Quick Practice and the Class 12 runner serves pinned papers only,
// so an exact-id re-attempt set cannot be served honestly — the card is omitted (never a dead button). The mistake notebook opens
// each lost-marks question with its model answer instead.

import { Suspense, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import type { C12PaperClass } from "../testSeries/paperClassContext";
import { getAllSessionPerQuestionFromCloud, getSessionRecordsFromCloudIn } from "../../services/sessionRecords";
import { loadC12Bank } from "../../lib/testSeriesC12/c12Paper";
import { MathText } from "../question/MathText";
import { ModelSolutionCard } from "../results/ModelSolutionCard";
import { lazyWithRetry } from "../../lib/lazyWithRetry";
import {
  analyseC12History,
  analyseC12Test,
  c12NotebookCount,
  c12WeakestChapters,
  c12WeekPlan,
  type C12AnalysedQuestion,
} from "./c12AnalysisModel";
import { formatDuration, questionTimeRows, tsAnalysisDisabled, WEAK_EMPTY_LINE, type AnalysedQuestion } from "./testAnalysisModel";
import type { TestAnalysisPanelProps } from "./TestAnalysisPanel";
import { loadQuestionTimes } from "./questionTimes";
import MistakeNotebook, { formatMarks } from "./MistakeNotebook";
import { notebookGradeIndex, type NotebookGradeIndex, type NotebookPdfSource } from "./notebookPdfSource";
import "./testAnalysis.css";

const NOTEBOOK_ANCHOR = "lt-tsa-notebook";
/** SOLUTION-DIAGRAMS-1 — the question's reference diagram under its model answer (lazy; nothing when none is bound). */
const SolutionFigure = lazyWithRetry(() => import("../../diagrams/SolutionFigure"));
const TIME_ROWS_WHEN_NONE_OVER = 3;

type Hist = { status: "idle" | "loading" | "ready" | "error"; rows: C12AnalysedQuestion[]; worksheetIds: string[]; bank: ReadonlyMap<string, CanonicalQuestion> | null; grades?: NotebookGradeIndex };

/** The notebook row's "Open question": the question and its model answer (server solution, else the bank's own steps). */
export function C12QuestionOpen({ row }: { row: C12AnalysedQuestion }) {
  const hasModel = Boolean(row.modelSolution?.steps?.length);
  return (
    <details className="lt-tsa__open" data-testid="c12-notebook-open">
      <summary className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm">Open question</summary>
      <div className="lt-tsa__openbody">
        {row.questionText ? <MathText text={row.questionText} /> : <p className="lt-tsa__p">The question text is not available.</p>}
        {hasModel ? (
          <ModelSolutionCard modelSolution={row.modelSolution} question={{ couldNotRead: false, totalMarks: row.total, marksAwarded: row.awarded }} />
        ) : row.bankSteps.length > 0 || row.finalAnswer ? (
          <div data-testid="c12-model-answer">
            <h3 className="lt-tsa__h lt-tsa__h--sub">Model answer</h3>
            <ol className="lt-tsa__list">
              {row.bankSteps.map((s, i) => (
                <li key={i}>
                  <MathText text={s} />
                </li>
              ))}
            </ol>
            {row.finalAnswer && (
              <p className="lt-tsa__p">
                <b>Answer: </b>
                <MathText text={row.finalAnswer} />
              </p>
            )}
          </div>
        ) : (
          <p className="lt-tsa__p">No model answer is stored for this question yet.</p>
        )}
        {row.id && (hasModel || row.bankSteps.length > 0 || row.finalAnswer) ? (
          <Suspense fallback={null}>
            <SolutionFigure questionId={row.id} />
          </Suspense>
        ) : null}
      </div>
    </details>
  );
}

export default function C12TestAnalysisPanel(props: TestAnalysisPanelProps & { c12: C12PaperClass }) {
  const { c12, uid, secondsPerMark, returnTo, surface } = props;
  const product = c12.product;
  const response = props.current.response;
  const disabled = tsAnalysisDisabled(import.meta.env.VITE_TS_ANALYSIS_DISABLED);

  const times = useMemo(() => loadQuestionTimes(props.current.worksheetId), [props.current.worksheetId]);
  const timeRows = useMemo(
    () => questionTimeRows((response?.results ?? []).map((r) => ({ qNumber: r.qNumber, marks: Number(r.totalMarks) || 0 })), times, secondsPerMark),
    [response, times, secondsPerMark],
  );
  const measured = timeRows.some((r) => r.ms !== null);
  const overCount = timeRows.filter((r) => r.over).length;
  const [allTimes, setAllTimes] = useState(false);
  const shownTimeRows = allTimes ? timeRows : timeRows.filter((r, i) => (overCount > 0 ? r.over : i < TIME_ROWS_WHEN_NONE_OVER));
  const hiddenTimeRows = timeRows.length - shownTimeRows.length;
  const minShown = overCount > 0 ? overCount : TIME_ROWS_WHEN_NONE_OVER;

  const [hist, setHist] = useState<Hist>({ status: "idle", rows: [], worksheetIds: [], bank: null });
  const { worksheetId, title, questionIds } = props.current;
  // History + bank load once per (student, product, paper): never keyed on the response object, which the page rebuilds each render.
  useEffect(() => {
    if (disabled) return;
    let live = true;
    setHist({ status: "loading", rows: [], worksheetIds: [], bank: null });
    Promise.all([
      loadC12Bank(product),
      uid ? getSessionRecordsFromCloudIn(uid, "c12") : Promise.resolve([]),
      uid ? getAllSessionPerQuestionFromCloud(uid, { ns: "c12" }) : Promise.resolve([]),
    ])
      .then(([bankRows, records, payloads]) => {
        if (!live) return;
        const bank = new Map(bankRows.map((q) => [String(q.id), q]));
        setHist({
          status: "ready",
          bank,
          rows: analyseC12History(product, records, payloads, bank, worksheetId),
          worksheetIds: records.map((r) => String(r.worksheetId ?? "")),
          grades: notebookGradeIndex(records, payloads),
        });
      })
      .catch(() => live && setHist({ status: "error", rows: [], worksheetIds: [], bank: null }));
    return () => {
      live = false;
    };
  }, [disabled, uid, product, worksheetId]);

  const idsKey = questionIds.join(",");
  const resultsKey = JSON.stringify(response?.results ?? null);
  const current = useMemo(
    () =>
      hist.bank && response && Array.isArray(response.results)
        ? analyseC12Test({ product, worksheetId, title, surface, gradedAt: Number.MAX_SAFE_INTEGER, response, questionIds: idsKey ? idsKey.split(",") : [] }, hist.bank)
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the page rebuilds `response` each render; its graded content is keyed below
    [hist.bank, product, worksheetId, title, surface, idsKey, resultsKey],
  );
  const allRows = useMemo(() => [...current, ...hist.rows], [current, hist.rows]);
  const taken = useMemo(() => [...hist.worksheetIds, worksheetId], [hist.worksheetIds, worksheetId]);
  const weakest = useMemo(() => (hist.status === "ready" ? c12WeakestChapters(product, allRows, taken) : []), [hist.status, product, allRows, taken]);
  const notebookCount = useMemo(() => c12NotebookCount(allRows), [allRows]);
  const plan = useMemo(
    () => (hist.status === "ready" && uid ? c12WeekPlan({ product, weakest, notebookCount, takenWorksheetIds: taken }) : []),
    [hist.status, uid, product, weakest, notebookCount, taken],
  );
  const byKey = useMemo(() => new Map(allRows.map((r) => [`${r.worksheetId}-${r.gradedAt}-${r.qNumber}`, r])), [allRows]);
  // MISTAKE-NOTEBOOK-PDF-1: each notebook row's stored grade (this product's history) + the paper on screen, for the PDF report.
  const pdfSource = useMemo<NotebookPdfSource>(() => {
    const grades = new Map(hist.grades ?? []);
    for (const [k, v] of notebookGradeIndex([], [], { worksheetId, response })) grades.set(k, v);
    return { classLevel: "12", productLabel: c12.seriesName, c12Product: product, grades };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the page rebuilds `response` each render; its graded content is keyed by resultsKey
  }, [hist.grades, worksheetId, resultsKey, c12.seriesName, product]);

  if (disabled || !response || !Array.isArray(response.results)) return null;
  const scrollToNotebook = () => document.getElementById(NOTEBOOK_ANCHOR)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const openAction = (r: AnalysedQuestion) => {
    const row = byKey.get(`${r.worksheetId}-${r.gradedAt}-${r.qNumber}`);
    return row ? <C12QuestionOpen row={row} /> : null;
  };

  return (
    <section className="lt-tsa" aria-label="Test analysis" data-class-level="12">
      {/* time per question */}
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
            {(hiddenTimeRows > 0 || allTimes) && timeRows.length > minShown && (
              <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm lt-tsa__more" aria-expanded={allTimes} data-testid="tsa-time-toggle" onClick={() => setAllTimes((v) => !v)}>
                {allTimes ? "Show fewer" : `Show all ${timeRows.length} questions`}
              </button>
            )}
            <p className="lt-tsa__note">Time on screen on this device. “—” means it was not measured.</p>
          </>
        )}
      </div>

      {/* weakest chapters (knowledge gaps only) and this week's plan, from this product's Class 12 tests */}
      <div className="lt-tsa__card">
        <h2 className="lt-tsa__h">Your 3 weakest chapters</h2>
        {!uid ? (
          <p className="lt-tsa__p">Sign in to see your weakest chapters across all your tests.</p>
        ) : hist.status === "loading" || hist.status === "idle" ? (
          <p className="lt-tsa__p">Reading your tests…</p>
        ) : hist.status === "error" ? (
          <p className="lt-tsa__p">Your past tests could not be read right now. Try again later.</p>
        ) : weakest.length === 0 ? (
          <p className="lt-tsa__p" data-testid="tsa-weak-empty">
            {WEAK_EMPTY_LINE} Careless slips and exam-technique marks never make a chapter weak.
          </p>
        ) : (
          <ol className="lt-tsa__list">
            {weakest.map((w) => (
              <li key={w.chapter} className="lt-tsa__row">
                <span className="lt-tsa__rowt">
                  <b>{w.label}</b>
                  <span className="lt-tsa__muted">
                    {" "}
                    · {formatMarks(w.knowledgeMarks)} marks lost to knowledge gaps · {w.pct}% ({formatMarks(w.awarded)}/{formatMarks(w.total)})
                  </span>
                </span>
                <Link className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" to={w.testTo}>
                  Take a chapter test
                </Link>
              </li>
            ))}
          </ol>
        )}

        {plan.length > 0 && (
          <>
            <h3 className="lt-tsa__h lt-tsa__h--sub">This week’s plan</h3>
            <ol className="lt-tsa__list">
              {plan.map((t, i) => (
                <li key={`${t.key}-${i}`} className="lt-tsa__row">
                  <span className="lt-tsa__rowt">{t.text}</span>
                  {t.to ? (
                    <Link className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" to={t.to}>
                      Start
                    </Link>
                  ) : (
                    <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={scrollToNotebook}>
                      Start
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      {/* mistake notebook: this product's lost-marks questions, each opening with its model answer */}
      {uid && hist.status === "ready" && (
        <div className="lt-tsa__card" id={NOTEBOOK_ANCHOR}>
          <MistakeNotebook
            rows={allRows}
            returnTo={returnTo}
            subjectFilter={false}
            emptyLine={`No lost-marks questions in your ${c12.productLabel} chapter tests and full papers yet.`}
            renderEntryAction={openAction}
            pdf={pdfSource}
          />
        </div>
      )}
    </section>
  );
}
