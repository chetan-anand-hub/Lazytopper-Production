import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";

import {
  CLASS12_SURFACES,
  class12PaperPath,
  class12SurfacePath,
  findPaper,
  findSubject,
  type Class12Paper,
  type ClassSubjectEntry,
} from "../registry";
import Class12Page, { Class12PaperSwitch, Class12SubjectToggle, useClass12Title } from "./Class12Page";
import { readMathsPaper, rememberMathsPaper } from "./paperPref";
import { Class12SubjectExamTrends } from "./Class12ExamTrends";

/**
 * `/class-12/:subject` — a subject's home, and `/class-12/:subject/:paper` — a paper's home (Class 10 card language).
 *   - unknown subject     -> /class-12 (the picker);
 *   - coming-soon subject -> an honest "coming soon" page (owner ruling 11 Dec 2026: visible, not hidden);
 *   - subject with papers -> the paper chooser (Maths: Standard 041 / Applied 241, separate products), the remembered
 *                            paper preselected with a "Continue" button, never an automatic jump;
 *   - live subject/paper  -> one card per surface, or an honest empty state.
 */
function ComingSoon({ entry }: { entry: ClassSubjectEntry }) {
  useClass12Title(`Class 12 ${entry.label}: coming soon`);
  return (
    <section data-testid="c12-coming-soon" data-subject={entry.slug}>
      <header className="lt-et-hero">
        <span className="lt-et-cred">Coming soon</span>
        <h1>Class 12 {entry.label}</h1>
        <p>We are building Class 12 {entry.label} now. It is not ready yet, so there is nothing to study here today.</p>
        <Class12SubjectToggle current={entry.slug} />
      </header>
      <div className="lt-et-empty">
        <Link className="lt-et-btn lt-et-btn--primary" to="/class-12">
          See Class 12 subjects
        </Link>
      </div>
    </section>
  );
}

function PaperChooser({ entry }: { entry: ClassSubjectEntry }) {
  useClass12Title(`Class 12 ${entry.label}: choose your paper`);
  const navigate = useNavigate();
  const [remembered] = useState(readMathsPaper);
  const chosen = findPaper(entry, remembered);
  const go = (paper: string) => {
    rememberMathsPaper(paper);
    navigate(class12PaperPath(entry.slug, paper));
  };
  return (
    <section data-testid="c12-paper-chooser" data-subject={entry.slug}>
      <header className="lt-et-hero">
        <span className="lt-et-cred">CBSE 2026-27</span>
        <h1>Which {entry.label} paper do you take?</h1>
        <p>
          Standard Mathematics (041) and Applied Mathematics (241) are different CBSE papers, and each has its own course
          here. Choose yours. You can change this later.
        </p>
        <Class12SubjectToggle current={entry.slug} />
        <Class12PaperSwitch entry={entry} value={chosen?.slug ?? null} onChange={go} />
        {chosen && (
          <div className="lt-et-filters">
            <Link className="lt-et-btn lt-et-btn--primary" to={class12PaperPath(entry.slug, chosen.slug)} data-testid="c12-paper-continue">
              Continue with {chosen.label}
            </Link>
          </div>
        )}
      </header>
    </section>
  );
}

function SurfaceCards({ entry, paper }: { entry: ClassSubjectEntry; paper?: Class12Paper }) {
  const surfaces = entry.surfaces.map((k) => CLASS12_SURFACES[k]);
  if (surfaces.length === 0) {
    return (
      <div className="lt-et-empty" data-testid="c12-subject-empty">
        The first Class 12 {entry.label} page is on its way. Nothing is ready to open yet.
      </div>
    );
  }
  return (
    <div className="lt-et-rows">
      {surfaces.map((s) => (
        <article className="lt-et-card" key={s.key}>
          <div className="lt-et-cardtop">
            <div className="lt-et-cardmain">
              <div className="lt-et-name">
                <span className="lt-et-title">{s.label}</span>
              </div>
              <div className="lt-et-unit">{s.blurb}</div>
            </div>
            <div className="lt-et-actions">
              <Link className="lt-et-btn lt-et-btn--primary" to={class12SurfacePath(entry.slug, s.key, paper?.slug)} data-surface={s.key}>
                Open
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function LiveHome({ entry }: { entry: ClassSubjectEntry }) {
  useClass12Title(`Class 12 ${entry.label}`);
  return (
    <section data-testid="c12-subject-home" data-subject={entry.slug}>
      <header className="lt-et-hero">
        <span className="lt-et-cred">CBSE 2026-27</span>
        <h1>Class 12 {entry.label}</h1>
        <p>{entry.codeLine}</p>
        <Class12SubjectToggle current={entry.slug} />
      </header>
      <SurfaceCards entry={entry} />
    </section>
  );
}

function PaperHome({ entry, paper }: { entry: ClassSubjectEntry; paper: Class12Paper }) {
  useClass12Title(`Class 12 ${paper.label}`);
  const navigate = useNavigate();
  return (
    <section data-testid="c12-paper-home" data-subject={entry.slug} data-paper={paper.slug}>
      <header className="lt-et-hero">
        <span className="lt-et-cred">CBSE 2026-27 · subject code {paper.code}</span>
        <h1>Class 12 {paper.label}</h1>
        <p>Everything here is for {paper.label} ({paper.code}).</p>
        <Class12SubjectToggle current={entry.slug} />
        <Class12PaperSwitch
          entry={entry}
          value={paper.slug}
          onChange={(p) => {
            rememberMathsPaper(p);
            navigate(class12PaperPath(entry.slug, p));
          }}
        />
      </header>
      <SurfaceCards entry={entry} paper={paper} />
    </section>
  );
}

export default function Class12SubjectHome() {
  const { subject } = useParams();
  const entry = findSubject("12", subject);
  if (!entry) return <Navigate to="/class-12" replace />;
  return (
    <Class12Page title={`Class 12 ${entry.label}`} subtitle={entry.status === "live" ? "CBSE 2026-27" : "Coming soon"}>
      {entry.status !== "live" ? <ComingSoon entry={entry} /> : entry.papers ? <PaperChooser entry={entry} /> : <LiveHome entry={entry} />}
    </Class12Page>
  );
}

/**
 * `/class-12/:subject/:seg` — a paper's home for a paper subject; for any subject, a bare surface key goes to the
 * surface (a paper subject's to its Standard paper, owner ruling: /class-12/maths/exam-trends ->
 * /class-12/maths/standard/exam-trends); anything else falls back to the subject's home.
 */
export function Class12SubjectSegment() {
  const { subject, seg } = useParams();
  const entry = findSubject("12", subject);
  if (!entry) return <Navigate to="/class-12" replace />;
  const paper = findPaper(entry, seg);
  if (entry.papers && entry.status === "live") {
    if (paper) {
      return (
        <Class12Page title={`Class 12 ${paper.shortLabel} Maths`} subtitle={`Subject code ${paper.code}`}>
          <PaperHome entry={entry} paper={paper} />
        </Class12Page>
      );
    }
    if (seg && Object.hasOwn(CLASS12_SURFACES, seg)) return <Navigate to={class12SurfacePath(entry.slug, seg as keyof typeof CLASS12_SURFACES, entry.papers[0].slug)} replace />;
  }
  // CHIPS-2027-1: a one-paper subject's Exam Trends (/class-12/chemistry/exam-trends); it sends a subject not serving it home.
  if (!entry.papers && seg === "exam-trends") return <Class12SubjectExamTrends entry={entry} />;
  return <Navigate to={`/class-12/${entry.slug}`} replace />;
}
