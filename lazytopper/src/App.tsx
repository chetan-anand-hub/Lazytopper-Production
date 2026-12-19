import type React from "react";
import { Routes, Route, Link, useLocation, useNavigate, Navigate, useParams } from "react-router-dom";
import Login from "./pages/Login";
import { isSafeInternalPath } from "./utils/safeInternalPath";
import SignUpPage from "./pages/SignUpPage";
import Welcome from "./pages/Welcome";

// Import the new Vibe toggle and command palette components.

import { CommandPalette } from './ui/components/CommandPalette';
import { useState, useEffect, Suspense, createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef } from "react"; import { lazyWithRetry as lazy } from "./lib/lazyWithRetry";
import { useVibeMode } from './context/vibeModeContext';
import { parseCommandIntent } from "./services/commandIntent";
import { normalizeTopicKey } from "./utils/topicResolver";
import { RequireAuth, RequirePremium } from "./components/auth/RequireAuth";
import { PracticeLimitGate } from "./components/auth/PracticeLimitGate";
import { MockViewGate } from "./components/auth/MockViewGate";
import RouteCanonical from "./components/seo/RouteCanonical";
import { TrialBanner } from "./components/ux/TrialBanner";
import { useAuth } from "./context/AuthContext";
import { useHoldsBoardPass } from "./lib/nav/boardPass";
import { trackNavPricingTap } from "./analytics/analytics";
import { afterNextPaint } from "./lib/afterNextPaint";
import { prefetchBottomNavPage } from "./lib/nav/bottomNavPrefetch";
import { useSubscription } from "./hooks/useSubscription";
import { ErrorBoundary, SectionErrorBoundary } from "./components/ErrorBoundary";
import { initPaceProfileFromExamDate } from "./services/paceProfileService";
import { startTracking, stopTracking, isFocusTrackingEnabled } from "./services/focusTracker";
import { useIsDesktop } from "./hooks/useIsDesktop";
import { DesktopShell } from "./components/desktop/DesktopShell";
import MobileShell from "./components/mobile/MobileShell";
// NAV-1 — "← <parent>" + Home on every non-Home page (one route→parent map in lib/nav/routeParents.ts).
import RouteNav from "./components/nav/RouteNav";

// Desktop Phase 1 — locked desktop baseline Home (rendered inside DesktopShell)
const DesktopHome = lazy(() => import("./pages/desktop/DesktopHome"));
// Desktop Phase 2 — locked Practice hub surface. PR #73 repair keeps this
// same scope-builder experience available at mobile width too.
const DesktopPracticePage = lazy(() => import("./pages/desktop/DesktopPracticePage"));

// SEVER PR (fix/sever-obsolete-surfaces, 2026-06-08): the lazy imports for the
// retired/deferred surfaces (Dashboard, TrendsPage, PredictivePapers, StudyPlan,
// DailyMix, DailyMission, WeeklyWrapped, ParentDashboard, Methodology, NightBefore,
// RevisionCalendar, MiniMock, ParentAccess, WeeklyDigest, Settings) were removed
// alongside their <Route> entries below — the route was the only inbound edge.
// The page files remain on disk (marked LEGACY-RETIRED / DEFERRED-REVIVE) for the
// Phase-2 clean-branch pass. MockPaper is KEPT routed but is now unreachable (its
// only entry was the deferred PredictivePapers) — flagged in the sever report.
const MockPaper = lazy(() => import("./pages/MockPaper"));
const HighlyProbableQuestions = lazy(() => import("./pages/HighlyProbableQuestions"));
// Learn-Flow rebuild PR-B: the legacy mobile Topic Hub components
// (pages/TopicHub.tsx premium lesson flow + pages/app/TopicHub.tsx bare entry) are
// no longer routed — DesktopTopicHubPage (the responsive concept-spine) renders at
// every width. The files remain for now; they are deleted in PR-F per the rebuild
// sequence. (Imports removed here so tsc noUnusedLocals stays green.)
// PR-E1 item 4 / PR-G-deletion-pending: MockBuilder is UN-ROUTED from the live
// product (MI now serves its purpose; the page is a display-only stub). The file
// is KEPT on disk — PR-G deletes the legacy set. Its lazy import is removed so the
// bundle no longer pulls it and tsc noUnusedLocals stays green. The /mock-builder
// routes below now redirect to the Practice hub.
const PracticePage = lazy(() => import("./pages/PracticePage"));
const WeakAreaPracticePage = lazy(() => import("./pages/WeakAreaPracticePage"));
const ChapterTestPage = lazy(() => import("./pages/ChapterTestPage"));
const FullMockPage = lazy(() => import("./pages/FullMockPage"));
const ExamSimulationPage = lazy(() => import("./pages/ExamSimulationPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const TeacherDashboardPage = lazy(() => import("./pages/TeacherDashboardPage"));
import { captureIncomingReferral } from "./services/referralService";
import { BRAND_MARK_SRC } from "./config/brandMark";
const PricingPage = lazy(() => import("./pages/PricingPage"));
const PacksPage = lazy(() => import("./pages/PacksPage"));
// PRICING-PAGES-1 (owner, 11 Nov 2026) - the dedicated Board Pass and CBQ Packs pages.
const BoardPassPage = lazy(() => import("./pages/BoardPassPage"));
// TEST-SERIES-1 — the public /test-series page (owner-approved App.tsx scope: this route only).
const TestSeriesPage = lazy(() => import("./pages/TestSeriesPage"));
const CbqPacksPage = lazy(() => import("./pages/CbqPacksPage"));
const Cbse2027Page = lazy(() => import("./pages/Cbse2027Page"));
const CheckYourAnswerPage = lazy(() => import("./pages/CheckYourAnswerPage"));
// SEO-PAGES-1 - three public search-landing pages (mock test, question bank, marking scheme).
const MockTestClass10Page = lazy(() => import("./pages/MockTestClass10Page"));
const CrashCourse2027Page = lazy(() => import("./pages/CrashCourse2027Page"));
const QuestionBankClass10Page = lazy(() => import("./pages/QuestionBankClass10Page"));
const SamplePaperClass10Page = lazy(() => import("./pages/SamplePaperClass10Page"));
const FreeStudyMaterialClass10Page = lazy(() => import("./pages/FreeStudyMaterialClass10Page")); // FREE-DL-1
const MarkingSchemeClass10Page = lazy(() => import("./pages/MarkingSchemeClass10Page"));
const ForParentsPage = lazy(() => import("./pages/ForParentsPage"));
// CBQ-SEO-1 — the public CBQ hub and per-chapter pages.
const CbqHubPage = lazy(() => import("./pages/cbq/CbqHubPage"));
const CbqChapterPage = lazy(() => import("./pages/cbq/CbqChapterPage"));
const DailyQuestionHubPage = lazy(() => import("./pages/dailyQuestion/DailyQuestionHubPage"));
const DailyQuestionPage = lazy(() => import("./pages/dailyQuestion/DailyQuestionPage"));
const FreeMcqHubPage = lazy(() => import("./pages/freeMcq/FreeMcqHubPage"));
const FreeMcqChapterPage = lazy(() => import("./pages/freeMcq/FreeMcqChapterPage"));
// WA-CONTACT-1 — the /contact page and the floating WhatsApp button (decides its own routes).
const ContactPage = lazy(() => import("./pages/ContactPage"));
const InvoiceDetailsPage = lazy(() => import("./pages/InvoiceDetailsPage")); // GST-INVOICE-BACKDATE-1: the signed-out state form
// Mounted outside the ErrorBoundary, so a chunk that never loads renders nothing, never an error.
const WhatsAppFab = lazy(() => import("./components/contact/WhatsAppFab").catch(() => ({ default: () => null })));
const NcertBooksPage = lazy(() => import("./pages/NcertBooksPage"));
const SolutionsPage = lazy(() => import("./pages/SolutionsPage"));
const FunnelPage = lazy(() => import("./pages/FunnelPage"));
const VisualAuditPage = lazy(() => import("./pages/VisualAuditPage"));
const CacheStatsPage = lazy(() => import("./pages/CacheStatsPage"));
const DifficultyBreakdownPage = lazy(() => import("./pages/DifficultyBreakdownPage"));
const QuestionReportsPage = lazy(() => import("./pages/QuestionReportsPage"));
const StudentsAdminPage = lazy(() => import("./pages/admin/StudentsAdminPage"));

// Mobile baseline pages (#437 — real implementations)
const Intent            = lazy(() => import("./pages/app/Intent"));
const WorksheetReady    = lazy(() => import("./pages/app/WorksheetReady"));
const MobileHome        = lazy(() => import("./pages/app/MobileHome"));
// LANDING-MERGE-1 — MobileWelcome is retired. `Welcome` (statically imported
// above) is now the ONE landing at every width; the width branch that used to
// choose between them is gone from the /welcome route below.

// Mobile baseline pages (#438 — broken destination repair)

// Exam Trends — ONE responsive ranked-list component (Option-B convergence).
// Replaces BOTH retired twins (the old desktop card grid + the old mobile tier
// list). It mounts inside DesktopShell at desktop width (isDesktopShellRoute)
// and reflows fluidly to mobile — no breakpoint file swap for this route.
const ExamTrendsRanked = lazy(() => import("./pages/ExamTrendsRanked"));
const DesktopTopicHubPage = lazy(() => import("./pages/desktop/DesktopTopicHubPage"));
const DesktopNotesPage = lazy(() => import("./pages/desktop/DesktopNotesPage"));
const DesktopCheckImprovePage = lazy(() => import("./pages/desktop/DesktopCheckImprovePage"));
// QR answer handoff — the phone half. Public + bare full-screen ("/u" is in
// BARE_FULLSCREEN_PREFIXES): the student scans a QR shown on their laptop, sends
// one photo of their written answer, and it lands in the desktop session. No login
// on the phone by design — the one-time token is the capability.
const QrAnswerUploadPage = lazy(() => import("./pages/QrAnswerUploadPage"));
import { readDeviceClass, useClass12Home } from "./services/studentClass"; // C12-SIGNUP-FLOW-1
const Class12App = lazy(() => import("./classes/class12/Class12App")); import { isClass12Route } from "./lib/nav/class12Route"; import { class12BottomTabs } from "./lib/nav/class12Nav"; // C12-SURFACE S1: every /class-12 page
// PR-E2a — ONE responsive worksheet generator (replaces the desktop + mobile
// twins DesktopWorksheetsPage + app/Worksheets). Renders at every width; App
// wraps it in DesktopShell at desktop width (isDesktopShellRoute) and the global
// mobile BottomNav handles mobile nav — same convention as ExamTrendsRanked.
// The retired twins remain on disk for PR-G deletion (imports removed so tsc
// noUnusedLocals stays green).
const WorksheetGenerator = lazy(() => import("./components/worksheet/WorksheetGenerator"));
// Me / Progress — ONE responsive surface at every width. The DesktopMePage /
// MobileMePage twins were DELETED in the convergence; layout is driven by
// useIsDesktop() inside the page.
const MeProgressPage = lazy(() => import("./pages/MeProgressPage"));

// Tutor surface (Stage 1) — the fresh /tutor route (D-TUT-12): a NEW engine, not the
// old mentor/TeachFlow. Bare full-screen (see BARE_FULLSCREEN_PREFIXES), premium-gated;
// internally responsive (chat panel + explanation-panel scaffold, split/overlay at 1024px).
const TutorPage         = lazy(() => import("./pages/tutor/TutorPage"));

function RouteFallback() {
  return (
    <div style={{ minHeight: "50vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{
        background: "var(--bg-card)", backdropFilter: "blur(16px)",
        border: "1px solid var(--bg-card-border)", borderRadius: 16, padding: 24,
      }}>
        <h3 style={{ fontFamily: "'Fraunces', 'Fraunces Fallback', Georgia, serif", fontWeight: 700, fontSize: 16, color: "var(--text)" }}>Loading...</h3>
      </div>
    </div>
  );
}

/**
 * SEO-5 PR-2 (D3) — THE FIRST ROUTE NEVER SWAPS VISIBLE CONTENT FOR "Loading...".
 *
 * ★ THE DEFECT. Every advertised page is served prerendered: the HTML already holds the
 * page. `main.tsx` mounts with `createRoot` (no hydration), whose first commit replaces that
 * HTML with React's tree — and React's tree for a lazy route is, until the route's chunk
 * arrives, `RouteFallback`: a "Loading..." card. Measured on Notes: 3.1 s (Slow 4G) and
 * 10.3 s (3G) of "Loading..." where the page had already been readable.
 *
 * ★ THE FIX, AND WHY IT IS THE ROUTE'S MARKUP AND NOT THE WHOLE PAGE'S. The chrome around a
 * route (header, DesktopShell, MobileSelfChrome, BottomNav) is rendered by React OUTSIDE this
 * boundary, so it is correct from React's first commit. Only the region INSIDE the boundary is
 * missing, so the fallback renders exactly that region, as it was prerendered. The region is
 * delimited by two `<template data-lt-route>` marks every route boundary renders (start, end);
 * the capture serializes them with the DOM, and `main.tsx` cuts out what lies between them
 * (`extractPrerenderedRoute`) before `createRoot` discards it.
 *
 *   - FIRST route only: the start mark's effect (it runs only when the boundary COMMITS its
 *     real content) clears the markup, so every later navigation suspends to today's
 *     `RouteFallback`, unchanged.
 *   - Same path only: if the first route redirected (a signed-in student on `/` is sent to
 *     `/browse`), the markup is not for this page and `RouteFallback` is shown, as today.
 *   - No markup (a non-prerendered route, the clean `__shell.html`): `RouteFallback`, as today.
 *
 * `<template>` renders nothing and takes no layout. The markup is inserted as plain DOM after
 * an anchor — not inside a wrapper element, which would change the page's box structure for
 * the length of the fallback — and removed when the fallback unmounts.
 */
export interface PrerenderedRoute {
  /** The router path the markup was served for (`window.location.pathname` minus the basename). */
  path: string;
  /** The route region's prerendered markup: everything between the start and end marks. */
  html: string;
}

/** The attribute on the two marks every route boundary renders. */
export const ROUTE_MARK_ATTR = "data-lt-route";

/**
 * The prerendered region of the FIRST route boundary under `container` — the nodes strictly
 * between its start mark and the last end mark among the same siblings — or null when there
 * is none (no prerendered markup, an empty region, or marks that do not pair up).
 */
export function extractPrerenderedRoute(container: Element | null, path: string): PrerenderedRoute | null {
  if (!container) return null;
  const start = container.querySelector(`template[${ROUTE_MARK_ATTR}="start"]`);
  const parent = start?.parentNode;
  if (!start || !parent) return null;
  let end: Node | null = null;
  for (let node = start.nextSibling; node; node = node.nextSibling) {
    if (node instanceof Element && node.tagName === "TEMPLATE" && node.getAttribute(ROUTE_MARK_ATTR) === "end") end = node;
  }
  if (!end) return null;
  const holder = document.createElement("div");
  for (let node = start.nextSibling; node && node !== end; node = node.nextSibling) {
    holder.appendChild(node.cloneNode(true));
  }
  const html = holder.innerHTML;
  return html.trim() === "" ? null : { path, html };
}

interface PrerenderedRouteState {
  route: PrerenderedRoute | null;
  markReady: () => void;
}

const PrerenderedRouteContext = createContext<PrerenderedRouteState>({ route: null, markReady: () => {} });

/** The two marks around a route's content. The start mark ends the first-route markup's life. */
function RouteBoundaryMark({ edge }: { edge: "start" | "end" }) {
  const { markReady } = useContext(PrerenderedRouteContext);
  useEffect(() => {
    if (edge === "start") markReady();
  }, [edge, markReady]);
  return <template data-lt-route={edge} />;
}

/** The prerendered region, inserted after an anchor before the browser paints, removed on unmount. */
function PrerenderedRouteBody({ html }: { html: string }) {
  const anchor = useRef<HTMLTemplateElement>(null);
  useLayoutEffect(() => {
    const at = anchor.current;
    if (!at || !at.parentNode) return undefined;
    const parsed = document.createElement("template");
    parsed.innerHTML = html;
    const nodes = Array.from(parsed.content.childNodes);
    at.after(...nodes);
    return () => {
      for (const node of nodes) node.parentNode?.removeChild(node);
    };
  }, [html]);
  return <template data-lt-route="prerendered" ref={anchor} />;
}

function RouteSuspenseFallback() {
  const { route } = useContext(PrerenderedRouteContext);
  const { pathname } = useLocation();
  if (route && route.path === pathname) return <PrerenderedRouteBody html={route.html} />;
  return <RouteFallback />;
}

function withRouteSuspense(node: React.ReactNode) {
  return (
    <Suspense fallback={<RouteSuspenseFallback />}>
      <RouteBoundaryMark edge="start" />
      {node}
      <RouteBoundaryMark edge="end" />
    </Suspense>
  );
}

function MentorRedirect() {
  const { grade, subject } = useParams<{ grade: string; subject: string }>();
  return <Navigate to={`/topic-hub/${grade || "10"}/${subject || "Maths"}`} replace />;
}

function TopicMockRedirect() {
  const { grade, subject, topicKey } = useParams<{ grade: string; subject: string; topicKey: string }>();
  const location = useLocation();
  const search = location.search || "";
  return <Navigate to={`/chapter-test/${grade || "10"}/${subject || "Maths"}/${topicKey || ""}${search}`} replace />;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  // SEVER PR: catch-all "*" no longer drops signed-in students onto the retired
  // old Dashboard. Send them to "/" — RootEntry then branches by viewport to the
  // live home (desktop DesktopHome / mobile MobileHome via /browse).
  if (user) return <Navigate to="/" replace />;
  return <Navigate to="/welcome" replace />;
}

function RootEntry() {
  const { user, loading } = useAuth();
  const isDesktop = useIsDesktop();
  const c12 = useClass12Home(!loading && user ? user.uid : null); // C12-SIGNUP-FLOW-1

  // Signed-in (auth resolved): the student's home, exactly as before.
  if (!loading && user) {
    // C12-SIGNUP-FLOW-1 (owner, 19 Dec 2026) - a Class 12 student's home is Class 12 (Test Series + Exam Trends), never Class 10's.
    if (c12.home) return <Navigate to={c12.home} replace />;
    if (c12.pending) return null;
    // SEVER PR: mobile "/" for a signed-in student is the live MobileHome at
    // /browse — NOT the retired old Dashboard. (Was the two-contradictory-homes
    // bug: this landed on /dashboard while the BottomNav Home tab went to /browse.)
    if (!isDesktop) return <Navigate to="/browse" replace />;
    return withRouteSuspense(<DesktopHome />);
  }

  // ROOTENTRY-1 — the landing, at EVERY width, both while auth is loading and
  // once it resolves signed-out. This used to `return null` while loading, which
  // unmounted the prerendered landing served at /app/ (a blank flash of ~1.5 s on
  // a slow phone), then sent mobile to /welcome, re-rendering the landing on a
  // second route. ONE return for both states is load-bearing: the element is
  // identical, so React keeps the same Welcome instance when auth resolves
  // signed-out — no remount. /welcome remains a route of its own.
  return withRouteSuspense(<Welcome />);
}

/**
 * isMobileSelfChromedRoute — true on routes whose mobile page owns its OWN top
 * header, so the global public navbar must NOT also render at mobile width
 * (otherwise two bars stack — the double-bar issue). Gated on `!isDesktop`, so
 * desktop chrome on these routes is unchanged.
 *
 * Members:
 *   • `/browse`  — MobileHome draws its own locked-design brand bar.
 *   • `/welcome` — the public landing, which draws its own brand bar (also
 *                  suppressed via `isPublicLandingRoute`; kept here defensively
 *                  to document intent). LANDING-MERGE-1: this used to name
 *                  MobileWelcome, which no longer exists — one responsive
 *                  `Welcome` now serves this route at every width.
 *   • `/me`      — the converged MeProgressPage gets ONE clean header from the
 *                  route-layer <MobileSelfChrome> (MobileShell)
 *                  matching the desktop treatment; the old thin LT brand bar is
 *                  retired on this surface. (The mobile BottomNav is unaffected —
 *                  it is gated separately in BottomNav and is preserved.)
 *   • `/check-improve`, `/intent`, `/practice/worksheets/ready`
 *                — MobileShell surfaces that now carry the app-wide account
 *                  avatar-dropdown in their own header, so the old global brand
 *                  bar must not stack above it (same one-header treatment as /me).
 *   • `/exam-trends`, `/practice-hub`
 *                — C&I PR-2 item E ([FU-MOBILE-OLD-HEADER-TRENDS-PRACTICE]): these
 *                  two still showed the OLD global brand bar at mobile width (owner
 *                  live-verify after #410). Their responsive pages now render a
 *                  `!isDesktop` MobileShell header with the same avatar-dropdown, so
 *                  they join the one-header treatment. Desktop chrome is unchanged
 *                  (both remain DesktopShell routes at >=1024px).
 *   • `/practice/worksheets`, `/topic-hub`(+ deep variants),
 *     `/highly-probable`(+ deep variants), `/practice/:grade/:subject`
 *                — final mobile-parity sweep ([FU-MOBILE-OLD-HEADER-STRAGGLERS]):
 *                  the four live desktop-shell families that still fell through to
 *                  the old global brand bar at mobile width. Their matchers MIRROR
 *                  isDesktopShellRoute so the desktop-shell and mobile one-header
 *                  treatments stay in lockstep. The header itself is applied at the
 *                  route layer by <MobileSelfChrome> (below) — around the route
 *                  gates, so premium-upsell / daily-limit blocked states carry the
 *                  same header instead of rendering headerless.
 *
 * Exported as a pure predicate for unit testing.
 */
export function isMobileSelfChromedRoute(pathname: string, isDesktop: boolean): boolean {
  if (isDesktop) return false;
  if (
    pathname === "/browse" ||
    pathname === "/welcome" ||
    pathname === "/me" ||
    pathname === "/check-improve" ||
    pathname === "/intent" ||
    pathname === "/practice/worksheets/ready" ||
    pathname === "/exam-trends" ||
    pathname === "/practice-hub" ||
    // CBSE-PAGE-1 — mirrors isDesktopShellRoute, as this matcher is documented to.
    // Without it the page would fall through to the OLD global brand bar at mobile
    // width, which is exactly the straggler defect the sweep above closed.
    pathname === "/cbse/class-10" ||
    // NCERT-BOOKS-1b — mirrors isDesktopShellRoute, the same as CBSE-PAGE-1.
    pathname === "/ncert-class-10" ||
    // SOLUTIONS-1 — mirrors isDesktopShellRoute (the solutions route family).
    pathname.startsWith("/ncert-solutions/") ||
    pathname.startsWith("/ncert-exemplar/")
  ) {
    return true;
  }
  // Final mobile-parity sweep — matchers mirror isDesktopShellRoute exactly.
  if (pathname === "/practice/worksheets") return true;
  if (isClass12Route(pathname)) return true; // C12 parity: Class 12 pages draw the shared MobileShell header
  if (pathname === "/topic-hub" || pathname.startsWith("/topic-hub/")) return true;
  if (pathname.startsWith("/notes/")) return true;
  if (pathname === "/highly-probable" || pathname.startsWith("/highly-probable/")) return true;
  if (/^\/practice\/(?!worksheets\/)[^\/]+\/[^\/]+$/.test(pathname)) return true;
  return false;
}

/**
 * MobileSelfChrome — route-level mobile one-header wrapper (final mobile-parity
 * sweep, [FU-MOBILE-OLD-HEADER-STRAGGLERS]). At mobile width (<1024px) it wraps
 * the route element in the shared MobileShell sticky header, which carries the
 * app-wide account avatar-dropdown (the #410 `utils/accountStatus.ts` dropdown:
 * status / manage-subscription / log-out) — REUSED, never forked. At desktop
 * width it renders children unchanged: these routes are DesktopShell routes
 * (isDesktopShellRoute), so desktop chrome stays byte-identical.
 *
 * Applied AROUND the route gates (RequirePremium / PracticeLimitGate) on
 * purpose: with the old global brand bar suppressed (isMobileSelfChromedRoute),
 * the gates' blocked states (premium upsell, daily-limit reached, loading)
 * would otherwise render headerless at mobile width. The mobile BottomNav is
 * unaffected — it is gated separately in BottomNav and is preserved.
 */
function MobileSelfChrome({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const isDesktop = useIsDesktop();
  if (isDesktop) return <>{children}</>;
  return (
    <MobileShell title={title} subtitle={subtitle} showNav>
      {children}
    </MobileShell>
  );
}

/**
 * isBareFullScreenRoute — routes that render as a BARE, distraction-free full-screen
 * surface at BOTH desktop and mobile width: NO global chrome at all — no legacy dark
 * header, no DesktopShell, no mobile BottomNav. The Chapter Test owns its whole viewport
 * (its own back button + minimal test bar), so a student sits the test with no app chrome
 * around it. Width-agnostic on purpose — the surface reflows itself.
 *
 * A prefix list so Full Mock (`/full-mock`) can join later with one entry. Exported as a
 * pure predicate for unit testing.
 */
const BARE_FULLSCREEN_PREFIXES = ["/chapter-test", "/full-mock", "/tutor", "/u", "/r"] as const;
export function isBareFullScreenRoute(pathname: string): boolean {
  return BARE_FULLSCREEN_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

/**
 * BottomNav — mobile tab bar: Home / Exam Trends / Practice / Check / Pricing (or Me, for a Board Pass holder).
 *
 * Recoloured to the app's light grammar (PR D): white surface, soft border,
 * green active / muted-slate inactive — replacing the old near-black band and
 * 3-tab set so the mobile chrome matches the desktop sidebar and the locked
 * mobile-Home design. Five tabs mirror the desktop sidebar destinations.
 *
 * DURABLE RULE (SEVER PR 2026-06-08): the mobile nav targets DERIVE FROM / MUST
 * MATCH the desktop nav set (components/desktop/DesktopShell.tsx NAV_ITEMS:
 * Home / Exam Trends / Practice / Answer Checker / Me). They must NOT diverge
 * again — divergence is what created the two-contradictory-homes bug (mobile "/"
 * landed on the old Dashboard while the Home tab went to /browse). Home is the
 * only intentional split: desktop "/" (DesktopHome) vs mobile "/browse"
 * (MobileHome). If you add/rename a desktop nav destination, update BOTH.
 *
 * NAV-PRICING-1 (owner, 5 Nov 2026: "I want visitors to have direct access to the pricing page") —
 * the second DELIBERATE, OWNER-APPROVED divergence: the 5th slot is "Pricing" (/pricing?source=bottom-nav)
 * for everyone who does not hold the Board Pass (signed out, Basic, trial, month pass) and "Me" for a
 * Board Pass holder (lib/nav/boardPass.ts). The desktop sidebar keeps "Me / Progress" for EVERYONE and
 * gains "Pricing" (after Answer Checker) for non-holders. On the phone, Me / Progress stays one tap
 * away as the first row of the avatar menu (MobileAccountMenu). Do not "fix" this back to a match.
 *
 * Visibility rules:
 *   Hidden on desktop (>=1024px), on /welcome, /pricing, and any /intent* path, and
 *   (signed-out only) on /packs and /cbq-class-10*.
 *   Shown on all other mobile routes.
 *
 * Active state covers the canonical routes plus their legacy aliases so the nav
 * stays coherent when users visit old deep-links.
 *
 * Exported for unit testing (the 5-tab/route/colour contract); App still renders
 * it internally — the export adds no runtime behaviour.
 */
/**
 * BUY-FOCUS-1 — signed-out BUY landing pages (/packs, /cbq-class-10 + chapter pages). The
 * bottom tab bar there only gives an ad visitor ways to wander off the page they came to
 * buy from, so it is hidden for signed-out visitors (signed-in users keep it). /pricing is
 * already hidden for everyone by the main gate. Exported for unit testing.
 */
export function isSignedOutBuyRoute(path: string): boolean {
  return (
    path === "/packs" ||
    path.startsWith("/packs/") ||
    // PRICING-PAGES-1: the two dedicated sales pages are signed-out buy landings too.
    path === "/board-pass" ||
    path === "/cbq-packs" ||
    path === "/cbq-class-10" ||
    path.startsWith("/cbq-class-10/")
  );
}

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const { user } = useAuth();
  // NAV-PRICING-1 — above every early return (hook order). False when signed out / not yet hydrated.
  const holdsBoardPass = useHoldsBoardPass();
  // SPEED-NAV-1 — the destination of the tab just pressed, painted active at once (see `go` below).
  // Above every early return (hook order). It is a HIGHLIGHT, never a lock: only a repeat tap on
  // the same tab is ignored. It clears when a navigation commits, on Back/Forward (popstate: a
  // Back to the location the bar already saw commits no new key), and after PRESS_HOLD_MS at most.
  const [pressedTab, setPressedTab] = useState<string | null>(null);
  const pendingNavRef = useRef<(() => void) | null>(null); // cancel() of the deferred push
  const pressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPushRef = useRef<string | null>(null);
  useEffect(() => {
    // A location change that is not the commit of this bar's own last push (Back, another link)
    // overtakes a push still waiting for its frame.
    if (pendingNavRef.current && location.pathname + location.search !== lastPushRef.current) {
      pendingNavRef.current();
      pendingNavRef.current = null;
    }
    if (!pendingNavRef.current) setPressedTab(null);
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps -- runs per committed location
  useEffect(() => {
    const onPop = () => setPressedTab(null);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      pendingNavRef.current?.(); // a deferred push never outlives the bar
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    };
  }, []);

  const current = location.pathname;

  // ── Visibility gate ────────────────────────────────────────────────
  // BottomNav is a mobile-only tab bar. At desktop width (>=1024px) the
  // app exposes navigation via the top navbar (public routes such as
  // "/" and "/welcome") or via the DesktopShell sidebar (shell-eligible
  // cockpit routes). The mobile BottomNav must never render on desktop,
  // regardless of route or auth state — including the public Welcome
  // landing rendered by RootEntry at "/" for signed-out desktop users.
  if (isDesktop) {
    return null;
  }

  if (
    current === "/" ||
    current === "/welcome" ||
    current === "/pricing" ||
    current.startsWith("/intent") ||
    isBareFullScreenRoute(current) || // Chapter Test is bare full-screen — no bottom nav either.
    (!user && isSignedOutBuyRoute(current)) // BUY-FOCUS-1 (also while auth is loading: no flash).
  ) {
    return null;
  }

  // SPEED-NAV-1 (8 Nov 2026) — a tab tap used to navigate INSIDE the tap, so the frame after it
  // waited for the destination route to load and render (lab, 4x CPU, 360 px: Check ~1400 ms,
  // Pricing ~600 ms with no visible change). Now the pressed tab turns active in the tap's own
  // frame, the page's chunk starts loading (pointerdown, below), and the push runs one frame later.
  // - A repeat tap on the SAME tab is ignored (no double push).
  // - A tap on a DIFFERENT tab takes over: the pending push is cancelled and the new tab navigates
  //   (as before this change, the last tab tapped wins).
  // - A push whose moment passed is dropped: if the browser's location (href + history key) moved
  //   between the tap and the push (Back, another link), it is stale. BrowserRouter commits in a
  //   transition, so the router's own location can lag; the browser's cannot.
  const PRESS_HOLD_MS = 8000;
  const browserLocation = () => {
    const state = window.history.state as { key?: unknown } | null;
    return `${window.location.href}#${String(state?.key ?? "")}`;
  };
  const go = (path: string) => {
    if (pressedTab === path) return;
    pendingNavRef.current?.();
    setPressedTab(path);
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    pressTimerRef.current = setTimeout(() => setPressedTab(null), PRESS_HOLD_MS);
    prefetchBottomNavPage(path); // keyboard / no-pointer taps; a no-op after onPointerDown
    const tappedAt = browserLocation();
    pendingNavRef.current = afterNextPaint(() => {
      pendingNavRef.current = null;
      if (browserLocation() !== tappedAt) {
        setPressedTab(null);
        return;
      }
      lastPushRef.current = path;
      navigate(path);
    });
  };
  // Light app grammar — same tokens as the grammar primitives / locked design.
  const activeColor = "hsl(152, 55%, 45%)";
  const inactiveColor = "hsl(220, 15%, 42%)";

  // ── Active-state detection ─────────────────────────────────────────
  const isHomeActive = current === "/browse" || current === "/";

  const isExamTrendsActive =
    current.startsWith("/exam-trends") ||
    current.startsWith("/topic-hub");

  const isPracticeActive =
    current.startsWith("/practice-hub") ||
    current.startsWith("/practice") ||
    current.startsWith("/exam-simulation") ||
    current.startsWith("/highly-probable") ||
    current.startsWith("/weak-area") ||
    current.startsWith("/topic-mock") ||
    current.startsWith("/chapter-test") ||
    current.startsWith("/mock-paper") ||
    current.startsWith("/mock-builder");

  const isCheckActive = current.startsWith("/check-improve");

  const isMeActive =
    current === "/me" ||
    current === "/profile";

  const navItems = [
    {
      label: "Home",
      // House icon
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11l9-8 9 8"/>
          <path d="M5 10v10h14V10"/>
        </svg>
      ),
      to: "/browse",
      active: isHomeActive,
      onClick: () => go("/browse"),
    },
    {
      label: "Exam Trends",
      // LineChart icon
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v18h18"/>
          <path d="M7 16l4-4 4 4 4-4"/>
        </svg>
      ),
      to: "/exam-trends",
      active: isExamTrendsActive,
      onClick: () => go("/exam-trends"),
    },
    {
      label: "Practice",
      // Compass icon
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
        </svg>
      ),
      to: "/practice-hub",
      active: isPracticeActive,
      onClick: () => go("/practice-hub"),
    },
    {
      label: "Check",
      // Phone icon (photo your handwritten answer)
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="3" width="12" height="18" rx="2"/>
          <circle cx="12" cy="16" r="1"/>
        </svg>
      ),
      to: "/check-improve",
      active: isCheckActive,
      onClick: () => go("/check-improve"),
    },
    holdsBoardPass
      ? {
          label: "Progress", // C12-NAV-SWITCH-1 (owner 13 Dec): was "Me"; route /me unchanged
          // User icon
          icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          ),
          to: "/me",
          active: isMeActive,
          onClick: () => go("/me"),
        }
      : {
          label: "Pricing",
          // Price-tag icon. Never active: the bar is hidden on /pricing.
          icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2H2v10l9.29 9.29a2.5 2.5 0 0 0 3.42 0l6.58-6.58a2.5 2.5 0 0 0 0-3.42Z"/>
              <path d="M7 7h.01"/>
            </svg>
          ),
          to: "/pricing?source=bottom-nav",
          active: false,
          onClick: () => {
            if (pressedTab === "/pricing?source=bottom-nav") return; // SPEED-NAV-1: a repeat tap does not navigate, so is not counted
            trackNavPricingTap("bottom_nav");
            go("/pricing?source=bottom-nav");
          },
        },
  ];

  return (
    <div
      data-lt-bottomnav=""
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "space-around",
        padding: "6px 8px 10px",
        background: "#fff",
        borderTop: "1px solid hsl(220, 18%, 90%)",
        zIndex: 20,
      }}
    >
      {(isClass12Route(current) ? class12BottomTabs(current, go) : navItems).map((item) => {
        const shownActive = pressedTab ? item.to === pressedTab : item.active;
        return (
        <button
          key={item.label}
          onPointerDown={() => prefetchBottomNavPage(item.to)}
          onClick={item.onClick}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            color: shownActive ? activeColor : inactiveColor,
            fontWeight: shownActive ? 800 : 600,
            fontSize: "0.6rem",
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
            padding: "4px 6px",
            borderRadius: 8,
            transition: "color 0.15s ease",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
        );
      })}
    </div>
  );
}

/**
 * Alias redirect components for /app/exam-trends and /app/topic-hub.
 * They resolve grade/subject from localStorage via useSubjectContext
 * and redirect to the existing param-based routes.
 * Deep-link compatibility: existing /trends/:g/:s and /topic-hub/:g/:s
 * routes are never touched.
 */
/**
 * App component defines the top-level routes for the LazyTopper application.
 * It wires all pages together and exposes the AI mentor via /mentor and /ai-mentor.
 * A vibe toggle and command palette overlay have been added without altering
 * existing route definitions.  The command palette can be opened via Cmd/Ctrl+K.
 */
/**
 * Desktop Phase 1 — STRICT shell + Home only.
 *
 * The locked desktop baseline ships only Home for Phase 1. Later destinations
 * (Practice / Exam Trends / Topic Hub / Check & Improve / Me) are NOT yet
 * implemented as desktop pages, so wrapping them in DesktopShell would render
 * a desktop frame around the existing MobileShell page — a hybrid that the
 * audit explicitly rejected.
 *
 * Phase 1 therefore mounts DesktopShell ONLY at the exact "/" route and only
 * at desktop width (>=1024px). All other routes — including /practice-hub,
 * /exam-trends, /topic-hub (and any /topic-hub/* deep paths), /check-improve,
 * /me — render through the legacy mobile baseline at every viewport width,
 * exactly as they did before this PR. Auth / admin / deep-param routes are
 * also unchanged.
 *
 * Mobile width (<1024px) is unchanged for every route, including "/".
 */
function isDesktopShellRoute(pathname: string, hasSession: boolean = true): boolean {
  // "/" shell-wraps only when signed in (hasSession), so signed-out Welcome landing
  // remains public (not wrapped in DesktopShell).
  if (pathname === "/" && hasSession) return true;
  // "/browse" is the public Explore-first cockpit entry. It intentionally
  // shell-wraps at desktop width without creating a guest user or fake auth.
  if (pathname === "/browse") return true;
  // "/welcome" is always a public landing page, never shell-wrapped.
  if (pathname === "/welcome") return false;
  // "/pricing" is a standalone public page — never shell-wrapped.
  if (pathname === "/pricing") return false;
  // Desktop Phase 2 — exact "/practice-hub" only. No nested practice paths,
  // no other future destinations (/check-improve, /me, /topic-hub,
  // /topic-hub/*) are added in this phase.
  if (pathname === "/practice-hub") return true;
  // Desktop Phase 3 — exact "/exam-trends" only. Topic Hub
  // (/topic-hub, /topic-hub/*), /check-improve, and /me are explicitly
  // NOT shell-wrapped in this phase.
  if (pathname === "/exam-trends") return true;
  // CBSE-PAGE-1 — exact "/cbse/class-10", the SAME bucket as /exam-trends rather
  // than a third treatment. A signed-in student clicking through from a chapter
  // test kept the slim public header and lost the sidebar and their own context,
  // so the page read as a different product.
  if (pathname === "/cbse/class-10") return true;
  // NCERT-BOOKS-1b — exact "/ncert-class-10", the same bucket as /cbse/class-10: a
  // student reading a chapter keeps the sidebar (which links back here as "NCERT Books").
  if (pathname === "/ncert-class-10") return true;
  // SOLUTIONS-1 — the NCERT / Exemplar solutions pages sit in the same bucket as the books page.
  if (pathname.startsWith("/ncert-solutions/") || pathname.startsWith("/ncert-exemplar/")) return true;
  // PR-K2F repair — HPQ uses the desktop shell at desktop width while mobile
  // continues through the existing legacy route surface.
  if (pathname === "/highly-probable" || pathname.startsWith("/highly-probable/")) return true;
  // Full Practice route family — render /practice/:grade/:subject inside the
  // upgraded desktop shell at desktop width while preserving worksheets.
  if (/^\/practice\/(?!worksheets\/)[^\/]+\/[^\/]+$/.test(pathname)) return true;
  // Desktop Phase 4 — Topic Hub route family.
  // Matches the bare launcher "/topic-hub" and any deep variant such as
  // "/topic-hub/:topicName", "/topic-hub/:grade/:subject", and
  // "/topic-hub/:grade/:subject/:topicKey".
  if (pathname === "/topic-hub" || pathname.startsWith("/topic-hub/")) return true;
  if (pathname.startsWith("/notes/")) return true;
  // Desktop Phase 5 — exact "/check-improve" only.
  if (pathname === "/check-improve") return true;
  // Desktop Phase 6 — exact "/me" only. Mobile width renders the SAME
  // MeProgressPage, reflowed by useIsDesktop() rather than shell-wrapped.
  if (pathname === "/me") return true;
  // Desktop Phase 7 (PR-D) — exact "/practice/worksheets" only. The shared
  // "/practice/worksheets/ready" route remains intentionally NOT shell-wrapped
  // (it still renders the existing WorksheetReady mobile screen at every
  // viewport width). Mobile width continues to render the existing Worksheets
  // generator unchanged.
  if (pathname === "/practice/worksheets") return true;
  if (isClass12Route(pathname)) return true; // C12 parity: Class 12 pages sit in the same DesktopShell
  return false;
}

export default function App({ prerenderedRoute = null }: { prerenderedRoute?: PrerenderedRoute | null } = {}) {
  // SEO-5 PR-2 (D3) — the first route's prerendered markup, until that route is ready.
  const [firstRoute, setFirstRoute] = useState<PrerenderedRoute | null>(prerenderedRoute);
  const markFirstRouteReady = useCallback(() => setFirstRoute(null), []);
  const prerenderedRouteState = useMemo(
    () => ({ route: firstRoute, markReady: markFirstRouteReady }),
    [firstRoute, markFirstRouteReady],
  );
  const [isPaletteOpen, setPaletteOpen] = useState(false);
  const [headerStreak, setHeaderStreak] = useState(0);
  const navigate = useNavigate();
  const { mode, setMode } = useVibeMode();
  const { user } = useAuth();
  const { isTrialActive, isTrialExpired, daysLeftInTrial, isPremium } = useSubscription();
  const isDesktop = useIsDesktop();

  useEffect(() => {
    captureIncomingReferral();
    if (isFocusTrackingEnabled()) startTracking();
    return () => stopTracking();
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("lazytopper.streak");
      if (raw) {
        const parsed = JSON.parse(raw);
        setHeaderStreak(Number(parsed?.count || 0));
      }
    } catch {}
    const handler = () => {
      try {
        const raw = localStorage.getItem("lazytopper.streak");
        if (raw) setHeaderStreak(Number(JSON.parse(raw)?.count || 0));
      } catch {}
    };
    window.addEventListener("storage", handler);
    const interval = setInterval(handler, 5000);
    return () => { window.removeEventListener("storage", handler); clearInterval(interval); };
  }, []);

  useEffect(() => {
    const DAILY_CHECK_KEY = "lazytopper.paceProfile.dailyCheck";
    const today = new Date().toISOString().slice(0, 10);
    try {
      if (localStorage.getItem(DAILY_CHECK_KEY) === today) return;
    } catch {}
    let studentClass: "10" | "12" = "10";
    try {
      const profileRaw = localStorage.getItem("lazytopper.profile");
      if (profileRaw) {
        const parsed = JSON.parse(profileRaw);
        if (parsed?.studentClass === "12") studentClass = "12";
      }
      if (readDeviceClass() === "12") studentClass = "12"; // C12-SIGNUP-FLOW-1: the class saved at sign-up
    } catch {}
    void initPaceProfileFromExamDate(studentClass).then(() => {
      try { localStorage.setItem(DAILY_CHECK_KEY, today); } catch {}
    }).catch(() => {});
  }, []);

  const getSubjectContext = (): { grade: string; subject: string } => {
    const loc = window.location.pathname;
    const match = loc.match(/\/(\d+)\/(Maths|Science)/i);
    if (match) return { grade: match[1], subject: match[2] };
    try {
      const raw = localStorage.getItem("lazytopper.lastSubjectContext");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.grade && parsed?.subject) return parsed;
      }
    } catch {}
    return { grade: "10", subject: "Maths" };
  };

  const handleCommandSelect = (action: { id: string; handler: string }, query: string) => {
    const parsed = parseCommandIntent(query);
    const resolvedHandler = parsed.recognized ? parsed.handler : action.handler;
    const normalizedTopic = normalizeTopicKey(parsed.topic || "");
    const topicParam = normalizedTopic ? `?topic=${encodeURIComponent(normalizedTopic)}` : "";
    const ctx = getSubjectContext();
    const g = ctx.grade;
    const s = ctx.subject;

    switch (resolvedHandler) {
      // SEVER PR: command-palette navigations to retired/deferred surfaces
      // (navigateToDashboard, navigateToWeeklyWrap, navigateToDailyMix,
      // navigateToWeakAreas, navigateToParentDashboard) were removed — the palette
      // now reaches only live targets. Their catalog entries are also gone from
      // commandPaletteConfig.ts / commandIntent.ts so they no longer surface.
      case 'navigateToPractice':
        navigate(`/practice/${g}/${s}${topicParam}`);
        break;
      case 'navigateToHPQ':
        navigate(`/highly-probable/${g}/${s}`);
        break;
      case 'navigateToMockTest':
        navigate('/exam-simulation');
        break;
      case 'navigateToMockBuilder':
        // PR-E1 item 4 / PR-G-deletion-pending: Mock Builder is un-routed; send the
        // command-palette entry to the live Practice hub instead of the dead route.
        navigate('/practice-hub');
        break;
      case 'navigateToTopicHub':
        if (normalizedTopic) {
          navigate(`/topic-hub/${g}/${s}/${encodeURIComponent(normalizedTopic)}`);
        } else {
          navigate(`/topic-hub/${g}/${s}`);
        }
        break;
      case 'navigateToMentor':
        navigate(`/mentor/${g}/${s}`);
        break;
      case 'navigateToStats':
        navigate('/me');
        break;
      case 'navigateToProfile':
        navigate('/me');
        break;
      case "setVibeLow":
        setMode("zombie");
        break;
      case "setVibeHigh":
        setMode("beast");
        break;
      case 'toggleVibeMode':
        setMode(mode === 'beast' ? 'zombie' : 'beast');
        break;
      default:
        break;
    }
    setPaletteOpen(false);
  };

  const location = useLocation();
  const isAuthRoute =
    location.pathname === "/login" || location.pathname.startsWith("/login/");
  const isPublicLandingRoute =
    location.pathname === "/welcome" ||
    location.pathname === "/pricing" ||
    (location.pathname === "/" && !user);
  const shouldUseDesktopShell = isDesktop && isDesktopShellRoute(location.pathname, !!user);
  const mobileSelfChromed = isMobileSelfChromedRoute(location.pathname, isDesktop);
  const isBareFullScreen = isBareFullScreenRoute(location.pathname);
  const pricingUrl = (source: string) => {
    const returnTo = `${location.pathname}${location.search}${location.hash}`;
    return `/pricing?source=${encodeURIComponent(source)}&returnTo=${encodeURIComponent(returnTo)}`;
  };
  useEffect(() => {
    const match = location.pathname.match(/\/(\d+)\/(Maths|Science)/i);
    if (match) {
      try {
        localStorage.setItem("lazytopper.lastSubjectContext", JSON.stringify({ grade: match[1], subject: match[2] }));
      } catch {}
    }
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <PrerenderedRouteContext.Provider value={prerenderedRouteState}>
      {/* Per-route canonical + og:url. Mounted ONCE here, not per route: it reads
          useLocation() and resolves the URL itself, so it cannot be defeated by a
          duplicate <Route path> whose second registration never renders. */}
      <RouteCanonical />
      {/* Top navigation bar — dark premium header
          Desktop Phase 1: hidden on shell-eligible routes at desktop width
          (≥1024px). DesktopShell provides its own top utility/search bar. */}
      {!isAuthRoute && !shouldUseDesktopShell && !isPublicLandingRoute && !mobileSelfChromed && !isBareFullScreen && (
      <div className="navbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* NAV-1 — the logo also goes Home (a bonus: the RouteNavBar below is the visible way). */}
        {/* PARENTS-NAV-1 — on /for-parents every in-app link carries from=for_parents. */}
        <Link to={location.pathname === "/for-parents" ? "/?from=for_parents" : "/"} aria-label="LazyTopper Home" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <img src={BRAND_MARK_SRC} width={32} height={32} alt="" aria-hidden="true" style={{ borderRadius: 10, display: "block" }} />
          <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--text)", fontFamily: "'Fraunces', 'Fraunces Fallback', Georgia, serif" }}>LazyTopper</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {user && isTrialActive && (
            <div
              style={{
                display: "flex", alignItems: "center", gap: 4,
                background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.25)",
                borderRadius: 12, padding: "4px 10px",
                fontWeight: 800, fontSize: "0.78rem", color: "#60a5fa",
              }}
              title={`${daysLeftInTrial} days left in trial`}
            >
              <span>⏳</span>
              <span>{daysLeftInTrial}d trial</span>
            </div>
          )}
          {user && isTrialExpired && !isPremium && (
            <button
              type="button"
              onClick={() => navigate(pricingUrl("global-header"))}
              style={{
                display: "flex", alignItems: "center", gap: 4,
                background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)",
                borderRadius: 12, padding: "4px 10px",
                fontWeight: 800, fontSize: "0.78rem", color: "#f87171",
                cursor: "pointer",
              }}
            >
              Choose plan
            </button>
          )}
          {user && headerStreak > 0 && (
            <div
              style={{
                display: "flex", alignItems: "center", gap: 4,
                background: "rgba(249,115,22,0.12)", border: "1px solid rgba(249,115,22,0.25)",
                borderRadius: 20, padding: "4px 10px",
                fontWeight: 900, fontSize: "0.85rem", color: "#fb923c",
              }}
              title={`${headerStreak} day streak`}
            >
              <span>🔥</span>
              <span>{headerStreak}</span>
            </div>
          )}
          {user ? (
            <button
              type="button"
              onClick={() => navigate("/me")}
              title="Your Profile"
              style={{
                width: 34, height: 34, borderRadius: "50%",
                background: "linear-gradient(135deg, #22c55e, #3b82f6)", border: "none",
                color: "var(--text)", fontWeight: 900, fontSize: 14,
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              {(user.displayName || user.email || "S").charAt(0).toUpperCase()}
            </button>
          ) : !location.pathname.startsWith("/login") ? (
            <button
              type="button"
              onClick={() => navigate(`/login?redirect=${encodeURIComponent(isSafeInternalPath(`${location.pathname}${location.search}`) ? `${location.pathname}${location.search}` : "/")}`)}
              style={{
                border: "1px solid var(--bg-card-border)",
                borderRadius: 12,
                background: "var(--bg-card)",
                color: "var(--text-muted)",
                fontWeight: 800,
                fontSize: "0.78rem",
                padding: "6px 14px",
                cursor: "pointer",
                textTransform: "uppercase",
                letterSpacing: "0.3px",
              }}
            >
              Log in
            </button>
          ) : null}
        </div>
      </div>
      )}
      {/* Command palette overlay */}
      {!isAuthRoute && !isPublicLandingRoute && (
        <>
          <CommandPalette
            isOpen={isPaletteOpen}
            onClose={() => setPaletteOpen(false)}
            onSelect={handleCommandSelect}
          />
          {!isDesktop && !isClass12Route(location.pathname) && <TrialBanner />}
        </>
      )}
      <ErrorBoundary level="global">
      {(() => {
        const routesEl = (
        <Routes>
          {/* Core Routes */}
          {/* "/" is delegated to RootEntry, which branches on auth +
              viewport: signed-out desktop → public Welcome landing,
              signed-in/local-session desktop → DesktopHome cockpit
              (shell-wrapped above), mobile → HomeRedirect. */}
          <Route path="/" element={<RootEntry />} />
          {/* LANDING-MERGE-1 — ONE landing at every width. This route used to read
              `isDesktop ? <Welcome /> : <MobileWelcome />`; that width branch is
              the thing the merge removes. The route itself is deliberately KEPT:
              it is live-linked from Intent.tsx:61's back button and is the
              signed-out mobile target of "/" just below, and redirecting it to
              "/" would loop against that redirect. */}
          <Route path="/welcome" element={<Welcome />} />
          {/* SEVER PR: at mobile width /browse ALWAYS renders the live MobileHome
              (signed-in or out) — this is the signed-in mobile home landing that
              "/" (RootEntry) redirects to. Desktop is unchanged: signed-in users
              bounce to "/" (DesktopHome), signed-out see DesktopHome here. Making
              mobile /browse terminal (no signed-in bounce) avoids a "/" ⇄ "/browse"
              redirect loop now that mobile "/" routes signed-in users to /browse. */}
          <Route
            path="/browse"
            element={
              isDesktop
                ? (user
                    ? <Navigate to="/" replace />
                    : withRouteSuspense(<DesktopHome />))
                : withRouteSuspense(<MobileHome />)
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/login/*" element={<Login />} />
          <Route path="/sign-up" element={<SignUpPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          <Route path="/legal/:slug" element={withRouteSuspense(<LegalPage />)} />
          <Route path="/pricing" element={withRouteSuspense(<PricingPage />)} />
          <Route path="/packs" element={withRouteSuspense(<PacksPage />)} />
          <Route path="/board-pass" element={withRouteSuspense(<BoardPassPage />)} />
          <Route path="/test-series" element={withRouteSuspense(<TestSeriesPage />)} />
          <Route path="/cbq-packs" element={withRouteSuspense(<CbqPacksPage />)} />
          {/* CBSE 2027 — a PUBLIC, signed-out page: official CBSE papers, unit marks,
              the two-exam timeline and the trap cards. ONE component at every width,
              responsive by CSS alone (no useIsDesktop) — the ConceptSpine pattern,
              not the MeProgressPage one. Deliberately not shell-wrapped and not
              auth-gated: it exists to be crawled and to be read by someone who has
              never signed in. */}
          <Route path="/cbse/class-10" element={withRouteSuspense(<Cbse2027Page />)} />
          <Route path="/check-your-answer" element={withRouteSuspense(<CheckYourAnswerPage />)} />
          <Route path="/mock-test-class-10" element={withRouteSuspense(<MockTestClass10Page />)} />
          <Route path="/class-10-crash-course-2027" element={withRouteSuspense(<CrashCourse2027Page />)} />
          <Route path="/question-bank-class-10" element={withRouteSuspense(<QuestionBankClass10Page />)} />
          <Route path="/cbse-marking-scheme-class-10" element={withRouteSuspense(<MarkingSchemeClass10Page />)} />
          <Route path="/sample-paper-class-10" element={withRouteSuspense(<SamplePaperClass10Page />)} />
          <Route path="/free-study-material-class-10" element={withRouteSuspense(<FreeStudyMaterialClass10Page />)} />
          <Route path="/for-parents" element={withRouteSuspense(<ForParentsPage />)} />
          {/* CBQ-SEO-1 — public, signed-out readable; self-canonical (canonicalUrl.ts) and prerendered. */}
          <Route path="/cbq-class-10" element={withRouteSuspense(<CbqHubPage />)} />
          <Route path="/cbq-class-10/:chapterSlug" element={withRouteSuspense(<CbqChapterPage />)} />
          <Route path="/important-question-of-the-day" element={withRouteSuspense(<DailyQuestionHubPage />)} />
          <Route path="/important-question-of-the-day/:slug" element={withRouteSuspense(<DailyQuestionPage />)} />
          <Route path="/free-mcq-class-10" element={withRouteSuspense(<FreeMcqHubPage />)} />
          <Route path="/free-mcq-class-10/:slug" element={withRouteSuspense(<FreeMcqChapterPage />)} />
          <Route path="/contact" element={withRouteSuspense(<ContactPage />)} />
          <Route path="/invoice-details" element={withRouteSuspense(<InvoiceDetailsPage />)} />
          <Route path="/ncert-class-10" element={withRouteSuspense(<NcertBooksPage />)} />
          {/* SOLUTIONS-1 (G, D259-D261): one route family; the page serves the pilot chapters only. */}
          <Route path="/ncert-solutions/:chapter" element={withRouteSuspense(<SolutionsPage />)} />
          <Route path="/ncert-exemplar/:chapter" element={withRouteSuspense(<SolutionsPage />)} />
          <Route path="/admin/funnel" element={<RequireAuth>{withRouteSuspense(<FunnelPage />)}</RequireAuth>} />
          <Route path="/admin/visual-audit" element={withRouteSuspense(<VisualAuditPage />)} />
          <Route path="/admin/cache-stats" element={<RequireAuth>{withRouteSuspense(<CacheStatsPage />)}</RequireAuth>} />
          <Route path="/admin/difficulty-breakdown" element={<RequireAuth>{withRouteSuspense(<DifficultyBreakdownPage />)}</RequireAuth>} />
          <Route path="/admin/question-reports" element={<RequireAuth>{withRouteSuspense(<QuestionReportsPage />)}</RequireAuth>} />
          <Route path="/admin/students" element={<RequireAuth>{withRouteSuspense(<StudentsAdminPage />)}</RequireAuth>} />
          {/* SEVER PR: /methodology RETIRED (prediction method changed; content now
              wrong). Only inbound was the retired old /trends. Page file marked
              LEGACY-RETIRED. */}
          <Route path="/teacher" element={<RequireAuth><SectionErrorBoundary>{withRouteSuspense(<TeacherDashboardPage />)}</SectionErrorBoundary></RequireAuth>} />
          <Route path="/onboarding" element={<Navigate to="/" replace />} />
          {/* SEVER PR: /dashboard (old Dashboard) RETIRED — it was the mobile "/"
              + catch-all + command-palette landing (now all re-pointed to the live
              MobileHome / "/"). Its components/dashboard/* cluster (imported only by
              Dashboard) is marked LEGACY-RETIRED. */}

          {/* SEVER PR: /planner (StudyPlannerView, "planner-mode mentor") RETIRED —
              premium-gated, not in nav, no live inbound. Marked LEGACY-RETIRED. */}


          {/* Topic Hub entry with grade & subject in path */}
          {/* Topic Hub — Learn-Flow rebuild PR-B: DesktopTopicHubPage (the
              responsive concept-spine) renders at EVERY width. Access model
              unchanged — these two routes stay premium-gated. */}
          <Route
            path="/topic-hub/:grade/:subject"
            element={
              <MobileSelfChrome title="Topic Hub">
                <RequirePremium featureLabel="Chapter Hub (AI Tutor)">
                  <SectionErrorBoundary>
                    {/* Learn-Flow rebuild PR-B: the responsive concept-spine
                        (DesktopTopicHubPage) is the Topic Hub main view at EVERY
                        width — single component, single BoardConcept data source. */}
                    {withRouteSuspense(<DesktopTopicHubPage />)}
                  </SectionErrorBoundary>
                </RequirePremium>
              </MobileSelfChrome>
            }
          />
          <Route
            path="/topic-hub/:grade/:subject/:topicKey"
            element={
              <MobileSelfChrome title="Topic Hub">
                <RequirePremium featureLabel="Chapter Hub (AI Tutor)">
                  <SectionErrorBoundary>
                    {/* Learn-Flow rebuild PR-B: the responsive concept-spine
                        (DesktopTopicHubPage) is the Topic Hub main view at EVERY
                        width — single component, single BoardConcept data source. */}
                    {withRouteSuspense(<DesktopTopicHubPage />)}
                  </SectionErrorBoundary>
                </RequirePremium>
              </MobileSelfChrome>
            }
          />

          {/* Bare /topic-hub launcher. Learn-Flow rebuild PR-B: renders the
               concept-spine at every width; with no topic named it redirects to
               Exam Trends (the topic picker in the new flow). */}
          <Route
            path="/topic-hub"
            element={
              <MobileSelfChrome title="Topic Hub">
                {withRouteSuspense(<DesktopTopicHubPage />)}
              </MobileSelfChrome>
            }
          />

      

          {/* SEVER PR: old /trends (TrendsPage) RETIRED — superseded by /exam-trends
              (ExamTrendsRanked). Leaked inbound (JourneyStrip in HPQ) removed; the
              JourneyStrip-only references in live PracticeQuestionList / mobile
              TopicHub re-pointed to /exam-trends. Marked LEGACY-RETIRED. */}

          {/* MockViewGate — a per-DAY view limit: anonymous 1/day, signed-in free 3/day,
              premium unlimited (AUTH-GATE-MOVE-1). Viewing and downloading a paper costs
              nothing to serve, so the limit is a fair-use cap, not a paywall; only AI
              grading is gated on tier.

              ⚠ This comment previously read "free users get 1/day" while the gate
              enforced 1 per WEEK — the code and its own comment disagreed. The limit is
              now genuinely per-day, so the sentence and the constant finally match.

              ⚠ The route on the NEXT line is DEAD: /mock-paper/:slug lost its only
              inbound when /predictive-papers was severed (see the note further down this
              file), so MockPaper is unreachable in the live product. The gate's real
              users are the chapter-test and full-mock routes below. */}
          <Route path="/mock-paper/:slug" element={<MockViewGate><SectionErrorBoundary>{withRouteSuspense(<MockPaper />)}</SectionErrorBoundary></MockViewGate>} />

          {/* Topic Mock → redirect to Chapter Test */}
          <Route path="/topic-mock/:grade/:subject/:topicKey" element={<TopicMockRedirect />} />
          <Route path="/chapter-test/:grade/:subject/:topicKey" element={<MockViewGate><SectionErrorBoundary>{withRouteSuspense(<ChapterTestPage />)}</SectionErrorBoundary></MockViewGate>} />
          <Route path="/full-mock/:grade/:subject" element={<MockViewGate><SectionErrorBoundary>{withRouteSuspense(<FullMockPage />)}</SectionErrorBoundary></MockViewGate>} />

          {/* Tutor surface (Stage 1) — fresh /tutor (D-TUT-12), premium-gated, bare
              full-screen (owns its own chrome). Cold entry: /tutor/:grade/:subject;
              concept pre-loaded via ?concept=. Internally responsive at 1024px. */}
          <Route
            path="/tutor/:grade/:subject/:topicKey"
            element={<RequirePremium featureLabel="Ask the tutor"><SectionErrorBoundary>{withRouteSuspense(<TutorPage />)}</SectionErrorBoundary></RequirePremium>}
          />
          <Route
            path="/tutor/:grade/:subject"
            element={<RequirePremium featureLabel="Ask the tutor"><SectionErrorBoundary>{withRouteSuspense(<TutorPage />)}</SectionErrorBoundary></RequirePremium>}
          />

          {/* PR-E1 item 4 / PR-G-deletion-pending: Mock Builder is UN-ROUTED from the
              live product — students can no longer reach it (MI now serves its
              purpose; the page is a display-only stub). The MockBuilder file is KEPT
              on disk for PR-G to delete; here the routes redirect to the Practice hub
              so any remaining inbound links land somewhere live instead of a 404. */}
          <Route path="/mock-builder/:grade/:subject" element={<Navigate to="/practice-hub" replace />} />
          <Route path="/mock-builder" element={<Navigate to="/practice-hub" replace />} />

          {/* Predicted Questions with mandatory grade & subject.

              ★ NOT premium-gated (AUTH-GATE-MOVE-1). Both routes below used to be wrapped
              in a premium guard labelled "Predicted Questions", which hid the product's
              most compelling content from signed-out students and from search engines.
              (The guard's tag name is deliberately NOT spelled out here: a comment that
              quotes the exact JSX it removed shows up in every census grep and premise
              anchor for that tag, and reads as a live call site that is not there.)

              The questions are static bank data and cost nothing to serve. The money is
              spent on grading, and that stays gated inside SolutionChecker — which this
              page mounts — so removing these two wrappers opens the content without
              opening the spend. */}
          <Route
            path="/highly-probable/:grade/:subject"
            element={
              <MobileSelfChrome title="Important Questions">
                {withRouteSuspense(<HighlyProbableQuestions />)}
              </MobileSelfChrome>
            }
          />
          {/* Legacy route */}
          <Route
            path="/highly-probable"
            element={
              <MobileSelfChrome title="Important Questions">
                {withRouteSuspense(<HighlyProbableQuestions />)}
              </MobileSelfChrome>
            }
          />

          {/* SEVER PR: /predictive-papers DISCONNECTED + marked DEFERRED-REVIVE
              (pending redesign into the chapter/full-test family). It had no live
              inbound nav (only back-targets). NOTE: it was the only entry to
              /mock-paper/:slug, so MockPaper is now unreachable — kept routed and
              flagged in the sever report (part of the same pending-redesign family).
              Live ExamSimulation/MockPaper back-defaults re-pointed off it. */}

          {/* Exam Simulation — unlimited full-length mock */}
          <Route
            path="/exam-simulation"
            element={<RequirePremium featureLabel="Exam Simulation"><SectionErrorBoundary>{withRouteSuspense(<ExamSimulationPage />)}</SectionErrorBoundary></RequirePremium>}
          />

          {/* SEVER PR: exam-week tools /night-before, /revision-calendar, /mini-mock
              RETIRED (reached only via the dead dashboard cluster / Settings). And
              /weekly-digest RETIRED (verified NOT part of mistake-intel; its only
              referrers were the retired Settings/Dashboard/ParentDashboard share
              flow). All marked LEGACY-RETIRED. /parent (ParentAccessPage) is
              DISCONNECTED + marked DEFERRED-REVIVE (future B2B / parent-visibility). */}

          <Route
            path="/practice/:grade/:subject"
            element={
              <MobileSelfChrome title="Quick Practice">
                <PracticeLimitGate><SectionErrorBoundary>{withRouteSuspense(<PracticePage />)}</SectionErrorBoundary></PracticeLimitGate>
              </MobileSelfChrome>
            }
          />

          {/* SEVER PR: /study-plan (StudyPlanPage) RETIRED — reached only from the
              dead MentorPanel + MockBuilder back-nav. The live MockBuilder back path
              that defaulted here was re-pointed to /exam-trends. Marked LEGACY-RETIRED. */}

          {/* AI Mentor routes redirect to TopicHub preserving context */}
          <Route path="/ai-mentor/:grade/:subject" element={<MentorRedirect />} />
          <Route path="/ai-mentor" element={<Navigate to="/topic-hub" replace />} />
          <Route path="/mentor/:grade/:subject" element={<MentorRedirect />} />
          <Route path="/mentor" element={<Navigate to="/topic-hub" replace />} />

          {/* SEVER PR: /daily-mission, /daily-mix (DailyMissionPage / DailyMixPage)
              and /weekly-wrapped (WeeklyWrappedPage) RETIRED — reached only via the
              dead dashboard cluster + command palette (both severed). All marked
              LEGACY-RETIRED. */}

          {/* Weak Area Practice & Learning Paths — KEPT (live via ExamSimulation /
              MockPaper). SEVER PR severed only the dead-Dashboard doorway + the
              command-palette entry; its back-default was re-pointed off /dashboard. */}
          <Route
            path="/weak-area-practice"
            element={<RequirePremium featureLabel="Weak Area Practice">{withRouteSuspense(<WeakAreaPracticePage />)}</RequirePremium>}
          />

          {/* SEVER PR: /parent-dashboard (ParentDashboardPage) DISCONNECTED + marked
              DEFERRED-REVIVE (future B2B / parent-visibility). Reached only from the
              retired Settings + WeeklyDigest + command palette. */}

          {/* Student Profile & Growth Journey — /profile alias kept (→ /me, live). */}
          <Route path="/profile" element={<Navigate to="/me" replace />} />

          {/* SEVER PR: /settings (SettingsPage) RETIRED — Me/Progress is the account
              surface. Reached only from the orphaned ProfilePage; it linked onward to
              the retired night-before/weekly-digest/parent-dashboard. Marked
              LEGACY-RETIRED. */}

          {/* ── Mobile baseline routes (#437)
               BrowserRouter basename="/app" is ALWAYS active (vite base="/app/" in
               both dev and prod).  Route paths are relative to that basename —
               no /app/ prefix needed here.  Browser URLs are consistently
               /app/exam-trends, /app/topic-hub, /app/me etc. ─── */}

          {/* Intent screen — BottomNav hidden by visibility gate when path starts with /intent */}
          <Route path="/intent" element={withRouteSuspense(<Intent />)} />

          {/* Practice hub — named /practice-hub to avoid ambiguity with /practice/:grade/:subject.
              PR #73 repair: render the PR-K2G scope-builder hub at every width
              so mobile does not fall back to the old PracticeHome surface. */}
          <Route
            path="/practice-hub"
            element={withRouteSuspense(<DesktopPracticePage />)}
          />

          {/* Worksheets flow — ready must be before the parent to avoid partial match.
              PR-E2a: /practice/worksheets renders the ONE responsive
              WorksheetGenerator at EVERY width (build → generated states in-place).
              At desktop width it mounts inside DesktopShell (isDesktopShellRoute
              keeps "/practice/worksheets" shell-wrapped); at mobile width it reflows
              fluidly and the global BottomNav provides nav. The legacy
              /practice/worksheets/ready route is retained for the old mobile flow
              and any deep-links (the new in-place flow does not navigate to it). */}
          <Route path="/practice/worksheets/ready" element={withRouteSuspense(<WorksheetReady />)} />
          <Route
            path="/practice/worksheets"
            element={
              <MobileSelfChrome title="Worksheets">
                {withRouteSuspense(<WorksheetGenerator />)}
              </MobileSelfChrome>
            }
          />

          {/* Check & Improve — Option-B convergence: ONE responsive component
              renders at every width, finishing the pattern Exam Trends and Topic
              Hub already shipped. The mobile twin (pages/app/CheckImprove) had
              DRIFTED — it rendered the answer ABOVE the question, so a student
              uploaded their solution and then met a disabled button telling them
              to read a question that sat below it. A twin split is what let that
              drift go unnoticed. There is now one component and one DOM order, so
              that class of bug is structurally impossible rather than just fixed.

              At desktop width it mounts inside DesktopShell (isDesktopShellRoute
              keeps "/check-improve" shell-wrapped); at mobile width the page owns
              the shared MobileShell header itself (isMobileSelfChromedRoute
              already suppresses the old global brand bar for this route) and
              reflows fluidly — no window-derived value drives its layout.

              The mobile twin (pages/app/CheckImprove.tsx) is DELETED as of the
              convergence's PR-2, after live-verify — it was kept on disk through
              PR-1 purely so the rollback stayed a one-line route revert while the
              surface was still unproven. Reverting now means reverting the PRs. */}
          <Route
            path="/check-improve"
            element={withRouteSuspense(<DesktopCheckImprovePage />)}
          />

          {/* ── #438 — Mobile destination repairs ────────────────────────
               These replace the previous broken redirects/missing routes.
               Desktop routes (/trends, /topic-hub/:grade/:subject, /me)
               are untouched — they remain separate from these mobile screens. */}

          {/* Exam Trends — Option-B convergence: ONE responsive ranked-list
              component renders at every width. At desktop width it mounts
              inside DesktopShell (isDesktopShellRoute keeps "/exam-trends"
              shell-wrapped); at mobile width it reflows fluidly. No desktop /
              mobile twin split for this route. */}
          <Route
            path="/exam-trends"
            element={withRouteSuspense(<ExamTrendsRanked />)}
          />

          {/* Topic Hub inside the /app/ basename — bare entry (no topicName) or
              topic detail (:topicName). Learn-Flow rebuild PR-B: the responsive
              concept-spine (DesktopTopicHubPage) renders at every width; bare
              entry redirects to Exam Trends. */}
          <Route
            path="/topic-hub"
            element={
              <MobileSelfChrome title="Topic Hub">
                {withRouteSuspense(<DesktopTopicHubPage />)}
              </MobileSelfChrome>
            }
          />
          <Route
            path="/topic-hub/:topicName"
            element={
              <MobileSelfChrome title="Topic Hub">
                {withRouteSuspense(<DesktopTopicHubPage />)}
              </MobileSelfChrome>
            }
          />
          <Route
            path="/notes/:topicSlug"
            element={
              <MobileSelfChrome title="Notes">
                {withRouteSuspense(<DesktopNotesPage />)}
              </MobileSelfChrome>
            }
          />

          {/* Me — ONE responsive MeProgressPage at every width (the Option-B
              convergence already shipped for Exam Trends and Worksheets). The
              desktop/mobile twin split is retired: layout comes from
              useIsDesktop() inside the page, never from two page files. At
              desktop width it mounts inside DesktopShell (isDesktopShellRoute);
              at mobile width MobileSelfChrome supplies the ONE clean header that
              MobileMePage used to own, applied at the route layer so the
              RequireAuth blocked state carries it too. */}
          <Route
            path="/me"
            element={
              <RequireAuth>
                <MobileSelfChrome title="Progress" subtitle="Progress & results">
                  {withRouteSuspense(<MeProgressPage />)}
                </MobileSelfChrome>
              </RequireAuth>
            }
          />

          {/* QR answer handoff (phone). Public BY DESIGN — the phone is a different
              device where the student isn't signed in, and a login wall mid-flow is
              the friction this removes. The one-time token authorises it: 256-bit,
              5-minute, single-use, write-only, scoped to one slot. */}
          <Route path="/u/:token" element={withRouteSuspense(<QrAnswerUploadPage />)} />
          {/* PARENT-REPORT-LINK-1: /r shares the /u/:token lazy shell; QrAnswerUploadPage hands /r/* to the parent report page. */}
          <Route path="/r" element={withRouteSuspense(<QrAnswerUploadPage />)} />
          <Route path="/class-12/*" element={withRouteSuspense(<Class12App />)} />

          {/* Catch-all: redirect unknown routes to a sensible default */}
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
        );

        // Desktop Phase 1 — wrap shell-eligible routes in the locked
        // DesktopShell at desktop width. Other routes (auth, admin, deep
        // params) and all mobile widths fall through to the legacy
        // paddingBottom:60px container so nothing already shipped regresses.
        if (shouldUseDesktopShell) {
          return (
            <DesktopShell onOpenSearch={() => setPaletteOpen(true)}>
              <RouteNav />
              {routesEl}
            </DesktopShell>
          );
        }
        return <div style={{ paddingBottom: '60px' }}><RouteNav />{routesEl}</div>;
      })()}
      </ErrorBoundary>
      <BottomNav />
      <Suspense fallback={null}><WhatsAppFab /></Suspense>
    </PrerenderedRouteContext.Provider>
  );
}
