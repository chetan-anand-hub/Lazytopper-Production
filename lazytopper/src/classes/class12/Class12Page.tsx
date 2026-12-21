import { type ReactNode, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { Link } from "react-router-dom";

import { MobileAccountMenu } from "../../components/mobile/MobileAccountMenu";
import MobileShell from "../../components/mobile/MobileShell";
import { BRAND_MARK_SRC } from "../../config/brandMark";
import { useIsDesktop } from "../../hooks/useIsDesktop";
import { EXAM_TRENDS_CLASS12_STYLES } from "../../pages/examTrendsClass12.styles";
import { type ClassSubjectEntry, switchTargetPath, visibleSubjects } from "../registry";
import { c12RobotsFor, c12SeoHeadFor, c12SeoOn, c12SeoUrl } from "./class12Seo";

/** CHEM-PRODUCT-1: Chemistry launched (VITE_C12_CHEM=1 on top of sales), read as the literal Vite rewrites (c12Flag.c12ChemEnabled). */
function c12ChemSeoOn(): boolean {
  try {
    return c12SalesOn() && c12SeoOn(import.meta.env.VITE_C12_CHEM);
  } catch {
    return false;
  }
}

/** PHYS-LAUNCH-1: Physics launched (VITE_C12_PHYS=1 on top of sales), read as the literal Vite rewrites (c12Flag.c12PhysEnabled). */
function c12PhysSeoOn(): boolean {
  try {
    return c12SalesOn() && c12SeoOn(import.meta.env.VITE_C12_PHYS);
  } catch {
    return false;
  }
}

/** Class 12 sales on (VITE_TS_C12_ENABLED=1), read as the literal Vite rewrites - the same rule as c12TestSeriesEnabled(). */
function c12SalesOn(): boolean {
  try {
    return c12SeoOn(import.meta.env.VITE_TS_C12_ENABLED);
  } catch {
    return false;
  }
}
import { CLASS12_PAGE_CSS } from "./class12Styles";
import { readMathsPaper } from "./paperPref";

/**
 * Class12Page — the frame every Class 12 page renders in (C12 design parity, owner ruling 11 Dec 2026: Class 10 pages
 * are the north star). It adds NO chrome of its own: at desktop width App.tsx wraps `/class-12/*` in the same
 * DesktopShell as Class 10 (sidebar, greeting header, "← <parent>" row); below 1024px the page draws the same
 * MobileShell header Class 10 pages draw, and App's BottomNav sits under it. The body uses the Class 10 Exam Trends
 * classes (`.lt-et-*`, via the verbatim copy in examTrendsClass12.styles.ts), so cards, chips, buttons and the
 * segmented toggle are the Class 10 ones.
 *
 * Head (C12-SEO-1, owner 13 Dec 2026): once Class 12 sales are on (VITE_TS_C12_ENABLED=1) the pages listed in class12Seo.ts are
 * `index, follow` with their own title, description, canonical and og tags; every other Class 12 page (a paper being taken, a
 * result, a coming-soon page), and every Class 12 page while sales are off, stays `noindex, follow`. Nothing here reads or writes
 * student data, grades anything or takes money.
 */
/** The pre-launch / non-listed robots value (kept as the export earlier tests import). */
export const CLASS12_ROBOTS = "noindex, follow";

type HeadTag = { selector: string; create: () => HTMLElement; attr: string; value: string };

/** Set each tag's attribute, creating the tag when absent; the cleanup puts the head back exactly as found. */
function setHeadTags(tags: HeadTag[]): () => void {
  const undo: Array<() => void> = [];
  for (const t of tags) {
    let el = document.head.querySelector<HTMLElement>(t.selector);
    const created = !el;
    if (!el) {
      el = t.create();
      document.head.appendChild(el);
    }
    const node = el;
    const previous = node.getAttribute(t.attr);
    node.setAttribute(t.attr, t.value);
    undo.push(() => {
      // Leave the head exactly as found: a tag we added goes, a tag that had no value gets none back.
      if (created) node.remove();
      else if (previous === null) node.removeAttribute(t.attr);
      else node.setAttribute(t.attr, previous);
    });
  }
  return () => undo.reverse().forEach((f) => f());
}

function metaTag(key: "name" | "property", name: string, value: string): HeadTag {
  return {
    selector: `meta[${key}="${name}"]`,
    create: () => {
      const m = document.createElement("meta");
      m.setAttribute(key, name);
      return m;
    },
    attr: "content",
    value,
  };
}

/**
 * The Class 12 head. Runs after RouteCanonical's effect (that component mounts before the routes, and this page renders inside
 * them, later), so on an indexable page the canonical and og:url written here win over the site-root fallback.
 */
function useClass12Head() {
  const { pathname } = useLocation();
  useEffect(() => {
    const head = c12SalesOn() ? c12SeoHeadFor(pathname, c12ChemSeoOn(), c12PhysSeoOn()) : null;
    const tags: HeadTag[] = [metaTag("name", "robots", c12RobotsFor(pathname, head !== null, c12ChemSeoOn(), c12PhysSeoOn()))];
    if (head) {
      const url = c12SeoUrl(pathname);
      tags.push(
        {
          selector: 'link[rel="canonical"]',
          create: () => {
            const l = document.createElement("link");
            l.setAttribute("rel", "canonical");
            return l;
          },
          attr: "href",
          value: url,
        },
        metaTag("property", "og:url", url),
        metaTag("name", "description", head.description),
        metaTag("property", "og:title", head.title),
        metaTag("property", "og:description", head.description),
        metaTag("name", "twitter:title", head.title),
        metaTag("name", "twitter:description", head.description),
      );
    }
    return setHeadTags(tags);
  }, [pathname]);
}

/** Sets the tab title for a Class 12 page (an indexable page, once sales are on, uses its search title from class12Seo.ts). */
export function useClass12Title(title: string) {
  const { pathname } = useLocation();
  useEffect(() => {
    const head = c12SalesOn() ? c12SeoHeadFor(pathname, c12ChemSeoOn(), c12PhysSeoOn()) : null;
    document.title = head ? head.title : `${title} | LazyTopper`;
  }, [title, pathname]);
}

/**
 * The Class 10 segmented toggle (`.lt-et-seg`, as Exam Trends' Maths | Science) over the Class 12 subjects. A tap keeps
 * the current surface where the target subject serves it, otherwise opens the subject's home.
 */
export function Class12SubjectToggle({ current, surface }: { current: string; surface?: string }) {
  const navigate = useNavigate();
  return (
    <div className="lt-et-filters" data-testid="c12-subject-switcher">
      <span className="lt-et-seg lt-c12-seg" role="group" aria-label="Class 12 subject">
        {visibleSubjects("12").map((s) => (
          <button
            key={s.slug}
            type="button"
            aria-pressed={s.slug === current}
            data-subject={s.slug}
            data-to={switchTargetPath(s, surface, s.papers ? readMathsPaper() : null)}
            onClick={() => navigate(switchTargetPath(s, surface, s.papers ? readMathsPaper() : null))}
          >
            {s.label}
          </button>
        ))}
      </span>
    </div>
  );
}

/**
 * The paper switch for a subject with separate papers (Maths: Standard 041 / Applied 241). The Class 10 segmented
 * radiogroup (`lt-ss*`, SubjectSwitch on /packs) rebuilt over the registry's papers, without editing SubjectSwitch.
 * Real radio inputs, 44px targets, a check mark on the selected one. `value` null = nothing chosen yet.
 */
export function Class12PaperSwitch({
  entry,
  value,
  onChange,
  tone,
}: {
  entry: ClassSubjectEntry;
  value: string | null;
  onChange: (paper: string) => void;
  /** C12-TS-RUNNER-1 - "on-dark": the Class 10 on-dark switch tokens (lt-ss--dark), for a navy hero. Absent: as before. */
  tone?: "on-dark";
}) {
  if (!entry.papers) return null;
  const name = `lt-ss-c12-${entry.slug}-paper`;
  return (
    <div role="radiogroup" aria-label={`Class 12 ${entry.label} paper`} className={tone === "on-dark" ? "lt-ss lt-ss--dark lt-c12-ss" : "lt-ss lt-c12-ss"} data-testid="c12-paper-switch">
      {entry.papers.map((p) => (
        <label key={p.slug} className={value === p.slug ? "lt-ss__opt lt-ss__opt--on" : "lt-ss__opt"}>
          <input
            type="radio"
            className="lt-ss__in"
            name={name}
            value={p.slug}
            checked={value === p.slug}
            onChange={() => onChange(p.slug)}
            data-testid={`c12-paper-${p.slug}`}
          />
          <span className="lt-ss__txt">
            {value === p.slug && <span className="lt-ss__tick" aria-hidden="true">&#10003;</span>}
            {p.shortLabel} ({p.code})
          </span>
        </label>
      ))}
    </div>
  );
}

export default function Class12Page({
  title,
  subtitle,
  bare = false,
  brandBar = false,
  extraCss,
  children,
}: {
  /** The MobileShell header title (and the start of the tab title). */
  title: string;
  subtitle?: string;
  /** True when the child renders its own `.lt-et` root (the Exam Trends view). */
  bare?: boolean;
  /** Below 1024px, draw the Class 10 /browse brand bar (logo + LazyTopper + account menu) instead of a title header:
   *  the Class 12 home is a home, as /browse is for Class 10. */
  brandBar?: boolean;
  /** Extra page CSS (the picker's tile copy). */
  extraCss?: string;
  children: ReactNode;
}) {
  useClass12Head();
  const isDesktop = useIsDesktop();
  const css = (
    <>
      {!bare && <style>{EXAM_TRENDS_CLASS12_STYLES}</style>}
      <style>{CLASS12_PAGE_CSS + (extraCss ?? "")}</style>
    </>
  );
  const body = bare ? (
    <div data-class-level="12">
      {css}
      {children}
    </div>
  ) : (
    <div className={`lt-et lt-c12-accent${brandBar && !isDesktop ? " lt-c12-underbar" : ""}`} data-class-level="12">
      {css}
      {children}
    </div>
  );
  if (isDesktop) return body;
  if (brandBar) {
    return (
      <div data-testid="c12-brandbar-page">
        <header className="lt-c12-brandbar" data-testid="c12-brandbar">
          <Link className="lt-c12-brandbar__brand" to="/class-12" aria-label="LazyTopper Class 12 home">
            <img src={BRAND_MARK_SRC} width={26} height={26} alt="" aria-hidden="true" />
            LazyTopper
          </Link>
          <div className="lt-c12-brandbar__right">
            <MobileAccountMenu />
          </div>
        </header>
        {body}
      </div>
    );
  }
  return (
    <MobileShell title={title} subtitle={subtitle} showNav>
      {body}
    </MobileShell>
  );
}
