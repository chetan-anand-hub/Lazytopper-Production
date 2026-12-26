import { useRef, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";

import type { C12Product } from "../../lib/testSeriesC12/c12Catalogue";
import { C12_PRODUCT_INFO, c12ProductEnabled, c12SeriesPath } from "../../lib/testSeriesC12/c12Products";
import { readMathsPaper, rememberTsSubject } from "./paperPref";

/**
 * C12-TS-SUBJECT-TABS-1 (owner ruling 19 Dec 2026): ONE Class 12 Test Series page with SUBJECT TABS, as Class 10's Test Series has
 * Maths | Science. Each live tab IS its product's existing URL (/class-12/maths/<paper>/test-series, /class-12/chemistry/test-series):
 * a tap navigates there client-side, so ads, SEO pages, canonicals and the sitemap are unchanged. The Maths tab keeps the picker's own
 * Standard (041) | Applied (241) segment. A product whose build flag is off is never live: Chemistry before VITE_C12_CHEM=1, Physics
 * before VITE_C12_PHYS=1 and Biology (BIO-PRODUCT-1) before VITE_C12_BIO=1 show "Coming soon", disabled, with no link. Bank-free on
 * purpose.
 */
export type C12TsTabId = "maths" | "chemistry" | "physics" | "biology";

export interface C12TsTab {
  id: C12TsTabId;
  label: string;
  /** Live: a product that is open on this build. Soon: not open (not built, or its flag is off) - disabled, no destination. */
  live: boolean;
  selected: boolean;
  /** The tab's page (live tabs only). */
  to: string | null;
}

/** The Maths tab's page: the remembered paper (Standard when none is remembered), or the current paper when Maths is open. */
function mathsTarget(current: C12Product): string {
  if (current === "standard" || current === "applied") return c12SeriesPath(current);
  return c12SeriesPath(readMathsPaper() ?? "standard");
}

/** The four subject tabs for the page of `current`, in order. Pure apart from the remembered Maths paper. */
export function c12TsTabs(current: C12Product): C12TsTab[] {
  const mathsLive = c12ProductEnabled("standard");
  const chemLive = c12ProductEnabled("chemistry");
  // PHYS-PRODUCT-1: Physics is live only on a build with VITE_C12_PHYS=1 (and VITE_TS_C12_ENABLED=1); else "Coming soon", as before.
  const physLive = c12ProductEnabled("physics");
  const bioLive = c12ProductEnabled("biology"); // BIO-PRODUCT-1: likewise, VITE_C12_BIO=1
  const isMaths = C12_PRODUCT_INFO[current].subjectSlug === "maths";
  return [
    { id: "maths", label: "Maths", live: mathsLive, selected: isMaths, to: mathsLive ? mathsTarget(current) : null },
    { id: "chemistry", label: "Chemistry", live: chemLive, selected: current === "chemistry", to: chemLive ? c12SeriesPath("chemistry") : null },
    { id: "physics", label: "Physics", live: physLive, selected: current === "physics", to: physLive ? c12SeriesPath("physics") : null },
    { id: "biology", label: "Biology", live: bioLive, selected: current === "biology", to: bioLive ? c12SeriesPath("biology") : null },
  ];
}

export default function C12SubjectTabs({ product }: { product: C12Product }) {
  const navigate = useNavigate();
  const tabs = c12TsTabs(product);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const liveIdx = tabs.map((t, i) => (t.live ? i : -1)).filter((i) => i >= 0);

  const open = (t: C12TsTab) => {
    if (!t.live || t.selected || !t.to) return;
    // C12-TS-NAV-CURRENT-1: remember the subject BEFORE navigating, so the shell's "Test Series" link is right on the very next render.
    rememberTsSubject(t.id);
    navigate(t.to);
  };
  // Arrow keys move focus between the LIVE tabs (Home / End to the first / last); Enter or Space opens one (manual activation:
  // each tab is a page, so focus alone never navigates).
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const at = liveIdx.indexOf(i);
    if (at < 0 || liveIdx.length === 0) return;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = liveIdx[(at + 1) % liveIdx.length];
    else if (e.key === "ArrowLeft") next = liveIdx[(at - 1 + liveIdx.length) % liveIdx.length];
    else if (e.key === "Home") next = liveIdx[0];
    else if (e.key === "End") next = liveIdx[liveIdx.length - 1];
    if (next === null) return;
    e.preventDefault();
    refs.current[next]?.focus();
  };

  return (
    <div className="lt-c12-tabs" data-testid="c12-ts-subject-tabs">
      <div className="lt-sp__w">
        <div className="lt-c12-tabs__list" role="tablist" aria-label="Class 12 Test Series subject">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`c12-ts-tab-${t.id}`}
              className="lt-c12-tabs__tab"
              aria-selected={t.selected}
              aria-disabled={t.live ? undefined : true}
              tabIndex={t.selected ? 0 : t.live && !tabs.some((x) => x.selected) && i === liveIdx[0] ? 0 : -1}
              data-live={t.live ? "1" : "0"}
              data-to={t.to ?? undefined}
              data-testid={`c12-ts-tab-${t.id}`}
              onClick={() => open(t)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span className="lt-c12-tabs__label">{t.label}</span>
              {t.live ? null : <span className="lt-c12-tabs__soon">Coming soon</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
