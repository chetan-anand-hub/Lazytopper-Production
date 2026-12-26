import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Cc27DetailBlock from "../components/crashCourse/Cc27DetailBlock";
import Cc27HolderSection from "../components/crashCourse/Cc27HolderSection";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSubscription } from "../hooks/useSubscription";
import { getSessionRecordsFromCloud } from "../services/sessionRecords";
import { predictCbseExamDate } from "../services/cbseExamDate";
import { boardPassPriceDisplay, buyDisplay, FOUNDING_OFFER_LAST_DAY_LABEL, foundingOfferOpen, tillBoardsPriceInr } from "../config/pricing";
import { isPacksClientEnabled, isTestSeriesPackOffered, packBuyLabel, packPriceLabel, testSeriesFoundingClause, testSeriesPriceLine } from "../services/packs";
import { isPaidPremium } from "../services/subscriptionService";
import { useTestSeriesOwnership } from "../components/testSeries/testSeriesOwnership";
import { freeWrittenCheckDisabled } from "../lib/testSeries/seriesAccess";
import PublicLegalFooter from "../components/ux/PublicLegalFooter";
import { VALIDITY_SHORT } from "../config/validity";
import { RECHECK_PRICE_LABEL } from "../lib/checksPolicy/checksPolicy";
import { TestSeriesExaminerLine, TestSeriesPerTest } from "../components/packs/TestSeriesPerTest";
import { BOARD_PASS_BUY_PATH } from "../components/pricing/boardPassBuy";
import { TsClockSlot } from "../components/packs/TestSeriesFoundingClause";
import PacksShop, { warmPacksCheckout, type PacksShopApi } from "../components/packs/PacksShop";
import { isCheckoutWarmDisabled } from "../lib/packs/packsMobilePreload";
import { isPaymentsClientEnabled } from "../services/checkout";
import { isParentPayClientEnabled } from "../services/parentPay";
import { ASK_PARENT_LABEL } from "../components/pricing/PaywallActions";
import { isCheckoutWhoClientEnabled } from "../services/checkoutWhoFlag";
import { buildParentSeriesShareMessage } from "../services/parentPayPack";
import { trackPaywallAction } from "../analytics/analytics";
import { trackPackViewItem } from "../lib/packs/ecommerceAnalytics";
import { openWhatsAppLink, type ShareNavigator } from "../components/results/share/shareScore";
import { whatsAppShareUrl } from "../components/results/share/shareCardModel";
import PayReturnResume from "../components/payReturn/PayReturnResume";
import UnpaidOrderNudge from "../components/payRescue/UnpaidOrderNudgeSlot";
import { isParentPayFirstDisabled, trackParentForward } from "../components/payRescue/parentForward";
import TestSeriesPaperPicker from "../components/testSeries/TestSeriesPaperPicker";
import TsFreeSamplePicker, { tsFreePickerOn } from "../components/testSeries/TsFreeSamplePicker";
import { testSeriesChecksCopy, testSeriesChecksExplainer, BANK_QUESTIONS_CLAIM, TEST_SERIES_VALIDITY, TEST_SERIES_WRITTEN_SECTIONS } from "../lib/packs/packLabels";
// CHECKS-POLICY-1: the new-buyer words (1 check per full paper, 2 per chapter test, Rs 29 + GST re-check) once the cutoff passes.
import { checksPolicyLive, CHECKS_FAQ_A, CHECKS_FAQ_Q } from "../lib/checksPolicy/checksPolicy";
import {
  TEST_SERIES_BUY_FROM_PATH,
  TEST_SERIES_NAME,
  TEST_SERIES_PATH,
  currentScheduleRow,
  seriesChapterTests,
  seriesFullMocks,
  seriesMockRounds,
  seriesProgress,
  seriesSchedule,
  seriesTotals,
  type SeriesProgress,
  type SeriesScheduleRow,
  type SeriesSubject,
} from "../lib/testSeries/testSeries";
import { focusSetCount, focusSetProgress, focusSets as allFocusSets, tsFocusSetsDisabled, type FocusSetProgress } from "../lib/testSeries/focusSets";
import SalesFaq from "../components/salesPages/SalesFaq";
import { fairUseFaq } from "../components/salesPages/salesPagesCopy";
import "../components/salesPages/salesPages.css";
import "../components/testSeries/seriesChooser.css";
import "./testSeriesPage.css";

/**
 * TS-PARENT-FORWARD-2 - the pay-first "Who will use it?" gate, read here (not imported from services/checkoutWho, which would pull that
 * chunk into /test-series up front, nor moved into checkoutWhoFlag, which would grow the entry). MUST equal checkoutWho's
 * isSelfAttachClientEnabled - a test pins that.
 */
export function tsSelfAttachOn(): boolean {
  // Only isCheckoutWhoClientEnabled is borrowed from the entry chunk (it was already); the two kill switches are read here, so the
  // entry gains no new export (PERF-3 headroom is a few bytes).
  const off = (raw: unknown) => /^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  try {
    return isCheckoutWhoClientEnabled() && !off(import.meta.env.VITE_CHECKOUT_SELF_DISABLED) && !off(import.meta.env.VITE_CHECKOUT_SELF_ATTACH_DISABLED);
  } catch {
    return false;
  }
}

// TS-PAYPATH-1 — the signed-out parent forward (WhatsApp + QR, PARENT-PAY-FIRST-1's own panel): its own chunk, fetched on the tap only.
const ParentForwardGuest = lazy(() => import("../components/payRescue/ParentForwardGuest"));

/** TS-PAYPATH-1: once the panel's chunk has drawn it, bring its WhatsApp + QR buttons onto a phone's screen (they open below the fold). */
function RevealPanel() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    ref.current?.parentElement?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, []);
  return <span ref={ref} hidden />;
}

// TS-ANALYSIS-1 — the Mistake notebook (signed-in only, its own chunk, opened from the progress line).
const MistakeNotebookSection = lazy(() => import("../components/testAnalysis/MistakeNotebookSection"));

/** TS-BP-OFFER-1 (owner, 26 Dec 2026): the Board Pass is its question bank, its examiner-style grader AND its tutor - never the tutor alone. */
const BP_STRENGTHS = [
  {
    chip: `${BANK_QUESTIONS_CLAIM} questions`,
    title: `${BANK_QUESTIONS_CLAIM} practice questions`,
    line: "Every Maths and Science chapter",
    icon: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4zm4 5h6m-6 4h6",
  },
  {
    chip: "CBSE-style grader",
    title: "Grader like a CBSE examiner",
    line: "Snap any answer, see marks for every step",
    icon: "M4 6h11M4 11h7M4 16h5m3 1 3 3 6-8",
  },
  {
    chip: "Personal tutor",
    title: "Personal tutor",
    line: "Explains the exact step you got wrong",
    icon: "M4 5h16v11h-9l-4 4v-4H4V5zm5 5h.01M12 10h.01M15 10h.01",
  },
] as const;
const TS_VALID_SHORT = `One payment, ${VALIDITY_SHORT} · covers both boards`;
/** The allowance and the re-check fee in one line (the owner's CHECKS-POLICY-1 words); the full rule opens under it. */
const TS_CHECKS_SUMMARY = checksPolicyLive() ? `${testSeriesChecksCopy()} · full-paper re-check ${RECHECK_PRICE_LABEL}` : testSeriesChecksCopy();

/**
 * TEST-SERIES-1 / TS-PAGE-2 (owner, 18 Nov 2026) — /test-series: the Pre-Boards Test Series as a sales page and a cockpit.
 * Every count comes from lib/testSeries (the syllabus keys and SERIES_MOCKS_PER_SUBJECT); progress only from the student's REAL
 * session records (signed in), never invented. Nothing here gates or grants anything: taking a test follows the Chapter Test /
 * Full Mock pages' own rules (`?series=1`, `?paper=n`, canCheckSeriesPapers, the one-test rule).
 *
 * TS-PAGE-2 layout: hero → calendar ribbon → the tests (two tabs; one accordion per subject; full-length tests grouped by the
 * calendar's rounds) → the offers (collapsed behind "Upgrade / other plans" for an owner) → how tests are marked.
 *
 * ★ PRERENDER + CLS 0 (the "flash", STUDENT_REVIEW §2). The capture strip (captureStaticBodies.ts rule 2) deletes the whole
 * enclosing <section> of any /login link — it used to delete this page's hero, so the static page had no H1 and the hero was
 * inserted on mount. So: NO /login link sits inside a <section> (the sign-in prompt is a <p> + <a> pair in the hero's reserved
 * `lt-ts-me` box, a <header>; the strip removes that pair and the box keeps its height). Clock-derived bits (the founding line,
 * the calendar's "Now") carry `data-lt-clock` and are written only after mount, so no build clock is baked into the file.
 * Everything that arrives after mount (prices, progress, owner CTA) changes text inside fixed-size boxes.
 */

const SUBJECTS: readonly SeriesSubject[] = ["Maths", "Science"];
/** Owner ruling 18 Nov 2026, 19:31 IST — said plainly on the page. */
export const TEST_SERIES_ACCESS_LINE = "MCQs marked free · written answers checked with the Test Series or the Board Pass";

/**
 * TS-FREE-CHECK-1 (owner ruling 23 Nov 2026, 19:59 IST): the ONE free test includes written-answer marking. The page's three
 * free-test lines say so while the client flag is on (VITE_TS_FREE_WRITTEN_CHECK_DISABLED unset - the default, and what the static
 * capture renders); with the flag set, today's lines exactly. The server decides every grade (testSeriesChecks.cjs).
 */
export const TEST_SERIES_ACCESS_LINE_FREE_WRITTEN =
  "Your first test is free, written answers included · after that, written answers are checked with the Test Series or the Board Pass";
export const TS_HERO_FREE_LEDE = "try one test free";
export const TS_HERO_FREE_LEDE_WRITTEN = "your first test is free — written answers marked too";
export const TS_PLANS_LEDE = "Free and trial accounts can take one test, with its MCQs marked. Pick the plan that fits you.";
export const TS_PLANS_LEDE_WRITTEN = "Free and trial accounts can take one test, with its written answers marked too. Pick the plan that fits you.";
/** The page's free-test copy for the current client flag. */
export function testSeriesFreeCopy(): { heroLede: string; accessLine: string; plansLede: string } {
  return freeWrittenCheckDisabled()
    ? { heroLede: TS_HERO_FREE_LEDE, accessLine: TEST_SERIES_ACCESS_LINE, plansLede: TS_PLANS_LEDE }
    : { heroLede: TS_HERO_FREE_LEDE_WRITTEN, accessLine: TEST_SERIES_ACCESS_LINE_FREE_WRITTEN, plansLede: TS_PLANS_LEDE_WRITTEN };
}
const LOGIN_HREF = `/login?redirect=${encodeURIComponent(TEST_SERIES_PATH)}`;

/**
 * TS-PARENT-FORWARD-1 (owner ruling 24 Nov 2026, ~21:35 IST: "both the options, for buying directly or forwarding link to parents").
 * Under each Test Series Buy, "Forward link to parents" (PaywallActions' own label and event, `surface: "test_series"`).
 * TS-PARENT-FORWARD-2 (owner, 25 Nov 2026 00:25: no sign-in in any pay path): signed out, the button opens the device's share sheet
 * (else WhatsApp) with a message and THIS page's link; the parent pays here signed out (pay-first) and "Who will use it?" puts the
 * series on the child's number after payment. VITE_TS_PARENT_FORWARD_DISABLED=1 -> the page exactly as before both lanes.
 */
export function tsParentForwardDisabled(): boolean {
  return import.meta.env?.VITE_TS_PARENT_FORWARD_DISABLED === "1";
}
/** The page the parent opens: this one, tagged as a parent share (the admin Students list reads `utm_source=parent_share`). */
export const TS_PARENT_SHARE_PATH = `${TEST_SERIES_PATH}?utm_source=parent_share&utm_medium=whatsapp&utm_campaign=test_series_forward`;
export const TS_PARENT_SHARE_FALLBACK = "Send it on WhatsApp";

/**
 * TS-PAYPATH-1 (24-26 Nov 2026: 22 Test Series checkouts, 0 payment attempts; 21 signed out, mostly a student who cannot pay). The
 * hero's parent action is an EQUAL action beside Buy, not a secondary link: "Forward link to parents".
 *   Signed out -> opens PARENT-PAY-FIRST-1's own panel (ParentForwardGuest: WhatsApp first, then a QR the parent scans). Its message
 *                 names NO rupee figure (a page link outlives the 1 Dec price switch); the parent pays signed out, then "Who will use
 *                 it?" puts the series on the child's number.
 *   Signed in  -> the shop's per-account parent link in its parent-first layout (WhatsApp straight away, then the QR).
 * Events: parent_forward_clicked / parent_forward_qr_shown (+ _shown on the panel) with `surface: "ts_hero"`.
 * Also: the prerendered (static) Buy - the /packs fallback link, since the capture is built with packs off - points at THIS page's
 * own `?buy=test_series` (PacksShop's in-place resume opens the checkout here), so a tap before hydration never leaves the page.
 * VITE_TS_PARENT_HERO_DISABLED=1 -> today's hero exactly (the "Forward link to parents" button, the /packs fallback link).
 */
export function tsParentHeroDisabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_TS_PARENT_HERO_DISABLED;
    return /^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return false;
  }
}
/** Owner rule (never "ask"; 3 Dec 2026 "make it Forward link to parents"): the same words as every other parent hand-off. */
export const TS_PARENT_HERO_LABEL = "Forward link to parents";
export const TS_PARENT_HERO_SURFACE = "ts_hero";
/** The pre-hydration Buy: this page, with the in-place resume PacksShop honours (readBuyResume). Never /packs. */
export const TS_SELF_BUY_PATH = `${TEST_SERIES_PATH}?buy=test_series`;

function shareErrorName(e: unknown): string {
  return e && typeof e === "object" && "name" in e ? String((e as { name: unknown }).name) : "";
}
const TESTS_ANCHOR = "ts-tests";
/** TS-HERO-1 (owner, 23 Nov 2026): the three steps under the headline. "Try one test free" = one free test (seriesAccess FREE_TESTS_ALLOWED); TS-FREE-CHECK-1: its written answers are marked too (testSeriesFreeCopy). */
const TS_HERO_STEPS: readonly string[] = ["Take the test", "Upload your answer sheet", "See marks for every step and where you lost them"];

/**
 * AI-VISIBILITY-2 (30 Nov 2026) - "how to choose a Class 10 test series", answer-first in the searcher's words, so an assistant asked
 * "best CBSE Class 10 test series 2027" can quote this page. Honest points the series meets; no competitor named, no "best" claim
 * about ourselves, no rupee figure (static markup is number-free; the price is on the page from the pack helpers). The competency
 * share is the full-length papers' own (samplePaperFacts.json: 40-41 of 80 marks per paper).
 */
export const TS_CHOOSE_H2 = "How to choose a CBSE Class 10 test series for 2027";
export const TS_CHOOSE_LEDE =
  "Looking for the best CBSE Class 10 test series for 2027? Check five things before you pay: the papers follow the 2026-27 board pattern, about half the marks are competency-based, written answers are marked step by step, you see where each mark was lost, and the price is clear and paid once.";
export const TS_CHOOSE_POINTS: readonly { readonly title: string; readonly body: string }[] = [
  { title: "Board pattern", body: "Every full-length test is an 80-mark paper in Sections A to E, the same sections and marks as the board paper." },
  { title: "Competency-based share", body: "About half the marks in each full-length test are competency-based questions (CBQs), as in the 2026-27 pattern." },
  { title: "Step marking", body: "You write on paper and upload a photo; every written answer is marked step by step, the way a CBSE examiner marks." },
  { title: "Where the marks went", body: "Your scorecard and your graded answer sheet show where each mark was lost." },
  { title: "Price", body: `One payment, ${TEST_SERIES_VALIDITY}. Nothing renews.` },
];
export function tsChooseFaq(total: number, chapterTests: number, fullMocks: number): { q: string; a: string } {
  return {
    q: "Which is the best CBSE Class 10 test series for 2027?",
    a: `The one whose papers match the board paper and whose written answers are marked the way the board marks them. Check that the full-length papers follow the 2026-27 pattern (80 marks, Sections A to E, about half competency-based), that written answers are marked step by step, that you see where each mark was lost, and that the price is a one-time payment. LazyTopper's Pre-Boards Test Series does all of these for Class 10 Maths and Science: ${total} tests (${chapterTests} chapter tests and ${fullMocks} full-length tests), ${TEST_SERIES_VALIDITY}, and it is also included in the Board Pass.`,
  };
}

function istToday(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

type Load = { state: "signed-out" } | { state: "loading" } | { state: "ready"; progress: SeriesProgress; focus?: Record<string, FocusSetProgress> };
function CalendarRibbon({ rows, current }: { rows: SeriesScheduleRow[]; current: SeriesScheduleRow["id"] | null }) {
  return (
    <ol className="lt-ts-cal" data-testid="ts-schedule">
      {rows.map((r, i) => (
        // The "Now" highlight is CSS on the row (:has the clock node), never a class: the capture strips the clock node, so the
        // static file never marks a row from the build machine's clock.
        <li key={r.id} className="lt-ts-cal__row" data-testid={`ts-cal-${r.id}`}>
          <span className="lt-ts-cal__dot" aria-hidden="true">
            {i + 1}
          </span>
          <span className="lt-ts-cal__when">
            {r.when}
            <span className="lt-ts-cal__now">{current === r.id ? <span data-lt-clock="" data-testid="ts-cal-now">Now</span> : null}</span>
          </span>
          <strong className="lt-ts-cal__title">{r.title}</strong>
          <span className="lt-ts-cal__body">{r.body}</span>
        </li>
      ))}
    </ol>
  );
}

function MockTrend({ load }: { load: Load }) {
  let body: ReactNode;
  if (load.state !== "ready") {
    body = (
      <p className="lt-ts-trend__empty">
        {load.state === "signed-out" ? "Sign in and take a full-length test to see your score trend here." : "Loading your scores…"}
      </p>
    );
  } else if (SUBJECTS.every((s) => load.progress.mockTrend[s].length === 0)) {
    body = <p className="lt-ts-trend__empty">Your score trend appears here once a full-length test is graded.</p>;
  } else {
    body = (
      <div className="lt-ts-trend__rows">
        {SUBJECTS.map((s) => (
          <div key={s} className="lt-ts-trend__row" data-testid={`ts-trend-${s}`}>
            <span className="lt-ts-trend__subj">{s}</span>
            <span className="lt-ts-trend__bars">
              {load.progress.mockTrend[s].length === 0 ? (
                <span className="lt-ts-trend__none">No graded test yet</span>
              ) : (
                load.progress.mockTrend[s].map((t) => (
                  <span key={t.code} className="lt-ts-trend__bar" title={`${t.code}: ${t.percent}%`}>
                    <progress max={100} value={t.percent} aria-label={`${t.code} ${t.percent}%`} />
                    <span className="lt-ts-trend__lbl">
                      M{t.n} · {t.percent}%
                    </span>
                  </span>
                ))
              )}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="lt-ts-trend" data-testid="ts-trend">
      <p className="lt-ts-trend__title">Your full-length test score trend</p>
      {body}
    </div>
  );
}

export default function TestSeriesPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const subscription = useSubscription();
  const signedIn = Boolean(user?.uid) && !user?.isLocalSession;
  const totals = useMemo(() => seriesTotals(), []);
  const chapters = useMemo(() => seriesChapterTests(), []);
  const mocks = useMemo(() => seriesFullMocks(), []);
  const rounds = useMemo(() => seriesMockRounds(), []);
  // TS-THEMES-1: the BONUS focus sets (not in `totals`: the series' own counts and copy are unchanged). None under the kill switch.
  const focusSets = useMemo(() => (tsFocusSetsDisabled() ? [] : allFocusSets()), []);
  const schedule = useMemo(() => seriesSchedule(predictCbseExamDate("10")), []);

  // TRACK-1A: GA4 `view_item` for the Test Series, once per visit to this page (this page sends no `pack_view`: its shop mounts with skipView).
  const viewSent = useRef(false);
  useEffect(() => {
    if (viewSent.current) return;
    viewSent.current = true;
    trackPackViewItem(["test_series"]);
  }, []);

  // After mount only: today's schedule row, the founding line and the prices (the capture strips every price and clock node).
  const [current, setCurrent] = useState<SeriesScheduleRow["id"] | null>(null);
  const [prices, setPrices] = useState<{ ts: string; bp: string; founding: string | null } | null>(null);
  useEffect(() => {
    const now = new Date();
    if (schedule) setCurrent(currentScheduleRow(schedule, istToday(now)));
    // TS-PACK-1: the Test Series price is the `test_series` SKU's ("₹999 + GST"); the Board Pass price is date-driven (founding
    // price till 30 Nov, list price from 1 Dec). The founding line shows only while that offer is really open.
    setPrices({
      // TS-PRICE-2: while the founding offer is open the card says "₹999 + GST · founding price till 30 Nov, then ₹1,499 + GST"; after it "₹1,499 + GST".
      ts: testSeriesFoundingClause(now) ? testSeriesPriceLine(now) : packPriceLabel("test_series", now),
      bp: boardPassPriceDisplay(now),
      founding: foundingOfferOpen(now) && FOUNDING_OFFER_LAST_DAY_LABEL !== null ? `Founding season: the Board Pass is ${boardPassPriceDisplay(now)} till ${FOUNDING_OFFER_LAST_DAY_LABEL}` : null,
    });
  }, [schedule]);

  const [load, setLoad] = useState<Load>({ state: "signed-out" });
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const [buyFrom, setBuyFrom] = useState<string | null>(null);
  const forwardOn = !tsParentForwardDisabled();
  // TS-PARENT-FORWARD-2: the wa.me link to show when neither the share sheet nor a WhatsApp window could open (a popup blocker).
  const [shareFallback, setShareFallback] = useState<{ testId: string; href: string } | null>(null);
  const parentHeroOn = !tsParentHeroDisabled();
  const freePickerOn = tsFreePickerOn();
  // Review blocker (#1898): shown only once auth has RESOLVED to signed out (PricingPage's showFreeCheck rule), never while it loads.
  const freePickerShown = !authLoading && !signedIn;
  // TS-PAYPATH-1: the signed-out hero's parent panel, opened by "Forward link to parents" (a tap: no first-paint shift).
  const [parentPanel, setParentPanel] = useState(false);

  // CHECKOUT-FAST-1: the Buy opens the checkout sheet / Razorpay. On INTENT only (the first touch, or the Buy scrolling into view; never on idle) fetch the
  // sheet chunk, open Razorpay's connections and load checkout.js - never at first paint, no order. VITE_CHECKOUT_WARM_DISABLED=1 = today's on-tap load.
  useEffect(() => {
    if (!isCheckoutWarmDisabled()) warmPacksCheckout({ intentOnly: true });
  }, []);

  // The section mounts on the tap, so the anchor jump happens once it exists.
  useEffect(() => {
    if (notebookOpen) document.getElementById("mistake-notebook")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [notebookOpen]);
  useEffect(() => {
    if (authLoading) return undefined;
    if (!signedIn || !user?.uid) {
      setLoad({ state: "signed-out" });
      return undefined;
    }
    let live = true;
    setLoad({ state: "loading" });
    getSessionRecordsFromCloud(user.uid)
      .then((records) => {
        if (live) setLoad({ state: "ready", progress: seriesProgress(records), focus: focusSetProgress(records) });
      })
      .catch(() => {
        if (live) setLoad({ state: "ready", progress: seriesProgress([]), focus: focusSetProgress([]) });
      });
    return () => {
      live = false;
    };
  }, [authLoading, signedIn, user?.uid]);

  const progress = load.state === "ready" ? load.progress : null;
  // Who owns what (server truth only): a Board Pass holder (paid premium), or a Test Series Pack owner (GET /api/packs/mine).
  const holdsPremium = signedIn && subscription.hydrated && isPaidPremium(subscription.status);
  const ownership = useTestSeriesOwnership(signedIn && subscription.hydrated && !holdsPremium ? user?.uid : null);
  const ownsSeries = signedIn && !holdsPremium && ownership.owns;
  const isOwner = holdsPremium || ownsSeries;
  // Not yet known (signed in, waiting for the subscription or the packs read): neither buy nor owner prompts, so an owner is
  // never told to buy what they own. A failed read stays unknown (the neutral CTA), never "owned".
  // MYPACKS-TS-1 (#1765) adds `phase` to the ownership hook; until it lands, the packs read is taken as answered once this page's
  // own records read has (same request moment). Only "ready" is known: "error" stays neutral, never a buy prompt.
  const phase = (ownership as { phase?: string }).phase;
  const ownershipKnown = phase !== undefined ? phase === "ready" : load.state === "ready";
  const ownerUnknown = signedIn && (!subscription.hydrated || (!holdsPremium && !ownershipKnown));

  /**
   * TS-PARENT-FORWARD-2 - signed out: share the message + this page's link. The share sheet first (Android / iOS: WhatsApp, SMS, any
   * app); a cancelled sheet is the student's choice. No sheet (desktop) or a refused one -> wa.me with the text in a new tab; if a
   * popup blocker stops that too, a real wa.me link appears under the button. Same event as the signed-in forward.
   */
  async function forwardSignedOut(testId: string) {
    trackPaywallAction("ask", "test_series");
    setShareFallback(null);
    const text = buildParentSeriesShareMessage({ lang: "en", url: `${window.location.origin}${TS_PARENT_SHARE_PATH}` });
    const nav = (typeof navigator !== "undefined" ? navigator : undefined) as ShareNavigator | undefined;
    if (nav && typeof nav.share === "function") {
      try {
        await nav.share({ text });
        return;
      } catch (e) {
        if (shareErrorName(e) === "AbortError") return;
      }
    }
    if (!openWhatsAppLink(text, (url, target) => window.open(url, target))) setShareFallback({ testId, href: whatsAppShareUrl(text) });
  }

  const allTests = useMemo(() => [...chapters, ...mocks], [chapters, mocks]);
  const nextTest = progress ? allTests.find((t) => (progress.byCode[t.code]?.status ?? "not-started") === "not-started") ?? null : null;

  // The Buy label: the TOTAL charged (packBuyLabel, never typed here, so the 1 Dec switch flows through), written after mount like every
  // clock-derived figure (the prerender capture strips it; the reserved slot keeps the button's size).
  const buyLabel = (
    // One <span>: the button is an inline-flex box, which would otherwise swallow the space before the figure ("·₹1,179").
    <span>
      Get the Test Series · <TsClockSlot variant="buy">{packBuyLabel("test_series")}</TsClockSlot>
    </span>
  );
  // ONE Buy per card, each its own button: in place (the shop's own checkout sheet opens HERE and closing it leaves the student on this
  // page) while packs are on and the series is offered; otherwise the old link to /packs, with `from` so closing it comes back here.
  const buyButton = (api: PacksShopApi, testId: string, className: string) =>
    api.buyEnabled && api.buyButton && isTestSeriesPackOffered() ? (
      api.buyButton("test_series", {
        label: buyLabel,
        className,
        testId,
        noteClass: "lt-ts-buynote",
        // Two Buy buttons share one purchase: only the tapped one shows the status lines (the hero's until a tap).
        onTap: () => setBuyFrom(testId),
        showStatus: (buyFrom ?? "ts-hero-buy") === testId,
      })
    ) : (
      <Link
        className={className}
        to={parentHeroOn && isTestSeriesPackOffered() ? TS_SELF_BUY_PATH : TEST_SERIES_BUY_FROM_PATH}
        data-testid={testId}
        onClick={(e) => {
          // #1898 review nit: a modified or middle click (open in a new tab / window) is the browser's, never intercepted.
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          // TS-FREE-PICKER (#1896 review nit): the static file's Buy is this page's `?buy=test_series` (the capture is built with packs
          // off, so the href must stay that for a tap before hydration - a production build has packs on and opens the checkout in
          // place). Once the page is LIVE, that self link is used only when the shop can sell here (packs on and the series offered);
          // otherwise the tap goes to the previous /packs fallback instead of reloading this page to do nothing.
          if (parentHeroOn && !(isPacksClientEnabled() && isTestSeriesPackOffered())) {
            e.preventDefault();
            navigate(TEST_SERIES_BUY_FROM_PATH);
          }
        }}
      >
        {buyLabel}
      </Link>
    );

  /**
   * TS-PARENT-FORWARD-1 - "Forward link to parents" under a Buy. Signed in: the shop's own parent action for the Test Series (null when
   * owned, paying, packs off or parent pay off), no QR (a tight card; the parent is on another phone). Signed out (TS-PARENT-FORWARD-2):
   * a button that shares this page (forwardSignedOut) - no sign-in. Only beside the in-place Buy (packs on, the series offered), while
   * payments are on, and - signed in - parent pay, or - signed out - pay-first "Who will use it?" (isSelfAttachClientEnabled: Who + self +
   * attach, all three - how a parent's payment reaches the child; any one off and the message's "pay, then enter my number" is untrue).
   * ★ CLS: the static capture is built with packs off (its Buy is the /packs link), so the SIGNED-OUT box is always rendered (a
   * reserved height, `--out`) and only its contents wait for the live flags: the first paint never moves when the button arrives.
   */
  const forwardArea = (api: PacksShopApi, hero: boolean) => {
    if (!forwardOn) return null;
    const inPlace = Boolean(api.buyEnabled && api.buyButton) && isTestSeriesPackOffered() && isPaymentsClientEnabled();
    const testId = hero ? "ts-hero-forward" : "ts-offer-forward";
    // TS-PAYPATH-1: the hero's equal-weight parent action (see tsParentHeroDisabled). The plan card below keeps today's button.
    if (hero && parentHeroOn) {
      if (signedIn) {
        return inPlace && isParentPayClientEnabled() ? (
          <div className="lt-ts-forward lt-ts-forward--hero" data-testid={testId}>
            {api.parentAsk("test_series", undefined, {
              surface: "test_series",
              parentFirst: true,
              forwardLabel: TS_PARENT_HERO_LABEL,
              onAsk: () => trackParentForward("clicked", true, "test_series", TS_PARENT_HERO_SURFACE),
              onQr: () => trackParentForward("qr_shown", true, "test_series", TS_PARENT_HERO_SURFACE),
            })}
          </div>
        ) : null;
      }
      const guestOn = inPlace && tsSelfAttachOn() && !isParentPayFirstDisabled();
      return (
        <div className="lt-ts-forward lt-ts-forward--out lt-ts-forward--hero" data-testid={testId}>
          {guestOn && (
            <>
              <button
                type="button"
                className="lt-ts-btn lt-ts-forward__btn lt-ts-forward__btn--hero"
                aria-expanded={parentPanel}
                data-testid="ts-hero-parent"
                onClick={() => {
                  // #1896 review nit: the tap that OPENS the panel counts as the page's "ask" (paywall_action {ask, test_series}), as the
                  // old signed-out forward did; closing it is not a second ask. The panel's own parent_forward_* events (surface ts_hero)
                  // are separate names, so nothing is counted twice.
                  if (!parentPanel) trackPaywallAction("ask", "test_series");
                  setParentPanel((v) => !v);
                }}
              >
                {TS_PARENT_HERO_LABEL}
              </button>
              {parentPanel && (
                <div className="lt-ts-forward__panel" data-testid="ts-hero-parent-panel">
                  <Suspense fallback={null}>
                    <ParentForwardGuest item={{ kind: "pack", sku: "test_series", label: "Test Series" }} flow="attach" surface={TS_PARENT_HERO_SURFACE} />
                    <RevealPanel />
                  </Suspense>
                </div>
              )}
            </>
          )}
        </div>
      );
    }
    if (signedIn) {
      return inPlace && isParentPayClientEnabled() ? (
        <div className="lt-ts-forward" data-testid={testId}>
          {api.parentAsk("test_series", undefined, { noQr: true, surface: "test_series" })}
        </div>
      ) : null;
    }
    return (
      <div className="lt-ts-forward lt-ts-forward--out" data-testid={testId}>
        {inPlace && tsSelfAttachOn() && (
          <>
            <button type="button" className="lt-ts-btn lt-ts-forward__btn" data-testid={`${testId}-share`} onClick={() => void forwardSignedOut(testId)}>
              {ASK_PARENT_LABEL}
            </button>
            {shareFallback?.testId === testId && (
              <a className="lt-ts-forward__wa" href={shareFallback.href} target="_blank" rel="noopener noreferrer" data-testid={`${testId}-wa`}>
                {TS_PARENT_SHARE_FALLBACK}
              </a>
            )}
          </>
        )}
      </div>
    );
  };

  /** The Test Series offer card. `hero`: the compact one in the hero (price, validity, per-test, Buy, the checks line); else the full plan card. */
  const tsOffer = (api: PacksShopApi, hero: boolean) => (
    <div className={`lt-ts-offer lt-ts-offer--ts${hero ? " lt-ts-offer--hero" : ""}`} data-testid={hero ? "ts-hero-offer" : "ts-offer-ts"}>
      <p className="lt-ts-offer__tag">Pre-boards</p>
      <p className="lt-ts-offer__name">Test Series</p>
      <p className="lt-ts-offer__price">{prices && <span data-lt-clock="" data-testid={hero ? "ts-hero-price" : "till-boards-figures"}>{prices.ts}</span>}</p>
      <p className="lt-ts-offer__valid" data-testid={hero ? "ts-hero-valid" : "ts-offer-valid"}>
        {TS_VALID_SHORT}
      </p>
      <TestSeriesPerTest testId={hero ? "ts-hero-per-test" : "ts-offer-per-test"} />
      {!hero && (
        <ul className="lt-ts-offer__list">
          <li>
            {totals.chapterTests} chapter tests + {totals.fullMocks} full-length board papers
          </li>
          <li>Written answers marked step by step, like a CBSE examiner</li>
          <li>Scorecard, weakest chapters and mistake notebook</li>
          <li>Download and print every paper</li>
        </ul>
      )}
      {ownsSeries ? (
        <p className="lt-ts-offer__owner" data-testid="ts-cta-owner">
          You own the Test Series.
        </p>
      ) : holdsPremium ? (
        <p className="lt-ts-offer__owner" data-testid="ts-cta-owner">
          Your Board Pass already includes every test.
        </p>
      ) : ownerUnknown ? (
        <p className="lt-ts-offer__owner" data-testid="ts-cta-checking">
          Checking your plan…
        </p>
      ) : (
        <>
          {buyButton(api, hero ? "ts-hero-buy" : "ts-cta-buy", "lt-ts-btn lt-ts-btn--primary lt-ts-offer__btn")}
          {forwardArea(api, hero)}
        </>
      )}
      {!ownsSeries && !holdsPremium && !ownerUnknown && (
        <details className="lt-ts-offer__checks" data-testid={hero ? "ts-hero-checks" : "ts-offer-checks"}>
          {/* TS-BP-OFFER-1 (owner, 26 Dec 2026: "a wall of texts"): the allowance and the re-check fee stay in view; the full rule is one tap away. */}
          <summary>{TS_CHECKS_SUMMARY}</summary>
          <p>{testSeriesChecksExplainer()}</p>
        </details>
      )}
    </div>
  );

  const offers = (api: PacksShopApi) => (
    <div className="lt-ts-offers" data-testid="ts-offers">
      {tsOffer(api, false)}
      <div className="lt-ts-offer lt-ts-offer--bp" data-testid="ts-offer-bp">
        <p className="lt-ts-offer__tag lt-ts-offer__tag--bp">Most complete</p>
        <p className="lt-ts-offer__name">Board Pass</p>
        <p className="lt-ts-offer__price">{prices && <span data-testid="till-boards-figures">{prices.bp}</span>}</p>
        <p className="lt-ts-offer__valid" data-testid="ts-offer-bp-valid">{TS_VALID_SHORT}</p>
        <ul className="lt-ts-bpf" data-testid="ts-bp-strengths">
          {BP_STRENGTHS.map((f) => (
            <li key={f.title} className="lt-ts-bpf__row">
              <svg className="lt-ts-bpf__icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d={f.icon} />
              </svg>
              <span>
                <strong>{f.title}</strong>
                <span>{f.line}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="lt-ts-bpf__plus">+ all {totals.total} Test Series tests included</p>
        {!holdsPremium && (
          <p className="lt-ts-offer__later" data-testid="ts-bp-later">
            {ownsSeries
              ? "You own the Test Series, so you pay only the difference."
              : "Already have the Test Series? Pay only the difference."}
          </p>
        )}
        {holdsPremium ? (
          <Link className="lt-ts-btn lt-ts-btn--ghost lt-ts-offer__btn" to="/board-pass" data-testid="ts-bp-link">
            Your Board Pass →
          </Link>
        ) : (
          <>
            {/* TS-BP-OFFER-1: the Board Pass can be BOUGHT from here (the shared one-tap checkout link), with the details one tap away. */}
            <Link className="lt-ts-btn lt-ts-btn--primary lt-ts-offer__btn" to={BOARD_PASS_BUY_PATH} data-testid="ts-bp-buy">
              {/* A Test Series owner is charged the difference (server-priced), so the full total is never named to them. */}
              {ownsSeries ? (
                "Move up to the Board Pass →"
              ) : (
                <span>
                  Get the Board Pass · <TsClockSlot variant="buy">{buyDisplay(tillBoardsPriceInr(Date.now()))}</TsClockSlot>
                </span>
              )}
            </Link>
            <Link className="lt-ts-offer__more" to="/board-pass" data-testid="ts-bp-link">
              See everything in the Board Pass →
            </Link>
          </>
        )}
      </div>
    </div>
  );

  const showOffer = !isOwner && !ownerUnknown;

  return (
    <>
      <main className="lt-sp lt-ts" aria-label={`LazyTopper ${TEST_SERIES_NAME}`}>
        {/* PAY-RETURN-1 (review N3): the Meta ad landing page; PacksShop is embedded here so it does not mount the resume itself. */}
        <PayReturnResume />
        <UnpaidOrderNudge />
        <PacksShop embedded hideMyPacks skipView inPlace returnPath={TEST_SERIES_PATH}>
          {(api) => (
            <>
              <header className="lt-ts-hero" aria-labelledby="ts-h1">
                <div className="lt-sp__w lt-ts-hero__in">
                  <div className="lt-ts-hero__copy">
                    <h1 id="ts-h1" className="lt-ts-hero__h1">
                      {/* TS-H1-KEYWORD-1 (owner, 24 Nov 2026): the eyebrow lives INSIDE the h1 so the crawled/accessible heading starts with
                          "CBSE Class 10 Test Series" (Google Ads relevance); it is styled as the eyebrow (display:block, uppercase via CSS). */}
                      <span className="lt-sp-eyebrow lt-ts-hero__eyebrow">CBSE Class 10 Test Series · Maths &amp; Science</span>{" "}
                      {/* TS-HERO-1 (owner, 23 Nov 2026): the page leads with the promise. Two fixed lines from 768 px (Fraunces swapping in for its
                          fallback re-wrapped one line into two: a desktop shift). */}
                      <span className="lt-ts-hero__h1-l">Write on paper. Snap a photo.</span>{" "}
                      <span className="lt-ts-hero__h1-l">Get every step marked like a CBSE examiner — in minutes.</span>
                    </h1>
                    <ol className="lt-ts-hero__steps" data-testid="ts-hero-steps">
                      {TS_HERO_STEPS.map((t, i) => (
                        <li key={t} className="lt-ts-hero__step">
                          <span className="lt-ts-hero__stepn" aria-hidden="true">
                            {i + 1}
                          </span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="lt-ts-hero__lede" data-testid="ts-contents">
                      <strong>
                        {totals.chapterTests} chapter tests + {totals.fullMocks} full-length mock tests
                      </strong>{" "}
                      · {testSeriesFreeCopy().heroLede}
                    </p>
                  </div>
                  {/* Price + action beside the headline (desktop) / straight under it (phone): above the fold. */}
                  <div className="lt-ts-hero__side">
                    {showOffer ? (
                      tsOffer(api, true)
                    ) : (
                      <div className="lt-ts-hero__cta">
                        {isOwner ? (
                          nextTest ? (
                            <Link className="lt-ts-btn lt-ts-btn--primary" to={nextTest.href} data-testid="ts-continue">
                              Continue: {nextTest.code} →
                            </Link>
                          ) : (
                            <a className="lt-ts-btn lt-ts-btn--primary" href={`#${TESTS_ANCHOR}`} data-testid="ts-continue">
                              Continue your tests →
                            </a>
                          )
                        ) : (
                          <a className="lt-ts-btn lt-ts-btn--primary" href={`#${TESTS_ANCHOR}`} data-testid="ts-cta-tests">
                            See all {totals.total} tests ↓
                          </a>
                        )}
                      </div>
                    )}
                    {/* TS-BP-OFFER-1: one slim row under the Test Series card, so a visitor learns the Board Pass exists before the test picker.
                        Nobody who already owns either plan sees it. */}
                    {showOffer && (
                      <Link className="lt-ts-bprow" to="/board-pass" data-testid="ts-hero-bp">
                        <span className="lt-ts-bprow__txt">
                          <strong>
                            Board Pass · <TsClockSlot variant="amt">{boardPassPriceDisplay(Date.now())}</TsClockSlot>
                          </strong>
                          <span className="lt-ts-bprow__chips">
                            {BP_STRENGTHS.map((f) => (
                              <span key={f.chip}>{f.chip}</span>
                            ))}
                          </span>
                          <span>Includes all {totals.total} tests</span>
                        </span>
                        <span className="lt-ts-bprow__go" aria-hidden="true">→</span>
                      </Link>
                    )}
                    {/* Signed-in-only box with a reserved height. Not a <section>: the capture strip removes the sign-in pair only. */}
                    <div className="lt-ts-me" data-testid="ts-progress">
                      {load.state === "signed-out" ? (
                        <>
                          <p className="lt-ts-me__txt">Track your progress through all {totals.total} tests.</p>
                          <a className="lt-ts-me__signin" href={LOGIN_HREF} data-testid="ts-signin">
                            Sign in
                          </a>
                        </>
                      ) : progress ? (
                        <>
                          <p className="lt-ts-me__txt" data-testid="ts-done">
                            <strong>
                              {progress.done} of {progress.total}
                            </strong>{" "}
                            tests done.
                          </p>
                          <progress className="lt-ts-me__bar" max={progress.total} value={progress.done} aria-label="Tests done" />
                          <a href="#mistake-notebook" className="lt-ts-me__nb" data-testid="ts-notebook-link" onClick={() => setNotebookOpen(true)}>
                            Open my mistake notebook
                          </a>
                        </>
                      ) : (
                        <p className="lt-ts-me__txt">Loading your progress…</p>
                      )}
                    </div>
                  </div>
                  {/* TS-FREE-PICKER: signed out only - "Take 1 test free", the four sample papers that open without sign-in. After the
                      Buy / parent-forward box on a phone (never pushes them down); under the headline column on desktop (CSS grid area
                      "free").
                      ★ Review blocker (#1898): while auth is still loading `user` is null, so a paying student would have been told "no
                      sign-in needed". The box is IN the DOM (space reserved: no shift when it shows) but INVISIBLE - `visibility: hidden`
                      by default in CSS - until auth has resolved to signed out; then the `lt-ts-free-on` marker just before it reveals it
                      (an adjacent-sibling rule). Signed in, the whole block goes. The marker carries `data-lt-clock`, so the prerender
                      capture strips it: the STATIC file always has the box hidden, whoever opens it. While hidden it is also aria-hidden
                      and inert, its links leave the tab order, and a tap sends nothing. */}
                  {!signedIn && freePickerOn && freePickerShown && <span className="lt-ts-free-on" data-lt-clock="" hidden />}
                  {!signedIn && freePickerOn && (
                    <div className="lt-ts-hero__free" data-testid="ts-free-slot" aria-hidden={freePickerShown ? undefined : true} inert={!freePickerShown}>
                      <TsFreeSamplePicker hidden={!freePickerShown} />
                    </div>
                  )}
                  <div className="lt-ts-hero__more">
                    <TestSeriesExaminerLine testId="ts-hero-examiner" />
                    <p className="lt-ts-hero__rule" data-testid="ts-rule">
                      {testSeriesFreeCopy().accessLine}
                    </p>
                  </div>
                </div>
              </header>

              <section className="lt-sp__w lt-ts-sec" id={TESTS_ANCHOR} aria-labelledby="ts-tests-h">
                <h2 id="ts-tests-h" className="lt-sp-h2">
                  Take a test
                </h2>
                <p className="lt-sp-lede" data-testid="ts-picker-lede">
                  {totals.papersPerChapter > 1 ? `${totals.papersPerChapter} board-pattern tests per chapter` : "One board-pattern test per chapter"}, plus{" "}
                  {totals.mocksPerSubject} full-length mock tests per subject. Pick one and start.
                </p>
                <TestSeriesPaperPicker
                  chapters={chapters}
                  mocks={mocks}
                  rounds={rounds}
                  progress={progress}
                  mocksPerSubject={totals.mocksPerSubject}
                  focusSets={focusSets}
                  focusProgress={load.state === "ready" ? load.focus ?? null : null}
                  focusCount={focusSets.length > 0 ? focusSetCount() : 0}
                  layout="tiles"
                  howHref="#ts-how-h"
                />
                {load.state === "ready" && <MockTrend load={load} />}
              </section>

              <section className="lt-sp__w lt-ts-sec" aria-labelledby="ts-offers-h">
                {isOwner ? (
                  <div className="lt-ts-plans" data-testid="ts-plans">
                    <h2 id="ts-offers-h" className="lt-ts-plans__h">
                      <button
                        type="button"
                        className="lt-ts-acc__btn lt-ts-plans__btn"
                        aria-expanded={plansOpen}
                        aria-controls="ts-plans-panel"
                        onClick={() => setPlansOpen((v) => !v)}
                        data-testid="ts-plans-toggle"
                      >
                        <span className="lt-ts-acc__title">Upgrade / other plans</span>
                        <span className="lt-ts-acc__chev" aria-hidden="true" />
                      </button>
                    </h2>
                    <div id="ts-plans-panel" hidden={!plansOpen}>
                      {offers(api)}
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 id="ts-offers-h" className="lt-sp-h2">
                      Take all {totals.total} tests
                    </h2>
                    <p className="lt-sp-lede">{testSeriesFreeCopy().plansLede}</p>
                    {/* The Board Pass founding-price line sits here, beside the plan comparison (the products sell each other). Clock-derived:
                        written after mount and stripped from the capture. Not shown to anyone who already owns the series. */}
                    {!ownerUnknown && (
                      <p className="lt-ts-plans__urgency" data-testid="ts-urgency">
                        {prices?.founding ? <span data-lt-clock="">{prices.founding}</span> : null}
                      </p>
                    )}
                    {offers(api)}
                  </>
                )}
              </section>

              {/* CC27-SITE-1: the bonus. Holders get the download rows; everyone else reads what is inside. */}
              <div className="lt-sp__w"><Cc27HolderSection holder="series" /></div>
              <div className="lt-sp__w"><Cc27DetailBlock product="ts" /></div>

              <section className="lt-sp__w lt-ts-sec" aria-labelledby="ts-how-h">
                <div className="lt-ts-how" data-testid="ts-how">
                  <h2 id="ts-how-h" className="lt-sp-h2">
                    How your tests are marked
                  </h2>
                  <ul className="lt-ts-how__list">
                    <li>Section A (the MCQs) is marked the moment you submit, free on every account.</li>
                    <li>
                      {TEST_SERIES_WRITTEN_SECTIONS}: write on paper and upload a photo. <strong>The Test Series checks every written
                      answer step by step</strong>, {testSeriesChecksCopy()}, like a CBSE examiner, and shows where each
                      mark was lost.
                    </li>
                    <li>Downloading and printing these papers comes with the Test Series and the Board Pass.</li>
                  </ul>
                </div>
              </section>

              <section className="lt-sp__w lt-ts-sec" aria-labelledby="ts-choose-h" data-testid="ts-choose">
                <h2 id="ts-choose-h" className="lt-sp-h2">
                  {TS_CHOOSE_H2}
                </h2>
                <p className="lt-sp-lede">{TS_CHOOSE_LEDE}</p>
                <ul className="lt-ts-how__list">
                  {TS_CHOOSE_POINTS.map((p) => (
                    <li key={p.title}>
                      <strong>{p.title}:</strong> {p.body}
                    </li>
                  ))}
                </ul>
              </section>

              <div className="lt-sp__w lt-ts-sec">
                <SalesFaq items={[tsChooseFaq(totals.total, totals.chapterTests, totals.fullMocks), ...(checksPolicyLive() ? [{ q: CHECKS_FAQ_Q, a: CHECKS_FAQ_A }] : []), fairUseFaq()]} headingId="ts-faq-h" testId="ts-faq" />
              </div>

              {schedule && (
                <section className="lt-sp__w lt-ts-sec" aria-labelledby="ts-cal-h">
                  <h2 id="ts-cal-h" className="lt-sp-h2">
                    Your pre-boards calendar
                  </h2>
                  <p className="lt-sp-lede">A recommended plan, not a lock: take any test whenever you are ready.</p>
                  <CalendarRibbon rows={schedule} current={current} />
                </section>
              )}
              {/* TS-ANALYSIS-1 — last in the page, so opening it moves nothing above it. */}
              {notebookOpen && progress && user?.uid && (
                <section className="lt-sp__w" id="mistake-notebook" aria-label="Mistake notebook" data-testid="ts-notebook">
                  <Suspense fallback={null}>
                    <MistakeNotebookSection uid={user.uid} returnTo={TEST_SERIES_PATH} />
                  </Suspense>
                </section>
              )}
            </>
          )}
        </PacksShop>
      </main>
      {/* TS-UX-PAGE-1: footer links grow to >= 44 px tap targets on this page only. */}
      <div className="lt-ts-foot">
        <PublicLegalFooter />
      </div>
    </>
  );
}
