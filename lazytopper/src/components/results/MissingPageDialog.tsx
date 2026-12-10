/**
 * MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — "Upload the missing / clearer page": the student picks ONE photo of the page with
 * the listed answers (or retakes the blurry one), may straighten / crop it (the shared crop step), and the host grades ONLY the
 * listed questions from it and merges them into the same paper. Nothing here grades. Text-only lists; the photo goes to the host
 * once, upload-ready, and is never stored (minors' data: the grade path keeps no image).
 *
 * Styling: the "Mark it on your photo" dialog's classes (MARK_ON_PHOTO_CSS) — the same dialog family, CLAUDE.md §7.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import PhotoCropStep, { type PhotoCropSelection } from "../upload/PhotoCropStep";
import { decodePhoto, preparePhoto, type DecodedPhoto, type PreparedPhoto } from "../../services/preparePhoto";
import { MARK_ON_PHOTO_CSS } from "../checkimprove/MarkOnPhoto";
import { MISSING_PAGE_DIALOG_TITLE, MISSING_PAGE_DIALOG_SUB, SINGLE_REUPLOAD_ACTION } from "../../lib/missingPage";

export interface MissingPageDialogProps {
  /** The box's own lines ("Q14, Q22 · No answer found on your pages", …). */
  lines: string[];
  single?: boolean;
  busy: boolean;
  error: string | null;
  /** A refusal the host renders in its own words (the fair-use / Test Series panel), above everything else. */
  notice?: ReactNode;
  /** A Test Series paper: "It uses one of this paper's checks." (said plainly; the page cannot promise a free one). */
  usesCheckLine?: string | null;
  onSubmit: (image: { imageBase64: string; imageMimeType: string }) => void;
  onClose: () => void;
  /** Test seams (jsdom has no canvas). */
  decode?: (file: File) => Promise<DecodedPhoto>;
  prepare?: (photo: DecodedPhoto, sel: PhotoCropSelection) => Promise<Pick<PreparedPhoto, "base64" | "mimeType">>;
  renderPreview?: (photo: DecodedPhoto, rotation: 0 | 90 | 180 | 270) => { url: string };
}

export default function MissingPageDialog({
  lines,
  single = false,
  busy,
  error,
  notice,
  usesCheckLine,
  onSubmit,
  onClose,
  decode = decodePhoto,
  prepare = (photo, sel) => preparePhoto(photo, { crop: sel.crop, rotation: sel.rotation }),
  renderPreview,
}: MissingPageDialogProps) {
  const [photo, setPhoto] = useState<DecodedPhoto | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => photo?.release(), [photo]);
  const title = single ? SINGLE_REUPLOAD_ACTION : MISSING_PAGE_DIALOG_TITLE;

  async function open(file: File) {
    setLocalError(null);
    try {
      setPhoto(await decode(file));
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "We couldn't open that photo — please try another.");
    }
  }

  async function confirm(sel: PhotoCropSelection) {
    if (!photo) return;
    setPreparing(true);
    setLocalError(null);
    try {
      const out = await prepare(photo, sel);
      onSubmit({ imageBase64: out.base64, imageMimeType: out.mimeType });
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "We couldn't prepare that photo — please try again.");
    } finally {
      setPreparing(false);
    }
  }

  const shownError = localError || error;
  return (
    <div className="lt-mop-back lt-mop-back--top" role="dialog" aria-modal="true" aria-label={title} data-testid="missing-page-dialog">
      <style>{MARK_ON_PHOTO_CSS}</style>
      <div className="lt-mop-card">
        {notice}
        {photo ? (
          <>
            <PhotoCropStep
              photo={photo}
              title="Straighten the page if you need to, then use it"
              description="Use the whole page, or crop to the part with these answers."
              busy={busy || preparing}
              onConfirm={(sel) => void confirm(sel)}
              onCancel={() => { photo.release(); setPhoto(null); setLocalError(null); }}
              {...(renderPreview ? { renderPreview } : {})}
            />
            {busy && <p className="lt-mop-busy" role="status">Marking…</p>}
            {shownError && <p className="lt-mop-err" role="alert">{shownError}</p>}
          </>
        ) : (
          <>
            <p className="lt-mop-title">{title}</p>
            {lines.map((l) => (
              <p key={l} className="lt-mop-sub" data-testid="missing-page-line"><b>{l}</b></p>
            ))}
            <p className="lt-mop-sub">{MISSING_PAGE_DIALOG_SUB}</p>
            {usesCheckLine && <p className="lt-mop-sub" data-testid="missing-page-uses-check">{usesCheckLine}</p>}
            <div className="lt-mop-row">
              <button type="button" className="lt-mop-btn" data-testid="missing-page-pick" onClick={() => fileRef.current?.click()}>
                Choose a photo of the page
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png"
                hidden
                data-testid="missing-page-file"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void open(f);
                }}
              />
              <button type="button" className="lt-mop-close" onClick={onClose}>Cancel</button>
            </div>
            {shownError && <p className="lt-mop-err" role="alert">{shownError}</p>}
          </>
        )}
      </div>
    </div>
  );
}
