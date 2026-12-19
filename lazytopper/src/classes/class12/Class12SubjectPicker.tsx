import { Link } from "react-router-dom";

import { class12SubjectPath, visibleSubjects } from "../registry";
import Class12Page, { useClass12Title } from "./Class12Page";
import { HOME_TILE_CSS } from "./class12Styles";

/** CHEM-PRODUCT-1: the lede names the subjects the registry has live (Chemistry joins Maths once VITE_C12_CHEM=1). */
function c12PickerLede(): string {
  const all = visibleSubjects("12");
  const live = all.filter((s) => s.status === "live").map((s) => s.label);
  const soon = all.filter((s) => s.status !== "live").map((s) => s.label);
  const join = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
  return `Choose your subject. ${join(live)} ${live.length > 1 ? "are" : "is"} open now${soon.length ? `; ${join(soon)} ${soon.length > 1 ? "are" : "is"} on their way` : ""}.`;
}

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
        <p>{c12PickerLede()}</p>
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
