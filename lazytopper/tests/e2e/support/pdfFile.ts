/**
 * PDF-FEEDBACK-1 - read back a jsPDF file the app saved: its page count and its embedded page images (image XObjects, in the
 * order they were added), so a spec can decode every page body and check it is not blank.
 *
 * PDF-LIGHT-1 - a graded sheet's body pages are now palette images (/Indexed /DeviceRGB, /FlateDecode; pdfIndexedPage.ts) where
 * they suit one, else JPEGs as before. Both kinds are returned in file order:
 *   - a JPEG as its own bytes (mime image/jpeg);
 *   - a palette page re-wrapped as a PNG (mime image/png) so a browser can decode it the same way, plus its pixels (`rgb`) so a
 *     spec can measure it in Node.
 * `jpegs` is kept as the name of that list (every existing spec reads it); despite the name it holds both kinds.
 */
import { inflateSync, deflateSync } from "node:zlib";

export interface PdfImage {
  width: number;
  height: number;
  /** The image file bytes, base64 (a JPEG, or a PNG made from a palette page). */
  b64: string;
  mime: "image/jpeg" | "image/png";
  /** Palette pages only: RGB triples, row by row. */
  rgb?: Uint8Array;
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
/** A palette PNG of `indices` (one byte a pixel) with `palette` (RGB triples). */
function palettePng(width: number, height: number, palette: Buffer, indices: Buffer): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 3; // colour type: palette
  const raw = Buffer.alloc(height * (width + 1));
  for (let y = 0; y < height; y += 1) indices.copy(raw, y * (width + 1) + 1, y * width, (y + 1) * width);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("PLTE", palette), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

/** The bytes of stream object `id` (its first stream), undecoded. */
function objectStream(buf: Buffer, text: string, id: number): { dict: string; data: Buffer } | null {
  const m = new RegExp(`(?:^|[\\r\\n])${id} 0 obj\\s*<<([^]*?)>>\\s*stream\\r?\\n`).exec(text);
  if (!m) return null;
  const len = Number(/\/Length\s+(\d+)/.exec(m[1])?.[1] ?? NaN);
  if (!Number.isFinite(len)) return null;
  const start = m.index + m[0].length;
  return { dict: m[1], data: buf.subarray(start, start + len) };
}

export function readPdf(buf: Buffer): { pages: number; jpegs: PdfImage[] } {
  const text = buf.toString("latin1");
  const pages = (text.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
  const jpegs: PdfImage[] = [];
  const re = /<<([^]*?)>>\s*stream\r?\n/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const dict = m[1];
    const len = Number(/\/Length\s+(\d+)/.exec(dict)?.[1] ?? NaN);
    const start = m.index + m[0].length;
    if (!Number.isFinite(len)) continue;
    re.lastIndex = start + len;
    if (!/\/Subtype\s*\/Image/.test(dict)) continue;
    const width = Number(/\/Width\s+(\d+)/.exec(dict)?.[1] ?? 0);
    const height = Number(/\/Height\s+(\d+)/.exec(dict)?.[1] ?? 0);
    const data = buf.subarray(start, start + len);
    if (/\/DCTDecode/.test(dict)) {
      jpegs.push({ width, height, b64: data.toString("base64"), mime: "image/jpeg" });
      continue;
    }
    // PDF-LIGHT-1 palette page: [/Indexed /DeviceRGB N <palette obj> 0 R], FlateDecode, 8 bits, no predictor, no soft mask
    const idx = /\/ColorSpace\s*\[\s*\/Indexed\s*\/DeviceRGB\s+(\d+)\s+(\d+)\s+0\s+R\s*\]/.exec(dict);
    if (!idx || !/\/FlateDecode/.test(dict) || /\/SMask/.test(dict) || /\/DecodeParms/.test(dict)) continue;
    const pal = objectStream(buf, text, Number(idx[2]));
    if (!pal) continue;
    const palette = /\/FlateDecode/.test(pal.dict) ? inflateSync(pal.data) : Buffer.from(pal.data);
    const indices = inflateSync(data);
    if (indices.length < width * height) continue;
    const rgb = new Uint8Array(width * height * 3);
    for (let p = 0; p < width * height; p += 1) {
      const k = indices[p] * 3;
      rgb[p * 3] = palette[k];
      rgb[p * 3 + 1] = palette[k + 1];
      rgb[p * 3 + 2] = palette[k + 2];
    }
    jpegs.push({ width, height, b64: palettePng(width, height, palette.subarray(0, (Number(idx[1]) + 1) * 3), indices.subarray(0, width * height)).toString("base64"), mime: "image/png", rgb });
  }
  return { pages, jpegs };
}

/**
 * PDF-LIGHT-1 - what a palette page holds, measured in Node: the horizontal extent of its ink (fractions of the image width) and
 * how many rows carry TEXT-like ink (some dark-ish pixels, but not a rule running across the page). A page that is only padding
 * and a border line has ~0 text rows.
 */
export function measurePage(img: PdfImage): { left: number; right: number; textRows: number; inkShare: number } {
  if (!img.rgb) throw new Error("measurePage: a palette page only");
  const { width: w, height: h, rgb } = img;
  let left = w;
  let right = -1;
  let textRows = 0;
  let ink = 0;
  for (let y = 0; y < h; y += 1) {
    let rowInk = 0;
    for (let x = 0; x < w; x += 1) {
      const o = (y * w + x) * 3;
      const lum = 0.299 * rgb[o] + 0.587 * rgb[o + 1] + 0.114 * rgb[o + 2];
      if (lum < 235) {
        rowInk += 1;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
    ink += rowInk;
    if (rowInk > 0 && rowInk < w * 0.8) textRows += 1;
  }
  return { left: right < 0 ? 0 : left / w, right: right < 0 ? 0 : (right + 1) / w, textRows, inkShare: ink / (w * h) };
}

/** PDF-TEXT-1 - one page of a REAL-TEXT PDF, read back with pdfjs-dist (the app's own PDF reader) in Node. */
export interface PdfTextPage {
  /** Every text run on the page (the page chrome too), in drawing order. */
  text: string[];
  /** Text runs inside the page BODY (between the running header and the footer: worksheetPdfExport.ts SCREEN_GEOMETRY). */
  bodyItems: number;
  /** Horizontal extent of the body text, as fractions of the page width (0 / 0 when the body has no text). */
  left: number;
  right: number;
}

/**
 * PDF-TEXT-1 - the pages of a real-text PDF: the text a reader can select / search (pdfjs getTextContent: the embedded fonts'
 * ToUnicode maps), and where the body text sits. Also the number of embedded TrueType font programs and their total bytes.
 */
export async function readPdfText(buf: Buffer): Promise<{ pages: PdfTextPage[]; fontPrograms: number; fontBytes: number }> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = pdfjs.getDocument({ data: new Uint8Array(buf), disableFontFace: true, verbosity: 0 });
  const doc = await task.promise;
  const pages: PdfTextPage[] = [];
  const PT = 72 / 25.4;
  for (let p = 1; p <= doc.numPages; p += 1) {
    const page = await doc.getPage(p);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    const items = (tc.items as Array<{ str?: string; transform?: number[]; width?: number }>).filter((i) => typeof i.str === "string" && i.str.trim() && i.transform);
    // body: above the 19 mm footer band and below the 15 mm header band (PDF y runs bottom-up)
    const body = items.filter((i) => i.transform![5] > 19 * PT && i.transform![5] < vp.height - 15 * PT);
    const xs = body.map((i) => i.transform![4]);
    const xe = body.map((i) => i.transform![4] + (i.width ?? 0));
    pages.push({ text: items.map((i) => i.str!), bodyItems: body.length, left: body.length ? Math.min(...xs) / vp.width : 0, right: body.length ? Math.max(...xe) / vp.width : 0 });
  }
  await task.destroy();
  const latin = buf.toString("latin1");
  // jsPDF writes every embedded TrueType stream with /Length1 (the program, and a small companion stream); all of them count as font bytes
  const lens = Array.from(latin.matchAll(/\/Length (\d+)\s*\/Length1 (\d+)/g)).map((m) => ({ stored: Number(m[1]), raw: Number(m[2]) }));
  return { pages, fontPrograms: lens.filter((l) => l.raw > 4000).length, fontBytes: lens.reduce((s, l) => s + l.stored, 0) };
}
