// PDF-LIGHT-1 - when the PDF engine may be fetched ahead of the tap: a fast unmetered connection, or a desktop that does not say.
import { describe, expect, it } from "vitest";
import { pdfPreloadAllowed } from "./pdfPreload";

const ANDROID = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";

describe("PDF-LIGHT-1 pdfPreloadAllowed", () => {
  it("4g and not saveData: yes, on any device", () => {
    expect(pdfPreloadAllowed({ connection: { effectiveType: "4g", saveData: false }, userAgent: ANDROID }, false)).toBe(true);
  });
  it("Data Saver on: never, even on 4g", () => {
    expect(pdfPreloadAllowed({ connection: { effectiveType: "4g", saveData: true }, userAgent: ANDROID }, false)).toBe(false);
  });
  it("3g / 2g / slow-2g: never", () => {
    for (const t of ["3g", "2g", "slow-2g"]) expect(pdfPreloadAllowed({ connection: { effectiveType: t, saveData: false }, userAgent: ANDROID }, false)).toBe(false);
  });
  it("no connection info: a desktop (fine pointer, desktop UA) yes; a phone never", () => {
    expect(pdfPreloadAllowed({ userAgent: MAC }, true)).toBe(true);
    expect(pdfPreloadAllowed({ userAgent: IPHONE }, false)).toBe(false);
    expect(pdfPreloadAllowed({ userAgent: IPHONE }, true)).toBe(false);
    expect(pdfPreloadAllowed({ userAgent: MAC }, false)).toBe(false);
  });
  it("no navigator: never", () => {
    expect(pdfPreloadAllowed(undefined, true)).toBe(false);
  });
});
