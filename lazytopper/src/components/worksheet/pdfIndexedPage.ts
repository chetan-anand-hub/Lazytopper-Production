// src/components/worksheet/pdfIndexedPage.ts
//
// PDF-LIGHT-1 (owner ruling 9 Dec 2026 21:25: lighter graded-sheet PDFs, "but ensure that readability and quality doesn't
// degrade"). A graded-sheet page is text, rules and a few flat colour chips on white: a few thousand distinct colours, nearly all
// of them the anti-aliased edges between the background and one ink. Such a page is stored here as a PALETTE image (up to 256
// colours, one byte a pixel) compressed losslessly with Flate, instead of a JPEG:
//   - it is MORE faithful than the JPEG it replaces: measured on the seven sample sheets the colour error against the browser's
//     own raster is 5-25x smaller (mean) than JPEG quality 0.95, with no JPEG ringing around the letters;
//   - it is about a third of the size (full-mock sample 5.2 MB -> about 1.4 MB);
//   - same resolution as before (the raster scale is unchanged), so the text is exactly as sharp at 200% zoom and in print.
// A page that does not suit a palette (a photo: too many colours, or a palette that would move some pixel too far) is kept as the
// JPEG it always was, page by page; so is every page on a browser without CompressionStream (old iOS). Pure functions + one
// jsPDF plug-in; no dependency is added (Flate comes from the browser's own CompressionStream).

/** Most colours in a page palette (one byte per pixel). */
export const INDEXED_MAX_COLOURS = 256;
/**
 * The palette tried first. 128 colours already keep every sample page 2-5x closer to its true colours than today's JPEG (mean and
 * 99.9th-percentile error, all 23 pages of the seven surfaces) at ~10% fewer bytes than 256; a page that fails the guard below at
 * 128 is tried at 256, and only then left as a JPEG.
 */
export const INDEXED_FIRST_COLOURS = 128;
/** A page with more distinct colours than this is a photo-like page: it stays a JPEG (and the quantiser stays fast). */
export const INDEXED_MAX_UNIQUE = 24_000;
/** Quality guard: no pixel's palette colour may differ from its true colour by more than this on any channel (0-255)... */
export const INDEXED_PIXEL_TOLERANCE = 24;
/**
 * ...except at most this fraction of the page's pixels (anti-aliasing fringes). For scale: today's JPEG (quality 0.95) moves
 * 0.1% of a sample page's pixels by 16-39 levels; the guard holds the palette to 24 at that same 0.1%.
 */
export const INDEXED_MAX_OFF_FRACTION = 0.001;

export interface IndexedPage {
  width: number;
  height: number;
  /** RGB triples, palette.length / 3 colours (1..256). */
  palette: Uint8Array;
  /** One palette index per pixel, row by row. */
  indices: Uint8Array;
}

/** Why a page was left as a JPEG (for tests and the measurement harness). */
export type IndexedRefusal = "too_many_colours" | "palette_too_far";

const HASH_BITS = 16; // 65,536 slots: comfortably above INDEXED_MAX_UNIQUE at a low load factor
const HASH_SIZE = 1 << HASH_BITS;
const HASH_MASK = HASH_SIZE - 1;
const EMPTY = -1;

function slotOf(keys: Int32Array, key: number): number {
  let h = Math.imul(key, 0x9e3779b1) >>> (32 - HASH_BITS);
  while (keys[h] !== EMPTY && keys[h] !== key) h = (h + 1) & HASH_MASK;
  return h;
}

/**
 * Median cut over the page's colour histogram. Boxes are split at their weighted median along their widest channel; the box
 * split next is the one with the largest (channel range x sqrt(weight)). Weights are sqrt(pixel count), so the large flat areas
 * (white, a chip's fill) do not take every palette entry from the anti-aliased edges that make the letters look sharp. Each box
 * is then represented by its MOST FREQUENT colour (exact): a flat fill keeps its exact colour.
 */
function medianCut(rgb: Int32Array, counts: Float64Array, n: number): Int32Array {
  const total = rgb.length;
  const weight = new Float64Array(total);
  for (let i = 0; i < total; i += 1) weight[i] = Math.sqrt(counts[i]);
  const chan = (c: number, ch: number) => (ch === 0 ? (c >> 16) & 255 : ch === 1 ? (c >> 8) & 255 : c & 255);
  type Box = { items: number[]; score: number; ch: number };
  const measure = (items: number[]): Box => {
    const lo = [255, 255, 255];
    const hi = [0, 0, 0];
    let w = 0;
    for (const i of items) {
      const c = rgb[i];
      for (let ch = 0; ch < 3; ch += 1) {
        const v = chan(c, ch);
        if (v < lo[ch]) lo[ch] = v;
        if (v > hi[ch]) hi[ch] = v;
      }
      w += weight[i];
    }
    const ranges = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
    const ch = ranges[0] >= ranges[1] && ranges[0] >= ranges[2] ? 0 : ranges[1] >= ranges[2] ? 1 : 2;
    return { items, ch, score: items.length < 2 ? 0 : ranges[ch] * Math.sqrt(w) };
  };
  const all: number[] = [];
  for (let i = 0; i < total; i += 1) all.push(i);
  const boxes: Box[] = [measure(all)];
  while (boxes.length < n) {
    let bi = -1;
    for (let i = 0; i < boxes.length; i += 1) if (boxes[i].score > 0 && (bi < 0 || boxes[i].score > boxes[bi].score)) bi = i;
    if (bi < 0) break;
    const { items, ch } = boxes[bi];
    // stable sort by the channel, ties by the colour key so the result never depends on engine sort details
    const sorted = items.slice().sort((a, b) => chan(rgb[a], ch) - chan(rgb[b], ch) || rgb[a] - rgb[b]);
    let sum = 0;
    for (const i of sorted) sum += weight[i];
    let acc = 0;
    let k = 0;
    while (k < sorted.length && acc + weight[sorted[k]] < sum / 2) acc += weight[sorted[k++]];
    k = Math.min(Math.max(k, 1), sorted.length - 1);
    boxes.splice(bi, 1, measure(sorted.slice(0, k)), measure(sorted.slice(k)));
  }
  const pal = new Int32Array(boxes.length);
  boxes.forEach((b, j) => {
    let best = b.items[0];
    for (const i of b.items) if (counts[i] > counts[best] || (counts[i] === counts[best] && rgb[i] < rgb[best])) best = i;
    pal[j] = rgb[best];
  });
  return pal;
}

/** Pixels handled between two pauses of quantizePageAsync (~0.4 M: a few tens of ms on a low-end phone). */
export const QUANTIZE_CHUNK_PX = 400_000;

/**
 * Turn an RGBA page (white-backed, opaque - eachBodyPage paints it on white) into a palette image, or say why it should stay a
 * JPEG. Deterministic: the same pixels always give the same bytes. Alpha is ignored (the slice is opaque).
 */
export function quantizePage(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number): IndexedPage | IndexedRefusal {
  const run = quantizeSteps(rgba, width, height);
  for (;;) {
    const r = run.next();
    if (r.done) return r.value;
  }
}

/**
 * The same, pausing (`pause()`, e.g. one task) every QUANTIZE_CHUNK_PX pixels and between its phases, so a low-end phone's page
 * stays responsive while a page is encoded. Same result as quantizePage.
 */
export async function quantizePageAsync(
  rgba: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
  pause: () => Promise<void>,
): Promise<IndexedPage | IndexedRefusal> {
  const run = quantizeSteps(rgba, width, height);
  for (;;) {
    const r = run.next();
    if (r.done) return r.value;
    await pause();
  }
}

/** The quantiser as steps: it yields (nothing) between chunks of work; the caller decides whether to pause there. */
function* quantizeSteps(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number): Generator<void, IndexedPage | IndexedRefusal, void> {
  const px = width * height;
  const keys = new Int32Array(HASH_SIZE).fill(EMPTY);
  const canon = new Int32Array(HASH_SIZE); // the slot's colour as 0xRRGGBB
  const counts = new Float64Array(HASH_SIZE);
  const pixSlot = new Uint16Array(px);
  // one 32-bit read per pixel where the buffer allows it (the hash key is then the raw word without alpha; its byte order does not
  // matter, it is only compared and hashed - the colour itself is read from the bytes once per distinct colour)
  const words = rgba.byteOffset % 4 === 0 ? new Uint32Array(rgba.buffer, rgba.byteOffset, px) : null;
  let unique = 0;
  let lastKey = EMPTY;
  let lastSlot = 0;
  for (let start = 0; start < px; start += QUANTIZE_CHUNK_PX) {
    if (start > 0) yield;
    const end = Math.min(px, start + QUANTIZE_CHUNK_PX);
    for (let p = start, o = start * 4; p < end; p += 1, o += 4) {
      const key = words ? words[p] & 0xffffff : (rgba[o] << 16) | (rgba[o + 1] << 8) | rgba[o + 2];
      if (key !== lastKey) {
        lastSlot = slotOf(keys, key);
        if (keys[lastSlot] === EMPTY) {
          if (unique >= INDEXED_MAX_UNIQUE) return "too_many_colours";
          keys[lastSlot] = key;
          canon[lastSlot] = (rgba[o] << 16) | (rgba[o + 1] << 8) | rgba[o + 2];
          unique += 1;
        }
        lastKey = key;
      }
      counts[lastSlot] += 1;
      pixSlot[p] = lastSlot;
    }
  }
  // the page's colours, in slot order
  const rgb = new Int32Array(unique);
  const cnt = new Float64Array(unique);
  const slotToColour = new Int32Array(HASH_SIZE);
  for (let s = 0, u = 0; s < HASH_SIZE; s += 1) {
    if (keys[s] === EMPTY) continue;
    rgb[u] = canon[s];
    cnt[u] = counts[s];
    slotToColour[s] = u;
    u += 1;
  }
  let pal: Int32Array | null = null;
  let colourToIndex: Uint8Array = new Uint8Array(unique);
  for (const n of unique <= INDEXED_MAX_COLOURS ? [unique] : [INDEXED_FIRST_COLOURS, INDEXED_MAX_COLOURS]) {
    yield;
    const tryPal = unique <= n ? rgb.slice() : medianCut(rgb, cnt, n);
    yield;
    const map = mapToPalette(rgb, cnt, tryPal);
    if (map.off <= px * INDEXED_MAX_OFF_FRACTION) {
      pal = tryPal;
      colourToIndex = map.index;
      break;
    }
  }
  if (!pal) return "palette_too_far";
  const slotIndex = new Uint8Array(HASH_SIZE);
  for (let s = 0; s < HASH_SIZE; s += 1) if (keys[s] !== EMPTY) slotIndex[s] = colourToIndex[slotToColour[s]];
  const indices = new Uint8Array(px);
  yield;
  for (let start = 0; start < px; start += QUANTIZE_CHUNK_PX * 4) {
    if (start > 0) yield; // a cheap pass: bigger chunks
    const end = Math.min(px, start + QUANTIZE_CHUNK_PX * 4);
    for (let p = start; p < end; p += 1) indices[p] = slotIndex[pixSlot[p]];
  }
  const palette = new Uint8Array(pal.length * 3);
  for (let j = 0; j < pal.length; j += 1) {
    palette[j * 3] = (pal[j] >> 16) & 255;
    palette[j * 3 + 1] = (pal[j] >> 8) & 255;
    palette[j * 3 + 2] = pal[j] & 255;
  }
  return { width, height, palette, indices };
}

/** Every colour -> its nearest palette entry (an exact colour maps to itself), and how many pixels land past the tolerance. */
function mapToPalette(rgb: Int32Array, cnt: Float64Array, pal: Int32Array): { index: Uint8Array; off: number } {
  const unique = rgb.length;
  const colourToIndex = new Uint8Array(unique);
  let off = 0;
  for (let u = 0; u < unique; u += 1) {
    const c = rgb[u];
    const r = (c >> 16) & 255;
    const g = (c >> 8) & 255;
    const b = c & 255;
    let best = 0;
    let bestD = Infinity;
    for (let j = 0; j < pal.length; j += 1) {
      const q = pal[j];
      const dr = r - ((q >> 16) & 255);
      const dg = g - ((q >> 8) & 255);
      const db = b - (q & 255);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) {
        bestD = d;
        best = j;
        if (d === 0) break;
      }
    }
    colourToIndex[u] = best;
    const q = pal[best];
    const err = Math.max(Math.abs(r - ((q >> 16) & 255)), Math.abs(g - ((q >> 8) & 255)), Math.abs(b - (q & 255)));
    if (err > INDEXED_PIXEL_TOLERANCE) off += cnt[u];
  }
  return { index: colourToIndex, off };
}

/** Can this browser Flate-compress natively (CompressionStream "deflate" = the zlib format PDF's FlateDecode reads)? */
export function canDeflate(): boolean {
  return typeof CompressionStream === "function" && typeof Response === "function";
}

/** zlib (RFC 1950) compression of `bytes` by the browser itself (off the JS thread). */
export async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
  const body = new Response(bytes as BodyInit).body;
  if (!body) throw new Error("deflate: no stream");
  return new Uint8Array(await new Response(body.pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
}

/** The jsPDF image "format" handled by the plug-in below. */
export const INDEXED_FORMAT = "LTIDX";
const MAGIC = [0x4c, 0x54, 0x49, 0x44, 0x58]; // "LTIDX": matches none of jsPDF's file signatures (JPEG/PNG/GIF/BMP/TIFF/WEBP)

/**
 * The bytes handed to jsPDF's addImage for one indexed page: "LTIDX", width, height (uint32 BE), colour count (uint16 BE),
 * the palette, then the Flate-compressed indices.
 */
export function packIndexedImage(page: Pick<IndexedPage, "width" | "height" | "palette">, deflated: Uint8Array): Uint8Array {
  const n = page.palette.length / 3;
  const out = new Uint8Array(MAGIC.length + 10 + page.palette.length + deflated.length);
  out.set(MAGIC, 0);
  const dv = new DataView(out.buffer);
  dv.setUint32(5, page.width);
  dv.setUint32(9, page.height);
  dv.setUint16(13, n);
  out.set(page.palette, 15);
  out.set(deflated, 15 + page.palette.length);
  return out;
}

/** Parse packIndexedImage's bytes back (the plug-in; exported for its test). */
export function unpackIndexedImage(bytes: Uint8Array): { width: number; height: number; palette: Uint8Array; deflated: Uint8Array } {
  for (let i = 0; i < MAGIC.length; i += 1) if (bytes[i] !== MAGIC[i]) throw new Error("not an indexed page");
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = dv.getUint32(5);
  const height = dv.getUint32(9);
  const n = dv.getUint16(13);
  return { width, height, palette: bytes.slice(15, 15 + n * 3), deflated: bytes.subarray(15 + n * 3) };
}

function toBinaryString(bytes: Uint8Array): string {
  let s = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) s += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + CHUNK)));
  return s;
}

type JsPdfApi = Record<string, unknown>;

/**
 * Teach jsPDF the LTIDX format: an /Indexed /DeviceRGB image whose stream is already Flate-compressed (/Filter /FlateDecode, no
 * predictor). jsPDF writes the palette as its own object, as it does for a palette PNG. Idempotent. False when `jsPDF` has no
 * plug-in API (then no page is stored as a palette image).
 */
export function registerIndexedImages(jsPDF: { API?: JsPdfApi }): boolean {
  const api = jsPDF.API;
  if (!api || typeof api !== "object") return false; // not the real jsPDF (a test double): the pages stay JPEGs
  const key = `process${INDEXED_FORMAT}`;
  if (typeof api[key] === "function") return true;
  api[key] = function processIndexed(imageData: Uint8Array, index: number, alias: string) {
    const { width, height, palette, deflated } = unpackIndexedImage(imageData);
    return {
      data: toBinaryString(deflated),
      index,
      alias,
      colorSpace: "Indexed",
      palette,
      bitsPerComponent: 8,
      width,
      height,
      filter: "FlateDecode",
    };
  };
  return true;
}
