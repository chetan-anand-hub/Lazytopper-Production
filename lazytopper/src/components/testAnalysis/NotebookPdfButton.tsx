// src/components/testAnalysis/NotebookPdfButton.tsx
//
// MISTAKE-NOTEBOOK-PDF-1 — "Download my mistake notebook (PDF)". Shown wherever the Mistake notebook is shown (it lives inside
// <MistakeNotebook>). The report and the PDF engine load on the tap only (dynamic import): nothing here grows a page's first load.
// Progress ("Making your PDF… page X of N"), an honest failure line, and — where a delayed download is blocked (iOS, in-app
// WebViews) — a "Your PDF is ready — Download" link the student taps.
//
// Object URLs: ONE live URL at a time, owned here. It is released when a new PDF is made, when "Download again" rebuilds it from
// the kept file, and when the notebook leaves the page — so the link on screen never points at a released URL.

import { useCallback, useEffect, useRef, useState } from "react";
import { usePdfPreload } from "../worksheet/pdfPreload";
import { usePdfDownload } from "../worksheet/pdfExportStatus";
import type { AnalysedQuestion } from "./testAnalysisModel";
import type { NotebookPdfSource } from "./notebookPdfSource";
import { deliverPdfBlob, openElsewhereHintHere, releasePdfUrl, type PdfDelivery } from "../../services/downloadFile";

export const NOTEBOOK_PDF_LABEL = "Download my mistake notebook (PDF)";
export const NOTEBOOK_PDF_READY = "Your PDF is ready — Download";
export const NOTEBOOK_PDF_AGAIN = "Didn’t start? Download again";

export default function NotebookPdfButton({ rows, source }: { rows: readonly AnalysedQuestion[]; source: NotebookPdfSource }) {
  const dl = usePdfDownload();
  usePdfPreload(true); // DOWNLOAD-AFTER-UPDATE-1: the notebook is open, so its PDF maker is fetched before a site update can take it away
  const [delivery, setDelivery] = useState<PdfDelivery | null>(null);
  const live = useRef(true);
  const urlRef = useRef<string | null>(null);
  const fileRef = useRef<{ blob: Blob; filename: string } | null>(null);

  const release = useCallback(() => {
    releasePdfUrl(urlRef.current);
    urlRef.current = null;
  }, []);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      releasePdfUrl(urlRef.current);
      urlRef.current = null;
    };
  }, []);

  /** Hands the kept file to the browser through a FRESH URL (the previous one is released first). */
  const deliver = useCallback(
    (blob: Blob, filename: string) => {
      release();
      fileRef.current = { blob, filename };
      const d = deliverPdfBlob(blob, filename);
      if (!live.current) {
        releasePdfUrl(d.url);
        return;
      }
      urlRef.current = d.url;
      setDelivery(d);
    },
    [release],
  );

  const onClick = () => {
    release();
    fileRef.current = null;
    setDelivery(null);
    void dl.run(async (onProgress) => {
      const { exportMistakeNotebookPdf } = await import("./mistakeNotebookPdf");
      await exportMistakeNotebookPdf({ rows, source, onProgress, deliver });
    });
  };
  const again = () => {
    const f = fileRef.current;
    if (f) deliver(f.blob, f.filename);
  };

  return (
    <div className="lt-tsa__pdf" data-testid="nb-pdf-download">
      <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm lt-tsa__plainbtn" onClick={onClick} disabled={dl.busy} aria-busy={dl.busy}>
        {dl.busy ? dl.progress : NOTEBOOK_PDF_LABEL}
      </button>
      {delivery?.status === "tap" && (
        <a className="lt-ct__btn lt-ct__btn--primary lt-ct__btn--sm lt-tsa__btn" href={delivery.url} download={delivery.filename} target="_blank" rel="noopener" data-testid="nb-pdf-ready">
          {NOTEBOOK_PDF_READY}
        </a>
      )}
      {/* DOWNLOAD-ROBUST-1: an in-app browser may refuse the blob link - say how to open it in a real browser. */}
      {delivery?.status === "tap" && openElsewhereHintHere() && (
        <p className="lt-tsa__note" data-testid="nb-pdf-open-elsewhere">
          {openElsewhereHintHere()}
        </p>
      )}
      {delivery?.status === "saved" && (
        <p className="lt-tsa__note" role="status">
          Saved to your downloads.{" "}
          <button type="button" className="lt-tsa__linkbtn" onClick={again} data-testid="nb-pdf-again">
            {NOTEBOOK_PDF_AGAIN}
          </button>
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
