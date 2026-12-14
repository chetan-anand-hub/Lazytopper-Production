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

export default function MeResultSheet({ uid, row, onClose }: MeResultSheetProps) {
  const record = row.record;
  const pdf = usePdfDownload();
  usePdfPreload(true);
  const pdfRun = pdf.run;
  const pdfClearError = pdf.clearError;
  const [grade, setGrade] = useState<{ id: string; response: WorksheetGradeResponse } | null>(null);

  useEffect(() => {
    if (record.status === "pending-upload") return;
    let live = true;
    const cached = getWorksheetGrade<WorksheetGradeResponse>(record.worksheetId);
    if (cached && cached.ok && cached.gradedMarksAwarded === record.marksAwarded && cached.gradedMarksTotal === record.marksTotal) {
      setGrade({ id: record.id, response: cached });
    }
    void getSessionPerQuestion(uid, record.perQuestionRef)
      .then((p) => {
        if (live && p?.response?.ok) setGrade({ id: record.id, response: p.response });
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
  const onDownload =
    record.status !== "pending-upload" && ws && cachedGrade && cachedGrade.ok
      ? () => {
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
        }
      : undefined;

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
        response={grade && grade.id === record.id ? grade.response : null}
        questions={ws?.questions}
        onUploadSheet={undefined}
        importantQuestion={row.kind === "important-questions"}
      />
    </div>
  );
}
