import { lazy, Suspense, useMemo } from "react";
import { Navigate, useParams } from "react-router-dom";

import { PaperClassContext, type C12PaperClass } from "../../components/testSeries/paperClassContext";
import { c12PaperDef } from "../../lib/testSeriesC12/c12Paper";
import { C12_PRODUCT_INFO, c12PaperPath, c12ProductOfPaper, c12SeriesPath, c12TestSeriesEnabled } from "../../lib/testSeriesC12/c12Products";
import { findSubject } from "../registry";
import { useClass12Title } from "./Class12Page";

/**
 * `/class-12/maths/:paper/test-series/(ct|fm)/:n` (C12-TS-RUNNER-1): a Class 12 Test Series paper on the CLASS 10 RUNNER - the same
 * Chapter Test / Full Mock pages, timer, answering, upload, scorecard, graded sheet and My results - with the Class 12 paper class in
 * context (its pinned paper from the Class 12 bank, its own records in sessionRecordsC12, its own product's access, no tutor).
 * Dark until VITE_TS_C12_ENABLED=1 (then the series page's "Coming soon").
 */
const FullMockPage = lazy(() => import("../../pages/FullMockPage"));
const ChapterTestPage = lazy(() => import("../../pages/ChapterTestPage"));

export default function Class12Runner() {
  const { subject, paper: paperSlug, kind: kindSeg, n: nSeg } = useParams();
  const entry = findSubject("12", subject);
  const product = c12ProductOfPaper(paperSlug);
  const kind = kindSeg === "ct" ? "chapter" : kindSeg === "fm" ? "mock" : null;
  const def = product && kind ? c12PaperDef(product, kind, Number(nSeg)) : null;
  useClass12Title(def ? `${def.title} · Class 12 Test Series` : "Class 12 Test Series");
  const pc = useMemo<C12PaperClass | null>(() => {
    if (!product || !kind || !def) return null;
    const info = C12_PRODUCT_INFO[product];
    return {
      classLevel: "12",
      product,
      tag: product === "standard" ? "S" : "A",
      kind,
      number: def.number,
      paperKey: def.key,
      title: def.kind === "chapter" ? `${def.title} · Chapter test` : def.title,
      worksheetIdPrefix: def.worksheetIdPrefix,
      seriesPath: c12SeriesPath(product),
      productLabel: info.shortLabel,
      paperPath: c12PaperPath(product, kind, def.number),
    };
  }, [product, kind, def]);
  if (!entry || entry.slug !== "maths") return <Navigate to="/class-12" replace />;
  if (!product) return <Navigate to="/class-12/maths" replace />;
  if (!pc || !c12TestSeriesEnabled()) return <Navigate to={c12SeriesPath(product)} replace />;
  return (
    <PaperClassContext.Provider value={pc}>
      <div data-class-level="12" data-testid="c12-runner" data-key={pc.paperKey}>
        <Suspense fallback={null}>{pc.kind === "mock" ? <FullMockPage /> : <ChapterTestPage />}</Suspense>
      </div>
    </PaperClassContext.Provider>
  );
}
