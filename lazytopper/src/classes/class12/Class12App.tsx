import { Navigate, Route, Routes, useParams } from "react-router-dom";

import { findSubject } from "../registry";
import Class12ExamTrends from "./Class12ExamTrends";
import Class12SubjectHome from "./Class12SubjectHome";
import Class12SubjectPicker from "./Class12SubjectPicker";
import "./class12.css";

/**
 * Class12App — everything under `/class-12/*` (C12 surface plan, slice S1). App.tsx mounts it through ONE lazy
 * route, so every Class 12 subject and surface is nested here and later subjects need no App.tsx edit.
 *
 *   /class-12                       subject picker
 *   /class-12/:subject              subject home (live) or coming-soon page
 *   /class-12/:subject/exam-trends  the subject's Exam Trends (S2; Maths today)
 *   /class-12/:subject/<unknown>    -> the subject home (a surface the subject does not serve)
 *   anything else                   -> /class-12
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
      <Route path=":subject/exam-trends" element={<Class12ExamTrends />} />
      <Route path=":subject/*" element={<ToSubjectHome />} />
      <Route path="*" element={<Navigate to="/class-12" replace />} />
    </Routes>
  );
}
