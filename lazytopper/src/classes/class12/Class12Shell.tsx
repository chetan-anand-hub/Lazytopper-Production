import { type ReactNode, useEffect } from "react";
import { Link, NavLink, useLocation, useParams } from "react-router-dom";

import { BRAND_MARK_SRC } from "../../config/brandMark";
import { switchTargetPath, visibleSubjects } from "../registry";

/**
 * Class12Shell — the Class 12 chrome (C12 surface plan, slice S1).
 *
 * App.tsx treats `/class-12/*` as a self-chromed full-screen family (no Class 10 header, DesktopShell, BottomNav or
 * Back/Home row), so this shell owns the whole viewport at every width: brand + "Class 12" header, a link back to
 * Class 10, and the subject switcher. ONE responsive component: the layout changes by CSS alone (class12.css).
 *
 * Head: every Class 12 page is `noindex, follow` until the owner rules otherwise. The served shell file already says
 * noindex (shellNoindex.guard); this keeps an in-app navigation from an indexable page from carrying its `index`.
 * Nothing here reads or writes student data, grades anything or takes money.
 */
export const CLASS12_ROBOTS = "noindex, follow";

function useClass12Robots() {
  useEffect(() => {
    let meta = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    const previous = meta.getAttribute("content");
    meta.setAttribute("content", CLASS12_ROBOTS);
    return () => {
      if (!meta) return;
      // Leave the head exactly as found: a tag we added goes, a tag that had no content gets none back.
      if (created) meta.remove();
      else if (previous === null) meta.removeAttribute("content");
      else meta.setAttribute("content", previous);
    };
  }, []);
}

/** Sets the tab title for a Class 12 page. */
export function useClass12Title(title: string) {
  useEffect(() => {
    document.title = `${title} | LazyTopper`;
  }, [title]);
}

function SubjectSwitcher() {
  const { subject } = useParams();
  // `/class-12/<subject>/<surface>`: the surface is the third path segment, whichever nested route matched.
  const currentSurface = useLocation().pathname.split("/").filter(Boolean)[2];
  return (
    <nav className="lt-c12-switcher" aria-label="Class 12 subjects" data-testid="c12-subject-switcher">
      {visibleSubjects("12").map((s) => (
        <NavLink
          key={s.slug}
          to={switchTargetPath(s, currentSurface)}
          className={() => `lt-c12-switch${s.slug === subject ? " is-active" : ""}`}
          aria-current={s.slug === subject ? "page" : undefined}
          data-subject={s.slug}
        >
          <span>{s.label}</span>
          {s.status === "coming-soon" && <span className="lt-c12-soon">soon</span>}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Class12Shell({ showSwitcher = true, children }: { showSwitcher?: boolean; children: ReactNode }) {
  useClass12Robots();
  return (
    <div className="lt-c12" data-class-level="12">
      <header className="lt-c12-head">
        <div className="lt-c12-headrow">
          <Link className="lt-c12-brand" to="/class-12" aria-label="LazyTopper Class 12 home">
            <img className="lt-c12-mark" src={BRAND_MARK_SRC} width={32} height={32} alt="" aria-hidden="true" />
            <span className="lt-c12-brandname">LazyTopper</span>
            <span className="lt-c12-classpill">Class 12</span>
          </Link>
          <Link className="lt-c12-c10link" to="/" data-testid="c12-to-class10">
            Class 10
          </Link>
        </div>
        {showSwitcher && <SubjectSwitcher />}
      </header>
      <main className="lt-c12-main">{children}</main>
      <footer className="lt-c12-foot">
        <p>LazyTopper Class 12 · CBSE 2026-27. Not affiliated with CBSE.</p>
      </footer>
    </div>
  );
}
