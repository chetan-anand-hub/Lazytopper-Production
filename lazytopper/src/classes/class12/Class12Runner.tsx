import { lazy, Suspense, useMemo } from "react";
import { Navigate, useParams } from "react-router-dom";

import { PaperClassContext, type C12PaperClass } from "../../components/testSeries/paperClassContext";
import { c12PaperDef, c12PaperReady } from "../../lib/testSeriesC12/c12Paper";
import { C12_PRODUCT_INFO, c12PaperPath, c12ProductEnabled, c12ProductOfRoute, c12SeriesPath } from "../../lib/testSeriesC12/c12Products";
import { findSubject } from "../registry";
import { C12_FM_TOTAL_MARKS_OF, c12IsScienceProduct } from "../../lib/testSeriesC12/c12Catalogue";
import { c12PayName } from "../../lib/testSeriesC12/c12PayNames";
import { useClass12Title } from "./Class12Page";

/**
 * `/class-12/maths/:paper/test-series/(ct|fm)/:n` (C12-TS-RUNNER-1): a Class 12 Test Series paper on the CLASS 10 RUNNER - the same
 * Chapter Test / Full Mock pages, timer, answering, upload, scorecard, graded sheet and My results - with the Class 12 paper class in
 * context (its pinned paper from the Class 12 bank, its own records in sessionRecordsC12, its own product's access, no tutor).
 * Dark until VITE_TS_C12_ENABLED=1 (then the series page's "Coming soon").
 */
const FullMockPage = lazy(() => import("../../pages/FullMockPage"));
const ChapterTestPage = lazy(() => import("../../pages/ChapterTestPage"));

export default function Class12Runner({ science = "chemistry" }: { science?: "chemistry" | "physics" | "biology" } = {}) {
  const { subject, paper: paperSlug, kind: kindSeg, n: nSeg } = useParams();
  const entry = findSubject("12", subject);
  // CHEM-PRODUCT-1: /class-12/chemistry/test-series/(ct|fm)/:n has no paper segment (`subject` comes from the static route: undefined).
  // PHYS-PRODUCT-1: the static physics route passes science="physics"; BIO-PRODUCT-1: the biology one, science="biology".
  const product = c12ProductOfRoute(subject ?? (paperSlug === undefined ? science : undefined), paperSlug);
  const kind = kindSeg === "ct" ? "chapter" : kindSeg === "fm" ? "mock" : null;
  const def = product && kind ? c12PaperDef(product, kind, Number(nSeg)) : null;
  useClass12Title(def ? `${def.title} · Class 12 Test Series` : "Class 12 Test Series");
  const pc = useMemo<C12PaperClass | null>(() => {
    if (!product || !kind || !def) return null;
    const info = C12_PRODUCT_INFO[product];
    return {
      classLevel: "12",
      product,
      tag: product === "standard" ? "S" : product === "chemistry" ? "C" : product === "physics" ? "P" : product === "biology" ? "B" : "A",
      kind,
      number: def.number,
      paperKey: def.key,
      title: def.kind === "chapter" ? `${def.title} · Chapter test` : def.title,
      worksheetIdPrefix: def.worksheetIdPrefix,
      seriesPath: c12SeriesPath(product),
      productLabel: info.shortLabel,
      paperPath: c12PaperPath(product, kind, def.number),
      fullMarks: C12_FM_TOTAL_MARKS_OF[product],
      subjectLabel: info.subjectLabel,
      seriesName: c12PayName(info.sku) ?? `Class 12 ${info.subjectLabel} Test Series · ${info.shortLabel}`,
    };
  }, [product, kind, def]);
  if (product !== null && c12IsScienceProduct(product)) {
    // CHEM-PRODUCT-1: only a live Chemistry subject, and only a paper whose questions have landed (never an empty runner).
    // PHYS-PRODUCT-1: Physics by the same rule (dark until VITE_C12_PHYS=1; no paper until PHYS-PAPERS-1 pins it).
    // BIO-PRODUCT-1: Biology likewise (VITE_C12_BIO=1).
    if (!c12ProductEnabled(product)) return <Navigate to={`/class-12/${product}`} replace />;
    if (!pc || !def || !c12PaperReady(def)) return <Navigate to={c12SeriesPath(product)} replace />;
  } else {
    if (!entry || entry.slug !== "maths") return <Navigate to="/class-12" replace />;
    if (!product) return <Navigate to="/class-12/maths" replace />;
    if (!pc || !c12ProductEnabled(product)) return <Navigate to={c12SeriesPath(product)} replace />;
  }
  return (
    <PaperClassContext.Provider value={pc}>
      <div data-class-level="12" data-testid="c12-runner" data-key={pc.paperKey}>
        {/* C12-RESUME-SCOPE-1: keyed by the paper, so moving to another paper inside the runner starts that paper's page fresh -
            no sitting, result or resume check of the previous paper is carried into the new paper's URL. */}
        <Suspense fallback={null}>{pc.kind === "mock" ? <FullMockPage key={pc.paperKey} /> : <ChapterTestPage key={pc.paperKey} />}</Suspense>
      </div>
    </PaperClassContext.Provider>
  );
}
