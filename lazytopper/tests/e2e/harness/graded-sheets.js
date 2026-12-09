// PDF-LIGHT-1 - prints the seven surfaces' graded sheets through the REAL export code (worksheetPdfExport.ts) in Chromium, for
// tests/e2e/pdf-light.spec.ts. The app's own stylesheets are loaded, as they are on the pages that print these sheets: the global
// styles.css and the Answer Checker page's gradeProgress.css (the stylesheet whose `.lt-gp` rule squeezed the sheet, live finding
// on 790a9730). `?tail=off` (the spec's Vite plugin) is the same module without the last-page fix: the control.
import "/src/styles.css";
import "/src/components/grading/gradeProgress.css";
import * as Light from "/src/components/worksheet/worksheetPdfExport.ts";
import * as TailOff from "/src/components/worksheet/worksheetPdfExport.ts?tail=off";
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
  /** Print one surface's sheet; `variant` "tail-off" uses the control module. */
  async pdf(name, variant = "") {
    const { kind, props } = sheets[name]();
    const mod = variant === "tail-off" ? TailOff : Light;
    try {
      const t0 = performance.now();
      const file = kind === "ws" ? await mod.exportGradedWorksheetPdf(props) : await mod.exportGradedCheckImprovePdf(props);
      return { ok: true, file, ms: Math.round(performance.now() - t0), encodings: [...mod.lastPdfPageEncodings()] };
    } catch (e) {
      return { ok: false, error: String(e && e.stack) };
    }
  },
};
document.getElementById("status").textContent = "ready";
