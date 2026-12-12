// src/components/upload/PageTray.tsx
//
// SEVERAL PAGES, ONE UPLOAD — and the one place every photo upload is handled
// (UPLOAD-2, owner rulings R1–R8).
//
// `usePageTray` is the shared upload step every grading surface mounts:
//
//   photo  -> decode once -> crop step (optional: "Use whole photo" is one tap)
//          -> preparePhoto (upright, rotate, crop, 2,000 px, JPEG ladder)
//          -> the ONE guard (`checkUploadFile`) on what will actually be sent
//   photos -> each a page in the tray; 2+ pages are assembled ON THE DEVICE into ONE
//             PDF (assemblePagesPdf — jspdf loads only then)
//   PDF    -> the hard wall, exactly as before (a PDF cannot be compressed)
//
// So a phone photo never meets a size error (R2), and the host's request body is
// unchanged: it still receives ONE `{ imageBase64, imageMimeType }` (R5).
//
// ★ THE TRAY OUTLIVES A NETWORK DROP. It lives in the host's state, not in the request:
// a grade that fails leaves every page where it was, so nothing is re-photographed.
//
// ★ HONEST DEGRADE. If this device cannot decode a photo at all (no canvas, an exotic
// file), a single photo falls back to the pre-UPLOAD-2 path — the original file through
// the same guard — rather than dead-ending the student on a crop screen with no image.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import PhotoCropStep, { type PhotoCropSelection } from "./PhotoCropStep";
import {
  PHOTO_UNREADABLE_MESSAGE,
  decodePhoto,
  preparePhoto,
  preparedToFile,
  renderPhotoThumb,
  type CropFraction,
  type DecodedPhoto,
  type PhotoRotation,
  type PreparedPhoto,
  type PreparePhotoOptions,
} from "../../services/preparePhoto";
import type { AssembledPdf, PdfPageInput } from "../../services/assemblePagesPdf";
import { PHOTO_QUALITY_MESSAGE, PHOTO_QUALITY_RETAKE, PHOTO_QUALITY_USE_ANYWAY, type PhotoQuality } from "../../services/photoQuality";
import {
  MAX_UPLOAD_PAGES,
  tooManyPagesMessage,
  MAX_UPLOAD_PDF_BYTES,
  type UploadCheck,
} from "../../services/uploadLimits";

/** What the host receives — the same tuple its file input always produced. */
export interface TrayPayload {
  imageBase64: string;
  imageMimeType: "image/jpeg" | "image/png" | "application/pdf";
  /** A label for the host's "file chosen" line. */
  name: string;
  /** Photos in the tray (0 when a PDF or a fallback original was sent as-is). */
  pageCount: number;
}

/** PHOTO-QUALITY-1: what the tray's pages measured, for the host's internal record. */
export interface TrayQualitySummary {
  /** Pages the check flagged (too small or blurry), 1-based, in tray order. */
  flaggedPages: number[];
  /** Of those, the ones the student kept with "Use anyway". */
  usedAnyway: number[];
  /** C12-GRADER-CONSENSUS-1: the flagged pages as the grade request carries them (page = 1-based tray order = PDF page). */
  pageQuality: { page: number; small: boolean; blurry: boolean }[];
}

/** PHOTO-QUALITY-1: what the tray records — a page flagged, Retake, Use anyway, and pages sent while one was flagged. */
export type PhotoQualityEvent = "warned" | "retake" | "used_anyway" | "sent_flagged";

/** PHOTO-QUALITY-1 (owner ruling 12 Dec 2026): the per-surface switch. Absent = no check, no message, no tip — today's tray. */
export interface PageTrayQualityOptions {
  /** Measure one decoded photo (photoQuality.ts `measurePhotoQuality`). */
  check: (photo: DecodedPhoto) => PhotoQuality;
  /** The internal record: a page was flagged / the student tapped Retake / Use anyway. Never throws into the tray. */
  onEvent?: (event: PhotoQualityEvent) => void;
}

export interface TrayPage {
  id: string;
  file: File;
  crop?: CropFraction;
  rotation: PhotoRotation;
  prepared: PreparedPhoto;
  thumbUrl: string;
  /** PHOTO-QUALITY-1: set only when the host turned the check on. */
  quality?: PhotoQuality;
}

interface CropSession {
  photo: DecodedPhoto;
  editingId: string | null;
  initialCrop?: CropFraction;
  initialRotation: PhotoRotation;
}

export interface UsePageTrayOptions {
  /** The ONE guard, run on what will actually be sent (a compressed photo, an
   *  assembled PDF, or a picked PDF). Hosts pass `checkUploadFile(file, subject)`. */
  check: (file: File) => UploadCheck;
  /** The upload is ready (or gone: null). */
  onPayload: (payload: TrayPayload | null) => void;
  /** A refusal the student must read (null clears it). */
  onError: (message: string | null) => void;
  /** Offer "Add another page" (R6). Off where a path cannot take a PDF. */
  allowMultiPage?: boolean;
  /** GRADE-INTERRUPT-1 §D: how many photos this tray takes. Absent = MAX_UPLOAD_PAGES (8) — every surface but a full paper's. */
  maxPages?: number;
  // ── test seams (jsdom has no canvas) ──
  decode?: (file: File) => Promise<DecodedPhoto>;
  prepare?: (photo: DecodedPhoto, opts: PreparePhotoOptions) => Promise<PreparedPhoto>;
  thumb?: (photo: DecodedPhoto, opts: { crop?: CropFraction; rotation?: PhotoRotation }) => string;
  assemble?: (pages: PdfPageInput[], maxPages?: number) => Promise<AssembledPdf>;
  /** UPLOAD-SHRINK-1: shrink a picked PDF before the guard sees it. Default: `shrinkPdf` (loaded lazily). */
  shrink?: (file: File, onProgress: (done: number, total: number) => void, signal: AbortSignal) => Promise<File>;
  renderPreview?: (photo: DecodedPhoto, rotation: PhotoRotation) => { url: string };
  /** PHOTO-QUALITY-1: turn the "too blurry or small" check on for this surface. Absent: off (Class 10 today). */
  quality?: PageTrayQualityOptions;
}

export interface PageTrayApi {
  pages: TrayPage[];
  cropSession: CropSession | null;
  /** Decoding / preparing / assembling. */
  busy: boolean;
  /** UPLOAD-SHRINK-1: a big PDF is being shrunk; `skipOptimise` sends it as it is, at once. */
  optimising: boolean;
  skipOptimise: () => void;
  /** The 9th-page line, or an assembly refusal / "Preparing your pages…". */
  notice: string | null;
  allowMultiPage: boolean;
  /** Feed picked / pasted / dropped files in (one or many, in selection order).
   *  `replace`: the host's MAIN picker ("choose a different file") starts over; the
   *  tray's own "Add another page" appends. */
  addFiles: (files: FileList | File[] | null | undefined, opts?: { replace?: boolean }) => void;
  /** Before opening a picker for one more page: false (and the 9th-page line) when full. */
  canAddPage: () => boolean;
  confirmCrop: (selection: PhotoCropSelection) => void;
  cancelCrop: () => void;
  recrop: (id: string) => void;
  remove: (id: string) => void;
  move: (id: string, delta: -1 | 1) => void;
  clear: () => void;
  renderPreview?: (photo: DecodedPhoto, rotation: PhotoRotation) => { url: string };
  /** PHOTO-QUALITY-1: the check is on for this tray. */
  qualityOn: boolean;
  /** Replace a flagged page with a new photo (the crop step opens for it, in the same place). */
  retake: (id: string, files: FileList | File[] | null | undefined) => void;
  /** Keep a flagged page as it is. */
  acceptQuality: (id: string) => void;
  /** Flagged pages the student has not answered yet (neither retaken nor kept). */
  qualityPending: (page: TrayPage) => boolean;
  /** The internal record of this tray's pages. */
  qualitySummary: () => TrayQualitySummary;
  /** The host is sending these pages: records "sent_flagged" when any page was flagged. A no-op with the check off. */
  noteSent: () => void;
}

const isImage = (f: File) => f.type === "image/jpeg" || f.type === "image/png";
const isPdf = (f: File) => f.type === "application/pdf";

async function readFileBase64(file: File): Promise<string> {
  // FileReader rather than file.arrayBuffer(): it is what every host used before this
  // lane, so the fallback path stays byte-for-byte the old one.
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || "").split(",")[1] || "");
    reader.onerror = () => reject(new Error("We couldn't read that file — please try another."));
    reader.readAsDataURL(file);
  });
}

/** UPLOAD-SHRINK-1: the shrink module (and, behind it, pdf.js) is fetched only when a picked PDF is over the upload
 *  ceiling: any other PDF never downloads any of it. */
async function defaultShrink(
  file: File,
  onProgress: (done: number, total: number) => void,
  signal: AbortSignal,
): Promise<File> {
  // D223: only a file the server would refuse is ever shrunk, so a PDF at or under the ceiling must not even fetch the module.
  if (file.size <= MAX_UPLOAD_PDF_BYTES) return file;
  const { shrinkPdf } = await import("../../services/shrinkPdf");
  const { trackUxEvent } = await import("../../services/uxTelemetry");
  const { file: out } = await shrinkPdf(file, {
    onProgress,
    signal,
    onReport: (r) => {
      trackUxEvent(r.outcome === "timeout" ? "shrink_timeout" : "pdf_shrink", "upload", {
        outcome: r.outcome,
        before: r.beforeBytes,
        after: r.afterBytes,
        pages: r.pages,
        ms: r.ms,
      });
    },
  });
  return out;
}

async function defaultAssemble(pages: PdfPageInput[], maxPages?: number): Promise<AssembledPdf> {
  // The module (and with it jspdf) is fetched only when a SECOND page exists.
  const { assemblePagesPdf } = await import("../../services/assemblePagesPdf");
  return assemblePagesPdf(pages, maxPages !== undefined && maxPages > MAX_UPLOAD_PAGES ? { maxPages } : {});
}

let pageSeq = 0;
const nextPageId = () => `page-${Date.now().toString(36)}-${(pageSeq += 1)}`;

export function usePageTray(options: UsePageTrayOptions): PageTrayApi {
  const allowMultiPage = options.allowMultiPage !== false;
  const maxPages = options.maxPages !== undefined && options.maxPages >= 1 ? Math.floor(options.maxPages) : MAX_UPLOAD_PAGES;
  const tooManyMessage = tooManyPagesMessage(maxPages);
  const optsRef = useRef(options);
  optsRef.current = options;

  const [pages, setPages] = useState<TrayPage[]>([]);
  const pagesRef = useRef<TrayPage[]>([]);
  pagesRef.current = pages;
  const [cropSession, setCropSession] = useState<CropSession | null>(null);
  const sessionRef = useRef<CropSession | null>(null);
  sessionRef.current = cropSession;
  const [working, setBusy] = useState(false);
  const [assembling, setAssembling] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [assemblyNote, setAssemblyNote] = useState<string | null>(null);
  /** "Optimising your PDF for upload… page n of N" while a big scanned PDF is being shrunk (UPLOAD-SHRINK-1). */
  const [optimiseNote, setOptimiseNote] = useState<string | null>(null);
  const shrinkSeqRef = useRef(0);
  /** The student's "Skip — upload as it is": set while a shrink is running, null otherwise. */
  const skipRef = useRef<(() => void) | null>(null);
  const hadPagesRef = useRef(false);
  const generationRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      sessionRef.current?.photo.release();
    };
  }, []);

  const qualityEvent = (e: PhotoQualityEvent) => {
    try {
      optsRef.current.quality?.onEvent?.(e);
    } catch {
      /* the record never affects the student */
    }
  };

  const decode = useCallback((f: File) => (optsRef.current.decode ?? decodePhoto)(f), []);
  const prepare = useCallback(
    (p: DecodedPhoto, o: PreparePhotoOptions) => (optsRef.current.prepare ?? preparePhoto)(p, o),
    [],
  );
  const thumb = useCallback(
    (p: DecodedPhoto, o: { crop?: CropFraction; rotation?: PhotoRotation }) => {
      try {
        return (optsRef.current.thumb ?? renderPhotoThumb)(p, o);
      } catch {
        return "";
      }
    },
    [],
  );

  /** PHOTO-QUALITY-1: ids of flagged pages the student kept ("Use anyway"). Held apart from `pages`, so keeping a page
   *  never re-assembles the PDF or retracts the host's payload. */
  const [accepted, setAccepted] = useState<ReadonlySet<string>>(() => new Set());
  const acceptedRef = useRef<ReadonlySet<string>>(accepted);
  acceptedRef.current = accepted;

  /** PHOTO-QUALITY-1: measure a page, only when the host turned the check on. A failed check never blocks a page. */
  const measure = useCallback((p: DecodedPhoto): PhotoQuality | undefined => {
    const q = optsRef.current.quality;
    if (!q) return undefined;
    try {
      const out = q.check(p);
      if (out.flagged) qualityEvent("warned");
      return out;
    } catch {
      return undefined;
    }
  }, []);

  /** Send a file through the guard UNCHANGED — a PDF, or the honest-degrade original. */
  const sendAsIs = useCallback(async (original: File) => {
    let file = original;
    if (isPdf(original)) {
      // UPLOAD-SHRINK-1: a big SCANNED PDF is shrunk on the device first; anything else (small, typed, a failure)
      // comes back as the very same file, and the guard below runs on whatever will actually be sent.
      const seq = (shrinkSeqRef.current += 1);
      // A second pick while a shrink runs: stop the first one (its result is ignored by the seq check), never two renders at once.
      skipRef.current?.();
      const ctl = new AbortController();
      // The student is always in control: "Skip" resolves THIS promise at once with the original, so the upload
      // goes ahead without waiting for a page that pdf.js is still drawing (its late result is ignored).
      const skipped = new Promise<File>((resolve) => {
        skipRef.current = () => {
          ctl.abort();
          resolve(original);
        };
      });
      try {
        file = await Promise.race([
          (optsRef.current.shrink ?? defaultShrink)(
            original,
            (done, total) => {
              if (mountedRef.current && seq === shrinkSeqRef.current) {
                setOptimiseNote(`Optimising your PDF for upload… page ${done} of ${total}`);
              }
            },
            ctl.signal,
          ),
          skipped,
        ]);
      } catch {
        file = original;
      } finally {
        if (seq === shrinkSeqRef.current) skipRef.current = null;
        if (mountedRef.current && seq === shrinkSeqRef.current) setOptimiseNote(null);
      }
      if (!mountedRef.current || seq !== shrinkSeqRef.current) return;
    }
    const check = optsRef.current.check(file);
    if (!check.ok) {
      optsRef.current.onError(check.message);
      return;
    }
    try {
      const b64 = await readFileBase64(file);
      if (!mountedRef.current) return;
      optsRef.current.onError(null);
      optsRef.current.onPayload({
        imageBase64: b64,
        imageMimeType: check.mimeType,
        name: file.name,
        pageCount: 0,
      });
    } catch (err) {
      optsRef.current.onError(err instanceof Error ? err.message : "We couldn't read that file — please try another.");
    }
  }, []);

  const openCrop = useCallback(
    async (file: File, editing: TrayPage | null) => {
      setBusy(true);
      try {
        const photo = await decode(file);
        if (!mountedRef.current) {
          photo.release();
          return;
        }
        sessionRef.current?.photo.release();
        setCropSession({
          photo,
          editingId: editing?.id ?? null,
          initialCrop: editing?.crop,
          initialRotation: editing?.rotation ?? 0,
        });
      } catch {
        // The crop step is a convenience, never a gate.
        if (editing || pagesRef.current.length > 0) {
          optsRef.current.onError(PHOTO_UNREADABLE_MESSAGE);
        } else {
          await sendAsIs(file);
        }
      } finally {
        if (mountedRef.current) setBusy(false);
      }
    },
    [decode, sendAsIs],
  );

  /** Several photos at once (a desktop multi-select): each becomes a whole-photo page,
   *  in selection order. Each stays re-croppable from the tray. */
  const addWholePages = useCallback(
    async (files: File[]) => {
      setBusy(true);
      const added: TrayPage[] = [];
      let failed = 0;
      try {
        for (const file of files) {
          let photo: DecodedPhoto | null = null;
          try {
            photo = await decode(file);
            const prepared = await prepare(photo, {});
            const quality = measure(photo);
            added.push({ id: nextPageId(), file, rotation: 0, prepared, thumbUrl: thumb(photo, {}), ...(quality ? { quality } : {}) });
          } catch {
            failed += 1;
          } finally {
            photo?.release();
          }
        }
      } finally {
        if (mountedRef.current) {
          setBusy(false);
          if (added.length) setPages((prev) => [...prev, ...added].slice(0, maxPages));
          if (failed) optsRef.current.onError(PHOTO_UNREADABLE_MESSAGE);
        }
      }
    },
    [decode, prepare, thumb, measure, maxPages],
  );

  const addFiles = useCallback(
    (list: FileList | File[] | null | undefined, addOpts?: { replace?: boolean }) => {
      const files = list ? Array.from(list) : [];
      if (files.length === 0) return;
      optsRef.current.onError(null);
      setNotice(null);
      if (addOpts?.replace && pagesRef.current.length > 0) {
        // A fresh choice from the host's own picker replaces the pages, exactly as
        // "choose a different file" always replaced the file.
        pagesRef.current = [];
        setPages([]);
      }

      const pdfs = files.filter(isPdf);
      const images = files.filter(isImage);
      if (pdfs.length === 0 && images.length === 0) {
        // A wrong type: the guard owns the words.
        const check = optsRef.current.check(files[0]);
        optsRef.current.onError(check.ok ? null : check.message);
        return;
      }
      if (pdfs.length > 0) {
        if (pdfs.length > 1 || images.length > 0 || pagesRef.current.length > 0) {
          optsRef.current.onError("Send a PDF on its own — or use photos for every page, not both.");
          return;
        }
        void sendAsIs(pdfs[0]);
        return;
      }

      if (!allowMultiPage) {
        // One photo per upload here: a new pick replaces the old one.
        setPages([]);
        void openCrop(images[0], null);
        return;
      }
      const room = maxPages - pagesRef.current.length;
      if (room <= 0) {
        setNotice(tooManyMessage);
        return;
      }
      const take = images.slice(0, room);
      if (images.length > room) setNotice(tooManyMessage);
      if (take.length === 1) void openCrop(take[0], null);
      else void addWholePages(take);
    },
    [allowMultiPage, openCrop, addWholePages, sendAsIs, maxPages, tooManyMessage],
  );

  const confirmCrop = useCallback(
    (selection: PhotoCropSelection) => {
      const session = sessionRef.current;
      if (!session) return;
      setBusy(true);
      void (async () => {
        try {
          const prepared = await prepare(session.photo, selection);
          const thumbUrl = thumb(session.photo, selection);
          if (!mountedRef.current) return;
          // PHOTO-QUALITY-1: a re-crop of the SAME photo keeps its measurement (and the student's "Use anyway");
          // a new photo — a new page or a Retake — is measured.
          const before = session.editingId ? pagesRef.current.find((p) => p.id === session.editingId) : undefined;
          const sameShot = before !== undefined && before.file === session.photo.file && before.quality !== undefined;
          const quality = sameShot ? before.quality : measure(session.photo);
          const page: TrayPage = {
            id: session.editingId ?? nextPageId(),
            file: session.photo.file,
            crop: selection.crop,
            rotation: selection.rotation,
            prepared,
            thumbUrl,
            ...(quality ? { quality } : {}),
          };
          // A NEW photo for this page (Retake) has not been kept yet; a re-crop of the same shot keeps the answer.
          if (session.editingId && !sameShot) setAccepted((prev) => withoutId(prev, session.editingId as string));
          setPages((prev) =>
            session.editingId
              ? prev.map((p) => (p.id === session.editingId ? page : p))
              : [...prev, page].slice(0, maxPages),
          );
          session.photo.release();
          setCropSession(null);
        } catch (err) {
          if (!mountedRef.current) return;
          optsRef.current.onError(err instanceof Error ? err.message : PHOTO_UNREADABLE_MESSAGE);
          session.photo.release();
          setCropSession(null);
        } finally {
          if (mountedRef.current) setBusy(false);
        }
      })();
    },
    [prepare, thumb, measure, maxPages],
  );

  const cancelCrop = useCallback(() => {
    sessionRef.current?.photo.release();
    setCropSession(null);
  }, []);

  const recrop = useCallback(
    (id: string) => {
      const page = pagesRef.current.find((p) => p.id === id);
      if (page) void openCrop(page.file, page);
    },
    [openCrop],
  );

  /** PHOTO-QUALITY-1 "Retake": a new photo for THIS page, through the same crop step, in the same place. */
  const retake = useCallback(
    (id: string, list: FileList | File[] | null | undefined) => {
      const file = (list ? Array.from(list) : []).find(isImage);
      const page = pagesRef.current.find((p) => p.id === id);
      if (!file || !page) return;
      optsRef.current.onError(null);
      qualityEvent("retake");
      void openCrop(file, { ...page, crop: undefined, rotation: 0 });
    },
    [openCrop],
  );

  const acceptQuality = useCallback((id: string) => {
    qualityEvent("used_anyway");
    setAccepted((prev) => new Set(prev).add(id));
  }, []);

  const canAddPage = useCallback(() => {
    if (pagesRef.current.length >= maxPages) {
      setNotice(tooManyMessage);
      return false;
    }
    return true;
  }, [maxPages, tooManyMessage]);

  const remove = useCallback((id: string) => {
    setNotice(null);
    setPages((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const move = useCallback((id: string, delta: -1 | 1) => {
    setPages((prev) => {
      const i = prev.findIndex((p) => p.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = prev.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    sessionRef.current?.photo.release();
    setCropSession(null);
    setNotice(null);
    hadPagesRef.current = false;
    generationRef.current += 1;
    shrinkSeqRef.current += 1;
    skipRef.current?.();
    skipRef.current = null;
    setOptimiseNote(null);
    setPages([]);
  }, []);

  // ── The pages -> ONE payload ──
  // FU-CI-FLAKE-CI-PDF-6MB: a LAYOUT effect, so the payload is retracted in the SAME commit
  // that shows the new pages. As a passive effect there was one commit in which the tray
  // showed 2 pages while the host's Grade button was still live on the stale 1-page photo:
  // a tap there graded page 1 alone, and a test's waitFor saw "enabled" and then clicked a
  // button the late effect had just disabled (grader called 0 times).
  useLayoutEffect(() => {
    const generation = (generationRef.current += 1);
    const o = optsRef.current;
    // Any assembly still in flight is for an older set of pages: it is dropped.
    setAssembling(false);
    setAssemblyNote(null);
    if (pages.length === 0) {
      if (hadPagesRef.current) {
        hadPagesRef.current = false;
        o.onPayload(null);
      }
      return;
    }
    hadPagesRef.current = true;

    if (pages.length === 1) {
      // One page goes as today's single compressed photo (R6) — no PDF, no jspdf.
      const p = pages[0];
      const check = o.check(preparedToFile(p.prepared, p.file.name));
      if (!check.ok) {
        o.onError(check.message);
        o.onPayload(null);
        return;
      }
      o.onPayload({
        imageBase64: p.prepared.base64,
        imageMimeType: check.mimeType,
        name: p.file.name,
        pageCount: 1,
      });
      return;
    }

    // 2+ pages: nothing is gradeable until the PDF exists — never a stale fewer-page one.
    o.onPayload(null);
    setAssembling(true);
    setAssemblyNote("Preparing your pages…");
    void (async () => {
      try {
        const inputs = pages.map((p) => ({
          base64: p.prepared.base64,
          mimeType: p.prepared.mimeType,
          width: p.prepared.width,
          height: p.prepared.height,
        }));
        const assemble = o.assemble ?? defaultAssemble;
        // GRADE-INTERRUPT-1 §D: the page cap rides along ONLY for a tray longer than the usual 8 (every other call is unchanged).
        const pdf = await (maxPages > MAX_UPLOAD_PAGES ? assemble(inputs, maxPages) : assemble(inputs));
        if (!mountedRef.current || generation !== generationRef.current) return;
        const name = `${pages.length} pages (one PDF)`;
        const check = optsRef.current.check(preparedToFile({ base64: pdf.base64, mimeType: "application/pdf" }, name));
        if (!check.ok) {
          setAssemblyNote(check.message);
          return;
        }
        setAssemblyNote(null);
        optsRef.current.onPayload({
          imageBase64: pdf.base64,
          imageMimeType: "application/pdf",
          name,
          pageCount: pages.length,
        });
      } catch (err) {
        if (!mountedRef.current || generation !== generationRef.current) return;
        setAssemblyNote(err instanceof Error ? err.message : "We couldn't put your pages together. Try again.");
      } finally {
        if (mountedRef.current && generation === generationRef.current) setAssembling(false);
      }
    })();
  }, [pages]);

  return {
    pages,
    cropSession,
    busy: working || assembling || optimiseNote !== null,
    optimising: optimiseNote !== null,
    skipOptimise: () => skipRef.current?.(),
    notice: notice ?? assemblyNote ?? optimiseNote,
    allowMultiPage,
    addFiles,
    canAddPage,
    confirmCrop,
    cancelCrop,
    recrop,
    remove,
    move,
    clear,
    renderPreview: options.renderPreview,
    qualityOn: Boolean(options.quality),
    retake,
    acceptQuality,
    qualityPending: (page) => Boolean(page.quality?.flagged) && !accepted.has(page.id),
    qualitySummary: () => qualitySummary(pagesRef.current, acceptedRef.current),
    noteSent: () => {
      if (optsRef.current.quality && qualitySummary(pagesRef.current, acceptedRef.current).flaggedPages.length > 0) qualityEvent("sent_flagged");
    },
  };
}

function withoutId(set: ReadonlySet<string>, id: string): ReadonlySet<string> {
  if (!set.has(id)) return set;
  const next = new Set(set);
  next.delete(id);
  return next;
}

/** PHOTO-QUALITY-1: the tray's pages -> the host's internal summary. */
export function qualitySummary(pages: readonly TrayPage[], accepted: ReadonlySet<string>): TrayQualitySummary {
  const flaggedPages: number[] = [];
  const usedAnyway: number[] = [];
  const pageQuality: TrayQualitySummary["pageQuality"] = [];
  pages.forEach((p, i) => {
    if (!p.quality?.flagged) return;
    flaggedPages.push(i + 1);
    pageQuality.push({ page: i + 1, small: p.quality.small, blurry: p.quality.blurry });
    if (accepted.has(p.id)) usedAnyway.push(i + 1);
  });
  return { flaggedPages, usedAnyway, pageQuality };
}

// ── Camera OR gallery on a phone (UPLOAD-2-FIX-1) ──────────────────────────────────
//
// ★ ON ANDROID CHROME, `multiple` REMOVES THE CAMERA. An input that allows several files
// opens a gallery / files picker with no "Camera" entry, and `capture` is only honoured
// when `accept` is images alone. So "one input that offers camera OR gallery" does not
// exist on the phone a student actually holds. A touch device gets TWO inputs, one job each:
//   📷 Take photo          — accept="image/*", capture="environment", NEVER `multiple`
//   🖼 Choose from gallery — the host's own input (it keeps its `accept` and `multiple`);
//      "🖼 Gallery or files" when that input also takes a PDF (`acceptsFiles`)
// A fine pointer (a desktop) is unchanged: one button, one input, `multiple`.

const COARSE_POINTER_QUERY = "(pointer: coarse)";

/** True on a touch device (`(pointer: coarse)`). False where matchMedia is absent. */
export function useCoarsePointer(): boolean {
  const [coarse, setCoarse] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia(COARSE_POINTER_QUERY).matches;
  });
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(COARSE_POINTER_QUERY);
    const handler = (e: MediaQueryListEvent) => setCoarse(e.matches);
    setCoarse(mq.matches);
    if (mq.addEventListener) mq.addEventListener("change", handler);
    else mq.addListener(handler);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", handler);
      else mq.removeListener(handler);
    };
  }, []);
  return coarse;
}

export interface PhotoSourceButtonsProps {
  /** The camera input's change event. Hosts pass the SAME handler their own input uses,
   *  so a camera photo takes exactly the path a picked one does (crop step, limits). */
  onCameraChange: (e: ChangeEvent<HTMLInputElement>) => void;
  /** Open the host's own gallery / files input. */
  onGallery: () => void;
  /** Runs before either picker opens; false keeps it shut (the tray's 8-page cap). */
  beforeOpen?: () => boolean;
  /** Runs as the camera input is clicked (Check & Improve warms App Check here). */
  onCameraClick?: () => void;
  disabled?: boolean;
  /** A small line above the two buttons. */
  label?: ReactNode;
  /** A small line under the two buttons. */
  hint?: ReactNode;
  testIdPrefix?: string;
  /** The host's input ALSO accepts a PDF: the second button reads "Gallery or files", so a
   *  student knows a scanned PDF can go here too. Image-only inputs keep "Choose from gallery". */
  acceptsFiles?: boolean;
}

/** The two phone choices. Render it only on a coarse pointer (`useCoarsePointer`). */
export function PhotoSourceButtons({
  onCameraChange,
  onGallery,
  beforeOpen,
  onCameraClick,
  disabled = false,
  label,
  hint,
  testIdPrefix = "photo-source",
  acceptsFiles = false,
}: PhotoSourceButtonsProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const open = (which: "camera" | "gallery") => {
    if (beforeOpen && !beforeOpen()) return;
    if (which === "camera") cameraRef.current?.click();
    else onGallery();
  };
  return (
    <div className="lt-psb" data-testid={`${testIdPrefix}-sources`}>
      <style>{PSB_CSS}</style>
      {label && <p className="lt-psb__label">{label}</p>}
      <div className="lt-psb__row">
        <button
          type="button"
          className="lt-psb__btn"
          onClick={() => open("camera")}
          disabled={disabled}
          data-testid={`${testIdPrefix}-camera`}
        >
          <span aria-hidden="true">📷</span> Take photo
        </button>
        <button
          type="button"
          className="lt-psb__btn"
          onClick={() => open("gallery")}
          disabled={disabled}
          data-testid={`${testIdPrefix}-gallery`}
        >
          <span aria-hidden="true">🖼️</span> {acceptsFiles ? "Gallery or files" : "Choose from gallery"}
        </button>
      </div>
      {hint && <p className="lt-psb__hint">{hint}</p>}
      {/* NEVER add `multiple` here: on Android it takes the camera away (see above). */}
      <input
        ref={cameraRef}
        className="lt-psb__file"
        type="file"
        accept="image/*"
        capture="environment"
        onClick={onCameraClick}
        onChange={onCameraChange}
        data-testid={`${testIdPrefix}-camera-input`}
      />
    </div>
  );
}

const PSB_CSS = `
.lt-psb { margin-top: 4px; min-width: 0; font-family: "Inter", system-ui, sans-serif; }
.lt-psb__label { font-size: 12.5px; font-weight: 700; color: #15233a; margin: 0 0 6px; text-align: left; }
.lt-psb__row { display: flex; gap: 8px; }
.lt-psb__btn {
  flex: 1 1 0; min-width: 0; min-height: 44px; padding: 8px 10px; border-radius: 10px;
  border: 1px solid hsl(152, 55%, 45%); background: #f0fdf4; color: hsl(152, 55%, 30%);
  font: 700 14px "Inter", system-ui, sans-serif; cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 6px; text-align: center;
}
.lt-psb__btn:disabled { opacity: 0.5; cursor: default; }
.lt-psb__hint { font-size: 12px; color: #64748b; margin: 6px 0 0; line-height: 1.45; text-align: left; }
.lt-psb__file { display: none; }
`;

// ── The tray UI ─────────────────────────────────────────────────────────────────

export interface PageTrayProps {
  tray: PageTrayApi;
  disabled?: boolean;
  /** Render the crop step inline (the QR page, which is already one full-screen card)
   *  instead of in a modal over the host page. */
  inlineCrop?: boolean;
  /** TUTOR-PASTE-1: override the crop step's instruction line (default: Answer Checker's). */
  cropCopy?: string;
}

/**
 * The crop step (in a modal over the host, or inline) plus the page strip. Renders
 * nothing at all until the student has picked a photo, so a host with no tray in use
 * looks exactly as it did.
 */
export default function PageTray({ tray, disabled = false, inlineCrop = false, cropCopy }: PageTrayProps) {
  const addInputRef = useRef<HTMLInputElement>(null);
  // PHOTO-QUALITY-1 "Retake": a phone opens its camera, a desktop its file picker; both replace the SAME page.
  const retakeCameraRef = useRef<HTMLInputElement>(null);
  const retakeFileRef = useRef<HTMLInputElement>(null);
  const retakeIdRef = useRef<string | null>(null);
  const coarse = useCoarsePointer();
  const { pages, cropSession, busy, notice, allowMultiPage, optimising, skipOptimise } = tray;
  const qualityOn = tray.qualityOn === true;

  const cropStep = cropSession ? (
    <PhotoCropStep
      // A fresh step per photo — never carry one photo's crop onto the next.
      key={`${cropSession.editingId ?? "new"}-${cropSession.photo.file.name}-${pages.length}`}
      photo={cropSession.photo}
      initialCrop={cropSession.initialCrop}
      initialRotation={cropSession.initialRotation}
      title={cropSession.editingId ? "Adjust this page" : "Choose what to send"}
      pageLabel={
        allowMultiPage
          ? `Page ${
              cropSession.editingId
                ? pages.findIndex((p) => p.id === cropSession.editingId) + 1
                : pages.length + 1
            }`
          : undefined
      }
      description={cropCopy}
      busy={busy}
      onConfirm={tray.confirmCrop}
      onCancel={tray.cancelCrop}
      renderPreview={tray.renderPreview}
    />
  ) : null;

  const onAdd = () => {
    if (tray.canAddPage()) addInputRef.current?.click();
  };
  const onPicked = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    tray.addFiles(picked);
  };
  const onRetake = (id: string) => {
    retakeIdRef.current = id;
    (coarse ? retakeCameraRef : retakeFileRef).current?.click();
  };
  const onRetakePicked = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    const id = retakeIdRef.current;
    retakeIdRef.current = null;
    if (id) tray.retake(id, picked);
  };

  return (
    <>
      <style>{PT_CSS}</style>
      {/* PHOTO-QUALITY-1: only where the check is on, so a Class 10 tray emits exactly the CSS it did before. */}
      {qualityOn && <style>{PT_QUALITY_CSS}</style>}
      {cropStep &&
        (inlineCrop || typeof document === "undefined"
          ? cropStep
          : createPortal(
              <div className="lt-pt__modal" role="dialog" aria-modal="true" aria-label="Crop your photo">
                <div className="lt-pt__sheet">{cropStep}</div>
              </div>,
              document.body,
            ))}

      {busy && !cropSession && pages.length === 0 && !optimising && (
        <p className="lt-pt__status" role="status">{notice ?? "Preparing your photo…"}</p>
      )}

      {optimising && (
        <div className="lt-pt lt-pt__optimise" data-testid="pdf-optimise">
          <p className="lt-pt__status" role="status">{notice}</p>
          <button type="button" className="lt-pt__skip" onClick={skipOptimise} data-testid="pdf-optimise-skip">
            Skip — upload as it is
          </button>
        </div>
      )}

      {pages.length > 0 && (
        <div className="lt-pt" data-testid="page-tray">
          <div className="lt-pt__head">
            <span className="lt-pt__title">
              {pages.length === 1 ? "1 page" : `${pages.length} pages`}
              <span className="lt-pt__sub">
                {pages.length === 1 ? " · sent as a photo" : " · sent together as one PDF"}
              </span>
            </span>
          </div>
          <ol className="lt-pt__strip" aria-label="Your pages">
            {pages.map((p, i) => (
              <li key={p.id} className="lt-pt__item" data-testid="page-tray-item">
                <button
                  type="button"
                  className={qualityOn && tray.qualityPending(p) ? "lt-pt__thumb lt-pt__thumb--warn" : "lt-pt__thumb"}
                  onClick={() => tray.recrop(p.id)}
                  disabled={disabled || busy}
                  aria-label={`Page ${i + 1} — tap to crop or rotate`}
                >
                  {p.thumbUrl ? <img src={p.thumbUrl} alt="" /> : <span className="lt-pt__ph">Page {i + 1}</span>}
                  <span className="lt-pt__num">{i + 1}</span>
                </button>
                <button
                  type="button"
                  className="lt-pt__del"
                  onClick={() => tray.remove(p.id)}
                  disabled={disabled || busy}
                  aria-label={`Remove page ${i + 1}`}
                >
                  ✕
                </button>
                {pages.length > 1 && (
                  <div className="lt-pt__order">
                    <button
                      type="button"
                      onClick={() => tray.move(p.id, -1)}
                      disabled={disabled || busy || i === 0}
                      aria-label={`Move page ${i + 1} earlier`}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => tray.move(p.id, 1)}
                      disabled={disabled || busy || i === pages.length - 1}
                      aria-label={`Move page ${i + 1} later`}
                    >
                      ›
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ol>
          {qualityOn &&
            pages.map((p, i) =>
              tray.qualityPending(p) ? (
                <div key={`q-${p.id}`} className="lt-pt__warn" data-testid="page-quality-warn" aria-live="polite">
                  <p className="lt-pt__warnt">
                    {pages.length > 1 && <b>Page {i + 1}: </b>}
                    {PHOTO_QUALITY_MESSAGE}
                  </p>
                  <div className="lt-pt__warnrow">
                    <button
                      type="button"
                      className="lt-pt__retake"
                      onClick={() => onRetake(p.id)}
                      disabled={disabled || busy}
                      data-testid="page-quality-retake"
                    >
                      {PHOTO_QUALITY_RETAKE}
                    </button>
                    <button
                      type="button"
                      className="lt-pt__skip"
                      onClick={() => tray.acceptQuality(p.id)}
                      disabled={disabled || busy}
                      data-testid="page-quality-use-anyway"
                    >
                      {PHOTO_QUALITY_USE_ANYWAY}
                    </button>
                  </div>
                </div>
              ) : null,
            )}
          {qualityOn && (
            <>
              {/* NEVER `multiple` on the camera input (Android drops the camera with it). */}
              <input
                ref={retakeCameraRef}
                className="lt-pt__file"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={onRetakePicked}
                data-testid="page-quality-retake-camera"
              />
              <input
                ref={retakeFileRef}
                className="lt-pt__file"
                type="file"
                accept="image/jpeg,image/png"
                onChange={onRetakePicked}
                data-testid="page-quality-retake-input"
              />
            </>
          )}
          {allowMultiPage &&
            (coarse ? (
              // A phone: the camera and the gallery are two separate choices.
              <PhotoSourceButtons
                label="Add another page"
                onCameraChange={onPicked}
                onGallery={() => addInputRef.current?.click()}
                beforeOpen={tray.canAddPage}
                disabled={disabled || busy}
                testIdPrefix="page-tray"
              />
            ) : (
              <button
                type="button"
                className="lt-pt__add"
                onClick={onAdd}
                disabled={disabled || busy}
                data-testid="page-tray-add"
              >
                + Add another page
              </button>
            ))}
          {notice && (
            <p className="lt-pt__status" role="status">
              {notice}
            </p>
          )}
          {/* The gallery / desktop input: `multiple`, so several images can be picked at
           *  once. On Android Chrome `multiple` REMOVES the camera from the picker — so a
           *  phone also gets its own camera input ("Take photo", above). */}
          <input
            ref={addInputRef}
            className="lt-pt__file"
            type="file"
            accept="image/jpeg,image/png"
            multiple
            onChange={onPicked}
            data-testid="page-tray-add-input"
          />
        </div>
      )}
    </>
  );
}

const PT_CSS = `
.lt-pt {
  --pt-fg: #15233a; --pt-muted: #64748b; --pt-line: #e2e8f0;
  --pt-green: hsl(152, 55%, 45%); --pt-green-d: hsl(152, 55%, 38%);
  font-family: "Inter", system-ui, sans-serif; color: var(--pt-fg);
  margin-top: 10px; min-width: 0; text-align: left;
}
.lt-pt__head { display: flex; align-items: baseline; justify-content: space-between; margin: 0 0 6px; }
.lt-pt__title { font-size: 13px; font-weight: 700; }
.lt-pt__sub { font-weight: 500; color: var(--pt-muted); }
/* Scrolls sideways on a phone; never widens the page. */
.lt-pt__strip {
  list-style: none; margin: 0; padding: 4px 2px 8px;
  display: flex; gap: 10px; overflow-x: auto; overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch; scroll-snap-type: x proximity;
}
.lt-pt__item { position: relative; flex: 0 0 auto; width: 92px; scroll-snap-align: start; }
.lt-pt__thumb {
  display: block; width: 92px; height: 120px; padding: 0; overflow: hidden;
  border: 1px solid var(--pt-line); border-radius: 10px; background: #f1f5f9; cursor: pointer;
  position: relative;
}
.lt-pt__thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.lt-pt__ph { font-size: 12px; color: var(--pt-muted); }
.lt-pt__num {
  position: absolute; left: 6px; bottom: 6px; min-width: 20px; height: 20px; padding: 0 5px;
  border-radius: 10px; background: rgba(15, 23, 42, 0.78); color: #fff;
  font-size: 11px; font-weight: 700; line-height: 20px; text-align: center;
}
/* Inside the thumbnail's corner: the strip scrolls, so anything hanging outside it is
   clipped (a half-hidden ✕ was the first screenshot's finding). */
.lt-pt__del {
  position: absolute; top: 4px; right: 4px; width: 28px; height: 28px; border-radius: 50%;
  border: 2px solid #fff; background: #0f172a; color: #fff; font-size: 12px; cursor: pointer;
  display: flex; align-items: center; justify-content: center; padding: 0;
}
.lt-pt__del::before { content: ""; position: absolute; inset: -6px; }
.lt-pt__order { display: flex; gap: 4px; margin-top: 6px; }
.lt-pt__order button {
  flex: 1; height: 36px; border: 1px solid var(--pt-line); border-radius: 8px; background: #fff;
  color: var(--pt-fg); font-size: 18px; line-height: 1; cursor: pointer; padding: 0;
}
.lt-pt__order button:disabled, .lt-pt__thumb:disabled, .lt-pt__del:disabled { opacity: 0.4; cursor: default; }
.lt-pt__add {
  width: 100%; min-height: 44px; margin-top: 4px; border-radius: 10px;
  border: 1px dashed var(--pt-green); background: #f0fdf4; color: var(--pt-green-d);
  font: 700 14px "Inter", system-ui, sans-serif; cursor: pointer;
}
.lt-pt__add:disabled { opacity: 0.5; cursor: default; }
.lt-pt__optimise { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; }
.lt-pt__optimise .lt-pt__status { margin: 0; }
.lt-pt__skip {
  min-height: 44px; padding: 0 14px; border-radius: 10px; cursor: pointer;
  border: 1px solid var(--pt-green); background: #fff; color: var(--pt-green-d);
  font: 700 13px "Inter", system-ui, sans-serif;
}
.lt-pt__status { font-size: 12.5px; color: var(--pt-muted); margin: 8px 0 0; line-height: 1.45; }
.lt-pt__file { display: none; }

/* The crop modal: a full-height sheet on a phone, a centred dialog on a desktop. */
.lt-pt__modal {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(15, 23, 42, 0.6);
  display: flex; align-items: center; justify-content: center;
  padding: 12px; box-sizing: border-box; overflow-y: auto;
}
.lt-pt__sheet {
  width: 100%; max-width: 560px; max-height: 100%; overflow-y: auto;
  background: #fff; border-radius: 16px; padding: 18px 16px 12px; box-sizing: border-box;
}
@media (max-width: 480px) {
  .lt-pt__modal { padding: 0; align-items: stretch; }
  .lt-pt__sheet { max-width: none; border-radius: 0; min-height: 100%; padding: 14px 12px 10px; }
}
`;

/** PHOTO-QUALITY-1: a flagged page — amber, kind, two buttons (Retake primary, Use anyway secondary). Emitted only with the check on. */
const PT_QUALITY_CSS = `
.lt-pt__thumb--warn { border: 2px solid #f59e0b; }
.lt-pt__warn {
  margin: 4px 0 8px; padding: 10px 12px; border-radius: 10px;
  border: 1px solid #fcd34d; background: #fffbeb; color: #78350f;
}
.lt-pt__warnt { margin: 0 0 8px; font-size: 13px; line-height: 1.45; }
.lt-pt__warnrow { display: flex; flex-wrap: wrap; gap: 8px; }
.lt-pt__retake {
  min-height: 44px; padding: 0 18px; border-radius: 10px; cursor: pointer;
  border: 1px solid var(--pt-green-d); background: var(--pt-green-d); color: #fff;
  font: 700 13px "Inter", system-ui, sans-serif;
}
.lt-pt__retake:disabled, .lt-pt__warn .lt-pt__skip:disabled { opacity: 0.5; cursor: default; }
`;
