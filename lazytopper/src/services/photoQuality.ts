// src/services/photoQuality.ts
//
// PHOTO-QUALITY-1 (owner ruling 12 Dec 2026). "Is this page photo big and sharp enough for the
// grader to read every step?" — measured ONCE per page, on the device, when the page is added.
//
// WHY. A Class 12 grade misread a matrix entry on a 576×1024 page: a WhatsApp-forwarded copy of the
// student's photo, a quarter of the pixels the camera took. Nothing told the student. Now a page that
// is too SMALL (pixel size of the ORIGINAL image, before our own 2,000 px downscale) or too BLURRY
// (variance of the Laplacian on a small grey copy) is flagged, and the tray asks — never forces —
// a retake ("Use anyway" always proceeds).
//
// TWO HALVES, like preparePhoto.ts:
//   • pure  — `lumaOf`, `laplacianVariance`, `assessPhotoQuality`: no canvas, tested on fixtures;
//   • browser — `measurePhotoQuality`: ONE downscaled draw of the decoded photo (never a second
//     full-resolution canvas) and one `getImageData`. ~1024 px long edge: a few ms on a desktop,
//     well under the 150 ms/page budget on a low-end phone (measured, see the PR).
//
// THRESHOLDS — calibrated 12 Dec 2026 on real pages (blur = this file's score at the 768 px analysis copy):
//   two WhatsApp copies, 576×1024              -> SMALL, flagged (blur 381 / 389: sharp per pixel, just too few pixels)
//   three camera originals, 2160×3840          -> fine (blur 447 / 379 / 347)
//   three scanned pages, 1240×1755             -> fine (blur 718 / 1317 / 961)
//   the same good pages with a Gaussian blur of σ = 0.1% of the long edge (3.8 px on a 3840 photo) -> 48–64 (camera),
//   150–250 (scans); at σ = 0.15% -> 14–51, every one flagged. Good pages sit 5–20× above the blur line.
//   Time per page (Chromium, after the page's own prepare, as in the tray): 6–40 ms; with the CPU throttled 6× (a low-end
//   phone) 25–150 ms typical, up to ~550 ms on the first read of an 8 MP photo on this 2-core box (the one-off resample of the
//   full-size image that getImageData flushes) — still small next to that page's own compress step (~800–1,500 ms at 6×).
//
// OFF BY DEFAULT. Nothing here runs unless a host passes `quality` to `usePageTray`; today only
// the Class 12 Test Series runner does. Class 10 surfaces are byte-identical.

import type { DecodedPhoto } from "./preparePhoto";

/** A page whose ORIGINAL long side is below this is "too small" (a WhatsApp copy is 1,024–1,280). */
export const QUALITY_MIN_LONG_SIDE = 1500;
/** …or whose ORIGINAL short side is below this (576×1024 has 576). */
export const QUALITY_MIN_SHORT_SIDE = 900;
/** Variance of the 4-neighbour Laplacian on the grey analysis copy. Below this the page is "blurry".
 *  Good pages measured 260–1,029; a page blurred enough to soften handwriting measured ≤ 60. */
export const QUALITY_MIN_BLUR_SCORE = 60;
/** The analysis copy's long edge (never upscaled: a smaller original is measured as it is). */
export const QUALITY_ANALYSIS_LONG_EDGE = 768;

/** The tray's words (owner-approved, 12 Dec 2026). Kind, short, says what to DO. */
export const PHOTO_QUALITY_MESSAGE =
  "This photo may be too blurry or small for us to read every step. Retake it in good light, close to the page.";
export const PHOTO_QUALITY_RETAKE = "Retake";
export const PHOTO_QUALITY_USE_ANYWAY = "Use anyway";
/** The tip near the upload (shown only where the check is on). */
export const PHOTO_ORIGINAL_TIP =
  "Send the original photo from your camera, not a copy forwarded on WhatsApp — forwarded photos are shrunk and harder to read.";

export interface PhotoQuality {
  /** ORIGINAL pixel size (as decoded, before any downscale of ours). */
  width: number;
  height: number;
  longSide: number;
  shortSide: number;
  /** Laplacian variance on the analysis copy; null when this device could not measure it. */
  blurScore: number | null;
  small: boolean;
  blurry: boolean;
  /** small || blurry — the tray shows its message. */
  flagged: boolean;
  /** How long the measurement took on this device (ms), for the record. */
  ms?: number;
}

/** RGBA (canvas ImageData layout) -> luma, Rec. 601 weights. */
export function lumaOf(rgba: ArrayLike<number>, width: number, height: number): Float32Array {
  const n = width * height;
  const out = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i += 1, j += 4) {
    out[i] = 0.299 * rgba[j] + 0.587 * rgba[j + 1] + 0.114 * rgba[j + 2];
  }
  return out;
}

/** Variance of the 4-neighbour Laplacian over the interior pixels. 0 for an image under 3×3. */
export function laplacianVariance(gray: ArrayLike<number>, width: number, height: number): number {
  if (width < 3 || height < 3) return 0;
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  for (let y = 1; y < height - 1; y += 1) {
    const row = y * width;
    for (let x = 1; x < width - 1; x += 1) {
      const i = row + x;
      const lap = gray[i - 1] + gray[i + 1] + gray[i - width] + gray[i + width] - 4 * gray[i];
      sum += lap;
      sumSq += lap * lap;
      n += 1;
    }
  }
  const mean = sum / n;
  return Math.max(0, sumSq / n - mean * mean);
}

/** The verdict from the measurements. Pure. */
export function assessPhotoQuality(m: { width: number; height: number; blurScore: number | null; ms?: number }): PhotoQuality {
  const longSide = Math.max(m.width, m.height);
  const shortSide = Math.min(m.width, m.height);
  const small = longSide < QUALITY_MIN_LONG_SIDE || shortSide < QUALITY_MIN_SHORT_SIDE;
  const blurry = m.blurScore !== null && m.blurScore < QUALITY_MIN_BLUR_SCORE;
  return {
    width: m.width,
    height: m.height,
    longSide,
    shortSide,
    blurScore: m.blurScore === null ? null : Math.round(m.blurScore * 10) / 10,
    small,
    blurry,
    flagged: small || blurry,
    ...(m.ms !== undefined ? { ms: Math.round(m.ms) } : {}),
  };
}

/** The pixels of the analysis copy (a seam: jsdom has no canvas). */
export type QualityPixels = { data: ArrayLike<number>; width: number; height: number };

function analysisPixels(photo: DecodedPhoto): QualityPixels {
  // Orientation does not change a sharpness score, so the photo is drawn as stored: one scaled drawImage onto a small
  // canvas that is READ back (`willReadFrequently` keeps it on the CPU, so getImageData is not a GPU round trip).
  const { sourceWidth: w, sourceHeight: h } = photo.geometry;
  const scale = Math.min(1, QUALITY_ANALYSIS_LONG_EDGE / Math.max(w, h));
  const width = Math.max(1, Math.round(w * scale));
  const height = Math.max(1, Math.round(h * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no 2d context");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(photo.source, 0, 0, width, height);
  const img = ctx.getImageData(0, 0, width, height);
  canvas.width = 0; // release the backing store at once (a low-memory phone)
  return { data: img.data, width, height };
}

const now = () => (typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now());

/**
 * Measure a decoded photo. Never throws: a device that cannot draw it still gets the size check
 * (blurScore null), and a check that fails entirely never blocks a page.
 */
export function measurePhotoQuality(photo: DecodedPhoto, readPixels: (p: DecodedPhoto) => QualityPixels = analysisPixels): PhotoQuality {
  const t0 = now();
  const { sourceWidth: width, sourceHeight: height } = photo.geometry;
  let blurScore: number | null = null;
  try {
    const px = readPixels(photo);
    blurScore = laplacianVariance(lumaOf(px.data, px.width, px.height), px.width, px.height);
  } catch {
    blurScore = null;
  }
  return assessPhotoQuality({ width, height, blurScore, ms: now() - t0 });
}
