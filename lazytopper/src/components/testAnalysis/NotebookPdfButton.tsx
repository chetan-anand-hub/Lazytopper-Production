// src/components/testAnalysis/NotebookPdfButton.tsx
//
// MISTAKE-NOTEBOOK-PDF-1 — "Download my mistake notebook (PDF)". Shown wherever the Mistake notebook is shown (it lives inside
// <MistakeNotebook>). The report and the PDF engine load on the tap only (dynamic import): nothing here grows a page's first load.
// Progress ("Making your PDF… page X of N"), an honest failure line, and — where a delayed download is blocked (iOS, in-app
// WebViews) — a "Your PDF is ready — Download" link the student taps.

import { useEffect, useRef, useState } from "react";
import { usePdfDownload } from "../worksheet/pdfExportStatus";
import type { AnalysedQuestion } from "./testAnalysisModel";
import type { NotebookPdfSource } from "./notebookPdfSource";
import { deliverPdfBlob, type PdfDelivery } from "./pdfDelivery";

export const NOTEBOOK_PDF_LABEL = "Download my mistake notebook (PDF)";
export const NOTEBOOK_PDF_READY = "Your PDF is ready — Download";

export default function NotebookPdfButton({ rows, source }: { rows: readonly AnalysedQuestion[]; source: NotebookPdfSource }) {
  const dl = usePdfDownload();
  const [ready, setReady] = useState<PdfDelivery | null>(null);
  const [saved, setSaved] = useState<PdfDelivery | null>(null);
  const live = useRef(true);
  useEffect(
    () => () => {
      live.current = false;
    },
    [],
  );

  const onClick = () => {
    setReady(null);
    setSaved(null);
    void dl.run(async (onProgress) => {
      const { exportMistakeNotebookPdf } = await import("./mistakeNotebookPdf");
      await exportMistakeNotebookPdf({
        rows,
        source,
        onProgress,
        deliver: (blob, filename) => {
          const d = deliverPdfBlob(blob, filename);
          if (!live.current) return;
          if (d.status === "tap") setReady(d);
          else setSaved(d);
        },
      });
    });
  };

  return (
    <div className="lt-tsa__pdf" data-testid="nb-pdf-download">
      <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm lt-tsa__plainbtn" onClick={onClick} disabled={dl.busy} aria-busy={dl.busy}>
        {dl.busy ? dl.progress : NOTEBOOK_PDF_LABEL}
      </button>
      {ready && (
        <a className="lt-ct__btn lt-ct__btn--primary lt-ct__btn--sm lt-tsa__btn" href={ready.url} download={ready.filename} target="_blank" rel="noopener" data-testid="nb-pdf-ready">
          {NOTEBOOK_PDF_READY}
        </a>
      )}
      {saved && (
        <p className="lt-tsa__note" role="status">
          Saved to your downloads.{" "}
          <a href={saved.url} download={saved.filename} target="_blank" rel="noopener">
            Didn’t start? Download again
          </a>
        </p>
      )}
      {dl.error && (
        <p className="lt-tsa__note lt-tsa__err" role="alert">
          {dl.error}
        </p>
      )}
    </div>
  );
}
