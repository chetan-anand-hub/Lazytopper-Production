import { describe, it, expect } from "vitest";
import { katexToPrintImages } from "./katexPrintImages";

/** C12-TS-RUNNER-1 - only stacked formulas are candidates; a host without one is never touched (jsdom cannot draw, so the
 *  drawing itself is proven by the browser harness in the PR: before/after PNG of a 3x3 matrix in the downloaded PDF). */
describe("katexToPrintImages", () => {
  it("leaves a host with no stacked formula exactly as it was", async () => {
    const host = document.createElement("div");
    host.innerHTML = '<p>x <span class="katex"><span class="katex-html"><span class="mord">2</span></span></span></p>';
    const before = host.innerHTML;
    expect(await katexToPrintImages(host)).toBe(0);
    expect(host.innerHTML).toBe(before);
  });
  it("a matrix it cannot draw (no fonts / no canvas) stays live: the PDF is never blocked", async () => {
    const host = document.createElement("div");
    host.innerHTML = '<span class="katex"><span class="katex-html"><span class="mtable">m</span></span></span>';
    document.body.appendChild(host);
    expect(await katexToPrintImages(host)).toBe(0);
    expect(host.querySelector(".mtable")).not.toBeNull();
    host.remove();
  });
});
