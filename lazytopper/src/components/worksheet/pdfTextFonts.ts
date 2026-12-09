// src/components/worksheet/pdfTextFonts.ts
//
// PDF-TEXT-1 - the fonts a REAL-TEXT graded-sheet PDF is laid out and drawn with. The sheet's design asks for Inter (body) and
// Fraunces (headings) - GRADED_SHEET_CSS `--gp-fb` / `--gp-fd` - but the app never loads Inter (styles.css LOW-END-1), so on a
// student's device the sheet falls back to whatever system font is there. A text PDF must embed the font its text is drawn in, and
// the browser must lay the sheet out in that SAME font file (or the line breaks would not match what is drawn). So the PDF path
// ships its own copies:
//   Inter 4.001 (OFL-1.1, src/assets/pdf-fonts/Inter-OFL.txt)     - 400, 400 italic, 500, 600, 600 italic, 700, 700 italic
//   Fraunces 1.000 (OFL-1.1, src/assets/pdf-fonts/Fraunces-OFL.txt) - 600, 700
// static TTFs from @expo-google-fonts/inter 0.4.2 / @expo-google-fonts/fraunces 0.4.1 (Google Fonts builds), subset with fontTools
// 4.67 pyftsubset --unicodes="U+0000-017F,U+0192,U+0218-021B,U+02C6-02DD,U+0370-03FF,U+2000-206F,U+2070-209F,U+20A0-20CF,
// U+2100-214F,U+2150-218F,U+2190-21FF,U+2200-22FF,U+2300-23FF,U+25A0-25FF,U+2600-26FF,U+2700-27BF" --layout-features='' --no-hinting
// --drop-tables+=GDEF,GPOS,GSUB,STAT,gasp: Latin + Latin Extended-A, Greek, punctuation, super/subscripts, currency (₹), letterlike,
// number forms (½), arrows, maths operators, technical, shapes, symbols (⚠) and dingbats (✓ ✗). A character outside the set is not
// lost: its line is drawn as an image (pdfTextSheet.ts, "glyph-missing"). No kerning or ligature tables: the PDF host is told not to
// kern or ligate either, so the browser lays text out with the font's own advances - the ones jsPDF draws with. 45-59 KB a face.
//
// LOADED ONLY WHEN A STUDENT TAPS DOWNLOAD: this module is imported by the text renderer, which worksheetPdfExport.ts imports
// on demand. The `?url` imports below are file names, not bytes; a face is fetched only when the sheet being printed uses it.
// The faces are registered under their OWN family names ("LT PDF Inter", "LT PDF Fraunces") and applied ONLY inside the offscreen
// PDF host, so the app's own text never changes font after a download.

import inter400 from "../../assets/pdf-fonts/Inter-400.ttf?url";
import inter400i from "../../assets/pdf-fonts/Inter-400-italic.ttf?url";
import inter500 from "../../assets/pdf-fonts/Inter-500.ttf?url";
import inter600 from "../../assets/pdf-fonts/Inter-600.ttf?url";
import inter600i from "../../assets/pdf-fonts/Inter-600-italic.ttf?url";
import inter700 from "../../assets/pdf-fonts/Inter-700.ttf?url";
import inter700i from "../../assets/pdf-fonts/Inter-700-italic.ttf?url";
import fraunces600 from "../../assets/pdf-fonts/Fraunces-600.ttf?url";
import fraunces700 from "../../assets/pdf-fonts/Fraunces-700.ttf?url";

export const PDF_BODY_FAMILY = "LT PDF Inter";
export const PDF_HEAD_FAMILY = "LT PDF Fraunces";
export type PdfFamily = typeof PDF_BODY_FAMILY | typeof PDF_HEAD_FAMILY;

export interface PdfFace {
  family: PdfFamily;
  weight: number;
  italic: boolean;
  url: string;
  /** The jsPDF font name this face is registered under. */
  pdfName: string;
}

const face = (family: PdfFamily, weight: number, italic: boolean, url: string): PdfFace => ({
  family,
  weight,
  italic,
  url,
  pdfName: `${family === PDF_BODY_FAMILY ? "LTInter" : "LTFraunces"}-${weight}${italic ? "i" : ""}`,
});

/** Every face this build ships, per family. */
export const PDF_FACES: readonly PdfFace[] = [
  face(PDF_BODY_FAMILY, 400, false, inter400),
  face(PDF_BODY_FAMILY, 400, true, inter400i),
  face(PDF_BODY_FAMILY, 500, false, inter500),
  face(PDF_BODY_FAMILY, 600, false, inter600),
  face(PDF_BODY_FAMILY, 600, true, inter600i),
  face(PDF_BODY_FAMILY, 700, false, inter700),
  face(PDF_BODY_FAMILY, 700, true, inter700i),
  face(PDF_HEAD_FAMILY, 600, false, fraunces600),
  face(PDF_HEAD_FAMILY, 700, false, fraunces700),
];

/**
 * CSS Fonts 4 §5.2 font matching, for the faces of ONE family: the style first (an italic request uses the italic faces if the family
 * has any, else the upright ones - `font-synthesis: none` is set on the host, so no slanted fake is drawn), then the weight:
 *   400..500 wanted: that weight up to 500, then below it descending, then above 500 ascending;
 *   below 400:       below it descending, then above ascending;
 *   above 500:       above it ascending, then below descending.
 * The browser runs the same algorithm over the same registered faces, so the face drawn is the face the line was laid out in.
 */
export function matchFace<T extends { weight: number; italic: boolean }>(faces: readonly T[], weight: number, italic: boolean): T | null {
  if (faces.length === 0) return null;
  const styled = faces.filter((f) => f.italic === italic);
  const pool = styled.length > 0 ? styled : faces;
  const exact = pool.find((f) => f.weight === weight);
  if (exact) return exact;
  const asc = [...pool].sort((a, b) => a.weight - b.weight);
  const below = asc.filter((f) => f.weight < weight).reverse();
  const above = asc.filter((f) => f.weight > weight);
  if (weight >= 400 && weight <= 500) {
    const upTo500 = above.filter((f) => f.weight <= 500);
    const past500 = above.filter((f) => f.weight > 500);
    return upTo500[0] ?? below[0] ?? past500[0] ?? null;
  }
  if (weight < 400) return below[0] ?? above[0] ?? null;
  return above[0] ?? below[0] ?? null;
}

/** The ONE family a computed `font-family` resolves to inside the PDF host, or null (a family the PDF does not carry). */
export function pdfFamilyOf(fontFamily: string): PdfFamily | null {
  const first = fontFamily.split(",")[0]?.trim().replace(/^["']|["']$/g, "") ?? "";
  if (first === PDF_BODY_FAMILY) return PDF_BODY_FAMILY;
  if (first === PDF_HEAD_FAMILY) return PDF_HEAD_FAMILY;
  return null;
}

/** A loaded face: its bytes (for jsPDF) and the blob URL its @font-face rule points at. */
export interface LoadedFace extends PdfFace {
  bytes: Uint8Array;
}

const cache = new Map<string, Promise<Uint8Array>>();

async function fetchFace(f: PdfFace): Promise<Uint8Array> {
  let p = cache.get(f.url);
  if (!p) {
    p = (async () => {
      const res = await fetch(f.url);
      if (!res.ok) throw new Error(`pdf_font_fetch_${res.status}`);
      return new Uint8Array(await res.arrayBuffer());
    })();
    cache.set(f.url, p);
    p.catch(() => cache.delete(f.url));
  }
  return p;
}

/**
 * Fetch the faces asked for and register them for the document as @font-face rules (a <style> in <head>, blob URLs) - not through
 * `document.fonts.add`: html2canvas re-lays the host out in a cloned document, which copies <style> elements but not FontFace
 * objects, and the KaTeX crops are cut from that clone. Resolves once every face is ready to lay text out. `remove()` takes the
 * rules and URLs away again.
 */
export async function installPdfFaces(wanted: readonly PdfFace[]): Promise<{ faces: LoadedFace[]; remove: () => void }> {
  const faces: LoadedFace[] = await Promise.all(wanted.map(async (f) => ({ ...f, bytes: await fetchFace(f) })));
  const urls: string[] = [];
  const style = document.createElement("style");
  style.setAttribute("data-lt-pdf-fonts", "");
  style.textContent = faces
    .map((f) => {
      const url = URL.createObjectURL(new Blob([f.bytes as BlobPart], { type: "font/ttf" }));
      urls.push(url);
      return `@font-face { font-family: "${f.family}"; src: url("${url}") format("truetype"); font-weight: ${f.weight}; font-style: ${f.italic ? "italic" : "normal"}; font-display: block; }`;
    })
    .join("\n");
  document.head.appendChild(style);
  const remove = () => {
    style.remove();
    for (const u of urls) URL.revokeObjectURL(u);
  };
  try {
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.load) {
      await Promise.all(faces.map((f) => fonts.load(`${f.italic ? "italic " : ""}${f.weight} 16px "${f.family}"`)));
      for (const f of faces) {
        if (!fonts.check(`${f.italic ? "italic " : ""}${f.weight} 16px "${f.family}"`)) throw new Error(`pdf_font_not_ready_${f.pdfName}`);
      }
    }
  } catch (e) {
    remove();
    throw e;
  }
  return { faces, remove };
}

/** Bytes -> the binary string jsPDF's virtual file system takes (base64). */
export function bytesToBase64(bytes: Uint8Array): string {
  let s = "";
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) s += String.fromCharCode(...bytes.subarray(i, i + step));
  return btoa(s);
}
