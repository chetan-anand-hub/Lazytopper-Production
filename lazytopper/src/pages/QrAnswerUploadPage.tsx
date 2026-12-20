// src/pages/QrAnswerUploadPage.tsx
//
// The phone half of the QR answer handoff: route /u/:token
//
// ONE JOB: open -> camera/gallery -> (crop) -> send -> "head back to your laptop." No shell,
// no navigation, no chrome, nothing to explore. The student is mid-flow on their
// laptop; this page exists for about fifteen seconds.
//
// NO LOGIN HERE, DELIBERATELY. The phone is a different device where the student
// almost certainly isn't signed in, and a login wall mid-flow is exactly the
// friction this feature removes. Authorisation is the token alone
// (token-as-capability): 256-bit random, 5-minute TTL, single-use, WRITE-ONLY, and
// scoped to one pending slot. Holding this URL lets you put ONE image into ONE
// slot — it can never read the student's work back. See server/services/qrUploadChannel.cjs.
//
// The route is registered in App.tsx and "/u" is in BARE_FULLSCREEN_PREFIXES, so
// the global navbar, DesktopShell and mobile BottomNav are all suppressed.
//
// Honest states throughout: checking / ready / sending / sent / expired / failed.
// Never a fake success.

import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useLocation, useParams } from "react-router-dom";
import { PARENT_RESULT_SEGMENT } from "../components/parentReport/parentResultCopy";
import {
  peekQrSlot,
  sendQrImage,
  type QrHandoffMode,
} from "../services/qrUploadService";
import {
  MAX_UPLOAD_PAGES,
  MAX_UPLOAD_PDF_BYTES,
  allPagesBeforeSendLine,
  checkUploadFile,
  formatUploadLimit,
} from "../services/uploadLimits";
import PageTray, {
  PhotoSourceButtons,
  useCoarsePointer,
  usePageTray,
  type TrayPayload,
} from "../components/upload/PageTray";

type Phase =
  | "checking"
  | "ready"
  | "sending"
  | "sent"
  | "expired"
  | "used"
  | "unavailable"
  | "failed";

/**
 * THE WORDS FOLLOW THE HOST SURFACE — carried here on the slot, because this page is
 * reached by token alone and cannot otherwise know which surface minted it.
 *
 * This is where getting it wrong actually costs a student marks: for a Chapter Test or
 * Full Mock the paper is MULTI-PAGE. Since UPLOAD-2 (R8) a student can photograph every
 * page here — "Add another page" — and the pages travel together as ONE PDF, so the hint
 * now says so instead of warning that one photo sends only one page.
 */
/** PAPER-UPLOAD-24-1: the page count follows the SLOT (24 for a full paper minted by a Chapter Test / Full Mock, else 8). */
export function multiPageHint(maxPages: number): string {
  return `Several pages? Photograph each one and tap "Add another page" — up to ${maxPages}, sent together as one PDF. Or pick a PDF up to ${formatUploadLimit(MAX_UPLOAD_PDF_BYTES)}.`;
}
const MULTI_PAGE_HINT = multiPageHint(MAX_UPLOAD_PAGES);

const COPY: Record<QrHandoffMode, { head: string; lead: string; cta: string; hint: string }> = {
  document: {
    head: "Send your answers",
    lead: "Pick the PDF of your answers — or photograph them. It goes straight to your laptop, with no need to email it to yourself.",
    cta: "Choose PDF or photo",
    hint: MULTI_PAGE_HINT,
  },
  photo: {
    head: "Send your answer",
    lead: "Photograph your written answer. It goes straight to your laptop — no need to email it to yourself.",
    cta: "Take a photo",
    hint: "Fit the whole page in the frame, with the writing in focus. Runs over a page? Add the next page after this one.",
  },
  // The C&I QUESTION-side handoff: a saved or screenshotted QUESTION paper. Same file
  // types as "document" (PDF or photo), question-voice words.
  question: {
    head: "Send the question paper",
    lead: "Pick the PDF of the question paper — or photograph it. It goes straight to your laptop, with no need to email it to yourself.",
    cta: "Choose PDF or photo",
    hint: MULTI_PAGE_HINT,
  },
};

/**
 * PARENT-REPORT-1 — `/u/report#r=<token>` is a parent's read-only result page, the other
 * token-as-capability page for a device that is not signed in. It reuses THIS route (App.tsx is
 * not edited) and its bare full-screen chrome, noindex shell and `/u/:token` analytics path. The
 * literal segment `report` can never be a QR token (256 random bits), so it is handed to the
 * lazily loaded page here and every other token reaches the upload flow exactly as before.
 */
const ParentResultPage = lazy(() => import("../components/parentReport/ParentResultPage"));
/** PARENT-REPORT-LINK-1: `/r#t=<token>` (a parent's read-only FULL report) is served from this same lazy route component. */
const ParentFullReportPage = lazy(() => import("./ParentFullReportPage"));

export default function QrAnswerUploadPage() {
  const { token } = useParams<{ token: string }>();
  if (useLocation().pathname === "/r") {
    return (
      <Suspense fallback={null}>
        <ParentFullReportPage />
      </Suspense>
    );
  }
  if (token === PARENT_RESULT_SEGMENT) {
    return (
      <Suspense fallback={null}>
        <ParentResultPage />
      </Suspense>
    );
  }
  return <QrAnswerUploadFlow token={token} />;
}

function QrAnswerUploadFlow({ token }: { token: string | undefined }) {
  const [phase, setPhase] = useState<Phase>("checking");
  const [mode, setMode] = useState<QrHandoffMode>("document");
  // PAPER-UPLOAD-24-1 (incident 20 Dec 2026): the tray takes as many pages as the desktop's slot says (server-validated) - a full
  // paper's 24, never a hard-coded 8.
  const [slotMaxPages, setSlotMaxPages] = useState<number>(MAX_UPLOAD_PAGES);
  const [error, setError] = useState<string | null>(null);
  const [payload, setPayload] = useState<TrayPayload | null>(null);
  const [sendFailed, setSendFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check the code is still alive BEFORE the student photographs several MB only
  // to be told it expired.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        setPhase("expired");
        return;
      }
      const { state, mode: slotMode, maxPages } = await peekQrSlot(token);
      if (cancelled) return;
      setMode(slotMode);
      setSlotMaxPages(maxPages);
      if (state === "pending") setPhase("ready");
      else if (state === "used") setPhase("used");
      else if (state === "unavailable") setPhase("unavailable");
      else setPhase("expired");
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Everything from "we have the bytes" onwards: ONE file into ONE slot through the
  // EXISTING channel. A multi-page set arrives here already assembled into one PDF
  // (application/pdf — the channel has stored PDFs since it was built).
  const send = useCallback(
    async (p: TrayPayload) => {
      if (!token) return;
      setError(null);
      setSendFailed(false);
      setPhase("sending");
      const result = await sendQrImage(token, {
        imageBase64: p.imageBase64,
        imageMimeType: p.imageMimeType,
      });
      if (result.ok) {
        setPhase("sent");
        return;
      }
      if (result.reason === "used") setPhase("used");
      else if (result.reason === "expired") setPhase("expired");
      else if (result.reason === "unavailable") setPhase("unavailable");
      else if (result.reason === "offline") {
        setError("You seem to be offline. Your pages are kept — check your connection and tap Try again.");
        setSendFailed(true);
        setPhase("failed");
      } else {
        // ★ The tray is NOT cleared: a failed send keeps every page, so "Try again"
        // never means photographing them all over again.
        setError(result.error || "That could not be sent. Check your connection and try again.");
        setSendFailed(true);
        setPhase("failed");
      }
    },
    [token],
  );

  const tray = usePageTray({
    // The ONE guard, on what will actually be sent. "question" names the question paper.
    check: (file) => checkUploadFile(file, mode === "question" ? "question" : "answers"),
    onPayload: (p) => {
      setPayload(p);
      // A picked PDF (or a photo this device could not open) has nothing to crop and no
      // tray to build: it goes straight out, exactly as the pre-crop page sent it.
      if (p && p.pageCount === 0) void send(p);
    },
    onError: (message) => {
      setError(message);
      if (message) setPhase("failed");
    },
    allowMultiPage: true,
    maxPages: slotMaxPages,
  });

  const pick = useCallback(() => fileInputRef.current?.click(), []);
  // A phone (this page's whole audience) gets "Take photo" + "Choose from gallery"
  // (UPLOAD-2-FIX-1): the picker below carries `multiple` and a PDF in `accept`, and on
  // Android Chrome either one keeps the camera away even with `capture` set.
  const coarsePointer = useCoarsePointer();
  const onPicked = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : [];
      // Let the same file be re-picked after a failure.
      e.target.value = "";
      setError(null);
      if (phase === "failed") setPhase("ready");
      tray.addFiles(files, { replace: true });
    },
    [phase, tray.addFiles],
  );
  const inTray = tray.pages.length > 0 || tray.cropSession !== null;

  return (
    <div className="lt-qru">
      <style>{QRU_CSS}</style>
      <div className="lt-qru__card">
        <p className="lt-qru__brand">LazyTopper</p>

        {phase === "checking" && <p className="lt-qru__note">Checking your code…</p>}

        {(phase === "ready" || phase === "failed") && (
          <>
            {!inTray && (
              <>
                <h1 className="lt-qru__h">{COPY[mode].head}</h1>
                <p className="lt-qru__d">{COPY[mode].lead}</p>
                {phase === "failed" && error && <p className="lt-qru__err">{error}</p>}
                {coarsePointer ? (
                  tray.busy ? (
                    <p className="lt-qru__note">Opening your photo…</p>
                  ) : (
                    <PhotoSourceButtons
                      onCameraChange={onPicked}
                      onGallery={pick}
                      testIdPrefix="qru-photo"
                      acceptsFiles
                    />
                  )
                ) : (
                  <button type="button" className="lt-qru__cta" onClick={pick} disabled={tray.busy}>
                    {tray.busy ? "Opening your photo…" : phase === "failed" ? "Try again" : COPY[mode].cta}
                  </button>
                )}
                <p className="lt-qru__hint">{mode === "photo" ? COPY[mode].hint : multiPageHint(slotMaxPages)}</p>
              </>
            )}

            {/* The crop step renders INLINE here (this page is already one full-screen
             *  card), and the tray below it once a page exists. */}
            <PageTray tray={tray} inlineCrop />

            {tray.pages.length > 0 && !tray.cropSession && (
              <>
                {/* PAPER-UPLOAD-24-1: a full paper goes in ONE upload - say so before the send (never "then the rest"). */}
                {slotMaxPages > MAX_UPLOAD_PAGES && (
                  <p className="lt-qru__hint" data-testid="qru-all-pages">{allPagesBeforeSendLine(slotMaxPages)}</p>
                )}
                {phase === "failed" && error && <p className="lt-qru__err">{error}</p>}
                <button
                  type="button"
                  className="lt-qru__cta lt-qru__cta--send"
                  onClick={() => {
                    if (payload) void send(payload);
                  }}
                  disabled={!payload || tray.busy}
                  data-testid="qru-send"
                >
                  {sendFailed
                    ? "Try again"
                    : tray.pages.length === 1
                      ? "Send to your laptop"
                      : `Send ${tray.pages.length} pages to your laptop`}
                </button>
              </>
            )}

            {/* DO NOT "SIMPLIFY" THIS INPUT.
             *
             *  `accept` is deliberately BROAD: this one picker is how a student sends a
             *  camera shot, an existing gallery image, OR a PDF from Files / a scanner
             *  app. Narrowing it to images would silently remove the PDF route.
             *
             *  `capture` does NOT restrict the picker — it only asks the browser to
             *  DEFAULT to the camera. That default is right for a single handwritten
             *  answer ("photo") and wrong for a whole paper ("document"), where the
             *  student needs Files to be a first-class choice rather than something to
             *  hunt for behind the camera. So it is omitted in document mode — on
             *  purpose, not by oversight. `multiple` lets a gallery hand over several
             *  pages at once; each becomes a page in the tray.
             *
             *  UPLOAD-2-FIX-1: on a touch device the camera is its OWN input ("Take
             *  photo", above) — on Android Chrome `multiple` and a PDF in `accept` each
             *  keep the camera away from THIS one, `capture` or not. So on a touch device
             *  this input is the gallery / files choice and carries no `capture`. */}
            <input
              ref={fileInputRef}
              className="lt-qru__file"
              type="file"
              accept="image/jpeg,image/png,application/pdf"
              multiple
              {...(mode === "photo" && !coarsePointer ? { capture: "environment" as const } : {})}
              onChange={onPicked}
            />
          </>
        )}

        {phase === "sending" && (
          <>
            <h1 className="lt-qru__h">Sending…</h1>
            <p className="lt-qru__d">Hang on a moment — don't close this page.</p>
          </>
        )}

        {phase === "sent" && (
          <>
            <p className="lt-qru__tick" aria-hidden="true">✓</p>
            <h1 className="lt-qru__h">Sent</h1>
            <p className="lt-qru__d">
              Head back to your laptop —{" "}
              {mode === "question"
                ? "your question paper"
                : mode === "document"
                  ? "your file"
                  : "your answer"}{" "}
              is there.
            </p>
            <p className="lt-qru__hint">You can close this page.</p>
          </>
        )}

        {phase === "used" && (
          <>
            <h1 className="lt-qru__h">Already sent</h1>
            <p className="lt-qru__d">
              This code has already been used. If you need to send another answer, show a new
              code on your laptop.
            </p>
          </>
        )}

        {phase === "expired" && (
          <>
            <h1 className="lt-qru__h">That code expired</h1>
            <p className="lt-qru__d">
              Codes last 5 minutes. Show a new one on your laptop and scan it again.
            </p>
          </>
        )}

        {phase === "unavailable" && (
          <>
            <h1 className="lt-qru__h">Not available right now</h1>
            <p className="lt-qru__d">
              Phone upload isn't working at the moment. You can still upload your answer
              directly on your laptop.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

const QRU_CSS = `
.lt-qru {
  --qru-fg: #15233a;
  --qru-muted: #64748b;
  --qru-line: #e2e8f0;
  --qru-green: hsl(152, 55%, 45%);
  --qru-green-d: hsl(152, 55%, 38%);
  --qru-fb: "Inter", system-ui, sans-serif;
  --qru-fd: "Fraunces", Georgia, serif;
  font-family: var(--qru-fb);
  min-height: 100vh;
  min-height: 100dvh;
  background: #f8fafc;
  display: flex; align-items: center; justify-content: center;
  padding: 20px 16px;
  box-sizing: border-box;
}

.lt-qru__card {
  width: 100%; max-width: 420px;
  background: #fff; border: 1px solid var(--qru-line); border-radius: 16px;
  padding: 28px 22px; text-align: center;
}

.lt-qru__brand {
  font-family: var(--qru-fd); font-weight: 600; font-size: 13px;
  color: var(--qru-green); letter-spacing: 0.02em; margin: 0 0 18px;
}
.lt-qru__h {
  font-family: var(--qru-fd); font-weight: 600; font-size: 22px;
  color: var(--qru-fg); margin: 0 0 8px; line-height: 1.25;
}
.lt-qru__d { font-size: 14px; color: var(--qru-muted); line-height: 1.55; margin: 0 0 20px; }
.lt-qru__hint { font-size: 12px; color: var(--qru-muted); line-height: 1.5; margin: 12px 0 0; }
.lt-qru__note { font-size: 14px; color: var(--qru-muted); margin: 8px 0; }
.lt-qru__err {
  font-size: 13px; color: #b91c1c; line-height: 1.5; margin: 0 0 14px;
  background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 10px 12px;
}
.lt-qru__tick { font-size: 40px; color: var(--qru-green); margin: 0 0 6px; line-height: 1; }

/* Big, one-handed, thumb-reachable — this surface exists only for a phone. */
.lt-qru__cta {
  width: 100%; min-height: 56px;
  background: var(--qru-green); color: #fff; border: 0; border-radius: 12px;
  font-family: var(--qru-fb); font-size: 16px; font-weight: 700; cursor: pointer;
  padding: 16px 20px;
}
.lt-qru__cta:active { background: var(--qru-green-d); }

.lt-qru__file { display: none; }

/* Secondary action. Muted on purpose — reset must be findable without competing with
   the one button that actually sends. */
.lt-qru__ghost {
  width: 100%; min-height: 48px; margin-top: 10px;
  background: transparent; color: var(--qru-muted);
  border: 1px solid var(--qru-line); border-radius: 12px;
  font-family: var(--qru-fb); font-size: 15px; font-weight: 600; cursor: pointer;
  padding: 12px 16px;
}
.lt-qru__ghost:disabled { opacity: 0.45; cursor: default; }

.lt-qru__cta--send { margin-top: 14px; }
.lt-qru__cta:disabled { opacity: 0.6; cursor: default; }
`;
