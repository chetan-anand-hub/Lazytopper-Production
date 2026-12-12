/**
 * GRADE-INTERRUPT-1 (coordinator follow-up, 12 Dec 2026) — "Upload your pages again": the dialog for QUESTIONS AN INTERRUPTED CHECK
 * NEVER MARKED. A paper is many pages, so unlike the one-photo missing-page dialog (results/MissingPageDialog, untouched) this takes
 * SEVERAL pages through the shared page tray (crop / straighten, reorder, "add another page"), up to `maxPages` — the host passes
 * its own surface's tray cap — assembles them on the device into the ONE PDF the host already knows how to send, and hands that to
 * `onSubmit` as ONE request (`{ imageBase64, imageMimeType }`, the same tuple the one-photo dialog gives).
 *
 * Nothing here grades; the host merges the marks into the same paper (missingPageGrade) and the SERVER decides whether the request
 * costs a check (it does not, when every listed question is one it recorded as interrupted — services/testSeriesChecks.cjs).
 * The "uses a check" / "does not use a check" line is the host's (`usesCheckLine`), chosen from the same fact.
 *
 * Styling: the "Mark it on your photo" dialog's classes (MARK_ON_PHOTO_CSS) — the same dialog family, CLAUDE.md §7.
 */
import { useRef, useState, type ReactNode } from "react";
import PageTray, { PhotoSourceButtons, useCoarsePointer, usePageTray, type TrayPayload, type UsePageTrayOptions } from "../upload/PageTray";
import { MARK_ON_PHOTO_CSS } from "../checkimprove/MarkOnPhoto";
import { checkUploadFile } from "../../services/uploadLimits";
import { PHOTO_ORIGINAL_TIP } from "../../services/photoQuality";
import { INTERRUPTED_DIALOG_SEND, INTERRUPTED_DIALOG_SUB, INTERRUPTED_DIALOG_TITLE, MISSING_PAGE_DIALOG_SUB, MISSING_PAGE_DIALOG_TITLE } from "../../lib/missingPage";

export interface MissingPagesDialogProps {
  /** The box's own lines ("Q14–Q26 · Not marked yet — the check was interrupted. …"). */
  lines: string[];
  /** How many photos this surface's tray takes (the host's own cap). */
  maxPages: number;
  /** The list includes questions an interrupted check never marked: the 'Upload your pages again' wording. Absent/false: the 10 Dec
   *  missing-page wording (same title and sentence as the one-photo dialog) - only the number of pages differs. */
  hasInterrupted?: boolean;
  busy: boolean;
  error: string | null;
  /** A refusal the host renders in its own words (the fair-use / Test Series panel), above everything else. */
  notice?: ReactNode;
  /** A Test Series paper: whether this upload uses one of the paper's checks, in words ("This does not use one of this paper's checks."). */
  usesCheckLine?: string | null;
  onSubmit: (image: { imageBase64: string; imageMimeType: string }) => void;
  onClose: () => void;
  /** Test seams for the tray (jsdom has no canvas). */
  trayOptions?: Pick<UsePageTrayOptions, "decode" | "prepare" | "thumb" | "assemble" | "shrink" | "renderPreview" | "quality">;
}

export default function MissingPagesDialog({ lines, maxPages, hasInterrupted = false, busy, error, notice, usesCheckLine, onSubmit, onClose, trayOptions }: MissingPagesDialogProps) {
  const title = hasInterrupted ? INTERRUPTED_DIALOG_TITLE : MISSING_PAGE_DIALOG_TITLE;
  const sub = hasInterrupted ? INTERRUPTED_DIALOG_SUB : MISSING_PAGE_DIALOG_SUB;
  const fileRef = useRef<HTMLInputElement>(null);
  const coarse = useCoarsePointer();
  const [payload, setPayload] = useState<TrayPayload | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const tray = usePageTray({
    check: (file) => checkUploadFile(file, "answers"),
    onPayload: (p) => {
      if (p) setLocalError(null);
      setPayload(p);
    },
    onError: setLocalError,
    maxPages,
    ...(trayOptions || {}),
  });
  const onFiles = (files: FileList | File[] | null | undefined) => {
    const list = files ? Array.from(files) : [];
    if (list.length) tray.addFiles(list, { replace: true });
  };
  const shownError = localError || error;
  return (
    <div className="lt-mop-back lt-mop-back--top" role="dialog" aria-modal="true" aria-label={title} data-testid="missing-page-dialog">
      <style>{MARK_ON_PHOTO_CSS}</style>
      <div className="lt-mop-card">
        {notice}
        <p className="lt-mop-title">{title}</p>
        {lines.map((l) => (
          <p key={l} className="lt-mop-sub" data-testid="missing-page-line"><b>{l}</b></p>
        ))}
        <p className="lt-mop-sub">{sub}</p>
        {usesCheckLine && <p className="lt-mop-sub" data-testid="missing-page-uses-check">{usesCheckLine}</p>}
        {/* PHOTO-QUALITY-1: only where the host turned the page check on (Class 12 Test Series). */}
        {trayOptions?.quality && <p className="lt-mop-sub" data-testid="photo-original-tip">{PHOTO_ORIGINAL_TIP}</p>}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png"
          multiple
          hidden
          data-testid="missing-pages-file"
          onChange={(e) => {
            const files = e.target.files ? Array.from(e.target.files) : [];
            e.target.value = "";
            onFiles(files);
          }}
        />
        {tray.pages.length === 0 && !tray.cropSession && (
          coarse ? (
            <PhotoSourceButtons
              disabled={busy}
              onCameraChange={(e) => {
                const files = e.target.files ? Array.from(e.target.files) : [];
                e.target.value = "";
                onFiles(files);
              }}
              onGallery={() => fileRef.current?.click()}
              testIdPrefix="missing-pages-photo"
            />
          ) : (
            <div className="lt-mop-row">
              <button type="button" className="lt-mop-btn" data-testid="missing-page-pick" disabled={busy} onClick={() => fileRef.current?.click()}>
                Choose photos of the pages
              </button>
            </div>
          )
        )}
        <PageTray tray={tray} disabled={busy} inlineCrop />
        {busy && <p className="lt-mop-busy" role="status">Marking…</p>}
        {shownError && <p className="lt-mop-err" role="alert">{shownError}</p>}
        <div className="lt-mop-row">
          <button
            type="button"
            className="lt-mop-btn"
            data-testid="missing-pages-send"
            disabled={busy || !payload}
            onClick={() => {
              if (!payload) return;
              if (trayOptions?.quality) tray.noteSent();
              onSubmit({ imageBase64: payload.imageBase64, imageMimeType: payload.imageMimeType });
            }}
          >
            {INTERRUPTED_DIALOG_SEND}
          </button>
          <button type="button" className="lt-mop-close" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
