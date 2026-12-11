import { Link } from "react-router-dom";

import { class12SubjectPath, visibleSubjects } from "../registry";
import Class12Page, { useClass12Title } from "./Class12Page";
import { HOME_TILE_CSS } from "./class12Styles";

function IconBook() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

/**
 * `/class-12` — the Class 12 home: the Class 10 "Start here" tiles (DesktopHome's lt-home-* tile, copied verbatim in
 * class12Styles.ts), one per subject, each ending in the same action label ("Open" for Maths, "Coming soon" for the
 * rest). Below 1024px the page wears the Class 10 /browse brand bar. No prices, no trial, no student data.
 */
export default function Class12SubjectPicker() {
  useClass12Title("Class 12");
  return (
    <Class12Page title="Class 12" brandBar extraCss={HOME_TILE_CSS}>
      <header className="lt-et-hero">
        <span className="lt-et-cred">CBSE 2026-27</span>
        <h1>Class 12</h1>
        <p>Choose your subject. Maths is open now; Physics, Chemistry and Biology are on their way.</p>
      </header>
      <p className="lt-home-sect">Start here</p>
      <div className="lt-home-heroes lt-c12-tiles" data-testid="c12-subject-grid">
        {visibleSubjects("12").map((s) => {
          const live = s.status === "live";
          return (
            <Link
              key={s.slug}
              to={class12SubjectPath(s.slug)}
              className={`lt-home-card ${live ? "lt-c12-tile--green" : "lt-c12-tile--navy"}`}
              data-subject={s.slug}
              data-status={s.status}
              aria-label={`${s.label}: ${live ? "open" : "coming soon"}`}
            >
              <span className="lt-ic">
                <IconBook />
              </span>
              <p className="lt-lb">{s.label}</p>
              <p className="lt-sb">{s.codeLine}</p>
              <span className="lt-go">{live ? "Open →" : "Coming soon"}</span>
            </Link>
          );
        })}
      </div>
    </Class12Page>
  );
}
