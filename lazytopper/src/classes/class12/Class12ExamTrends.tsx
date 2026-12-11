import { Suspense } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { class12SubjectPath, findSubject, servesSurface } from "../registry";
import Class12Shell, { useClass12Title } from "./Class12Shell";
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
    <Class12Shell>
      <nav className="lt-c12-crumbs" aria-label="Breadcrumb">
        <Link to="/class-12">Class 12</Link>
        <span aria-hidden="true">/</span>
        <Link to={class12SubjectPath(entry.slug)}>{entry.label}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Exam Trends</span>
      </nav>
      <div className="lt-c12-trends" data-testid="c12-exam-trends" data-subject={entry.slug}>
        <Suspense fallback={<p className="lt-c12-loading">Loading Exam Trends…</p>}>
          <Page />
        </Suspense>
      </div>
    </Class12Shell>
  );
}
