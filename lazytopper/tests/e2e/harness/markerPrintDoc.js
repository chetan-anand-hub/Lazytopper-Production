// PDF-FEEDBACK-2 - TEST HARNESS ONLY. Stands in for WorksheetPrintDoc inside the `?doc=markers` instance of worksheetPdfExport.ts
// (the spec's Vite plugin rewrites that ONE import for that ONE instance; the product module is never changed). Each paper is
// `ws.markers.n` question blocks (`.lt-wsp__q`, so the real keep-together cuts apply) of `blockH` CSS px; block i opens with a
// 24 px full-width bar in marker colour `base + i` (see pdf-harness.js markerColour) and carries black rules further down.
import { createElement as h } from "react";
import { markerColour, MARKER_BAR } from "./markerColours.js";

export function WorksheetPrintDoc({ ws }) {
  const { base, n, blockH } = ws.markers;
  const blocks = [];
  for (let i = 0; i < n; i += 1) {
    const [r, g, b] = markerColour(base + i);
    blocks.push(
      h("div", { key: i, className: "lt-wsp__q", style: { height: `${blockH}px`, boxSizing: "border-box", background: "#ffffff" } },
        h("div", { style: { height: `${MARKER_BAR}px`, background: `rgb(${r},${g},${b})` } }),
        h("div", { style: { height: "8px", margin: "200px 40px 0", background: "#000000" } }),
        h("div", { style: { height: "8px", margin: "300px 40px 0", background: "#000000" } }),
        h("div", { style: { height: "8px", margin: "300px 40px 0", background: "#000000" } }),
      ),
    );
  }
  return h("div", { className: "lt-wsp", style: { background: "#ffffff", width: "760px" } }, blocks);
}
