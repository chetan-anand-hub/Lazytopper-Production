import { Link, useLocation } from "react-router-dom";
import { FOOTER_SOCIAL } from "../../config/socialProfiles";
import { LEGAL_ENTITY_NAME } from "../../config/legalEntity";
import { withParentFlag } from "../../lib/parentReturn";
import { PacksEntry } from "../../lib/packs/packEntryLazy";
import { EXAM_PRACTICE_LINKS } from "../seoPages/ExamPracticeStrip";

/**
 * PublicLegalFooter — a slim, persistent legal row for the SIGNED-OUT public
 * surfaces that carry no app chrome.
 *
 * [FU-LEGAL-FOOTER-LINK]. The signed-in surfaces already reach the `/legal/:slug`
 * policies: the desktop avatar menu (DesktopShell legal row) and the mobile account
 * menu (MobileAccountMenu legal row). The sign-in door reaches them too, and
 * `/sign-up` inherits that footer because SignUpPage renders Login's `AuthDoor`.
 *
 * The gap was the PUBLIC landing and pricing surfaces. `isPublicLandingRoute` in
 * App.tsx suppresses the global navbar on `/welcome`, `/pricing` and signed-out
 * `/`, and those pages import no shared chrome — so a visitor who never reaches the
 * sign-in door had NO route to the privacy policy at all. LazyTopper collects data
 * from 14-16 year olds; India's DPDP Act treats under-18s as children, and a policy
 * a minor cannot reach is not a policy.
 *
 * Deliberately NOT a new visual language: same labels, same slugs and the same
 * quiet, subordinate weight as the two existing account-menu legal rows.
 *
 * Renders real `<Link>` anchors (not buttons) so the affordance is a keyboard- and
 * screen-reader-addressable link with a real `href` — which is also what the guard
 * tests assert.
 */

/** Mirrors DesktopShell / MobileAccountMenu LEGAL_LINKS exactly — same labels, same slugs. */
const LEGAL_LINKS = [
  { label: "Privacy", slug: "privacy" },
  { label: "Terms", slug: "terms" },
  { label: "Cancellation Policy", slug: "refund" },
] as const;

/**
 * [LINK-1] RETIRED (RETIRE-1). This footer carried a plain <a> to the static
 * `/questions/**` namespace — the single inbound link that gave that orphaned space
 * a vote rather than only a sitemap suggestion.
 *
 * ★★ THE LINK WAS REMOVED WITH ITS TARGET, DELIBERATELY, AND THIS IS THE REASON.
 * The static space is gone, and NO TEST HERE EVER ASSERTED THE TARGET EXISTED — they
 * pinned the href string and the anchor’s click behaviour. So leaving the link would
 * have shipped a permanent 404 on every public page that EVERY GATE PASSES OVER in
 * silence. Removing the target and keeping the link is the one combination nothing in
 * this repo can detect.
 *
 * ⚠ WHEN THE LINK COMES BACK it must be a plain <a>, never a react-router <Link>:
 * App.tsx’s catch-all is `<Route path="*" element={<HomeRedirect />} />`, so a <Link>
 * to a non-SPA URL is intercepted, matches nothing, and bounces the visitor home
 * without the page ever being requested — and a <Link> renders an <a href> too, so an
 * href assertion cannot see the difference. The click is the property, not the href.
 * It also must carry no `rel="nofollow"` and no `target="_blank"`.
 */

const FOOTER_CSS = `
  .lt-public-legal {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px 16px;
    padding: 18px 20px 26px;
    font-family: var(--font-body);
    font-size: 12px;
    line-height: 1.5;
    color: hsl(220, 14%, 38%);
    text-align: center;
  }
  .lt-public-legal a {
    color: inherit;
    font-weight: 500;
    text-decoration: none;
    padding: 2px 0;
  }
  .lt-public-legal a:hover,
  .lt-public-legal a:focus-visible {
    color: hsl(222, 47%, 24%);
    text-decoration: underline;
  }
  .lt-public-legal__practice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    flex-basis: 100%;
    gap: 2px 14px;
  }
  .lt-public-legal__practice-lead { font-weight: 700; }
  @media (max-width: 389px) {
    .lt-public-legal {
      gap: 4px 12px;
      padding: 14px 14px 20px;
      font-size: 11.5px;
    }
  }
`;

/**
 * @param className optional extra class so a host page can tune spacing/contrast
 *                  without this component owning per-page layout.
 * @param fromParents PARENTS-NAV-1 — set ONLY by /for-parents: every in-app link below then
 *                  carries `from=for_parents`, so the page it opens shows "← Back to parents
 *                  page". The link to /for-parents itself is left plain (it is already the
 *                  parents page), and the external social links are untouched. Unset (every
 *                  other page) the footer renders exactly as before.
 */
export default function PublicLegalFooter({ className, fromParents = false, packsHref = "/pricing#packs" }: { className?: string; fromParents?: boolean; packsHref?: string }) {
  // CBSE-PAGE-1 — the return ticket for the CBSE link below. This footer renders on
  // three different surfaces, so the origin is read, never assumed. No backLabel is
  // passed: a site-wide row cannot honestly name where it was clicked from, and the
  // shared reader falls back to "Back".
  const { pathname } = useLocation();
  const to = (path: string) => (fromParents ? withParentFlag(path) : path);
  return (
    <footer
      className={className ? `lt-public-legal ${className}` : "lt-public-legal"}
      aria-label="Legal"
    >
      <style>{FOOTER_CSS}</style>
      {/* LEGAL-ENTITY-1 (L4) — the operating company, from the one constant. */}
      <span>{`© 2026 ${LEGAL_ENTITY_NAME}`}</span>
      {/* SEO-NOTES-AND-LINKS-1 — the one crawl path Google has demonstrably followed
          on this site is this footer. Exam Trends lists every chapter, so this single
          link opens all 26 topic hubs to a signed-out crawler. An in-app route, so a
          router <Link> is correct here (unlike the retired static /questions link). */}
      <Link to={to("/exam-trends")}>Chapters</Link>
      {/* CBSE-PAGE-1 — beside Chapters for the same reason Chapters is here: this
          footer is the one crawl path Google has actually followed on this site. */}
      <Link to={to(`/cbse/class-10?returnTo=${encodeURIComponent(pathname)}`)}>CBSE 2027</Link>
      {/* SEO-5 PR-4 — the answer-marking guide, for the same crawl-path reason. */}
      <Link to={to("/check-your-answer")}>How CBSE marks answers</Link>
      {/* PARENTS-1 — the parent landing page, same crawl-path reason as the guide above. */}
      <Link to="/for-parents">For parents</Link>
      {/* FREE-DL-1 (owner, 2 Dec 2026) - the free downloads page, same crawl-path reason as the guide above. */}
      <Link to={to("/free-study-material-class-10")}>Free PDFs</Link>
      {/* PACKS-ENTRY-1 (c) — a quiet link to the PDF packs, beside the legal links (this footer has no Pricing link). Flag off: absent. */}
      <PacksEntry kind="footer-link" href={to(packsHref)} />
      {LEGAL_LINKS.map(({ label, slug }) => (
        <Link key={slug} to={to(`/legal/${slug}`)}>
          {label}
        </Link>
      ))}
      {/* CONTACT-INDEX-1 (owner ruling, 18 Oct 2026) — the contact page, beside the legal links,
          so /contact has an inbound crawl path from every page that carries this footer. */}
      <Link to={to("/contact")}>Contact</Link>
      {/* ORG-SAMEAS-1 — our own profiles, the same URLs the Organization `sameAs` declares
          (config/socialProfiles.ts is the one list). `rel="me"` says these are ours; there
          is deliberately no `nofollow` and no UTM tag on an identity link. */}
      {FOOTER_SOCIAL.map(({ label, href }) => (
        <a key={href} href={href} target="_blank" rel="me noopener">
          {label}
        </a>
      ))}
      {/* HOME-LINKS-1 (owner OK, 28 Nov 2026) - the exam-practice links as one compact group on its own last row. FOUR links, not
          five: "PDF packs" is already this footer's PacksEntry link above (flag-gated, hidden from paid Premium by the 25 Oct ruling,
          and /test-series pins that it carries no /packs link), so a static /packs anchor here would break those rules. Router
          <Link>s: every target is an SPA route. */}
      <nav className="lt-public-legal__practice" aria-label="Exam practice" data-testid="footer-exam-practice">
        <span className="lt-public-legal__practice-lead">Exam practice:</span>
        {EXAM_PRACTICE_LINKS.map((l) => (
          <Link key={l.to} to={to(l.to)}>
            {l.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
