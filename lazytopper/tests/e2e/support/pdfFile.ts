/**
 * PDF-FEEDBACK-1 - read back a jsPDF file the app saved: its page count and its embedded page JPEGs (DCTDecode image XObjects, in
 * the order they were added), so a spec can decode every page body in the browser and check it is not blank.
 */
export interface PdfImage {
  width: number;
  height: number;
  /** The JPEG bytes, base64. */
  b64: string;
}

export function readPdf(buf: Buffer): { pages: number; jpegs: PdfImage[] } {
  const text = buf.toString("latin1");
  const pages = (text.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
  const jpegs: PdfImage[] = [];
  const re = /<<([^]*?)>>\s*stream\r?\n/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const dict = m[1];
    if (!/\/Subtype\s*\/Image/.test(dict) || !/\/DCTDecode/.test(dict)) continue;
    const len = Number(/\/Length\s+(\d+)/.exec(dict)?.[1] ?? NaN);
    const start = m.index + m[0].length;
    if (!Number.isFinite(len)) continue;
    jpegs.push({
      width: Number(/\/Width\s+(\d+)/.exec(dict)?.[1] ?? 0),
      height: Number(/\/Height\s+(\d+)/.exec(dict)?.[1] ?? 0),
      b64: buf.subarray(start, start + len).toString("base64"),
    });
    re.lastIndex = start + len;
  }
  return { pages, jpegs };
}
