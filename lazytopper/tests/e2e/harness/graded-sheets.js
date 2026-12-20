// PDF-LIGHT-1 - prints the seven surfaces' graded sheets through the REAL export code (worksheetPdfExport.ts) in Chromium, for
// tests/e2e/pdf-light.spec.ts. The app's own stylesheets are loaded, as they are on the pages that print these sheets: the global
// styles.css and the Answer Checker page's gradeProgress.css (the stylesheet whose `.lt-gp` rule squeezed the sheet, live finding
// on 790a9730). `?tail=off` (the spec's Vite plugin) is the same module without the last-page fix: the control.
import "/src/styles.css";
import "/src/components/grading/gradeProgress.css";
import * as Light from "/src/components/worksheet/worksheetPdfExport.ts";
import * as TailOff from "/src/components/worksheet/worksheetPdfExport.ts?tail=off";
// PDF-TEXT-1: `?text=off` (tests/e2e/pdf-text.spec.ts's Vite plugin) is the module built with VITE_PDF_TEXT_DISABLED=1 (the switch).
import * as TextOff from "/src/components/worksheet/worksheetPdfExport.ts?text=off";
import { storedCheckImprovePrintProps } from "/src/components/checkimprove/CheckImproveGradedPrintDoc.tsx";
import { buildQuickPracticeGradedSheet } from "/src/services/quickPracticeGradedSheet.ts";
import { singleCheckToWorksheetResponse } from "/src/services/checkImproveGradeService.ts";
import { buildIqCheckRecord } from "/src/services/importantQuestionsResults.ts";
import { iqSheetName, IQ_PRODUCT_LABEL } from "/src/components/importantQuestions/iqResultsModel.ts";
import { withEffectiveCounts } from "/src/lib/mistakeDisplay.ts";
import * as F from "./gradedSheetFixtures.js";

/** One builder per surface: "ws" sheets go through exportGradedWorksheetPdf, "ci" through exportGradedCheckImprovePdf. */
const sheets = {
  worksheet: () => ({ kind: "ws", props: F.worksheetSheet() }),
  "chapter-test": () => ({ kind: "ws", props: F.chapterTestSheet() }),
  "full-mock": () => ({ kind: "ws", props: F.fullMockSheet() }),
  "quick-practice": () => ({ kind: "ws", props: buildQuickPracticeGradedSheet(F.quickPracticeInput()) }),
  "answer-checker-single": () => {
    const { csr, text } = F.acSingleCsr();
    return { kind: "ci", props: storedCheckImprovePrintProps({ code: "CI-S-LIFE-04", name: "Life Processes · Answer Checker", response: withEffectiveCounts(singleCheckToWorksheetResponse(csr)), questionTexts: [text] }) };
  },
  "answer-checker-multi": () => {
    const { response, texts } = F.acMultiResponse();
    return { kind: "ci", props: storedCheckImprovePrintProps({ code: "CI-S-MIX-02", name: "Life Processes · Answer Checker paper", response: withEffectiveCounts(response), questionTexts: texts }) };
  },
  "important-questions": () => {
    const { csr, text } = F.iqCsr();
    const r = buildIqCheckRecord({ uid: "sample-uid", questionId: "lp-iq-07", questionText: text, subject: "Science", topic: "Life Processes", result: csr, gradedAt: Date.UTC(2026, 11, 8, 6, 0) });
    return { kind: "ci", props: storedCheckImprovePrintProps({ code: r.id, name: iqSheetName(r), response: r.response, questionTexts: [r.questionText], productLabel: IQ_PRODUCT_LABEL, showCode: false }) };
  },
  // PDF-TEXT-1 - REVEAL-ANSWER-1 (#2005) rows: a question whose answer the student chose to see ("Not attempted · 0", the revealed
  // line, the model answer), on both print-doc families (Worksheet's and the Answer Checker paper's).
  "revealed-worksheet": () => {
    const props = structuredClone(F.worksheetSheet());
    props.response.results = props.response.results.map((r) => (r.qNumber === 5 ? { ...r, revealedAnswer: true } : r));
    return { kind: "ws", props };
  },
  "revealed-answer-checker": () => {
    const { response, texts } = F.acMultiResponse();
    const res = structuredClone(response);
    res.results = res.results.map((r) => (r.qNumber === 3 ? { ...r, revealedAnswer: true } : r));
    return { kind: "ci", props: storedCheckImprovePrintProps({ code: "CI-S-MIX-02", name: "Life Processes · Answer Checker paper", response: withEffectiveCounts(res), questionTexts: texts }) };
  },
  // PDF-TEXT-1 (review) - a student's working with CBSE maths symbols Inter lacks (∴ ∵ ∠ ⊥ ∥ ∈ ∪ ∩ ⇌ ✔, a soft hyphen) and a
  // line in Hindi: the symbols are drawn as text in the per-glyph fallback faces; the Hindi line (no PDF font has Devanagari) is
  // drawn as an image of the browser's own rendering.
  "symbols-hindi": () => {
    const { response, texts } = F.acMultiResponse();
    const res = structuredClone(response);
    const work = [
      "AB ∥ CD and ∠ABC = 90°, so AB ⊥ BC ∴ triangle ABC is right-angled.",
      "x ∈ A ∪ B but x ∉ A ∩ B; 2H₂ + O₂ ⇌ 2H₂O ✔ photo\u00adsynthesis",
      "प्रकाश संश्लेषण में ऑक्सीजन निकलती है",
    ];
    res.results[1].annotatedSteps = res.results[1].annotatedSteps.map((s, i) => ({ ...s, studentWork: work[i % 2] }));
    res.results[1].teacherNote = work[2];
    return { kind: "ci", props: storedCheckImprovePrintProps({ code: "CI-M-TRI-01", name: "Triangles · Answer Checker paper", response: withEffectiveCounts(res), questionTexts: texts }) };
  },
  // PDF-TEXT-1 (re-review) - groups of fallback-face symbols separated by a space (the fallback faces carry no space): both groups
  // and the words after them must print.
  "symbol-groups": () => {
    const { response, texts } = F.acMultiResponse();
    const res = structuredClone(response);
    res.results[1].annotatedSteps = res.results[1].annotatedSteps.map((s) => ({ ...s, studentWork: "Proof ∴∵∴∵∴∵∴∵ ∴∵∴∵∴∵∴∵ done" }));
    res.results[1].teacherNote = "Dots ⋯⋯⋯⋯⋯⋯⋯⋯ ⋯⋯⋯⋯⋯⋯⋯⋯ end";
    return { kind: "ci", props: storedCheckImprovePrintProps({ code: "CI-M-TRI-02", name: "Triangles · Answer Checker paper", response: withEffectiveCounts(res), questionTexts: texts }) };
  },
  // PDF-TEXT-1 - a maths-heavy Answer Checker paper: KaTeX in the question (the bank's \\( \\) shape) and in the student's working and
  // the corrections - the bare-TeX shape the grader really returns (recorded responses, server/eval/golden/responses: e.g.
  // "Slant height l = \\sqrt{14^2 + 10.5^2} = ..."; none of the 567 recorded files carries "$...$"). The text path draws these as
  // image islands.
  "maths-heavy": () => {
    const { response, texts } = F.acMultiResponse();
    const res = structuredClone(response);
    texts[1] = "A tent is a cylinder of radius \\(r = 14\\) m and height \\(h = 3\\) m surmounted by a cone of height \\(10.5\\) m. Find the slant height \\(l = \\sqrt{h^2 + r^2}\\) and show that \\(\\frac{22}{7} \\times 14 \\times 17.5 = 770\\).";
    const work = [
      "Slant height l = \\sqrt{14^2 + 10.5^2} = \\sqrt{196 + 110.25} = \\sqrt{306.25} = 17.5 m",
      "CSA of cone = \\pi r l = \\frac{22}{7} \\times 14 \\times 17.5 = 770 m^2",
      "CSA of cylinder = 2\\pi r h = 2 \\times \\frac{22}{7} \\times 14 \\times 3 = 264 m^2",
    ];
    res.results[1].annotatedSteps = res.results[1].annotatedSteps.map((s, i) => ({
      ...s,
      studentWork: work[i % work.length],
      correctedWorking: "R_A = \\frac{(220)^2}{50} = \\frac{48400}{50} = 968\\ \\Omega",
    }));
    return { kind: "ci", props: storedCheckImprovePrintProps({ code: "CI-M-SURF-01", name: "Surface Areas and Volumes · Answer Checker paper", response: withEffectiveCounts(res), questionTexts: texts }) };
  },
};

let extra = null;
window.__gs = {
  names: Object.keys(sheets),
  /** Extra CSS on the page while the next sheet is printed (null: none). */
  setCss(css) {
    if (extra) extra.remove();
    extra = null;
    if (css) {
      extra = document.createElement("style");
      extra.textContent = css;
      document.head.appendChild(extra);
    }
  },
  /** Print one surface's sheet. `variant`: "tail-off" uses the control module (raster); "raster" forces the PDF-LIGHT-1 palette
   *  raster (PDF-TEXT-1's fallback); "tail-off-text" is the control module on the text path; "text-off" is the module built with
   *  the PDF-TEXT-1 switch on; "" is the shipped default (text). */
  async pdf(name, variant = "") {
    const { kind, props } = sheets[name]();
    const mod = variant.startsWith("tail-off") ? TailOff : variant === "text-off" ? TextOff : Light;
    const render = variant === "raster" || variant === "tail-off" ? "raster" : undefined;
    try {
      const t0 = performance.now();
      // the progress the download button would show: every (done, total) the export reports, in order
      const progress = [];
      // DOWNLOAD-ROBUST-1: the figures phase is its own count; the PAGE progress (the clean-progress rule) is recorded as before.
      const onProgress = (done, total, phase) => { if (phase !== "figures") progress.push([done, total]); };
      const file = kind === "ws" ? await mod.exportGradedWorksheetPdf({ ...props, onProgress, ...(render ? { render } : {}) }) : await mod.exportGradedCheckImprovePdf(props, { onProgress, ...(render ? { render } : {}) });
      return { ok: true, file, ms: Math.round(performance.now() - t0), encodings: [...mod.lastPdfPageEncodings()], render: mod.lastPdfRender(), progress };
    } catch (e) {
      return { ok: false, error: String(e && e.stack) };
    }
  },
};
document.getElementById("status").textContent = "ready";
