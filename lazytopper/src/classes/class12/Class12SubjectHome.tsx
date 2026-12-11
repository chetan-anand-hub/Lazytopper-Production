import { Link, Navigate, useParams } from "react-router-dom";

import { CLASS12_SURFACES, class12SurfacePath, findSubject, type ClassSubjectEntry } from "../registry";
import Class12Shell, { useClass12Title } from "./Class12Shell";

/**
 * `/class-12/:subject` — a subject's home (C12 surface plan, slice S1).
 *   - unknown subject         -> /class-12 (the picker);
 *   - coming-soon subject     -> an honest "coming soon" page (owner ruling 11 Dec 2026: visible, not hidden);
 *   - live subject            -> one card per surface the registry says it serves, or an honest empty state.
 */
function ComingSoon({ entry }: { entry: ClassSubjectEntry }) {
  useClass12Title(`Class 12 ${entry.label}: coming soon`);
  return (
    <section className="lt-c12-soonpage" data-testid="c12-coming-soon" data-subject={entry.slug}>
      <span className="lt-c12-chip">Coming soon</span>
      <h1 className="lt-c12-h1">Class 12 {entry.label}</h1>
      <p className="lt-c12-lede">
        We are building Class 12 {entry.label} now. It is not ready yet, so there is nothing to study here today.
      </p>
      <div className="lt-c12-actions">
        <Link className="lt-c12-btn lt-c12-btn--primary" to="/class-12">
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
      <div className="lt-c12-hero">
        <h1 className="lt-c12-h1">Class 12 {entry.label}</h1>
        <p className="lt-c12-lede">CBSE 2026-27 · subject code {entry.cbseCode}</p>
      </div>
      {surfaces.length === 0 ? (
        <p className="lt-c12-empty" data-testid="c12-subject-empty">
          The first Class 12 {entry.label} page is on its way. Nothing is ready to open yet.
        </p>
      ) : (
        <ul className="lt-c12-grid">
          {surfaces.map((s) => (
            <li key={s.key}>
              <Link className="lt-c12-card is-live" to={class12SurfacePath(entry.slug, s.key)} data-surface={s.key}>
                <span className="lt-c12-cardtitle">{s.label}</span>
                <span className="lt-c12-cardmeta">{s.blurb}</span>
                <span className="lt-c12-chip lt-c12-chip--live">Open</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Class12SubjectHome() {
  const { subject } = useParams();
  const entry = findSubject("12", subject);
  if (!entry) return <Navigate to="/class-12" replace />;
  return <Class12Shell>{entry.status === "live" ? <LiveHome entry={entry} /> : <ComingSoon entry={entry} />}</Class12Shell>;
}
