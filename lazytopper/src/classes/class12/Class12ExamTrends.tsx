import { Suspense } from "react";
import { Navigate, useParams } from "react-router-dom";

import { class12SubjectPath, findSubject, servesSurface } from "../registry";
import Class12Page, { useClass12Title } from "./Class12Page";
import { CLASS12_TRENDS_PAGES } from "./trendsPages";

/**
 * `/class-12/:subject/exam-trends` (C12 surface plan, slice S2). Serves only a live subject whose registry entry lists
 * "exam-trends" and that has a trends page; any other subject goes to its own home (a coming-soon subject to its
 * coming-soon page), and an unknown subject to /class-12. Read-only: real board-paper trends, no student data.
 */
export default function Class12ExamTrends() {
  const entry = findSubject("12", useParams().subject);
  const Page = entry ? CLASS12_TRENDS_PAGES[entry.subject] : undefined;
  useClass12Title(entry ? `Class 12 ${entry.label} Exam Trends` : "Class 12");
  if (!entry) return <Navigate to="/class-12" replace />;
  if (!Page || !servesSurface(entry, "exam-trends")) return <Navigate to={class12SubjectPath(entry.slug)} replace />;
  return (
    <Class12Page title={`Class 12 ${entry.label}`} subtitle="Exam Trends" bare>
      <div className="lt-c12-trends" data-testid="c12-exam-trends" data-subject={entry.slug}>
        <Suspense fallback={null}>
          <Page />
        </Suspense>
      </div>
    </Class12Page>
  );
}
