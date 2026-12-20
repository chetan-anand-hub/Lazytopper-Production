// src/components/chaptertest/ChapterTestUploadPanel.tsx
//
// The phase-2 upload step (spec §5): after submit the objective section is scored;
// here the student uploads ONE PDF (or photo) of their written Sections B–D to
// complete the score. It owns file selection + validation only; the page owns the
// grade call (gradeChapterTestUpload) + the resulting scorecard, so the shared grader
// path and the two-phase scorecard stay in the service/page. Mirrors the worksheet
// upload affordance, chapter-test-branded. Honest: "upload later" is always allowed.

import { useCallback, useRef, useState } from "react";
import QrAnswerHandoff from "../qr/QrAnswerHandoff";
import { MAX_UPLOAD_PAGES, UPLOAD_LIMIT_SENTENCE, allPagesBeforeSendLine, checkUploadFile } from "../../services/uploadLimits";
import { paperUploadPages } from "../../services/paper24Flag";
import PageTray, { PhotoSourceButtons, useCoarsePointer, usePageTray, type PageTrayQualityOptions } from "../upload/PageTray";
import { PHOTO_ORIGINAL_TIP } from "../../services/photoQuality";
import type { AnswerSheetUpload } from "../../ai/aiClient";

export default function ChapterTestUploadPanel({
  name,
  code,
  objective,
  grading,
  error,
  isSignedIn,
  onGrade,
  onSkip,
  eyebrow = "Chapter Test · Result",
  sectionsLabel = "Sections B–D",
  stageLabel,
  photoQuality,
}: {
  name: string;
  code: string;
  objective: { awarded: number; total: number };
  grading: boolean;
  error: string | null;
  isSignedIn: boolean;
  onGrade: (upload: AnswerSheetUpload) => void;
  onSkip: () => void;
  /** Surface wording overrides (Full Mock: "Full Mock · Result" / "Sections
   *  B–E"). Additive — defaults keep the Chapter Test byte-identical. */
  eyebrow?: string;
  sectionsLabel?: string;
  /** GRADE-RESULT-COPY-1 — while grading, a slow-retry stage line REPLACES the in-progress text
   *  (one line, never two). Absent → the panel is byte-identical to before. */
  stageLabel?: string | null;
  /** PHOTO-QUALITY-1: the "too blurry or small" page check + the original-photo tip. Set by the Class 12 runner only;
   *  absent (every Class 10 surface) → the panel is byte-identical to before. */
  photoQuality?: PageTrayQualityOptions;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coarsePointer = useCoarsePointer();
  const [fileName, setFileName] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("application/pdf");
  // C12-GRADER-CONSENSUS-1: the sheet came from the tray's photos (its pages are the PDF's pages), not a picked PDF / QR hand-off.
  const [fromTrayPhotos, setFromTrayPhotos] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // UPLOAD-2 — the shared upload step. Its inline size wall (which refused every raw
  // phone photo over 3 MB) is gone: a photo is cropped (optional), turned upright and
  // compressed BEFORE the one guard (`checkUploadFile`), and a photo of each page is
  // assembled on the device into the ONE PDF this step asks for. A picked PDF meets the
  // same hard limit as before — base64 inflates ~4/3, so the wall is the honest one.
  const tray = usePageTray({
    check: (file) => checkUploadFile(file, "answers"),
    onPayload: (p) => {
      if (!p) {
        setFileName(null);
        setImageBase64(null);
        setFromTrayPhotos(false);
        return;
      }
      setLocalError(null);
      setFromTrayPhotos(p.pageCount > 0);
      setFileName(p.name);
      setImageMimeType(p.imageMimeType);
      setImageBase64(p.imageBase64);
    },
    onError: setLocalError,
    // GRADE-INTERRUPT-1 §D: a full paper's answer sheet is 15-25 pages; this panel (Chapter Test + Full Mock) takes up to 24 photos
    // (PAPER-UPLOAD-24-1: on by default; VITE_PAPER_24_PAGES=0 is the off-switch, 8 as before).
    maxPages: paperUploadPages(),
    ...(photoQuality ? { quality: photoQuality } : {}),
  });

  const handleFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : [];
      e.target.value = "";
      tray.addFiles(files, { replace: true });
    },
    [tray.addFiles],
  );

  const reset = useCallback(() => {
    tray.clear();
    setFileName(null);
    setImageBase64(null);
    setLocalError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [tray.clear]);

  return (
    <div className="lt-ct__upload">
      <div className="lt-ct__uploadcard">
        <div className="lt-ct__eyebrow">{eyebrow}</div>
        <div className="lt-ct__title lt-ct__fr">{name}</div>
        <div className="lt-ct__sub">
          {/* TS-THEMES-1: a paper with no objective questions (a Test Series focus set) has no "0/0" to report. */}
          {code}
          {objective.total > 0 ? (
            <>
              {" "}· objective scored <b>{objective.awarded}/{objective.total}</b>.
            </>
          ) : (
            "."
          )}{" "}
          Upload your written
          answers ({sectionsLabel}) and we’ll grade them against this test’s marking scheme — with a full
          mistake breakdown.
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          multiple
          onChange={handleFile}
          className="lt-ct__file"
        />

        {!imageBase64 && tray.pages.length === 0 ? (
          coarsePointer ? (
            // A phone: camera and gallery are two choices — the input above carries
            // `multiple`, which on Android takes the camera away (UPLOAD-2-FIX-1).
            <PhotoSourceButtons
              onCameraChange={handleFile}
              onGallery={() => fileInputRef.current?.click()}
              hint={`${UPLOAD_LIMIT_SENTENCE} · label each answer with its question number`}
              testIdPrefix="ct-photo"
            />
          ) : (
            <button type="button" className="lt-ct__drop" onClick={() => fileInputRef.current?.click()}>
              <span className="lt-ct__dropt">Upload your written answers — one PDF, or a photo of each page</span>
              <span className="lt-ct__dropd">
                {UPLOAD_LIMIT_SENTENCE} · label each answer with its question number
              </span>
            </button>
          )
        ) : (
          <div className="lt-ct__filerow">
            <span className="lt-ct__filenm">{fileName ?? "Preparing your pages…"}</span>
            <button type="button" className="lt-ct__filex" onClick={reset} aria-label="Remove file">
              ✕
            </button>
          </div>
        )}

        {/* Sat the test on paper? Send it straight from your phone instead of
            emailing it to yourself. Desktop-only + signed-in-only; renders nothing
            otherwise, so the upload path above is untouched when QR is unused.
            It fills the SAME state the file input fills, so the grade call below
            runs exactly as it always has. */}
        {/* The crop step + page tray (UPLOAD-2): one photo per page, sent as ONE PDF. */}
        <PageTray tray={tray} disabled={grading} />

        {!imageBase64 && tray.pages.length === 0 && (
          <QrAnswerHandoff
            // "document": this paper is MULTI-PAGE, so the phone must lead with the
            // PDF. Camera-first copy here would have a student photograph page 1 of a
            // whole test and believe it was submitted.
            mode="document"
            // PAPER-UPLOAD-24-1: the phone's tray takes this paper's page cap (24), carried on the server-validated slot.
            maxPages={paperUploadPages()}
            disabled={grading}
            onImageReceived={({ imageBase64: b64, imageMimeType: mime }) => {
              setLocalError(null);
              setFromTrayPhotos(false);
              setFileName(mime === "application/pdf" ? "PDF from your phone" : "Photo from your phone");
              setImageMimeType(mime);
              setImageBase64(b64);
            }}
          />
        )}

        {/* PAPER-UPLOAD-24-1: the whole paper goes in ONE upload (one check) - say so before the send. */}
        {imageBase64 && !grading && paperUploadPages() > MAX_UPLOAD_PAGES && (
          <p className="lt-ct__tip" data-testid="ct-all-pages">{allPagesBeforeSendLine(paperUploadPages())}</p>
        )}
        {imageBase64 && (
          <button
            type="button"
            className="lt-ct__grade"
            disabled={grading}
            onClick={() => {
              if (photoQuality) tray.noteSent();
              // C12-GRADER-CONSENSUS-1: the flagged pages ride along (Class 12 only: photoQuality is set by the Class 12 runner alone).
              const flagged = photoQuality && fromTrayPhotos ? tray.qualitySummary().pageQuality : [];
              onGrade({ imageBase64, imageMimeType, ...(flagged.length > 0 ? { pageQuality: flagged } : {}) });
            }}
          >
            {grading ? (stageLabel || "Grading your answers… ~30–60s") : "Grade my written answers →"}
          </button>
        )}

        {(error || localError) && (
          <div className="lt-ct__err" role="alert">
            {error || localError}
          </div>
        )}

        {photoQuality && (
          <p className="lt-ct__tip" data-testid="photo-original-tip">
            {PHOTO_ORIGINAL_TIP}
          </p>
        )}

        <p className="lt-ct__tip">
          Tip: a clear, upright scan of each page grades best. If a page is blurry we’ll tell you which
          question to re-upload — we never guess a mark.
        </p>

        <div className="lt-ct__startrow">
          <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={onSkip}>
            Upload later — I’ll finish this from my history
          </button>
        </div>

        {!isSignedIn && (
          <p className="lt-ct__tip">
            You can grade signed-out, but sign in to save this test to your history and Mistake
            Intelligence.
          </p>
        )}
      </div>
    </div>
  );
}
