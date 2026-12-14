// src/components/meResults/MeResultSheet.tsx
//
// ME-PROGRESS-3 - a "My results" row (or a score-trend row) opens its graded sheet / scorecard INSIDE /me: the existing
// read-only <ResultsScorecard> (SurfaceHistoryReopen) with its Close and "Download graded sheet", over the page - the student never
// leaves Progress. The grade is read exactly as SurfaceHistory's own re-open reads it (this device's cached grade when its totals
// match the record, else the durable per-question payload); the download exists only when the original sheet and its grade are
// still cached (never a promise the app cannot keep). A lazy chunk: nothing here reaches Me's first load (PERF-3).
import { useCallback, useEffect, useState } from "react";
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import { paperNameWithoutCode } from "../../lib/paperName";
import { downloadStoredPaperGradedSheet, hasStoredPaperSheet } from "../../services/storedPaperGradedSheet";
import { getSessionPerQuestion } from "../../services/sessionRecords";
import { getWorksheetGrade, getWorksheetSession } from "../../services/worksheetSessionStore";
import SurfaceHistoryReopen from "../results/SurfaceHistoryReopen";
import { storedCoaching } from "../results/SurfaceHistory";
import { usePdfDownload } from "../worksheet/pdfExportStatus";
import { usePdfPreload } from "../worksheet/pdfPreload";
import type { MeResultRow } from "./meResultsModel";

export interface MeResultSheetProps {
  uid: string;
  row: MeResultRow;
  onClose: () => void;
}

function formatDate(ms: number): string {
  try {
    return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

type PdfRun = (job: (onProgress: (done: number, total: number) => void) => Promise<unknown>) => unknown;

/**
 * ME-PROGRESS-4 - the "Download PDF" of an in-page graded sheet, for EVERY result type, by each surface's own existing path:
 *   - the original sheet and its grade are still on this device -> the live sheet (exportGradedWorksheetPdf), as before;
 *   - else Worksheet / Chapter Test / Full Mock / Quick Practice -> the stored-paper sheet rebuilt from the cloud record's grade and its
 *     question ids (downloadStoredPaperGradedSheet; a question the bank no longer serves prints without text, never an invented one);
 *   - Answer Checker / Important Questions -> the Answer Checker's stored sheet from the saved grade and question texts.
 * Undefined (no button) only when the record has no graded sheet: a paper still waiting for its answer sheet, or nothing graded.
 */
export function meSheetDownload(args: {
  record: MeResultRow["record"];
  row: Pick<MeResultRow, "kind" | "iq">;
  ws: ReturnType<typeof getWorksheetSession>;
  cachedGrade: WorksheetGradeResponse | null | undefined;
  savedResponse: WorksheetGradeResponse | null;
  savedTexts: string[] | null;
  pdfRun: PdfRun;
}): (() => void) | undefined {
  const { record, row, ws, cachedGrade, savedResponse, savedTexts, pdfRun } = args;
  if (record.status === "pending-upload") return undefined;
  if (ws && cachedGrade && cachedGrade.ok) {
    return () => {
      void pdfRun(async (onProgress) => {
        const [mod, doc] = await Promise.all([import("../worksheet/worksheetPdfExport"), import("../worksheet/WorksheetGradedPrintDoc")]);
        await mod.exportGradedWorksheetPdf({
          ws,
          response: cachedGrade,
          name: paperNameWithoutCode(record.title, record.id),
          code: record.id,
          coaching: storedCoaching(record, cachedGrade),
          kindLabel: doc.gradedSheetKindFor(record.surface),
          gradedAt: record.gradedAt,
          onProgress,
        });
      });
    };
  }
  if (!savedResponse || !savedResponse.ok) return undefined;
  const checkKind = row.kind === "check-improve" || row.kind === "important-questions";
  // Answer Checker / Important Questions: a read answer to print; a paper surface: its own "at least one question graded" gate.
  if (checkKind ? !savedResponse.results?.some((r) => r.couldNotRead !== true) : !hasStoredPaperSheet(savedResponse)) return undefined;
  if (checkKind) {
    const iq = row.kind === "important-questions";
    return () => {
      void pdfRun(async (onProgress) => {
        const [mod, iqModel] = await Promise.all([import("../worksheet/worksheetPdfExport"), import("../importantQuestions/iqResultsModel")]);
        const props = mod.storedCheckImprovePrintProps({
          code: record.id,
          name: iq && row.iq ? iqModel.iqSheetName(row.iq) : record.title,
          response: savedResponse,
          questionTexts: savedTexts,
          ...(iq ? { productLabel: iqModel.IQ_PRODUCT_LABEL, showCode: false } : {}),
        });
        if (!props) throw new Error("nothing graded on this result");
        await mod.exportGradedCheckImprovePdf(props, { onProgress });
      });
    };
  }
  return () => {
    void pdfRun((onProgress) => downloadStoredPaperGradedSheet(record, savedResponse, onProgress));
  };
}

export default function MeResultSheet({ uid, row, onClose }: MeResultSheetProps) {
  const record = row.record;
  const pdf = usePdfDownload();
  usePdfPreload(true);
  const pdfRun = pdf.run;
  const pdfClearError = pdf.clearError;
  const [grade, setGrade] = useState<{ id: string; response: WorksheetGradeResponse; questionTexts?: string[] } | null>(null);

  useEffect(() => {
    if (record.status === "pending-upload") return;
    let live = true;
    const cached = getWorksheetGrade<WorksheetGradeResponse>(record.worksheetId);
    if (cached && cached.ok && cached.gradedMarksAwarded === record.marksAwarded && cached.gradedMarksTotal === record.marksTotal) {
      setGrade({ id: record.id, response: cached });
    }
    void getSessionPerQuestion(uid, record.perQuestionRef)
      .then((p) => {
        if (live && p?.response?.ok) setGrade({ id: record.id, response: p.response, ...(p.questionTexts ? { questionTexts: p.questionTexts } : {}) });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [record, uid]);

  const close = useCallback(() => {
    pdfClearError();
    onClose();
  }, [pdfClearError, onClose]);

  const ws = getWorksheetSession(record.worksheetId);
  const cachedGrade = getWorksheetGrade<WorksheetGradeResponse>(record.worksheetId);
  // The grade the sheet is printed from: this device's cached one, else the account's saved one (an Important Questions row carries
  // its own check). The download is hidden ONLY when the record truly has no graded sheet.
  const savedResponse: WorksheetGradeResponse | null =
    (grade && grade.id === record.id ? grade.response : null) ?? (row.iq ? row.iq.response : null);
  const savedTexts = grade && grade.id === record.id && grade.questionTexts ? grade.questionTexts : row.iq ? [row.iq.questionText] : null;
  const onDownload = meSheetDownload({ record, row, ws, cachedGrade, savedResponse, savedTexts, pdfRun });

  return (
    <div data-testid="me-result-sheet">
      <SurfaceHistoryReopen
        record={record}
        gradedDateLabel={formatDate(record.gradedAt)}
        onClose={close}
        onDownload={onDownload}
        downloading={pdf.busy}
        pdfProgress={pdf.progress}
        pdfError={pdf.error}
        response={savedResponse}
        questions={ws?.questions}
        onUploadSheet={undefined}
        importantQuestion={row.kind === "important-questions"}
      />
    </div>
  );
}
