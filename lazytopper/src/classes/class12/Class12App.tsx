import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";

import { findSubject } from "../registry";
import { class12TestSeriesPath } from "../../lib/nav/class12Nav";
import Class12ExamTrends from "./Class12ExamTrends";
import Class12SubjectHome, { Class12SubjectSegment } from "./Class12SubjectHome";
import Class12SubjectPicker from "./Class12SubjectPicker";

/**
 * Class12App — everything under `/class-12/*` (C12 surface plan, slices S1/S2). App.tsx mounts it through ONE lazy
 * route, so every Class 12 subject, paper and surface is nested here and later subjects need no App.tsx edit. At
 * desktop width App wraps it in the shared DesktopShell; below 1024px each page draws the shared MobileShell.
 *
 *   /class-12                               subject picker
 *   /class-12/pricing                       the Test Series plans, Standard | Applied (C12-ANNOUNCE-1)
 *   /class-12/:subject                      subject home, paper chooser (Maths) or coming-soon page
 *   /class-12/:subject/:seg                 a paper's home (Maths: standard | applied); a bare surface key goes to
 *                                           that surface (/class-12/maths/exam-trends -> .../standard/exam-trends)
 *   /class-12/:subject/:paper/exam-trends   the paper's Exam Trends (Standard live, Applied coming soon)
 *   /class-12/:subject/:paper/test-series   the paper's Test Series (C12-TS-UI-1; "Coming soon" until VITE_TS_C12_ENABLED=1)
 *   /class-12/:subject/:paper/test-series/(ct|fm)/:n   one chapter test / full paper of it, on the Class 10 runner (C12-TS-RUNNER-1)
 *   /class-12/chemistry/test-series[/(ct|fm)/:n]   CHEM-PRODUCT-1: the Chemistry (043) Test Series (VITE_C12_CHEM=1)
 *   /class-12/physics/test-series[/(ct|fm)/:n]     PHYS-PRODUCT-1: the Physics (042) Test Series (VITE_C12_PHYS=1)
 *   /class-12/biology/test-series[/(ct|fm)/:n]     BIO-PRODUCT-1: the Biology (044) Test Series (VITE_C12_BIO=1)
 *   /class-12/chemistry/exam-trends         CHIPS-2027-1: Chemistry (043) Exam Trends (VITE_C12_CHEM=1; else the subject page),
 *                                           via :subject/:seg (a one-paper subject's surface)
 *   anything else                           back inside Class 12
 *
 * Class 10 is untouched: this module and everything it imports load only through App's `import()`.
 */
// C12-TS-UI-1: the Test Series pages (pricing, checkout, the C12 paper resolver) load in their own chunks, only on their routes.
const Class12TestSeries = lazy(() => import("./Class12TestSeries"));
const Class12Runner = lazy(() => import("./Class12Runner"));
// C12-ANNOUNCE-1: /class-12/pricing - the two Test Series plans side by side (own lazy chunk).
const Class12Pricing = lazy(() => import("./Class12Pricing"));

function ToSubjectHome() {
  const entry = findSubject("12", useParams().subject);
  return <Navigate to={entry ? `/class-12/${entry.slug}` : "/class-12"} replace />;
}

function ToTestSeries() {
  return <Navigate to={class12TestSeriesPath()} replace />;
}

export default function Class12App() {
  return (
    <Routes>
      <Route index element={<Class12SubjectPicker />} />
      <Route path="pricing" element={<Suspense fallback={null}><Class12Pricing /></Suspense>} />
      {/* C12-TS-SUBJECT-TABS-1: a short alias to the one Class 12 Test Series page - the last subject tab opened (Maths Standard by
          default). Never in the sitemap; each subject tab keeps its own URL. */}
      <Route path="test-series" element={<ToTestSeries />} />
      {/* CHEM-PRODUCT-1: Chemistry (043) has one paper, so its Test Series sits at /class-12/chemistry/test-series (the page itself
          sends a flag-off visit to the coming-soon subject page). */}
      <Route path="chemistry/test-series" element={<Suspense fallback={null}><Class12TestSeries /></Suspense>} />
      <Route path="chemistry/test-series/:kind/:n" element={<Suspense fallback={null}><Class12Runner /></Suspense>} />
      {/* PHYS-PRODUCT-1: Physics (042) likewise, at /class-12/physics/test-series (flag-off: the page and runner send the visit to the
          coming-soon subject page). */}
      <Route path="physics/test-series" element={<Suspense fallback={null}><Class12TestSeries science="physics" /></Suspense>} />
      <Route path="physics/test-series/:kind/:n" element={<Suspense fallback={null}><Class12Runner science="physics" /></Suspense>} />
      {/* BIO-PRODUCT-1: Biology (044) likewise, at /class-12/biology/test-series (flag-off: back to the coming-soon subject page). */}
      <Route path="biology/test-series" element={<Suspense fallback={null}><Class12TestSeries science="biology" /></Suspense>} />
      <Route path="biology/test-series/:kind/:n" element={<Suspense fallback={null}><Class12Runner science="biology" /></Suspense>} />
      <Route path=":subject" element={<Class12SubjectHome />} />
      <Route path=":subject/:seg" element={<Class12SubjectSegment />} />
      <Route path=":subject/:paper/exam-trends" element={<Class12ExamTrends />} />
      <Route path=":subject/:paper/test-series" element={<Suspense fallback={null}><Class12TestSeries /></Suspense>} />
      <Route path=":subject/:paper/test-series/:kind/:n" element={<Suspense fallback={null}><Class12Runner /></Suspense>} />
      <Route path=":subject/*" element={<ToSubjectHome />} />
      <Route path="*" element={<Navigate to="/class-12" replace />} />
    </Routes>
  );
}
