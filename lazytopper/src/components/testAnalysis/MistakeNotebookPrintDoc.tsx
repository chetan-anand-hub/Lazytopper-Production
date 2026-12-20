// src/components/testAnalysis/MistakeNotebookPrintDoc.tsx
//
// MISTAKE-NOTEBOOK-PDF-1 — the Mistake notebook PDF report's document, rendered offscreen and turned into a PDF by the graded
// sheet's own engine (worksheetPdfExport.renderElementToPdf). The graded sheet's design and classes (GRADED_SHEET_CSS: deep navy,
// soft white, green accent) so the page-cut rules and the text-PDF path treat it exactly like a graded sheet; the footer
// "Made by an IITian (IIT Kanpur) · lazytopper.com" is drawn on every page by that engine. Loaded on the tap only.
//
// Renders the report model as it is (mistakeNotebookReport.ts): no number is computed here.

import { BRAND_MARK_SRC } from "../../config/brandMark";
import { MARKS_HEADING, mistakeGroupOf } from "../../lib/mistakeDisplay";
import { GRADED_SHEET_CSS } from "../results/GradedSheetParts";
import { MathText } from "../question/MathText";
import { fmtMarks, type NotebookReport, type ReportEntry } from "./mistakeNotebookReport";

/** The report's own few rules, on top of the graded sheet's, in their own `lt-nbp` namespace (the `.lt-gp` rules belong to
 *  GradedSheetParts alone: gradedSheetCssNamespace.test.ts). Class names only (no inline style objects). */
export const NOTEBOOK_PDF_CSS = `
.lt-nbp__intro { font-size: 12.5px; color: var(--gp-muted); margin: 0 0 10px; }
.lt-nbp__h { font-family: var(--gp-fd); font-weight: 700; font-size: 16px; color: var(--gp-navy); margin: 18px 0 8px; }
.lt-nbp__grp td:nth-child(2), .lt-nbp__grp th:nth-child(2) { text-align: left; }
.lt-nbp__grp td:first-child { text-align: left; font-weight: 700; color: var(--gp-navy); }
.lt-nbp__note { font-size: 11.5px; color: var(--gp-muted); margin: 6px 0 0; }
.lt-nbp__weak { margin: 0; padding-left: 18px; font-size: 12.5px; }
.lt-nbp__types { font-size: 11.5px; color: var(--gp-muted); margin: 0 0 6px; }
.lt-nbp__empty { background: var(--gp-green-bg); border-radius: 10px; padding: 12px 16px; color: var(--gp-green-d); font-weight: 600; }
`;

const GROUP_TAG: Record<string, string> = { knowledge: "con", careless: "care", technique: "tech", untyped: "na" };

function EntryBlock({ e }: { e: ReportEntry }) {
  const tone = e.awarded > 0 ? "part" : "zero";
  return (
    <div className="lt-gp__q" data-testid="nb-pdf-entry">
      <div className="lt-gp__qhead">
        <span className="lt-gp__qn">Q{e.qNumber}</span>
        <span className="lt-gp__qmeta">
          {e.chapterLabel ?? "Chapter not known"}
          {e.subtopic ? ` · ${e.subtopic}` : ""} · {e.missLabel}
        </span>
        <span className={`lt-gp__qmk lt-gp__qmk--${tone}`}>
          {fmtMarks(e.awarded)} / {fmtMarks(e.total)}
        </span>
      </div>
      <p className="lt-nbp__types lt-gp__note">
        <span className="lt-gp__notel">Marks lost: {fmtMarks(e.lost)}.</span>{" "}
        {e.types.length > 0 ? (
          <>
            {e.types.map((t, i) => (
              <span key={t.type} className={`lt-gp__tag lt-gp__tag--${GROUP_TAG[groupOfType(t.type)]}`}>
                {i > 0 ? " · " : ""}
                {t.label}
                {t.marks !== null ? ` ${fmtMarks(t.marks)}` : ""}
              </span>
            ))}
            {e.types.some((t) => t.marks === null) ? <span> (marks not split by type)</span> : null}
          </>
        ) : null}
        {e.byGroup.untyped > 0 ? <span className="lt-gp__tag lt-gp__tag--na">{e.types.length > 0 ? " · " : ""}Reason not recorded {fmtMarks(e.byGroup.untyped)}</span> : null}
        {e.leftBlank > 0 ? <span> · Parts left unanswered {fmtMarks(e.leftBlank)} (not a mistake)</span> : null}
      </p>
      {e.question ? (
        <div className="lt-gp__qbox">
          <div className="lt-gp__qtext">
            <MathText text={e.question} />
          </div>
        </div>
      ) : null}
      {e.model ? (
        <div className="lt-gp__model">
          <div className="lt-gp__blk">{e.model.from === "graded" ? "Model answer (step-marked)" : "Model answer"}</div>
          {e.model.steps.map((s, i) => (
            <div key={i} className="lt-gp__step lt-gp__solstep">
              <span className="lt-gp__soltxt">
                <MathText text={s.text} />
              </span>
              {s.marks !== null ? <span className="lt-gp__solmk">{fmtMarks(s.marks)}</span> : null}
            </div>
          ))}
          {e.model.finalAnswer ? (
            <div className="lt-gp__final">
              Answer: <MathText text={e.model.finalAnswer} />
            </div>
          ) : null}
        </div>
      ) : (
        <p className="lt-gp__nosteps">No model answer is stored for this question yet.</p>
      )}
    </div>
  );
}

function groupOfType(t: string): string {
  return mistakeGroupOf(t)?.key ?? "untyped";
}

export function MistakeNotebookPrintDoc({ report }: { report: NotebookReport }) {
  const r = report;
  const range = r.dateFrom && r.dateTo ? (r.dateFrom === r.dateTo ? r.dateFrom : `${r.dateFrom} to ${r.dateTo}`) : null;
  // entries are newest paper first; a heading where the paper changes
  const bySubject = r.classLevel === "10" && new Set(r.entries.map((e) => e.subject)).size > 1;
  return (
    <div className="lt-gp" data-testid="nb-pdf">
      <style>{GRADED_SHEET_CSS + NOTEBOOK_PDF_CSS}</style>
      <div className="lt-gp__head">
        <div className="lt-gp__brand">
          <img className="lt-gp__logo" src={BRAND_MARK_SRC} alt="" aria-hidden="true" />
          <span>
            <span className="lt-gp__nm">LazyTopper</span>
            <span className="lt-gp__tg">CBSE · CLASS {r.classLevel} · MISTAKE NOTEBOOK</span>
          </span>
        </div>
        <div className="lt-gp__meta">
          <b>My mistake notebook</b>
          <span>{r.productLabel}</span>
          {range ? <span>Tests from {range}</span> : null}
          <span>Made {r.madeOn}</span>
        </div>
      </div>

      <div className="lt-gp__body">
        <p className="lt-nbp__intro">
          Every question you lost marks on in your graded tests, with what cost you the marks and the model answer. Questions you
          left unanswered are not mistakes and are not listed.
        </p>

        <div className="lt-nbp__h">Papers you sat</div>
        {r.papers.length === 0 ? (
          <p className="lt-gp__nosteps">No graded tests yet.</p>
        ) : (
          <table className="lt-gp__sectab">
            <thead>
              <tr className="lt-gp__secrow">
                <th>Paper</th>
                <th>Date</th>
                <th>Marks (graded questions)</th>
                <th>In this notebook</th>
              </tr>
            </thead>
            <tbody>
              {r.papers.map((p) => (
                <tr key={p.key} className="lt-gp__secrow">
                  <th>
                    {p.title} <span className="lt-gp__qmeta">· {p.kind}</span>
                  </th>
                  <td>{p.date ?? "—"}</td>
                  <td>
                    {fmtMarks(p.awarded)} / {fmtMarks(p.total)}
                  </td>
                  <td>{p.mistakes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="lt-nbp__h">{MARKS_HEADING}</div>
        {r.entries.length === 0 ? (
          <div className="lt-nbp__empty lt-gp__note" data-testid="nb-pdf-empty">
            No lost-marks questions in your graded tests yet. Nothing to fix here: when a graded test costs you marks, the question
            appears in this notebook.
          </div>
        ) : (
          <>
            <table className="lt-gp__sectab lt-nbp__grp">
              <thead>
                <tr className="lt-gp__secrow">
                  <th>Kind of mistake</th>
                  <th>What it means</th>
                  <th>Questions</th>
                  <th>Marks lost</th>
                </tr>
              </thead>
              <tbody>
                {r.groups.map((g) => (
                  <tr key={g.key} className="lt-gp__secrow" data-group={g.key}>
                    <td>{g.label}</td>
                    <td>{g.note}</td>
                    <td>{g.questions}</td>
                    <td className={g.marks > 0 ? "lt-gp__lost" : undefined}>{fmtMarks(g.marks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="lt-nbp__note lt-gp__note">
              {r.entries.length} question{r.entries.length === 1 ? "" : "s"} · {fmtMarks(r.totalLost)} marks lost in all.
              {r.leftBlankMarks > 0 ? ` ${fmtMarks(r.leftBlankMarks)} of them on parts left unanswered: not counted as mistakes.` : ""}
            </p>
          </>
        )}
        {r.notAttemptedQuestions > 0 ? (
          <p className="lt-nbp__note lt-gp__note">
            {r.notAttemptedQuestions} question{r.notAttemptedQuestions === 1 ? "" : "s"} not attempted: not counted as mistakes.
          </p>
        ) : null}

        <div className="lt-nbp__h">Your weakest chapters</div>
        {r.weakest.length === 0 ? (
          <p className="lt-gp__nosteps">Not enough attempted yet to name a weak chapter.</p>
        ) : (
          <ol className="lt-nbp__weak">
            {r.weakest.map((w) => (
              <li key={w.label} className="lt-gp__note">
                <b>{w.label}</b> · {w.line}
              </li>
            ))}
          </ol>
        )}
        <p className="lt-nbp__note lt-gp__note">{r.weakestRule}</p>

        {r.entries.length > 0 ? <div className="lt-nbp__h">Your mistakes, question by question</div> : null}
        {r.entries.map((e, i) => {
          const prev = r.entries[i - 1];
          const head = !prev || prev.paperKey !== e.paperKey;
          return (
            <div key={e.key} className={head ? "lt-gp__qsec" : undefined}>
              {head ? (
                <div className="lt-gp__qsech">
                  {bySubject ? `${e.subject} · ` : ""}
                  {e.paperTitle}
                </div>
              ) : null}
              <EntryBlock e={e} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MistakeNotebookPrintDoc;
