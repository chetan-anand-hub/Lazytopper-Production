import { Suspense } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";

import { class12PaperPath, class12SubjectPath, class12SurfacePath, findPaper, findSubject, servesSurface, visibleSubjects, type ClassSubjectEntry } from "../registry";
import Class12Page, { Class12PaperSwitch, useClass12Title } from "./Class12Page";
import { readMathsPaper, rememberMathsPaper } from "./paperPref";
import { CLASS12_TRENDS_PAGES, trendsKey } from "./trendsPages";

/**
 * `/class-12/:subject/:paper/exam-trends` (C12 surface plan, slice S2; papers per owner ruling 11 Dec 2026).
 * Serves a live paper subject whose registry entry lists "exam-trends". Standard Mathematics (041) shows the merged
 * Class 12 Maths Exam Trends view; a paper without a dataset (Applied Mathematics 241 today) shows an honest "coming
 * soon". Anything else falls back inside Class 12. Read-only: real board-paper trends, no student data.
 */
/**
 * CHIPS-2027-1 (owner ruling 19 Dec 2026, 12:03): ONE Class 12 Exam Trends page with a subject switcher, modelled on the Class 10
 * Exam Trends page's Maths | Science toggle (the same `.lt-et-filters` / `.lt-et-seg` segmented buttons, in the hero). It lists ONLY
 * the subjects whose Exam Trends page exists and is served: a registry entry that serves "exam-trends" (live, flag on) AND a page in
 * CLASS12_TRENDS_PAGES. Today: Maths; + Chemistry with VITE_C12_CHEM=1. Physics / Biology join by DATA only (their registry surface
 * + a trends page entry), no code here. Each subject keeps its own URL (the Class 12 path convention):
 * /class-12/maths/<paper>/exam-trends, /class-12/<subject>/exam-trends for a one-paper subject.
 */
export function class12TrendsTargets(): Array<{ slug: string; label: string; to: string }> {
  const out: Array<{ slug: string; label: string; to: string }> = [];
  for (const entry of visibleSubjects("12")) {
    if (!servesSurface(entry, "exam-trends")) continue;
    if (entry.papers) {
      const withPage = entry.papers.filter((p) => CLASS12_TRENDS_PAGES[trendsKey(entry.subject, p.slug)]);
      if (withPage.length === 0) continue;
      const remembered = readMathsPaper();
      const paper = remembered && entry.papers.some((p) => p.slug === remembered) ? remembered : withPage[0].slug;
      out.push({ slug: entry.slug, label: entry.label, to: class12SurfacePath(entry.slug, "exam-trends", paper) });
    } else if (CLASS12_TRENDS_PAGES[trendsKey(entry.subject)]) {
      out.push({ slug: entry.slug, label: entry.label, to: class12SurfacePath(entry.slug, "exam-trends") });
    }
  }
  return out;
}

export function Class12TrendsSubjectSwitch({ current }: { current: string }) {
  const navigate = useNavigate();
  const targets = class12TrendsTargets();
  // Review #2171: one subject is no choice - no lone button (Chemistry off shows Maths alone).
  if (targets.length < 2) return null;
  return (
    <div className="lt-et-filters" data-testid="c12-subject-switcher">
      <span className="lt-et-seg lt-c12-seg" role="group" aria-label="Exam Trends subject">
        {targets.map((t) => (
          <button key={t.slug} type="button" aria-pressed={t.slug === current} data-subject={t.slug} data-to={t.to} onClick={() => navigate(t.to)}>
            {t.label}
          </button>
        ))}
      </span>
    </div>
  );
}

/** `/class-12/<subject>/exam-trends` for a one-paper subject (Chemistry 043 today), reached through Class12SubjectSegment. */
export function Class12SubjectExamTrends({ entry }: { entry: ClassSubjectEntry }) {
  useClass12Title(`Class 12 ${entry.label} Exam Trends`);
  const Page = servesSurface(entry, "exam-trends") ? CLASS12_TRENDS_PAGES[trendsKey(entry.subject)] : undefined;
  if (!Page) return <Navigate to={class12SubjectPath(entry.slug)} replace />;
  return (
    <Class12Page title="Exam Trends" subtitle={`Class 12 ${entry.label}`} bare>
      <div data-testid="c12-exam-trends" data-subject={entry.slug}>
        <Suspense fallback={null}>
          <Page toolbar={<Class12TrendsSubjectSwitch current={entry.slug} />} />
        </Suspense>
      </div>
    </Class12Page>
  );
}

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
      <Class12TrendsSubjectSwitch current={entry.slug} />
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
