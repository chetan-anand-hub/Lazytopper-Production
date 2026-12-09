// PDF-LIGHT-1 - when the PDF engine may be fetched ahead of the tap: a fast unmetered connection, or a desktop that does not say.
import { describe, expect, it } from "vitest";
import { pdfPreloadAllowed } from "./pdfPreload";

describe("PDF-LIGHT-1 pdfPreloadAllowed", () => {
  it("4g and not saveData: yes, on any device", () => {
    expect(pdfPreloadAllowed({ connection: { effectiveType: "4g", saveData: false } }, false)).toBe(true);
  });
  it("Data Saver on: never, even on 4g or a desktop", () => {
    expect(pdfPreloadAllowed({ connection: { effectiveType: "4g", saveData: true } }, true)).toBe(false);
  });
  it("3g / 2g / slow-2g: never, even on a desktop", () => {
    for (const t of ["3g", "2g", "slow-2g"]) expect(pdfPreloadAllowed({ connection: { effectiveType: t, saveData: false } }, true)).toBe(false);
  });
  it("no connection info (Safari, Firefox): a desktop pointer yes; a touch device never", () => {
    expect(pdfPreloadAllowed({}, true)).toBe(true);
    expect(pdfPreloadAllowed({}, false)).toBe(false);
  });
  it("no navigator: never", () => {
    expect(pdfPreloadAllowed(undefined, true)).toBe(false);
  });
});
