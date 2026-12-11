import { Link } from "react-router-dom";

import { class12SubjectPath, visibleSubjects } from "../registry";
import Class12Shell, { useClass12Title } from "./Class12Shell";

/**
 * `/class-12` — the Class 12 subject picker (C12 surface plan, slice S1). Lists the registry's visible subjects;
 * a coming-soon subject is shown as such and opens its honest coming-soon page. No prices, no trial, no student data.
 */
export default function Class12SubjectPicker() {
  useClass12Title("Class 12");
  const subjects = visibleSubjects("12");
  return (
    <Class12Shell showSwitcher={false}>
      <section className="lt-c12-hero">
        <h1 className="lt-c12-h1">Class 12</h1>
        <p className="lt-c12-lede">CBSE 2026-27. Choose your subject.</p>
      </section>
      <ul className="lt-c12-grid" data-testid="c12-subject-grid">
        {subjects.map((s) => (
          <li key={s.slug}>
            <Link
              className={`lt-c12-card${s.status === "live" ? " is-live" : " is-soon"}`}
              to={class12SubjectPath(s.slug)}
              data-subject={s.slug}
              data-status={s.status}
            >
              <span className="lt-c12-cardtitle">{s.label}</span>
              <span className="lt-c12-cardmeta">CBSE subject code {s.cbseCode}</span>
              <span className={`lt-c12-chip${s.status === "live" ? " lt-c12-chip--live" : ""}`}>
                {s.status === "live" ? "Open" : "Coming soon"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Class12Shell>
  );
}
