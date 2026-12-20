// PDF-FEEDBACK-1 - the real-browser harness. Drives the REAL export code (src/components/worksheet/worksheetPdfExport.ts) in
// Chromium through the spec's own Vite dev server, so html2canvas, jsPDF and the print docs are the ones that ship. Exposes
// window.__pdf for tests/e2e/pdf-export.spec.ts; the PDF itself is taken from the browser's download (jsPDF save()).
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import {
  exportGradedWorksheetPdf,
  lastPdfRender,
  exportWorksheetSetsPdf,
  renderElementToPdf,
} from "/src/components/worksheet/worksheetPdfExport.ts";
import { WorksheetGradedPrintDoc } from "/src/components/worksheet/WorksheetGradedPrintDoc.tsx";
// PDF-FEEDBACK-2 - two TEST-ONLY instances of the same module, made by the spec's Vite plugin (pdf-export.spec.ts
// `harnessVariants`): `?banding=off` captures every body in ONE canvas (the pre-#1957 path, the control), and `?doc=markers` prints
// a pack's sets with markerPrintDoc.js. The product module itself is untouched.
import { exportGradedWorksheetPdf as exportGradedBandingOff } from "/src/components/worksheet/worksheetPdfExport.ts?banding=off";
import { exportWorksheetSetsPdf as exportMarkerSets } from "/src/components/worksheet/worksheetPdfExport.ts?doc=markers";
import { assertCanvasPainted } from "/src/components/worksheet/worksheetPdfExport.ts";
import html2canvas from "html2canvas";
import { markerColour, MARKER_BAR } from "./markerColours.js";
import { pdfProgressLabel, PDF_EXPORT_FAILED_LINE } from "/src/components/worksheet/pdfExportStatus.ts";

const LONG =
  "A ladder 15 m long reaches a window 12 m above the ground on one side of a street. Keeping its foot at the same point, the " +
  "ladder is turned to the other side of the street to reach a window 9 m high. Find the width of the street, showing every step " +
  "of the Pythagoras working, the units at each line, and the final answer in metres with a one-line justification. ";

/** A synthetic graded sheet: `n` questions, each with long question text, five long model steps and five long marked steps. */
export function longSheet(n, tag = "") {
  const questions = [];
  const results = [];
  for (let i = 1; i <= n; i += 1) {
    questions.push({
      qNumber: i,
      id: `q${i}`,
      subject: "Maths",
      topicKey: "triangles",
      topicLabel: "Triangles",
      section: i <= 20 ? "A" : "C",
      questionText: `${tag}Q${i}. ${LONG}${LONG}`,
      marks: 3,
      solutionSteps: [1, 2, 3, 4, 5].map((k) => `${tag}Step ${k} of Q${i}: ${LONG}`),
      finalAnswer: "21 m",
    });
    results.push({
      qNumber: i,
      couldNotRead: false,
      totalMarks: 3,
      marksAwarded: i % 3,
      teacherNote: `Q${i}: ${LONG}`,
      annotatedSteps: [1, 2, 3, 4, 5].map((k) => ({ stepNumber: k, description: `Q${i} marked step ${k}: ${LONG}`, marksAwarded: 0.5, correct: k % 2 === 0 })),
      mistakeSummary: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 },
    });
  }
  const ws = {
    worksheetId: "e2e-long-sheet",
    createdAt: "2026-12-01T00:00:00Z",
    title: "Maths · Full-Length Test (synthetic)",
    subject: "Maths",
    grade: "10",
    sectionFilter: "All sections (A–E)",
    totalMarks: n * 3,
    questions,
  };
  const response = {
    ok: true,
    results,
    totalQuestions: n,
    gradedCount: n,
    pendingCount: 0,
    gradedMarksAwarded: results.reduce((a, r) => a + r.marksAwarded, 0),
    gradedMarksTotal: n * 3,
    worksheetTotalMarks: n * 3,
  };
  return { ws, response, name: "Synthetic long sheet", code: "FM-M-E2E", coaching: "Synthetic coaching line.", kindLabel: "Full Mock" };
}

const labels = [];
function onProgress(done, total, phase) {
  // DOWNLOAD-ROBUST-1: the figures phase ("preparing figures X of N") comes before the pages.
  const l = pdfProgressLabel(done, total, phase);
  labels.push(l);
  document.getElementById("progress").textContent = l;
}

/** The laid-out height of the graded doc at the export's 760 px width (for the expected page count). */
async function measureSheet(n) {
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-10000px;top:0;width:760px;background:#fff";
  document.body.appendChild(host);
  const root = createRoot(host);
  const sheet = longSheet(n);
  root.render(h(WorksheetGradedPrintDoc, sheet));
  await new Promise((r) => setTimeout(r, 600));
  const height = host.getBoundingClientRect().height;
  root.unmount();
  host.remove();
  return height;
}

/** Marker document: `n` blocks of `blockH` CSS px, each starting with a 24 px full-width bar in its own colour, then three black
 *  rules (at ~224, ~532 and ~840 px) - drawn 40 px in from each side, so the centre-column scan reads only the coloured bars. */
function MarkerDoc({ n, blockH }) {
  const blocks = [];
  for (let i = 0; i < n; i += 1) {
    const [r, g, b] = markerColour(i);
    blocks.push(
      h("div", { key: i, style: { height: `${blockH}px`, boxSizing: "border-box", background: "#ffffff" } },
        h("div", { style: { height: `${MARKER_BAR}px`, background: `rgb(${r},${g},${b})` } }),
        // black rules every ~300 px (incl. near the block's end), so every page of the file has ink on it
        h("div", { style: { height: "8px", margin: "200px 40px 0", background: "#000000" } }),
        h("div", { style: { height: "8px", margin: "300px 40px 0", background: "#000000" } }),
        h("div", { style: { height: "8px", margin: "300px 40px 0", background: "#000000" } }),
      ),
    );
  }
  return h("div", { style: { background: "#ffffff", width: "760px" } }, blocks);
}

async function settle(fn) {
  labels.length = 0;
  document.getElementById("status").textContent = "";
  try {
    const file = await fn();
    document.getElementById("status").textContent = `saved ${file}`;
    return { ok: true, file, labels: [...labels] };
  } catch (e) {
    document.getElementById("status").textContent = PDF_EXPORT_FAILED_LINE;
    return { ok: false, error: String(e && e.name), message: String(e && e.message), labels: [...labels] };
  }
}

window.__pdf = {
  measureSheet,
  markerColour,
  MARKER_BAR,
  // PDF-TEXT-1: graded sheets are real-text PDFs by default; the band proofs below are about the palette RASTER (the text path's
  // fallback), so `gradedSheet` asks for it. `gradedSheetText` is the shipped default (text) for the same long sheet.
  gradedSheet: (n) => settle(() => exportGradedWorksheetPdf({ ...longSheet(n), onProgress, render: "raster" })),
  gradedSheetText: (n) => settle(() => exportGradedWorksheetPdf({ ...longSheet(n), onProgress })),
  lastRender: () => lastPdfRender(),
  markerDoc: (n, blockH) => settle(() => renderElementToPdf(h(MarkerDoc, { n, blockH }), "markers.pdf", { onProgress })),
  sets: (n, perSet) =>
    settle(() => {
      const sets = [];
      for (let s = 1; s <= n; s += 1) {
        // each set's own text, so no two pages are the same image (jsPDF stores an identical image once)
        const one = longSheet(perSet, `Set ${s} · `).ws;
        sets.push({ code: `PK-M-E2E-${s}`, ws: { ...one, worksheetId: `e2e-set-${s}`, title: `Set ${s}` } });
      }
      return exportWorksheetSetsPdf(sets, "answers", { filename: "sets.pdf", rasterScale: 2 });
    }),
  /** CONTROL (PDF-FEEDBACK-2): the same 38-question sheet with banding OFF - one canvas for the whole body, as before #1957. */
  gradedSheetBandingOff: (n) => settle(() => exportGradedBandingOff({ ...longSheet(n), onProgress, render: "raster" })),
  /** A pack file of `n` marker sets, each `perSet` blocks of `blockH` px; set s uses colours s*perSet .. s*perSet+perSet-1. */
  markerSets: (n, perSet, blockH) =>
    settle(() => {
      const sets = [];
      for (let s = 0; s < n; s += 1) {
        const ws = { ...longSheet(1).ws, worksheetId: `e2e-marker-set-${s + 1}`, title: `Marker set ${s + 1}`, markers: { base: s * perSet, n: perSet, blockH } };
        sets.push({ code: `PK-M-MRK-${s + 1}`, ws });
      }
      return exportMarkerSets(sets, "answers", { filename: "marker-sets.pdf", rasterScale: 2 });
    }),
  /**
   * The transparent-pixel guard on a REAL refused canvas: capture the whole long sheet in ONE html2canvas call (past Chromium's
   * canvas limits), report what the browser handed back, and run the shipped assertCanvasPainted on it.
   */
  async wholeCanvasProbe(n) {
    const host = document.createElement("div");
    host.style.cssText = "position:absolute;left:-10000px;top:0;width:760px;background:#fff";
    document.body.appendChild(host);
    const root = createRoot(host);
    root.render(h(WorksheetGradedPrintDoc, longSheet(n)));
    await new Promise((r) => setTimeout(r, 600));
    const cssH = host.getBoundingClientRect().height;
    const c = await html2canvas(host, { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false, windowWidth: 760 });
    root.unmount();
    host.remove();
    const ctx = c.getContext("2d");
    const alphas = [];
    if (ctx) for (const fy of [0.02, 0.5, 0.98]) alphas.push(ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height * fy), 1, 1).data[3]);
    let guard = "passed";
    try {
      assertCanvasPainted(c, "probe");
    } catch (e) {
      guard = `${e.name}: ${e.message}`;
    }
    return { cssH, width: c.width, height: c.height, hasCtx: Boolean(ctx), alphas, guard };
  },
  /** Force the failure a refused canvas gives on a real phone: every capture comes back 0 x 0. PDF-LIGHT-1: a graded sheet's page
   *  is read with getImageData (no JPEG), so a refused canvas also reads back transparent there, as it does on a real phone. */
  breakCanvas: () => {
    HTMLCanvasElement.prototype.toDataURL = () => "data:,";
    CanvasRenderingContext2D.prototype.getImageData = function (_x, _y, w, h) {
      return new ImageData(Math.max(1, w), Math.max(1, h));
    };
  },
  /** Decode a page image (base64; a JPEG, or a palette page as PNG) and count, per marker colour, the rows whose centre pixel is
   *  that colour; and the non-white share. */
  async scanJpeg(b64, mime = "image/jpeg") {
    const img = new Image();
    img.src = `data:${mime};base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, c.width, c.height);
    let nonWhite = 0;
    for (let k = 0; k < data.length; k += 4 * 7) if (data[k] < 235 || data[k + 1] < 235 || data[k + 2] < 235) nonWhite += 1;
    const sampled = Math.ceil(data.length / (4 * 7));
    const rows = {};
    const x = Math.floor(c.width / 2);
    for (let y = 0; y < c.height; y += 1) {
      const o = (y * c.width + x) * 4;
      const px = [data[o], data[o + 1], data[o + 2]];
      for (let i = 0; i < 48; i += 1) {
        const m = markerColour(i);
        if (Math.abs(px[0] - m[0]) + Math.abs(px[1] - m[1]) + Math.abs(px[2] - m[2]) < 36) {
          rows[i] = (rows[i] || 0) + 1;
          break;
        }
      }
    }
    return { width: c.width, height: c.height, nonWhiteShare: nonWhite / sampled, rows };
  },
};
document.getElementById("status").textContent = "ready";
