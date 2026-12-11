import { Link, Navigate, useParams } from "react-router-dom";

import { CLASS12_SURFACES, class12SurfacePath, findSubject, type ClassSubjectEntry } from "../registry";
import Class12Page, { Class12SubjectToggle, useClass12Title } from "./Class12Page";

/**
 * `/class-12/:subject` — a subject's home (C12 surface plan; Class 10 card language).
 *   - unknown subject     -> /class-12 (the picker);
 *   - coming-soon subject -> an honest "coming soon" page (owner ruling 11 Dec 2026: visible, not hidden);
 *   - live subject        -> one card per surface the registry says it serves, or an honest empty state.
 */
function ComingSoon({ entry }: { entry: ClassSubjectEntry }) {
  useClass12Title(`Class 12 ${entry.label}: coming soon`);
  return (
    <section data-testid="c12-coming-soon" data-subject={entry.slug}>
      <Class12SubjectToggle current={entry.slug} />
      <header className="lt-et-hero">
        <span className="lt-et-cred">Coming soon</span>
        <h1>Class 12 {entry.label}</h1>
        <p>We are building Class 12 {entry.label} now. It is not ready yet, so there is nothing to study here today.</p>
      </header>
      <div className="lt-et-empty">
        <Link className="lt-et-btn lt-et-btn--primary" to="/class-12">
          See Class 12 subjects
        </Link>
      </div>
    </section>
  );
}

function LiveHome({ entry }: { entry: ClassSubjectEntry }) {
  useClass12Title(`Class 12 ${entry.label}`);
  const surfaces = entry.surfaces.map((k) => CLASS12_SURFACES[k]);
  return (
    <section data-testid="c12-subject-home" data-subject={entry.slug}>
      <Class12SubjectToggle current={entry.slug} />
      <header className="lt-et-hero">
        <span className="lt-et-cred">CBSE 2026-27</span>
        <h1>Class 12 {entry.label}</h1>
        <p>{entry.codeLine}</p>
      </header>
      {surfaces.length === 0 ? (
        <div className="lt-et-empty" data-testid="c12-subject-empty">
          The first Class 12 {entry.label} page is on its way. Nothing is ready to open yet.
        </div>
      ) : (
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
                  <Link className="lt-et-btn lt-et-btn--primary" to={class12SurfacePath(entry.slug, s.key)} data-surface={s.key}>
                    Open
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Class12SubjectHome() {
  const { subject } = useParams();
  const entry = findSubject("12", subject);
  if (!entry) return <Navigate to="/class-12" replace />;
  return (
    <Class12Page title={`Class 12 ${entry.label}`} subtitle={entry.status === "live" ? "CBSE 2026-27" : "Coming soon"}>
      {entry.status === "live" ? <LiveHome entry={entry} /> : <ComingSoon entry={entry} />}
    </Class12Page>
  );
}
