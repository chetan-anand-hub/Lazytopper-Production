// src/components/testAnalysis/C12MistakeNotebookSection.tsx
//
// MISTAKE-NOTEBOOK-PDF-1 — the Class 12 Mistake notebook as a self-loading section for a Class 12 Test Series page
// (`/class-12/maths/:paper/test-series`, `/class-12/chemistry/test-series`). Before this the Class 12 notebook existed only under a
// paper's result (C12TestAnalysisPanel); the Class 12 series page had no way to open it (the Class 10 /test-series page has
// MistakeNotebookSection). Same component, same rows as the panel: ONLY this product's Class 12 records (sessionRecordsC12) and its
// own bank; each row opens with its model answer; the PDF download comes with it. Signed-in only; reads, never writes.

import { useEffect, useMemo, useState } from "react";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import type { C12Product } from "../../lib/testSeriesC12/c12Catalogue";
import { loadC12Bank } from "../../lib/testSeriesC12/c12Paper";
import { getAllSessionPerQuestionFromCloud, getSessionRecordsFromCloudIn } from "../../services/sessionRecords";
import { analyseC12History, type C12AnalysedQuestion } from "./c12AnalysisModel";
import { C12QuestionOpen } from "./C12TestAnalysisPanel";
import MistakeNotebook from "./MistakeNotebook";
import { notebookGradeIndex, type NotebookGradeIndex } from "./notebookPdfSource";
import { tsAnalysisDisabled, type AnalysedQuestion } from "./testAnalysisModel";
import "./testAnalysis.css";

type Load =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; rows: C12AnalysedQuestion[]; grades: NotebookGradeIndex; bank: ReadonlyMap<string, CanonicalQuestion> };

export default function C12MistakeNotebookSection({
  uid,
  product,
  seriesName,
  productLabel,
  returnTo,
}: {
  uid: string;
  product: C12Product;
  /** "Class 12 Chemistry Test Series (043)" - the PDF's product line. */
  seriesName: string;
  /** "Standard (041)" - the empty-state line. */
  productLabel: string;
  returnTo: string;
}) {
  const disabled = tsAnalysisDisabled(import.meta.env.VITE_TS_ANALYSIS_DISABLED);
  const [load, setLoad] = useState<Load>({ status: "loading" });
  useEffect(() => {
    if (disabled) return;
    let live = true;
    setLoad({ status: "loading" });
    Promise.all([loadC12Bank(product), getSessionRecordsFromCloudIn(uid, "c12"), getAllSessionPerQuestionFromCloud(uid, { ns: "c12" })])
      .then(([bankRows, records, payloads]) => {
        if (!live) return;
        const bank = new Map(bankRows.map((q) => [String(q.id), q]));
        setLoad({ status: "ready", bank, rows: analyseC12History(product, records, payloads, bank), grades: notebookGradeIndex(records, payloads) });
      })
      .catch(() => live && setLoad({ status: "error" }));
    return () => {
      live = false;
    };
  }, [uid, product, disabled]);

  const byKey = useMemo(
    () => new Map((load.status === "ready" ? load.rows : []).map((r) => [`${r.worksheetId}-${r.gradedAt}-${r.qNumber}`, r])),
    [load],
  );

  if (disabled) return null;
  const openAction = (r: AnalysedQuestion) => {
    const row = byKey.get(`${r.worksheetId}-${r.gradedAt}-${r.qNumber}`);
    return row ? <C12QuestionOpen row={row} /> : null;
  };
  return (
    <div className="lt-tsa lt-tsa--section" data-class-level="12">
      <div className="lt-tsa__card">
        {load.status === "loading" ? (
          <>
            <h2 className="lt-tsa__h">Mistake notebook</h2>
            <p className="lt-tsa__p">Reading your tests…</p>
          </>
        ) : load.status === "error" ? (
          <>
            <h2 className="lt-tsa__h">Mistake notebook</h2>
            <p className="lt-tsa__p">Your past tests could not be read right now. Try again later.</p>
          </>
        ) : (
          <MistakeNotebook
            rows={load.rows}
            returnTo={returnTo}
            startOpen
            subjectFilter={false}
            emptyLine={`No lost-marks questions in your ${productLabel} chapter tests and full papers yet.`}
            renderEntryAction={openAction}
            pdf={{ classLevel: "12", productLabel: seriesName, c12Product: product, grades: load.grades }}
          />
        )}
      </div>
    </div>
  );
}
