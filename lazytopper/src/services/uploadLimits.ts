// src/services/uploadLimits.ts
//
// THE ONE PLACE answer-upload size limits are defined — for every surface and every
// path (desktop file picker, QR phone handoff), so the number and the words a student
// reads can never drift apart again.
//
// ── WHY THESE NUMBERS ─────────────────────────────────────────────────────────────
// An upload does not travel as bytes. It travels as base64 inside a JSON body, and
// base64 inflates by ~4/3. The grade request also carries the whole questions array
// alongside the file. Two walls bound the body, and the TIGHTER one is the contract:
//
//   1. The EDGE in front of the app refuses any request body over EXACTLY 10 MiB
//      (EDGE_MAX_BODY_BYTES below). MEASURED against production on 13 Oct 2026 by
//      POSTing 'A' bytes to www /api/health, a route that never reads its body:
//      10,485,760 bytes is answered by the app (400); 10,485,761 gets 413 from the
//      edge. No setting in this repo can move it.
//   2. The app's own file routes read their body with FILE_ROUTE_MAX_BODY_BYTES
//      (server/mentorImageSupport.cjs), set to that same 10 MiB; every other route
//      keeps the 5 MB default (server/services/httpUtils.cjs).
//
// So the honest PDF ceiling is what still fits under 10 MiB after base64 and the
// questions payload:
//
//   7.0 MB PDF -> 9.79 MB base64 + 0.10 MB questions = 9.89 MB   ✅ fits, ~0.6 MB spare
//   7.5 MB PDF -> 10.00 MiB base64 alone                          ❌ no room for anything
//   8.0 MB PDF -> 11.18 MB base64                                 ❌ can NEVER arrive
//
// MEASURED (against the assembled 8,584-row bank, transpile-then-require — not a text
// scan): the questions array is small — 0.10 MB for the heaviest 38-question draw,
// median row ~1,005 bytes. The 0.6 MB left over is deliberate headroom: the payload
// varies per paper and must never be the thing that silently pushes a real student
// over. History: "PDF up to 5 MB" was arithmetically unspendable against the old 5 MB
// body cap (5 MB -> 6.67 MB of base64, over the cap alone); 3.5 MB was the honest
// ceiling for that cap; UPLOAD-READ-1 PR-B (cofounder D138) raised the body cap to the
// edge's 10 MiB and the ceiling to 7 MB, for question AND answer/solution uploads on
// every surface. Anything of 8 MB or more needs a different transport (a direct-to-
// storage upload or PDF re-compression), not a bigger number here
// ([FU-UPLOAD-OVER-10MIB-EDGE]).
// `scripts/ops/qr_upload_channel_acceptance.mjs` and `uploadLimits.edge.test.ts` assert
// this arithmetic on every PR — if someone raises these, the matrix goes red rather
// than students hitting a wall at the grader.
//
// The server keeps its own, equal backstop (mentorImageSupport.cjs: 7 MB PDF / 3 MB
// image; pinned equal to the constants below by a test). The limits below are what the
// product promises, and what the
// copy must say.

/** The image ceiling the SERVER enforces (mentorImageSupport.cjs, 3 MB decoded).
 *
 *  UPLOAD-2 made the old comment here true. It used to claim images "are downscaled to
 *  fit this" — false on every direct path (Check & Improve, SolutionChecker, worksheet
 *  and Chapter Test / Full Mock grading), which checked the size FIRST and refused any
 *  phone photo over 3 MB. Now every photo goes through `preparePhoto` (the one shared
 *  step: upright, crop, rotate, downscale to a 2,000 px long edge, JPEG ladder) BEFORE
 *  `checkUploadFile` runs, so a photo is compressed to PHOTO_TARGET_BYTES and a student
 *  never meets this number. [FU-UPLOAD-LIMIT-COMMENT-FALSE] */
export const MAX_UPLOAD_IMAGE_BYTES = 3 * 1024 * 1024;

/** What `preparePhoto` compresses a photo to: the image ceiling less 0.5 MB of
 *  headroom, so a compressed photo is never the thing that brushes the server cap. */
export const PHOTO_TARGET_BYTES = 2.5 * 1024 * 1024;

/** A PDF CANNOT be downscaled the way an image can (there is no canvas for it), so this
 *  IS a wall — and it must therefore be enforced early and refused honestly, in the
 *  picker or on the phone, never after the student believes they are done. */
export const MAX_UPLOAD_PDF_BYTES = 7 * 1024 * 1024;

/** The largest request body that reaches the app at all: exactly 10 MiB, MEASURED against production
 *  (see the header). A file's base64 + the JSON around it must stay under this; `uploadLimits.edge.test.ts`
 *  fails if `MAX_UPLOAD_PDF_BYTES` ever stops fitting. Mirrors `FILE_ROUTE_MAX_BODY_BYTES` in
 *  server/mentorImageSupport.cjs (pinned equal). */
export const EDGE_MAX_BODY_BYTES = 10 * 1024 * 1024;

/** Worst-case size of everything in the grade request that is NOT the file (the questions array,
 *  measured at 0.10 MB for the heaviest 38-question draw), doubled for headroom. */
export const NON_FILE_PAYLOAD_ALLOWANCE_BYTES = 200 * 1024;

/** UPLOAD-READ-1 PR-B (D141 F1): the most a grading REQUEST (every file's base64 + the JSON around it) may weigh.
 *  The edge refuses anything over 10 MiB with a bare 413, and one 7 MB PDF plus a photo in the same batch is
 *  ~13 MB, so the TOTAL is checked on the device before sending (never a raw 413). The 256 KiB margin covers
 *  headers and framing. Anything that was accepted before this PR (the old caps were 5 and 8 MiB) is under it. */
export const REQUEST_BODY_BUDGET_BYTES = EDGE_MAX_BODY_BYTES - 256 * 1024;

/** What a student reads when the files in one request are too large together. */
export const FILES_TOO_LARGE_TOGETHER_MESSAGE =
  "These files are too large together. Upload fewer pages or files at a time.";

/** True when a serialised request body is over the total budget. UTF-8 bytes, not characters, so a body full of
 *  non-ASCII question text is not under-counted; the cheap length test settles the common cases without an encode. */
export function requestBodyTooLarge(serialised: string): boolean {
  if (serialised.length > REQUEST_BODY_BUDGET_BYTES) return true;
  if (serialised.length * 3 <= REQUEST_BODY_BUDGET_BYTES) return false;
  return new TextEncoder().encode(serialised).length > REQUEST_BODY_BUDGET_BYTES;
}

/** Several photos of one answer are assembled ON THE DEVICE into one PDF (UPLOAD-2 R6).
 *  The assembled PDF aims under this, well below the PDF ceiling, so a photo-built PDF never
 *  lands on the wall that a scanned PDF is refused at AND stays quick to send from a phone.
 *  (UPLOAD-READ-1 PR-B raised the ceiling to 7 MB and left this target at 3.2 MB on purpose.) */
export const PAGES_PDF_TARGET_BYTES = 3.2 * 1024 * 1024;

/** At most this many photos make one upload (R6). */
export const MAX_UPLOAD_PAGES = 8;

/** What a student reads when they try to add a 9th page. */
export const TOO_MANY_PAGES_MESSAGE = "That's a lot — check these 8 first, then the rest";

/** GRADE-INTERRUPT-1 §D: a FULL paper (Chapter Test, Full Mock) is 15–25 answer-sheet pages, so ITS upload tray can take up to this
 *  many photos — on EVERY upload path of those surfaces: the in-page tray, the missing-page upload, and the QR phone page (the QR
 *  slot carries the cap the desktop minted it with, validated server-side: server/services/qrUploadChannel.cjs). Every other
 *  surface stays at MAX_UPLOAD_PAGES.
 *  PAPER-UPLOAD-24-1 (20 Dec 2026): ON BY DEFAULT. The owner switched it on in Vercel production on 12 Dec (DECISION_LOG, after
 *  #2099); the code default now matches, so a build without the variable no longer silently falls back to 8.
 *  OFF-SWITCH: `VITE_PAPER_24_PAGES=0` (or false / off / no) gives every tray today's 8 pages again.
 *  Use `paperUploadPages()` (services/paper24Flag.ts), never this constant, to size a tray. */
export const MAX_PAPER_UPLOAD_PAGES = 24;

/** The paper tray's page cap for a given flag value: 8 only when the flag is an explicit off ("0" / "false" / "off" / "no"),
 *  else 24. PURE (the build flag itself is read in services/paper24Flag.ts - this file must compile standalone under
 *  `tsc --module commonjs`, so it never touches import.meta). */
export function paperUploadPagesFor(flag: unknown): number {
  const off = typeof flag === "string" && ["0", "false", "off", "no"].includes(flag.trim().toLowerCase());
  return off ? MAX_UPLOAD_PAGES : MAX_PAPER_UPLOAD_PAGES;
}

/** PAPER-UPLOAD-24-1: the only page caps a QR slot may carry (the server allowlist mirrors this). */
export const QR_SLOT_PAGE_CAPS: ReadonlyArray<number> = [MAX_UPLOAD_PAGES, MAX_PAPER_UPLOAD_PAGES];

/** The assembled-PDF target for a tray of MORE than MAX_UPLOAD_PAGES photos. A tray of 8 or fewer keeps PAGES_PDF_TARGET_BYTES
 *  exactly. 6.5 MiB sits under MAX_UPLOAD_PDF_BYTES (7 MiB) and, as base64 (x 4/3 = 8.67 MiB) plus the questions JSON
 *  (NON_FILE_PAYLOAD_ALLOWANCE_BYTES), under REQUEST_BODY_BUDGET_BYTES (9.75 MiB) — pinned by PageTray.paper24.test.tsx. Reachable on a full paper's tray (24 pages unless VITE_PAPER_24_PAGES=0). */
export const LONG_PAPER_PDF_TARGET_BYTES = 6.5 * 1024 * 1024;

/** The PDF target for a tray of `pageCount` photos: the 3.2 MB target up to MAX_UPLOAD_PAGES (unchanged), the long-paper target above. */
export function pagesPdfTargetFor(pageCount: number): number {
  return pageCount > MAX_UPLOAD_PAGES ? LONG_PAPER_PDF_TARGET_BYTES : PAGES_PDF_TARGET_BYTES;
}

/** The "too many pages" line for a tray that holds `max` pages. 8 (an Answer Checker / Worksheet tray, each check separate): the
 *  original sentence. A full paper's tray (more than 8): PAPER-UPLOAD-24-1 — never "then the rest": a paper is ONE check, so the
 *  student is told this is the limit and to send the whole paper in this one upload. */
export function tooManyPagesMessage(max: number = MAX_UPLOAD_PAGES): string {
  if (max === MAX_UPLOAD_PAGES) return TOO_MANY_PAGES_MESSAGE;
  return max > MAX_UPLOAD_PAGES
    ? `That's the ${max}-page limit for one paper — check every answer page is in, then send them all together`
    : `That's a lot — check these ${max} first, then the rest`;
}

/** PAPER-UPLOAD-24-1: the line above a full paper's send button — the whole paper goes in ONE upload. */
export function allPagesBeforeSendLine(max: number): string {
  return `Every answer page in? Add any missing page before you send — one paper takes up to ${max} pages, checked together as one paper.`;
}

/** Copy helper — so every surface says the same number as the constant it enforces.
 *  Whole numbers stay whole ("3 MB"), halves keep one decimal ("3.5 MB"). */
export function formatUploadLimit(bytes: number): string {
  const mb = bytes / 1024 / 1024;
  return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
}

/** The one sentence describing what a student may send. Used by every upload
 *  affordance so the promise is identical everywhere.
 *
 *  NOUN — "image", not "photo" (D4, 2026-07-17). A student can send a screenshot, a
 *  scan, or an exported page; "photo" told them to point a camera at it, which is
 *  wrong for three of those four and needlessly narrow. The noun changes HERE rather
 *  than per-surface precisely because this file's mandate is that the number and the
 *  words a student reads can never drift apart — and a noun is part of the promise.
 *  This is one line and it propagates to every surface that renders the sentence
 *  (WorksheetGradePanel, SolutionChecker, ChapterTestUploadPanel), which is the point. */
export const UPLOAD_LIMIT_SENTENCE = `PDF up to ${formatUploadLimit(MAX_UPLOAD_PDF_BYTES)} · or a JPG/PNG image up to ${formatUploadLimit(MAX_UPLOAD_IMAGE_BYTES)}`;

// ── THE PICKER GUARD ─────────────────────────────────────────────────────────────
//
// The server accepts EXACTLY {image/jpeg, image/png, application/pdf}
// (`server/mentorImageSupport.cjs` ALLOWED_MIME_TYPES) and caps a file route's body at 10 MiB.
// Every picker in the product must therefore refuse the same two things — a wrong
// TYPE and an oversized FILE — *before* the student believes they are done.
//
// This lives here rather than inline at each call site because this file's whole
// mandate is that "the number and the words a student reads can never drift apart".
// A guard copy-pasted per surface is exactly how they drift. (The repo already
// carries [FU-STEPMARKCHIP-EXTRACTION] as the standing lament for that pattern.)
//
// UPLOAD-2 converged the copies: ChapterTestUploadPanel, WorksheetGradePanel and
// SolutionChecker used to inline their own walls. Every picker now runs a photo
// through `preparePhoto` FIRST and then this ONE guard on what will actually be sent
// (components/upload/PageTray.tsx `usePageTray`). [FU-UPLOAD-GUARD-CONVERGE]

/** What the student is being asked for. **REQUIRED, no default** — deliberately
 *  mirroring `QrAnswerHandoff`'s `mode` contract, and for the same reason: a host
 *  that silently inherits the wrong noun tells a student to photograph the wrong
 *  thing. "answers" = their written working; "question" = the printed question. */
export type UploadSubject = "answers" | "question";

export type UploadCheck =
  | { ok: true; isPdf: boolean; mimeType: "image/jpeg" | "image/png" | "application/pdf" }
  | { ok: false; message: string };

/**
 * Refuse — honestly, at the picker — anything the grader would reject anyway.
 *
 * Both refusals name what is wrong AND what to do about it. That is the whole point:
 * a student who cannot act on a refusal has been told "no" twice (once here, once by
 * the grader) and helped zero times.
 *
 * The picker's own `accept` attribute is a HINT, not a guard — every OS file dialog
 * offers an "All files" escape, and `accept="image/*"` matches WEBP/GIF/BMP that the
 * server does not take. So this check must exist independently of `accept`.
 */
export function checkUploadFile(file: File, subject: UploadSubject): UploadCheck {
  const isPdf = file.type === "application/pdf";
  const isImage = file.type === "image/jpeg" || file.type === "image/png";

  if (!isPdf && !isImage) {
    return {
      ok: false,
      message:
        subject === "answers"
          ? "Upload a PDF (recommended) or a JPG/PNG image of your answers."
          : "Upload a JPG/PNG image of your question, or a PDF.",
    };
  }

  const max = isPdf ? MAX_UPLOAD_PDF_BYTES : MAX_UPLOAD_IMAGE_BYTES;
  if (file.size > max) {
    // A photo reaches this only when the device could not compress it (preparePhoto
    // runs first everywhere) — so say what to DO with a camera, not with a scanner.
    return {
      ok: false,
      message: isPdf
        ? `That file is ${formatUploadLimit(file.size)} — the limit is ${formatUploadLimit(max)}. ` +
          `Try scanning at a lower quality, or split it into two.`
        : `That photo is ${formatUploadLimit(file.size)} and couldn't be shrunk on this device. ` +
          `Try a closer photo of just your answer.`,
    };
  }

  return {
    ok: true,
    isPdf,
    mimeType: isPdf ? "application/pdf" : file.type === "image/png" ? "image/png" : "image/jpeg",
  };
}
