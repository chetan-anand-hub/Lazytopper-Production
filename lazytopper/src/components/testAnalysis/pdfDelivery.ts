// src/components/testAnalysis/pdfDelivery.ts
//
// MISTAKE-NOTEBOOK-PDF-1 — the ONE place the Mistake notebook PDF is handed to the browser. A parallel lane (PAPER-UPLOAD-24-1)
// is adding a shared robust download helper; when it merges, `deliverPdfBlob` becomes a one-line call to it. Same behaviour:
//   - Blob -> object URL -> <a download> click (desktop, Android Chrome);
//   - where a download that starts seconds after the tap is commonly blocked or ignored (iOS Safari, in-app WebViews: Instagram,
//     Facebook, WhatsApp, Android `; wv)`), no silent click: the caller shows a "Your PDF is ready — Download" link the student
//     taps (a fresh tap is a user gesture, so the browser allows it);
//   - the object URL is kept for READY_URL_MS so that link still works, then released.

export type PdfDelivery = { status: "saved" | "tap"; url: string; filename: string };

/** How long a ready-to-tap PDF link stays valid (ms). */
export const READY_URL_MS = 10 * 60 * 1000;

const IN_APP_UA = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Snapchat|Line\/|MicroMessenger|; wv\)/i;
const IOS_UA = /iPad|iPhone|iPod/i;

/** True where a delayed (not-on-tap) download is not reliable: iOS (Safari and every iOS browser) and in-app WebViews. */
export function needsTapToDownload(userAgent: string | null | undefined, maxTouchPoints = 0): boolean {
  const ua = String(userAgent ?? "");
  if (IN_APP_UA.test(ua)) return true;
  if (IOS_UA.test(ua)) return true;
  // iPadOS reports itself as a Mac; a touch Mac is an iPad.
  return /Macintosh/i.test(ua) && maxTouchPoints > 1;
}

/** Hands a finished PDF to the browser. Never throws for a blocked download: it returns "tap" so the page can show the link. */
export function deliverPdfBlob(blob: Blob, filename: string, env: { userAgent?: string; maxTouchPoints?: number } = {}): PdfDelivery {
  const ua = env.userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");
  const touch = env.maxTouchPoints ?? (typeof navigator !== "undefined" ? navigator.maxTouchPoints || 0 : 0);
  const url = URL.createObjectURL(blob);
  window.setTimeout(() => URL.revokeObjectURL(url), READY_URL_MS);
  if (needsTapToDownload(ua, touch)) return { status: "tap", url, filename };
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.hidden = true;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return { status: "saved", url, filename };
  } catch {
    return { status: "tap", url, filename };
  }
}
