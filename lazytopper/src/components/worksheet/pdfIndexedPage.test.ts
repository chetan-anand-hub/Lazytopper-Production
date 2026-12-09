// PDF-LIGHT-1 - the palette page encoder (pdfIndexedPage.ts): exactness, the quality guard, determinism, the byte format, the
// native deflate, and a real jsPDF document carrying the page as /Indexed /DeviceRGB + /FlateDecode.
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { jsPDF } from "jspdf";
import {
  INDEXED_FIRST_COLOURS,
  INDEXED_FORMAT,
  INDEXED_MAX_COLOURS,
  INDEXED_MAX_UNIQUE,
  INDEXED_PIXEL_TOLERANCE,
  canDeflate,
  deflate,
  packIndexedImage,
  quantizePage,
  registerIndexedImages,
  unpackIndexedImage,
  type IndexedPage,
} from "./pdfIndexedPage";

/** An RGBA page from a colour function. */
function page(w: number, h: number, colour: (x: number, y: number) => [number, number, number]): Uint8ClampedArray {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y += 1)
    for (let x = 0; x < w; x += 1) {
      const [r, g, b] = colour(x, y);
      const o = (y * w + x) * 4;
      d[o] = r;
      d[o + 1] = g;
      d[o + 2] = b;
      d[o + 3] = 255;
    }
  return d;
}
const back = (p: IndexedPage, i: number) => [p.palette[p.indices[i] * 3], p.palette[p.indices[i] * 3 + 1], p.palette[p.indices[i] * 3 + 2]];

/** White page, navy "text" strokes with an anti-aliased ramp to white, and a few flat chip colours: a graded sheet in miniature. */
function sheetLike(w = 300, h = 200): Uint8ClampedArray {
  return page(w, h, (x, y) => {
    if (y % 20 < 8 && x % 7 < 4) {
      const t = ((x * 31 + y * 17) % 997) / 996; // anti-aliased ink: navy -> white, hundreds of levels
      return [Math.round(21 + (255 - 21) * t), Math.round(35 + (255 - 35) * t), Math.round(58 + (255 - 58) * t)];
    }
    if (y > 150 && x < 60) return [253, 238, 238]; // rose chip fill
    if (y > 150 && x > 240) return [231, 240, 254]; // blue chip fill
    if (y % 40 === 39) return [225, 230, 238]; // rule
    return [255, 255, 255];
  });
}

describe("PDF-LIGHT-1 quantizePage", () => {
  it("a page with <= 256 colours is stored EXACTLY (lossless)", () => {
    const rgba = page(64, 32, (x, y) => [(x & 15) * 16, (y & 15) * 16, 128]); // 256 colours
    const p = quantizePage(rgba, 64, 32);
    if (typeof p === "string") throw new Error(p);
    expect(p.palette.length / 3).toBeLessThanOrEqual(INDEXED_MAX_COLOURS);
    for (let i = 0; i < 64 * 32; i += 1) expect(back(p, i)).toEqual([rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]]);
  });

  it("a sheet-like page with thousands of colours: white and every flat fill stay exact, every pixel inside the guard", () => {
    const rgba = sheetLike();
    const uniq = new Set<number>();
    for (let i = 0; i < rgba.length; i += 4) uniq.add((rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2]);
    expect(uniq.size).toBeGreaterThan(INDEXED_MAX_COLOURS); // the quantiser really has to choose
    const p = quantizePage(rgba, 300, 200);
    if (typeof p === "string") throw new Error(p);
    expect(p.palette.length / 3).toBeLessThanOrEqual(INDEXED_MAX_COLOURS);
    let off = 0;
    for (let i = 0; i < 300 * 200; i += 1) {
      const t = [rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]];
      const q = back(p, i);
      const err = Math.max(...t.map((v, k) => Math.abs(v - q[k])));
      if (err > INDEXED_PIXEL_TOLERANCE) off += 1;
      if (t.join() === "255,255,255" || t.join() === "253,238,238" || t.join() === "231,240,254" || t.join() === "225,230,238") expect(q).toEqual(t);
    }
    expect(off / (300 * 200)).toBeLessThanOrEqual(0.001);
  });

  it("tries the smaller palette first", () => {
    const p = quantizePage(sheetLike(), 300, 200);
    if (typeof p === "string") throw new Error(p);
    expect(p.palette.length / 3).toBeLessThanOrEqual(INDEXED_FIRST_COLOURS);
  });

  it("is deterministic: the same pixels give the same palette and indices", () => {
    const a = quantizePage(sheetLike(), 300, 200);
    const b = quantizePage(sheetLike(), 300, 200);
    expect(a).toEqual(b);
  });

  it("a photo-like page (too many colours) stays a JPEG", () => {
    const w = 400;
    const h = Math.ceil((INDEXED_MAX_UNIQUE + 10) / w);
    // every pixel its own colour
    expect(quantizePage(page(w, h, (x, y) => { const i = y * w + x; return [i & 255, (i >> 8) & 255, (i >> 16) & 255]; }), w, h)).toBe("too_many_colours");
  });

  it("a page whose colours cannot be held within the guard stays a JPEG", () => {
    // an even 20 x 20 x 20 grid over the whole colour cube (8,000 colours 13 apart), each on an equal share of the page: 256 palette
    // entries cannot all sit within 24 of them
    const cols: Array<[number, number, number]> = [];
    for (let r = 0; r < 20; r += 1) for (let g = 0; g < 20; g += 1) for (let b = 0; b < 20; b += 1) cols.push([r * 13, g * 13, b * 13]);
    expect(quantizePage(page(400, 200, (x, y) => cols[(y * 400 + x) % cols.length]), 400, 200)).toBe("palette_too_far");
  });
});

describe("PDF-LIGHT-1 encoding + jsPDF", () => {
  it("pack / unpack round-trip", () => {
    const pg = { width: 3, height: 2, palette: new Uint8Array([1, 2, 3, 4, 5, 6]) };
    const z = new Uint8Array([9, 8, 7]);
    const u = unpackIndexedImage(packIndexedImage(pg, z));
    expect(u.width).toBe(3);
    expect(u.height).toBe(2);
    expect(Array.from(u.palette)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(Array.from(u.deflated)).toEqual([9, 8, 7]);
  });

  it("deflate is zlib (what PDF FlateDecode reads)", async () => {
    expect(canDeflate()).toBe(true);
    const bytes = new Uint8Array(5000).map((_, i) => (i * 7) % 13);
    expect(Array.from(inflateSync(await deflate(bytes)))).toEqual(Array.from(bytes));
  });

  it("a real jsPDF writes the page as /Indexed /DeviceRGB, /FlateDecode, with its palette, and the pixels decode back", async () => {
    expect(registerIndexedImages(jsPDF as unknown as { API?: Record<string, unknown> })).toBe(true);
    expect(registerIndexedImages({})).toBe(false); // a test double without the plug-in API: no palette pages
    const rgba = sheetLike(120, 80);
    const p = quantizePage(rgba, 120, 80);
    if (typeof p === "string") throw new Error(p);
    const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
    doc.addImage(packIndexedImage(p, await deflate(p.indices)), INDEXED_FORMAT, 10, 10, 100, 66, "lt-body-0");
    const out = doc.output();
    const m = /\d+ 0 obj\s*<<\s*\/Type \/XObject\s*\/Subtype \/Image([^>]*)>>\s*stream\r?\n/.exec(out);
    expect(m).not.toBeNull();
    const dict = m![1];
    expect(dict).toMatch(/\/ColorSpace \[\/Indexed \/DeviceRGB \d+ \d+ 0 R\]/);
    expect(dict).toMatch(/\/Filter \/FlateDecode/);
    expect(dict).not.toMatch(/DecodeParms|SMask/);
    const len = Number(/\/Length (\d+)/.exec(dict)![1]);
    const start = m!.index + m![0].length;
    const data = Buffer.from(out.slice(start, start + len), "latin1");
    expect(Array.from(inflateSync(data))).toEqual(Array.from(p.indices));
  });
});
