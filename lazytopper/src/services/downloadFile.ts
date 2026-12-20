// src/services/downloadFile.ts
//
// DOWNLOAD-ROBUST-1 (incident 20 Dec 2026: "none of the downloads from the scorecard are working" on the student's device, while the
// same three downloads completed in desktop Chrome) — the ONE way the app hands a file it built to the student. Every graded sheet,
// answer key, worked-solutions PDF, question paper and share image goes through `saveFile`.
//
// WHY A HELPER: `<a download>` + click is ignored, or silently does nothing, in several places students really are:
//   • in-app browsers (WhatsApp, Instagram, Facebook, Gmail / Google app, Snapchat, LinkedIn, Android WebViews): no download manager;
//   • a download started long after the tap (a 22-page PDF takes up to a minute to build) can be blocked as "not user-initiated";
//   • old iOS Safari (no `download` attribute) opens the blob over the app.
// So the helper (1) tries the normal save where it works, and (2) ALWAYS leaves an honest, tappable "Your PDF is ready" bar with a
// real link — a fresh tap is a fresh user gesture, so it works where the programmatic save did not. In a download-hostile browser
// the bar is the primary path ("Open PDF" in a new tab, where the browser's own viewer can save / share it). Never a silent no-op.
//
// STABLE API (adopted by MISTAKE-NOTEBOOK-PDF-1 and later lanes):
//   saveFile(blob, filename, opts?)  -> SaveOutcome            the one call
//   isDownloadHostile(userAgent)     -> boolean                 PURE, exported for tests
//   dismissDownloadReady()           -> void                    removes the bar (tests, page changes)
// Plain DOM + one class-based stylesheet (no React, no inline style objects): it works on every surface, including ones that unmount.

export type SaveOutcome =
  /** The browser was asked to save the file AND the ready bar offers it again (a tap there always works). */
  | { kind: "saved"; filename: string }
  /** A download-hostile browser: the file was NOT auto-saved; the bar's "Open PDF" link is the path. */
  | { kind: "ready"; filename: string }
  /** No document / no object URLs here (server-side, a test env): nothing could be offered. Callers show their failure line. */
  | { kind: "unsupported"; filename: string };

export interface SaveFileOptions {
  /** The bar's lead ("Your PDF is ready"). */
  readyLabel?: string;
  /** Test seams. */
  userAgent?: string;
  doc?: Document;
  urlApi?: Pick<typeof URL, "createObjectURL" | "revokeObjectURL">;
  /** How long the bar (and its object URL) lives. Default 2 minutes in a download-hostile browser, 30 s elsewhere. */
  keepMs?: number;
}

/** In-app browsers / WebViews that ignore `<a download>` (no download manager). PURE. */
export function isDownloadHostile(userAgent: string | null | undefined): boolean {
  const ua = String(userAgent || "");
  if (!ua) return false;
  if (/\b(FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Snapchat|LinkedInApp|Line\/|MicroMessenger|GSA\/|GoogleApp|Twitter|Pinterest)\b/i.test(ua)) return true;
  // Android System WebView ("; wv)") — an app's embedded browser, not Chrome itself.
  if (/Android/i.test(ua) && /;\s*wv\)/i.test(ua)) return true;
  // iOS: an embedded WKWebView has no "Safari/" token; iOS Safari before 13 has no `download` attribute.
  if (/\b(iPhone|iPad|iPod)\b/i.test(ua)) {
    if (!/Safari\//i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua)) return true;
    const m = /OS (\d+)_/i.exec(ua);
    if (m && Number(m[1]) < 13) return true;
  }
  return false;
}

const BAR_ID = "lt-dlready";
const CSS_ID = "lt-dlready-css";
let current: { el: HTMLElement; url: string; timer: ReturnType<typeof setTimeout> | null; urlApi: SaveFileOptions["urlApi"] } | null = null;

/** Remove the ready bar and release its file. */
export function dismissDownloadReady(): void {
  if (!current) return;
  const c = current;
  current = null;
  if (c.timer) clearTimeout(c.timer);
  try {
    c.el.remove();
  } catch {
    /* already gone */
  }
  try {
    c.urlApi?.revokeObjectURL(c.url);
  } catch {
    /* nothing to release */
  }
}

function ensureCss(doc: Document): void {
  if (doc.getElementById(CSS_ID)) return;
  const st = doc.createElement("style");
  st.id = CSS_ID;
  st.textContent = DLREADY_CSS;
  (doc.head || doc.body).appendChild(st);
}

function isPdf(blob: Blob, filename: string): boolean {
  return blob.type === "application/pdf" || /\.pdf$/i.test(filename);
}

/**
 * Hand `blob` to the student as `filename`. Never throws. See the file header for the behaviour; returns what happened so a caller
 * can word its own status line.
 */
export function saveFile(blob: Blob, filename: string, opts: SaveFileOptions = {}): SaveOutcome {
  const doc = opts.doc ?? (typeof document !== "undefined" ? document : undefined);
  const urlApi = opts.urlApi ?? (typeof URL !== "undefined" && typeof URL.createObjectURL === "function" ? URL : undefined);
  if (!doc || !doc.body || !urlApi) return { kind: "unsupported", filename };
  let url: string;
  try {
    url = urlApi.createObjectURL(blob);
  } catch {
    return { kind: "unsupported", filename };
  }
  const ua = opts.userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");
  const hostile = isDownloadHostile(ua);
  const pdf = isPdf(blob, filename);

  // 1. The ordinary save, where the browser has a download manager.
  if (!hostile) {
    try {
      const a = doc.createElement("a");
      a.href = url;
      a.download = filename;
      a.rel = "noopener";
      a.className = "lt-dlready__hidden";
      doc.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      /* the bar below is the way */
    }
  }

  // 2. The ready bar — always, with a real link the student can tap (a fresh gesture).
  dismissDownloadReady();
  ensureCss(doc);
  const bar = doc.createElement("div");
  bar.id = BAR_ID;
  bar.className = "lt-dlready";
  bar.setAttribute("role", "status");
  bar.setAttribute("data-testid", "download-ready");
  const lead = doc.createElement("span");
  lead.className = "lt-dlready__lead";
  lead.textContent = hostile
    ? `${opts.readyLabel ?? (pdf ? "Your PDF is ready" : "Your file is ready")} — tap to open it, then save or share from there.`
    : `${opts.readyLabel ?? (pdf ? "Your PDF is ready" : "Your file is ready")}. Didn't download?`;
  const link = doc.createElement("a");
  link.className = "lt-dlready__btn";
  link.href = url;
  link.setAttribute("data-testid", "download-ready-link");
  if (hostile) {
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = pdf ? "Open PDF" : "Open file";
  } else {
    link.download = filename;
    link.textContent = pdf ? "Download PDF" : "Download";
  }
  const close = doc.createElement("button");
  close.type = "button";
  close.className = "lt-dlready__x";
  close.setAttribute("aria-label", "Close");
  close.textContent = "✕";
  close.addEventListener("click", () => dismissDownloadReady());
  bar.append(lead, link, close);
  doc.body.appendChild(bar);
  const keepMs = opts.keepMs ?? (hostile ? 120_000 : 30_000);
  current = { el: bar, url, urlApi, timer: keepMs > 0 ? setTimeout(() => dismissDownloadReady(), keepMs) : null };
  return hostile ? { kind: "ready", filename } : { kind: "saved", filename };
}

/** jsPDF documents: the blob through saveFile; a document without `output("blob")` (or a browser without object URLs) keeps
 *  jsPDF's own save, exactly as before. */
export function savePdfDoc(pdf: { output?: (type: "blob") => unknown; save: (filename: string) => unknown }, filename: string, opts?: SaveFileOptions): SaveOutcome {
  let blob: unknown = null;
  try {
    blob = typeof pdf.output === "function" ? pdf.output("blob") : null;
  } catch {
    blob = null;
  }
  if (typeof Blob !== "undefined" && blob instanceof Blob) {
    const out = saveFile(blob, filename, opts);
    if (out.kind !== "unsupported") return out;
  }
  pdf.save(filename);
  return { kind: "saved", filename };
}

const DLREADY_CSS = `
.lt-dlready__hidden { display: none; }
.lt-dlready {
  position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 2147483000;
  display: flex; align-items: center; gap: 10px; max-width: min(560px, calc(100vw - 24px)); box-sizing: border-box;
  padding: 10px 12px 10px 16px; border-radius: 14px; background: #15233a; color: #f6f8fb;
  font: 500 14px/1.35 "Inter", ui-sans-serif, system-ui, sans-serif; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
}
.lt-dlready__lead { flex: 1; }
.lt-dlready__btn {
  flex: none; padding: 8px 14px; border-radius: 999px; background: var(--lt-green-fill, #257e55); color: #fff; font-weight: 700;
  text-decoration: none; white-space: nowrap;
}
.lt-dlready__x { flex: none; background: none; border: 0; color: #9fb0c6; font-size: 16px; cursor: pointer; padding: 4px 6px; }
`;
