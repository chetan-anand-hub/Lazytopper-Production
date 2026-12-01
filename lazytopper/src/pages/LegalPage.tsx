import { useEffect, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LEGAL_SLUGS, type LegalSlug } from "./legalSlugs";
import { LEGAL_ENTITY_NAME } from "../config/legalEntity";
import { WHATSAPP_DISPLAY_NUMBER, WHATSAPP_URL } from "../config/socialProfiles";
import ParentReturnLink from "../components/parents/ParentReturnLink";

/**
 * LegalPage (`/legal/:slug`) — Privacy, Terms and Cancellation policies.
 *
 * Standalone public surface (never DesktopShell-wrapped — see isDesktopShellRoute
 * in App.tsx). It owns its whole chrome: a sticky brand header, the policy content
 * in a white product card, and a slim cross-linking footer — the same card language
 * as Practice/Home. Fonts come from the global --font-display (Fraunces) /
 * --font-body (Inter) tokens; the light surface palette is self-contained so the
 * page reads identically regardless of the ambient app theme.
 *
 * Inbound links land here from the Login footer (signed-out) and the account-menu
 * legal row (signed-in). NAV-FIX-1: Back is the NAV-1 header row ("← Back" via router history after an
 * in-app arrival, else "← Home"); the page's own "<- Back" bar is gone. Each navigation lands at the top.
 */
const SUPPORT_EMAIL = "support@lazytopper.com";

const MailLink = () => (
  <a className="lt-legal-mail" href={`mailto:${SUPPORT_EMAIL}`}>
    {SUPPORT_EMAIL}
  </a>
);

const LEGAL_CSS = `
  .lt-legal-page {
    --lt-legal-green: hsl(152, 55%, 45%);
    --lt-legal-green-d: hsl(152, 55%, 35%);
    --lt-legal-green-t: hsl(152, 55%, 95%);
    --lt-legal-green-l: hsl(152, 50%, 80%);
    --lt-legal-navy: hsl(222, 47%, 24%);
    --lt-legal-navy-d: hsl(217, 60%, 11%);
    --lt-legal-ink: hsl(220, 25%, 13%);
    --lt-legal-body: hsl(220, 18%, 27%);
    --lt-legal-muted: hsl(220, 14%, 45%);
    --lt-legal-line: hsl(220, 18%, 89%);
    --lt-legal-page-bg: hsl(220, 25%, 97%);

    min-height: 100vh;
    background: var(--lt-legal-page-bg);
    color: var(--lt-legal-ink);
    font-family: var(--font-body);
  }
  .lt-legal-page * {
    box-sizing: border-box;
  }

  .lt-legal-wrap {
    max-width: 720px;
    margin: 0 auto;
    padding: 24px 20px 60px;
  }

  .lt-legal-tabs {
    display: flex;
    gap: 7px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .lt-legal-tab {
    font: inherit;
    font-size: 12.5px;
    padding: 7px 14px;
    border-radius: 20px;
    border: 1px solid var(--lt-legal-line);
    background: #fff;
    color: var(--lt-legal-muted);
    cursor: pointer;
    text-decoration: none;
    white-space: nowrap;
  }
  .lt-legal-tab:hover {
    color: var(--lt-legal-navy);
  }
  .lt-legal-tab.is-active {
    background: var(--lt-legal-navy);
    color: #fff;
    border-color: var(--lt-legal-navy);
    font-weight: 500;
  }

  .lt-legal-card {
    background: #fff;
    border: 1px solid var(--lt-legal-line);
    border-radius: 16px;
    padding: 28px 30px;
    box-shadow: 0 2px 10px rgba(20, 40, 80, 0.045);
  }
  .lt-legal-eyebrow {
    font-size: 10.5px;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--lt-legal-green-d);
    font-weight: 700;
  }
  .lt-legal-card h1 {
    font-family: var(--font-display);
    font-size: 29px;
    font-weight: 600;
    color: var(--lt-legal-navy-d);
    margin: 6px 0 5px;
    letter-spacing: -0.012em;
  }
  .lt-legal-updated {
    font-size: 12px;
    color: var(--lt-legal-muted);
    padding-bottom: 18px;
    border-bottom: 1px solid var(--lt-legal-line);
    margin-bottom: 20px;
  }
  .lt-legal-card h2 {
    font-family: var(--font-display);
    font-size: 16.5px;
    font-weight: 600;
    color: var(--lt-legal-navy-d);
    margin: 24px 0 7px;
  }
  .lt-legal-card h2:first-of-type {
    margin-top: 0;
  }
  .lt-legal-card p,
  .lt-legal-card li {
    font-size: 14.5px;
    color: var(--lt-legal-body);
    line-height: 1.72;
  }
  .lt-legal-card ul {
    margin: 8px 0 8px 20px;
  }
  .lt-legal-card li {
    margin: 5px 0;
  }

  .lt-legal-mail {
    color: var(--lt-legal-green-d);
    font-weight: 600;
    text-decoration: none;
    border-bottom: 1px solid var(--lt-legal-green-l);
  }
  .lt-legal-mail:hover {
    border-bottom-color: var(--lt-legal-green-d);
  }

  .lt-legal-contact {
    margin-top: 26px;
    background: var(--lt-legal-green-t);
    border: 1px solid var(--lt-legal-green-l);
    border-radius: 12px;
    padding: 15px 17px;
  }
  .lt-legal-contact-title {
    font-family: var(--font-display);
    font-size: 14.5px;
    font-weight: 600;
    color: var(--lt-legal-green-d);
    margin-bottom: 3px;
  }
  .lt-legal-contact p {
    font-size: 13.5px;
    color: hsl(152, 30%, 26%);
    line-height: 1.6;
  }

  .lt-legal-foot {
    max-width: 720px;
    margin: 0 auto;
    padding: 0 20px 40px;
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    font-size: 12px;
    color: var(--lt-legal-muted);
  }
  .lt-legal-foot a {
    color: var(--lt-legal-muted);
    cursor: pointer;
    text-decoration: none;
  }
  .lt-legal-foot a:hover {
    color: var(--lt-legal-navy);
    text-decoration: underline;
  }

  .lt-legal-card.is-notfound {
    text-align: center;
  }

  .lt-legal-gohome {
    margin-top: 16px;
    border: none;
    border-radius: 10px;
    padding: 12px 22px;
    background: var(--lt-legal-green);
    color: #fff;
    font-weight: 700;
    font-size: 0.9rem;
    font-family: inherit;
    cursor: pointer;
  }
  .lt-legal-gohome:hover {
    background: var(--lt-legal-green-d);
  }

  @media (max-width: 640px) {
    .lt-legal-wrap {
      padding: 16px 14px 40px;
    }
    .lt-legal-card {
      padding: 20px 17px;
      border-radius: 14px;
    }
    .lt-legal-card h1 {
      font-size: 23px;
    }
    .lt-legal-card p,
    .lt-legal-card li {
      font-size: 13.5px;
    }
  }
`;

type PageDef = {
  title: string;
  updated: string;
  body: ReactNode;
  contact: ReactNode;
};

/**
 * ⚠ KEYED ON `LegalSlug`, NOT ON `string`, AND THAT IS LOAD-BEARING. `sitemapUrls.ts`
 * advertises one URL per slug in `LEGAL_SLUGS`; this annotation is what makes that
 * safe. A slug listed there with no page here is a MISSING PROPERTY error, and a
 * page here whose key is not listed there is an EXCESS PROPERTY error — so the
 * sitemap cannot advertise a `/legal/<slug>` this component would render as a blank
 * "not found". The two files fail to COMPILE rather than drifting into a soft 404.
 */
const PAGES: Record<LegalSlug, PageDef> = {
  privacy: {
    title: "Privacy Policy",
    updated: "Last updated: October 2026",
    body: (
      <>
        <h2>Information We Collect</h2>
        <p>LazyTopper collects the following information when you create an account:</p>
        <ul>
          <li>Email address or phone number (for authentication)</li>
          <li>Display name (optional)</li>
          <li>Learning progress data (questions attempted, scores, mastery levels)</li>
          <li>Answers you submit for checking or explanation — typed text, or photos of your handwritten working</li>
          <li>Your approximate city, from your internet connection (we never store your IP address or exact location)</li>
        </ul>
        <h2>How We Use Your Data</h2>
        <ul>
          <li>To provide personalized learning recommendations</li>
          <li>To track your study progress and streak</li>
          <li>To generate performance analytics</li>
          <li>To improve our prediction algorithms</li>
        </ul>
        <p>We keep a record of which parts of LazyTopper you use and when (for example, answer checks and practice sessions), to support you and improve the product. It contains no answers or questions, is visible only to the LazyTopper team, is kept for 90 days, and is deleted with your account.</p>
        <p>We use Google Analytics, Google Ads and Meta (Facebook) to understand how LazyTopper is used, to measure our advertising, and to show our ads to people who have visited. They use cookies. We remove private links from the page addresses they receive. When you sign up or pay, we also tell Meta about it, with your email and phone number in hashed (scrambled) form, and tell Google about payments, so we can measure our ads.</p>
        <p>When you arrive from an ad, we keep the ad's click reference with your order so we can measure which ads lead to purchases; it is deleted after 90 days.</p>
        <p>If you give us a WhatsApp number and tick the box beside it, we use it only to send you updates about that pack or pass on WhatsApp, and you can ask us to stop at any time.</p>
        <h2>Data Storage</h2>
        <p>Your data is stored securely using Firebase (Google Cloud Platform). Learning progress is stored locally on your device and optionally synced to the cloud for cross-device access.</p>
        <h2>Answers you submit</h2>
        <p>When you ask LazyTopper to check an answer or explain a topic, that answer (your typed text or the photo of your working) is sent to the AI language model (LLM) provider we use to read and mark it. Copies held by that provider are kept under its own rules, not ours; deleting your LazyTopper account does not reach them, and we cannot delete them for you. Any photos of handwritten answers you uploaded from your phone are deleted when you delete your account.</p>
        <h2>Third-Party Services</h2>
        <p>We use Firebase Authentication (Google) for secure sign-in. Our free answer check is protected by Google reCAPTCHA Enterprise, which sends device and interaction signals to Google to tell students from automated bots; Google's Privacy Policy and Terms of Service apply. We do not sell your data to any third party.</p>
        <h2>Your Rights</h2>
        <p>You can download a copy of your data, or delete your account and all associated data, yourself at any time: open Settings from your profile (avatar) menu and go to Your data. Before anything is deleted, we show you exactly what will be removed and what we cannot delete. Deletion removes your account and sign-in details, every practice, worksheet and mock attempt and the answers you typed, your mistake history, weak areas, progress and streaks, and any photos of handwritten answers you uploaded from your phone. A parent or guardian may also write to us to review, export or delete their child's data.</p>
      </>
    ),
    contact: (
      <p>
        For privacy questions, or if you need help with your data, email <MailLink />
      </p>
    ),
  },
  terms: {
    title: "Terms of Service",
    // LEGAL-ENTITY-1 (L3, owner ruling 2026-10-14): the date and the first paragraph.
    // TRUST-1 (3 Nov 2026): the pack-file stamp wording below changed, so the date moved.
    updated: "Last updated: 3 November 2026",
    body: (
      <>
        <h2>Acceptance of Terms</h2>
        <p>{`By using LazyTopper, you agree to these terms. LazyTopper is a service of ${LEGAL_ENTITY_NAME}, a company registered in India, and is an educational tool for CBSE Class 10 exam preparation.`}</p>
        <h2>Service Description</h2>
        <p>LazyTopper provides AI-powered exam preparation including trend analysis, important questions, mock tests, and AI tutoring based on 10 years of CBSE board exam data.</p>
        <h2>Disclaimer</h2>
        <p>LazyTopper provides data-driven predictions based on historical CBSE patterns. These are not guaranteed exam questions. We do not guarantee any specific exam results or scores.</p>
        <h2>User Accounts</h2>
        <p>You are responsible for maintaining the confidentiality of your account. You must be at least 13 years old to use LazyTopper. If you are under 18, you must have your parent or guardian's permission to use LazyTopper. By creating an account, you confirm that you have it.</p>
        <h2>Passes, Packs &amp; Payment</h2>
        <p>Free tier features are available without payment. Premium features require a pass at the listed prices. Passes are one-time payments and do not renew automatically.</p>
        <p>PDF packs are one-time purchases of downloadable PDFs for your own personal study. Each file is stamped with your name, or your email or masked phone number, and must not be shared or resold.</p>
        <h2>Intellectual Property</h2>
        <p>All content, including prediction algorithms, question banks, and AI-generated explanations, is the property of LazyTopper.</p>
      </>
    ),
    contact: (
      <p>
        For questions about these terms, email <MailLink />
      </p>
    ),
  },
  refund: {
    // PRICING-TB-1 · OR-P4 (owner, 2026-09-26): a no-refund policy, word for word.
    // OR-P6 (owner, 2026-09-26): "Monthly Plan" became "Month Pass" — one-time, no
    // auto-renew — with the owner's text word for word.
    // "How to Contact Us" is the page's shared contact block below — its email
    // text is unchanged.
    title: "Cancellation Policy",
    // TRUST-1 (3 Nov 2026): Board Pass naming; the Month Pass is described for earlier buyers only.
    updated: "Last updated: 21 November 2026",
    body: (
      <>
        <h2>All payments are final</h2>
        <p>All payments are final. LazyTopper does not give refunds. Please use the free trial to decide before you pay.</p>
        <h2>Free Trial</h2>
        <p>LazyTopper offers a 3-day free trial of Premium features. No payment is required during the trial.</p>
        <h2>Month Pass</h2>
        <p>A Month Pass bought before 1 Nov 2026 gives you Premium for one month from the day you paid. It does not renew automatically. No refund.</p>
        <h2>Board Pass</h2>
        <p>A one-time payment covering Premium, valid till 28 Feb 2027. No refund.</p>
        <h2>Test Series Pack</h2>
        <p>A one-time payment for the Pre-Boards Test Series (180 tests), valid till 28 Feb 2027. No refund.</p>
        <h2>Test Series to Board Pass upgrade</h2>
        <p>If you own the Test Series Pack and upgrade to the Board Pass, you pay only the difference shown at checkout. The upgrade is also final, and neither payment is refunded.</p>
        <h2>PDF Packs</h2>
        <p>A PDF pack is a digital download. The files are available to you straight away. No refund. If a file will not download or open, email <MailLink /> or WhatsApp us on <a className="lt-legal-mail" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">{WHATSAPP_DISPLAY_NUMBER}</a> and we will fix it or send it to you.</p>
        <p>Packs bought before 5 November 2026: if you buy the Board Pass within 7 days of buying such a pack, that pack's price is taken off the Board Pass. Packs bought from 5 November 2026 are separate purchases and do not change the Board Pass price.</p>
        <h2>CBQ Packs</h2>
        <p>A CBQ Pack is a digital download, like a PDF pack. The files are available to you straight away. No refund. If a file will not download or open, email <MailLink /> or WhatsApp us on <a className="lt-legal-mail" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">{WHATSAPP_DISPLAY_NUMBER}</a> and we will fix it or send it to you.</p>
        <h2>Billing Errors</h2>
        <p>Charged twice or charged the wrong amount? Email <MailLink /> with your payment ID and we will sort it out.</p>
      </>
    ),
    contact: (
      <p>
        For questions about a payment, email <MailLink />
      </p>
    ),
  },
};

/**
 * RE-EXPORTED so a consumer that thinks of these slugs as "the legal page's own
 * table" can import them from the page. `sitemapUrls.ts` deliberately imports the
 * LEAF module (`./legalSlugs`) instead: this file is `.tsx`, and the sitemap
 * generator runs on node under a config with no `jsx` set — see the header of
 * `legalSlugs.ts` for the two ways that fails and why neither is caught by
 * `tsc -p tsconfig.app.json`.
 */
export { LEGAL_SLUGS } from "./legalSlugs";

const TABS: { slug: LegalSlug; label: string }[] = [
  { slug: "privacy", label: "Privacy Policy" },
  { slug: "terms", label: "Terms of Service" },
  { slug: "refund", label: "Cancellation Policy" },
];

const LegalPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  // ⚠ `:slug` IS ARBITRARY USER INPUT, so it is narrowed against the ruled list
  // before indexing rather than cast. `PAGES` is keyed on `LegalSlug`; a bare
  // `PAGES[slug]` would need an assertion that lies about the runtime, and an
  // unknown slug must reach the honest not-found body below, not `undefined`
  // dereferenced later.
  const page = LEGAL_SLUGS.includes(slug as LegalSlug)
    ? PAGES[slug as LegalSlug]
    : undefined;

  // Land at the top of whichever policy was opened (never mid-document), and
  // reset when switching tabs.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!page) {
    return (
      <div className="lt-legal-page">
        <style>{LEGAL_CSS}</style>
        <div className="lt-legal-wrap">
          <div className="lt-legal-card is-notfound">
            <div className="lt-legal-eyebrow">Legal</div>
            <h1>Page not found</h1>
            <p>The policy you are looking for is not available.</p>
            <button type="button" className="lt-legal-gohome" onClick={() => navigate("/")}>
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lt-legal-page">
      <style>{LEGAL_CSS}</style>
      <div className="lt-legal-wrap">
        <ParentReturnLink />
        <nav className="lt-legal-tabs" aria-label="Policies">
          {TABS.map((tab) => (
            <Link
              key={tab.slug}
              to={`/legal/${tab.slug}`}
              className={`lt-legal-tab${tab.slug === slug ? " is-active" : ""}`}
              aria-current={tab.slug === slug ? "page" : undefined}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="lt-legal-card">
          <div className="lt-legal-eyebrow">Legal</div>
          <h1>{page.title}</h1>
          <div className="lt-legal-updated">{page.updated}</div>
          {page.body}
          <div className="lt-legal-contact">
            <div className="lt-legal-contact-title">Contact us</div>
            {/* LEGAL-ENTITY-1 (L2) — on every legal page, above the per-page contact line. */}
            <p data-testid="legal-operator">{`LazyTopper is operated by ${LEGAL_ENTITY_NAME}.`}</p>
            {page.contact}
            {/* WA-CONTACT-1 (§4) — the founder's WhatsApp, for doubts, questions, suggestions. */}
            <p data-testid="legal-whatsapp">
              {"For doubts, questions or suggestions, WhatsApp "}
              <a className="lt-legal-mail" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                {WHATSAPP_DISPLAY_NUMBER}
              </a>
            </p>
          </div>
        </div>
      </div>

      <div className="lt-legal-foot">
        <span>{`© 2026 ${LEGAL_ENTITY_NAME}`}</span>
        {TABS.filter((tab) => tab.slug !== slug).map((tab) => (
          <Link key={tab.slug} to={`/legal/${tab.slug}`}>
            {tab.label}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default LegalPage;
