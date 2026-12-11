import { Suspense } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";

import { class12PaperPath, class12SubjectPath, class12SurfacePath, findPaper, findSubject, servesSurface } from "../registry";
import Class12Page, { Class12PaperSwitch, Class12SubjectToggle, useClass12Title } from "./Class12Page";
import { rememberMathsPaper } from "./paperPref";
import { CLASS12_TRENDS_PAGES, trendsKey } from "./trendsPages";

/**
 * `/class-12/:subject/:paper/exam-trends` (C12 surface plan, slice S2; papers per owner ruling 11 Dec 2026).
 * Serves a live paper subject whose registry entry lists "exam-trends". Standard Mathematics (041) shows the merged
 * Class 12 Maths Exam Trends view; a paper without a dataset (Applied Mathematics 241 today) shows an honest "coming
 * soon". Anything else falls back inside Class 12. Read-only: real board-paper trends, no student data.
 */
export default function Class12ExamTrends() {
  const { subject, paper: paperSlug } = useParams();
  const navigate = useNavigate();
  const entry = findSubject("12", subject);
  const paper = entry ? findPaper(entry, paperSlug) : null;
  useClass12Title(paper ? `Class 12 ${paper.label} Exam Trends` : "Class 12");
  if (!entry) return <Navigate to="/class-12" replace />;
  if (!paper || !servesSurface(entry, "exam-trends")) return <Navigate to={class12SubjectPath(entry.slug)} replace />;

  const Page = CLASS12_TRENDS_PAGES[trendsKey(entry.subject, paper.slug)];
  const toolbar = (
    <>
      <Class12SubjectToggle current={entry.slug} surface="exam-trends" />
      <Class12PaperSwitch
        entry={entry}
        value={paper.slug}
        onChange={(p) => {
          rememberMathsPaper(p);
          navigate(class12SurfacePath(entry.slug, "exam-trends", p));
        }}
      />
    </>
  );
  return (
    <Class12Page title="Exam Trends" subtitle={`Class 12 ${paper.label}`} bare={Boolean(Page)}>
      <div data-testid="c12-exam-trends" data-subject={entry.slug} data-paper={paper.slug}>
        {Page ? (
          <Suspense fallback={null}>
            <Page toolbar={toolbar} />
          </Suspense>
        ) : (
          <section data-testid="c12-exam-trends-soon">
            <header className="lt-et-hero">
              <span className="lt-et-cred">Coming soon</span>
              <h1>Exam Trends</h1>
              <p>
                Exam Trends for Class 12 {paper.label} ({paper.code}) is on its way. We are building it from real CBSE
                board papers, so there is nothing to show yet.
              </p>
              {toolbar}
            </header>
            <div className="lt-et-empty">
              <Link className="lt-et-btn lt-et-btn--primary" to={class12PaperPath(entry.slug, paper.slug)}>
                Back to {paper.label}
              </Link>
            </div>
          </section>
        )}
      </div>
    </Class12Page>
  );
}
