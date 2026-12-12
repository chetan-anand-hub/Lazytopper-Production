// src/services/photoQuality.test.ts
//
// PHOTO-QUALITY-1 — the measuring half on small fixtures (jsdom has no canvas: the pixels come through the `readPixels` seam).
//
//   pnpm exec vitest run --maxWorkers=1 src/services/photoQuality.test.ts

import { describe, it, expect, vi } from "vitest";
import {
  QUALITY_MIN_BLUR_SCORE,
  QUALITY_MIN_LONG_SIDE,
  QUALITY_MIN_SHORT_SIDE,
  assessPhotoQuality,
  laplacianVariance,
  lumaOf,
  measurePhotoQuality,
  type QualityPixels,
} from "./photoQuality";
import type { DecodedPhoto } from "./preparePhoto";

/** A grey image as RGBA, from a value per pixel. */
function rgba(width: number, height: number, at: (x: number, y: number) => number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const v = at(x, y);
      const j = (y * width + x) * 4;
      out[j] = v;
      out[j + 1] = v;
      out[j + 2] = v;
      out[j + 3] = 255;
    }
  return out;
}

/** "Handwriting": dark 1-px strokes on white, every 4th row and column. Sharp. */
const strokes = (x: number, y: number) => (x % 4 === 0 || y % 4 === 0 ? 30 : 240);
/** A soft page: the same density of "ink", but every edge smeared over ~20 px (a slow sine, no sharp step anywhere). */
const blurred = (w: number, h: number) => rgba(w, h, (x, y) => 135 + 100 * Math.sin(x / 6) * Math.cos(y / 6));

const decoded = (w: number, h: number): DecodedPhoto => ({
  file: new File([new Uint8Array(4)], "p.jpg", { type: "image/jpeg" }),
  source: {} as CanvasImageSource,
  geometry: { sourceWidth: w, sourceHeight: h, orientation: 1 },
  fileOrientation: 1,
  release: vi.fn(),
});
const pixels = (data: Uint8ClampedArray, width: number, height: number) => (): QualityPixels => ({ data, width, height });

describe("PHOTO-QUALITY-1 · the blur score", () => {
  it("lumaOf weighs R, G, B like Rec. 601", () => {
    const g = lumaOf([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255], 3, 1);
    expect(Array.from(g).map((v) => Math.round(v))).toEqual([76, 150, 29]);
  });

  it("a flat page scores 0; an image under 3×3 scores 0", () => {
    const flat = lumaOf(rgba(32, 32, () => 200), 32, 32);
    expect(laplacianVariance(flat, 32, 32)).toBe(0);
    expect(laplacianVariance([1, 2, 3, 4], 2, 2)).toBe(0);
  });

  it("sharp strokes score far above the line; the same strokes blurred score below it", () => {
    const sharp = laplacianVariance(lumaOf(rgba(64, 64, strokes), 64, 64), 64, 64);
    const soft = laplacianVariance(lumaOf(blurred(64, 64), 64, 64), 64, 64);
    expect(sharp).toBeGreaterThan(QUALITY_MIN_BLUR_SCORE * 10);
    expect(soft).toBeLessThan(QUALITY_MIN_BLUR_SCORE);
    expect(soft).toBeLessThan(sharp);
  });
});

describe("PHOTO-QUALITY-1 · the verdict (sizes from the calibration pages)", () => {
  it("★ a 576×1024 WhatsApp copy is SMALL and flagged, however sharp its pixels", () => {
    const q = assessPhotoQuality({ width: 576, height: 1024, blurScore: 381 });
    expect(q).toMatchObject({ longSide: 1024, shortSide: 576, small: true, blurry: false, flagged: true });
  });

  it("a 2160×3840 camera original and a 1240×1755 scan pass", () => {
    expect(assessPhotoQuality({ width: 2160, height: 3840, blurScore: 347 }).flagged).toBe(false);
    expect(assessPhotoQuality({ width: 1240, height: 1755, blurScore: 718 }).flagged).toBe(false);
  });

  it("the size lines: either side under its line is small; landscape is read the same as portrait", () => {
    expect(assessPhotoQuality({ width: QUALITY_MIN_SHORT_SIDE, height: QUALITY_MIN_LONG_SIDE, blurScore: 500 }).small).toBe(false);
    expect(assessPhotoQuality({ width: QUALITY_MIN_SHORT_SIDE - 1, height: 3000, blurScore: 500 }).small).toBe(true);
    expect(assessPhotoQuality({ width: 1400, height: QUALITY_MIN_LONG_SIDE - 1, blurScore: 500 }).small).toBe(true);
    expect(assessPhotoQuality({ width: 3840, height: 2160, blurScore: 500 }).small).toBe(false);
  });

  it("a big but blurry page is flagged as blurry; an unmeasured blur (null) never flags", () => {
    expect(assessPhotoQuality({ width: 2160, height: 3840, blurScore: 18 })).toMatchObject({ small: false, blurry: true, flagged: true });
    expect(assessPhotoQuality({ width: 2160, height: 3840, blurScore: null })).toMatchObject({ blurry: false, flagged: false, blurScore: null });
  });
});

describe("PHOTO-QUALITY-1 · measurePhotoQuality", () => {
  it("measures the ORIGINAL size (geometry), the blur on the analysis pixels, and the time", () => {
    const q = measurePhotoQuality(decoded(2160, 3840), pixels(rgba(64, 64, strokes), 64, 64));
    expect(q).toMatchObject({ width: 2160, height: 3840, small: false, blurry: false, flagged: false });
    expect(q.blurScore).toBeGreaterThan(QUALITY_MIN_BLUR_SCORE);
    expect(typeof q.ms).toBe("number");
  });

  it("a soft page at full size is flagged blurry", () => {
    const q = measurePhotoQuality(decoded(2160, 3840), pixels(blurred(64, 64), 64, 64));
    expect(q).toMatchObject({ blurry: true, flagged: true });
  });

  it("never throws: a device that cannot draw still gets the size check (blur null)", () => {
    const q = measurePhotoQuality(decoded(576, 1024), () => {
      throw new Error("no canvas");
    });
    expect(q).toMatchObject({ blurScore: null, small: true, flagged: true });
    expect(measurePhotoQuality(decoded(2160, 3840), () => {
      throw new Error("no canvas");
    }).flagged).toBe(false);
  });
});
