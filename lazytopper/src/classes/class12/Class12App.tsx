import { Navigate, Route, Routes, useParams } from "react-router-dom";

import { findSubject } from "../registry";
import Class12ExamTrends from "./Class12ExamTrends";
import Class12SubjectHome, { Class12SubjectSegment } from "./Class12SubjectHome";
import Class12SubjectPicker from "./Class12SubjectPicker";

/**
 * Class12App — everything under `/class-12/*` (C12 surface plan, slices S1/S2). App.tsx mounts it through ONE lazy
 * route, so every Class 12 subject, paper and surface is nested here and later subjects need no App.tsx edit. At
 * desktop width App wraps it in the shared DesktopShell; below 1024px each page draws the shared MobileShell.
 *
 *   /class-12                               subject picker
 *   /class-12/:subject                      subject home, paper chooser (Maths) or coming-soon page
 *   /class-12/:subject/:seg                 a paper's home (Maths: standard | applied); a bare surface key goes to
 *                                           that surface (/class-12/maths/exam-trends -> .../standard/exam-trends)
 *   /class-12/:subject/:paper/exam-trends   the paper's Exam Trends (Standard live, Applied coming soon)
 *   anything else                           back inside Class 12
 *
 * Class 10 is untouched: this module and everything it imports load only through App's `import()`.
 */
function ToSubjectHome() {
  const entry = findSubject("12", useParams().subject);
  return <Navigate to={entry ? `/class-12/${entry.slug}` : "/class-12"} replace />;
}

export default function Class12App() {
  return (
    <Routes>
      <Route index element={<Class12SubjectPicker />} />
      <Route path=":subject" element={<Class12SubjectHome />} />
      <Route path=":subject/:seg" element={<Class12SubjectSegment />} />
      <Route path=":subject/:paper/exam-trends" element={<Class12ExamTrends />} />
      <Route path=":subject/*" element={<ToSubjectHome />} />
      <Route path="*" element={<Navigate to="/class-12" replace />} />
    </Routes>
  );
}
