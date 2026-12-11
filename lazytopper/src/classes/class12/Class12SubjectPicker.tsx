import { Link } from "react-router-dom";

import { class12SubjectPath, visibleSubjects } from "../registry";
import Class12Page, { useClass12Title } from "./Class12Page";

/**
 * `/class-12` — the Class 12 subject picker, in the Class 10 card language (hero + `.lt-et-card` rows with a status
 * chip and a primary action). A coming-soon subject is shown as such and opens its honest coming-soon page.
 * No prices, no trial, no student data.
 */
export default function Class12SubjectPicker() {
  useClass12Title("Class 12");
  return (
    <Class12Page title="Class 12" subtitle="Choose your subject">
      <header className="lt-et-hero">
        <span className="lt-et-cred">CBSE 2026-27</span>
        <h1>Class 12</h1>
        <p>Choose your subject. Maths is open now; Physics, Chemistry and Biology are on their way.</p>
      </header>
      <div className="lt-et-rows" data-testid="c12-subject-grid">
        {visibleSubjects("12").map((s) => {
          const live = s.status === "live";
          return (
            <article className="lt-et-card" key={s.slug} data-subject={s.slug} data-status={s.status}>
              <div className="lt-et-cardtop">
                <div className="lt-et-cardmain">
                  <div className="lt-et-name">
                    <span className="lt-et-title">{s.label}</span>
                    <span className={`lt-et-tier ${live ? "lt-et-tier--high" : "lt-et-tier--medium"}`}>
                      {live ? "Open" : "Coming soon"}
                    </span>
                  </div>
                  <div className="lt-et-unit">{s.codeLine}</div>
                </div>
                <div className="lt-et-actions">
                  <Link
                    className={`lt-et-btn ${live ? "lt-et-btn--primary" : "lt-et-btn--ghost"}`}
                    to={class12SubjectPath(s.slug)}
                    aria-label={`${s.label}: ${live ? "open" : "coming soon"}`}
                  >
                    {live ? "Open" : "See"}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Class12Page>
  );
}
