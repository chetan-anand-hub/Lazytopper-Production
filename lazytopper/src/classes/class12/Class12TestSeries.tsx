import { Suspense, lazy, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";

import TestSeriesPaperPicker from "../../components/testSeries/TestSeriesPaperPicker";
import SalesFaq from "../../components/salesPages/SalesFaq";
import PayTrustRow from "../../components/pricing/PayTrustRow";
import { openWhatsAppLink, type ShareNavigator } from "../../components/results/share/shareScore";
import { whatsAppShareUrl } from "../../components/results/share/shareCardModel";
import { FOOTER_SOCIAL } from "../../config/socialProfiles";
import { LEGAL_ENTITY_NAME } from "../../config/legalEntity";
import { buyDisplay, formatInr } from "../../config/pricing";
import { useAuth } from "../../context/AuthContext";
import { testSeriesChecksExplainer } from "../../lib/packs/packLabels";
// C12-CHECKS-1: the checks-policy words (1 per full paper, 2 per chapter test, Rs 29 + GST re-check) once the cutoff passes.
import { checksPolicyLive, CHECKS_FAQ_A } from "../../lib/checksPolicy/checksPolicy";
import { freeWrittenCheckDisabled } from "../../lib/testSeries/seriesAccess";
import { isC12SignedOutSample } from "../../lib/testSeries/signedOutAttempt";
import { C12_FM_MIN_CBQ_MARKS, C12_FM_TOTAL_MARKS_OF, c12IsScienceProduct, type C12Product } from "../../lib/testSeriesC12/c12Catalogue";
import { c12ReadyCount } from "../../lib/testSeriesC12/c12Paper";
import { buyC12Series, c12PayFirstMode, readC12BuyParam, type C12BuyOutcome, type C12PayFirstMode } from "../../lib/testSeriesC12/c12Checkout";
// C12-PAYFIRST-1: Class 10's own signed-out pay-first pieces (in-app hop / guard, the up-front "Pay in Chrome" option, the parent panel,
// the page-reset resume), each reused as is. This page is a lazy route, so none of it reaches the entry chunk.
import { newCheckoutAttemptId } from "../../analytics/analytics";
import { trackPackCheckout, trackPackPurchase, type PackCheckoutDetails } from "../../lib/packs/packAnalytics";
import { chargedValueInr } from "../../config/pricing";
import { inAppPayFirstHop } from "../../utils/inAppPayFirst";
import { inAppPayGuard } from "../../utils/inAppPayGuard";
import InAppPayChoice from "../../components/payRescue/InAppPayChoice";
import PayRescueCard from "../../components/payRescue/PayRescueCard";
import InAppPayGuardHost from "../../components/payRescue/InAppPayGuardHost";
import { isParentPayFirstDisabled } from "../../components/payRescue/parentForward";
import PayReturnResume from "../../components/payReturn/PayReturnResume";
import { readPendingOrders } from "../../services/payReturn";
import { GUEST_CLAIMED_EVENT, claimOncePerSession, type GuestClaimedDetail } from "../../services/guestPay";
// Class 10's signed-in "Payment received" pop-up (its own lazy chunk), with the after-payment GST state + PIN (PostPayGst) inside it.
import PaidSheetLazy, { paidSheetEnabled, preloadPaidSheet } from "../../components/checkoutWho/PaidSheetLazy";
import { isSelfAttachClientEnabled } from "../../services/checkoutWho";
import { c12PayName, isC12PaySku } from "../../lib/testSeriesC12/c12PayNames";
import { C12_PAPER_DIFFICULTY } from "../../lib/testSeriesC12/c12Difficulty";
import { readC12Ownership, useC12Ownership, type C12OwnershipState } from "../../lib/testSeriesC12/c12Ownership";
import {
  C12_COMBO_BASE_INR,
  C12_PRODUCT_INFO,
  c12BuyInfo,
  c12BuyPath,
  C12_COMBO_INFO,
  isC12Combo,
  type C12Buyable,
  C12_SERIES_VALID_TILL,
  c12PriceLine,
  c12ProductEnabled,
  c12ProductOfRoute,
  c12SeriesPath,
} from "../../lib/testSeriesC12/c12Products";
import { c12ComboEnabled } from "../../lib/testSeriesC12/c12Flag";
import { C12_CHECKS_SELLING_LINE, c12ChecksShort } from "../../lib/testSeriesC12/c12ChecksCopy";
import { c12CurrentRow, c12Schedule, type C12ScheduleRow } from "../../lib/testSeriesC12/c12Schedule";
import { c12DifficultyKeyOf, c12PickerSubject, c12SeriesItems, c12SeriesProgress, type C12SeriesItems } from "../../lib/testSeriesC12/c12SeriesModel";
import type { SeriesProgress } from "../../lib/testSeries/testSeries";
import { getSessionRecordsFromCloudIn } from "../../services/sessionRecords";
import { class12PaperPath, class12SurfacePath, findPaper, findSubject } from "../registry";
import Class12Page, { useClass12Title } from "./Class12Page";
import { rememberMathsPaper, rememberTsSubject } from "./paperPref";
import C12SubjectTabs from "./C12SubjectTabs";
import "../../components/salesPages/salesPages.css";
import "../../pages/testSeriesPage.css";
import "../../components/packs/testSeriesPerTest.css";
import "../../components/testSeries/seriesChooser.css";
import "./class12TestSeries.css";
import "./class12Pcm.css";
import { C12MarkedSample } from "./C12MarkedSample";

// MISTAKE-NOTEBOOK-PDF-1: the Class 12 Mistake notebook (with its PDF download), mounted on the student's tap only.
const C12MistakeNotebookSection = lazy(() => import("../../components/testAnalysis/C12MistakeNotebookSection"));

/**
 * `/class-12/maths/:paper/test-series` (C12-TS-UI-1; C12-TS-RUNNER-1 moved it onto the Class 10 /test-series markup; C12-TS-UI-REVAMP-1,
 * owner 12 Dec 2026: "real poor UI - needs a UI revamp"). The Class 10 page's OWN grammar - its hero, offer card, "Take 1 test free" box,
 * paper picker, "How to choose", Questions, pre-boards calendar and footer classes (testSeriesPage.css, salesPages.css) - with Class 12
 * content only. The Class 12-only layout rules live in class12TestSeries.css under `.lt-c12-ts`, so Class 10 is untouched.
 *
 * Layout: a 2-line headline; ONE plan card (the hero's right column on desktop, straight after the headline on a phone) - never a second
 * copy lower down; the Standard (041) | Applied (241) segment is the first row of the "Take a test" card, where Class 10 shows
 * Maths | Science; a sticky Buy bar on phones once the card has scrolled away.
 *
 * Data paths are unchanged: ownership and the free test from the server (useC12Ownership, GET /api/packs/mine?c12=1), progress from this
 * student's Class 12 records only, Buy through buyC12Series. One product (Standard 041 or Applied 241), Rs 1,499 + GST, valid till
 * 31 Mar 2027. No Board Pass, no Class 10 product or price anywhere. Dark until VITE_TS_C12_ENABLED=1 ("Coming soon").
 */
export const C12_TS_H1_LINES = ["Write on paper. Snap a photo.", "Get every step marked like a CBSE examiner."] as const;
const C12_TS_HERO_STEPS: readonly string[] = [
  "Take the test",
  "Upload your answer sheet",
  "See marks for every step and where you lost them",
];
/** Class 10's label for the same action (components/pricing/PaywallActions ASK_PARENT_LABEL), kept in step by the page test. */
export const C12_TS_PARENT_LABEL = "Forward link to parents";
/** The picker's remembered choice, per product (never Class 10's "lt-ts-picker"). */
const memoryKeyOf = (product: C12Product) => `lt-ts-picker-c12-${product}`;

/** "₹19 per test" (1499 / 80 = 18.74): the base price over the product's 80 tests, whole rupees (Class 10's rule, seriesPerTest.ts). */
export function c12PerTestLine(baseInr: number, total: number): string {
  return `₹${Math.round(baseInr / Math.max(1, total))} per test`;
}

/**
 * CHEM-PRODUCT-1: the product's name in copy - "Class 12 Maths Test Series · Standard (041)" (unchanged) or
 * "Class 12 Chemistry Test Series (043)" (owner ruling 19 Dec 2026).
 */
export function c12SeriesName(product: C12Product): string {
  const info = C12_PRODUCT_INFO[product];
  return c12PayName(info.sku) ?? `Class 12 ${info.subjectLabel} Test Series · ${info.shortLabel}`;
}

/** CHEM-PRODUCT-1: competency-based marks per full paper - Maths at least 40 of 80 (owner 12 Dec); Chemistry at least half of 70.
 *  PHYS-PRODUCT-1: Physics the same as Chemistry (half of its 70); BIO-PRODUCT-1: Biology too. */
function cbqMarksOf(product: C12Product): number {
  return c12IsScienceProduct(product) ? Math.ceil(C12_FM_TOTAL_MARKS_OF[product] / 2) : C12_FM_MIN_CBQ_MARKS;
}

/** The message a student forwards to a parent: what it is, the price, the link, and how the payment reaches the STUDENT's account. */
export function c12ParentMessage(product: C12Product, url: string): string {
  const info = C12_PRODUCT_INFO[product];
  return (
    `I'd like the LazyTopper ${info.subjectLabel === "Maths" ? `Class 12 Maths Test Series, ${info.shortLabel}` : c12SeriesName(product)}: ${c12PriceLine()}. One payment, nothing renews.\n${url}\n` +
    "It has to be bought on my account, so please pay on my phone while I'm signed in."
  );
}

function istToday(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** The title of a paper the server pinned as the free test ("TS12S-CT-03" -> "Matrices, paper 1"), or null. */
function paperTitleOfKey(items: C12SeriesItems, key: string | null): { title: string; href: string } | null {
  if (!key) return null;
  const code = key.replace(/^TS12/, "C12");
  const ch = items.chapters.find((c) => c.code === code);
  if (ch) {
    const many = items.chapters.filter((c) => c.baseCode === ch.baseCode).length > 1;
    return {
      title: `${ch.label} chapter test${many ? `, paper ${ch.paper}` : ""}`,
      href: ch.href,
    };
  }
  const m = items.mocks.find((x) => x.code === code);
  return m ? { title: `Full-length paper ${m.n}`, href: m.href } : null;
}

function ComingSoon({ product }: { product: C12Product }) {
  const info = C12_PRODUCT_INFO[product];
  return (
    <main className="lt-sp lt-ts lt-c12-ts" data-testid="c12-ts-soon">
      <header className="lt-ts-hero">
        <div className="lt-sp__w lt-ts-hero__in">
          <div className="lt-ts-hero__copy">
            <h1 className="lt-ts-hero__h1">
              <span className="lt-sp-eyebrow lt-ts-hero__eyebrow">CBSE {c12SeriesName(product)}</span>{" "}
              <span className="lt-ts-hero__h1-l">Coming soon.</span>
            </h1>
            <p className="lt-ts-hero__lede">
              The Class 12 {info.subjectLabel} Test Series is on its way. It is not open yet, so there is nothing to take or buy here today.
            </p>
            <Link
              className="lt-ts-btn lt-ts-btn--ghost"
              to={info.subjectSlug === "maths" ? class12PaperPath("maths", info.paperSlug) : `/class-12/${info.subjectSlug}`}
            >
              Back to {info.subjectSlug === "maths" ? info.label : `Class 12 ${info.label}`}
            </Link>
          </div>
        </div>
      </header>
    </main>
  );
}

type Buying = "idle" | "busy" | C12BuyOutcome["status"];

/** C12-PAYFIRST-1: the pay-first sheets (Class 10's CheckoutSheet / GuestPaySheet with a Class 12 item) - their own lazy chunk. */
const C12PayFirst = lazy(() => import("./C12PayFirst"));
// The parent hand-off panel (WhatsApp first, then a QR) - Class 10's ParentForwardGuest, lazy as on its Test Series page.
const ParentForwardGuest = lazy(() => import("../../components/payRescue/ParentForwardGuest"));

/** The analytics surface of a Class 12 Buy (the in-app guard / hop events and the Buy's own events). */
export const C12_TS_SURFACE = "c12_test_series";

export interface C12BuyOptions {
  /** The page the Buy is on (sign-in-first and `?buy=` return here). Default: this product's Test Series page. */
  returnPath?: string;
  /** The in-app hop / guard analytics surface. */
  surface?: string;
  /** Auth still resolving: a `?buy=` arrival waits. */
  authLoading?: boolean;
  /** The server's ownership state: a signed-in `?buy=` arrival waits for it and never charges an owner. */
  state?: C12OwnershipState;
}

/** C12-PAYFIRST-1: is a Class 12 order of THIS device still pending (a page that reset under a UPI app)? Only then the resume mounts. */
function hasC12PendingOrder(): boolean {
  try {
    return readPendingOrders().some((e) => e.buy?.kind === "pack" && isC12PaySku(e.buy.sku));
  } catch {
    return false;
  }
}

/**
 * The Buy, shared by the plan card and the phone's sticky bar: one purchase, one status.
 * Signed in: unchanged (buyC12Series - the existing order / Razorpay / verify), plus the Class 10 checkout + purchase events.
 * C12-PAYFIRST-1 - signed OUT, Class 10's flow (PacksShop.handleBuy's signed-out branch, step for step): the Instagram / Facebook hop or the
 * in-app guard first, then the checkout event, then the pay-first sheet (`sheet`, rendered by the caller) - pay first, sign in after. With
 * the Class 10 switches off (or VITE_C12_PAYFIRST_DISABLED=1), the old sign-in redirect exactly. A `?buy=<this sku>` arrival resumes: signed
 * out -> the sheet's Pay step; signed in -> the signed-in checkout once ownership is known (never for an owner).
 */
export function useC12Buy(product: C12Buyable, uid: string | null, refresh: () => void, opts: C12BuyOptions = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const info = c12BuyInfo(product);
  const returnPath = opts.returnPath ?? c12BuyPath(product);
  const surface = opts.surface ?? C12_TS_SURFACE;
  const [buying, setBuying] = useState<Buying>("idle");
  const [guest, setGuest] = useState<{ tap: boolean; mode: Exclude<C12PayFirstMode, null> } | null>(null);
  // PAID-SHEET-1 (as Class 10): the signed-in buyer's "Payment received" pop-up, for the order just verified.
  const [paid, setPaid] = useState<{ orderId: string; moved?: boolean } | null>(null);
  // Owner ruling 1 Dec 2026 (as Class 10): a payment that FAILED and closed the sheet shows the rescue (Try again + the parent hand-off).
  const [rescue, setRescue] = useState(false);
  const details: PackCheckoutDetails = { sku: info.sku, itemName: c12PayName(info.sku) ?? info.shortLabel, valueInr: info.baseInr };
  const onBuyRef = useRef<(o?: { resumed?: boolean }) => Promise<void>>(async () => undefined);
  const onBuy = async (o: { resumed?: boolean } = {}) => {
    const resumed = o.resumed === true;
    if (!uid) {
      const mode = c12PayFirstMode();
      if (!mode) {
        navigate(`/login?redirect=${encodeURIComponent(c12BuyPath(product))}`);
        return;
      }
      const buy = { kind: "pack" as const, sku: info.sku };
      // INAPP-PAY-FIRST-1 / PAY-DROPOFF-1 (#2103): Instagram / Facebook - the hop, or the copy-first guard sheet. Never for a ?buy= arrival.
      if (inAppPayFirstHop({ automatic: resumed, signedIn: false, surface, sku: info.sku, buy })) return;
      if (inAppPayGuard({ automatic: resumed, signedIn: false, surface, buy, proceed: () => void onBuyRef.current(o) })) return;
      // BUY-PATH-1: the funnel's checkout event at the TAP (a ?buy= arrival sends none, as on Class 10).
      if (!resumed) trackPackCheckout(details, { signedIn: false });
      setGuest({ tap: !resumed, mode });
      return;
    }
    setBuying("busy");
    setRescue(false);
    const attemptId = newCheckoutAttemptId();
    trackPackCheckout(details, { signedIn: true, ...(resumed ? { resumed: true } : {}), attemptId });
    // GST-AFTER-PAY-1 (as PacksShop): with the paid pop-up on, nothing stands between the Buy and Razorpay; the state + PIN come after.
    const sheetOn = paidSheetEnabled();
    if (sheetOn) preloadPaidSheet();
    const out = await buyC12Series(product, undefined, { postPay: sheetOn });
    // PURCHASE-EVENT-1 (as Class 10): a server-verified payment is a sale - GA4 + Meta + Ads, once per order id; value = charged.
    if (out.status === "paid") trackPackPurchase({ ...details, valueInr: chargedValueInr(out.amountInr, details.valueInr), transactionId: out.orderId || attemptId });
    setBuying(out.status);
    if (out.status === "dismissed" && out.afterFailure) setRescue(true); // a plain close stays quiet, as on Class 10
    if (out.status === "paid" && sheetOn) setPaid({ orderId: out.orderId });
    if (out.status === "paid" || out.status === "already_owned" || out.status === "pending") refresh();
  };
  onBuyRef.current = onBuy;

  // A `?buy=<this sku>` arrival: strip it first (a reload never re-triggers), then resume once.
  const resumeDone = useRef(false);
  const [resuming, setResuming] = useState(false);
  const aliveRef = useRef(true);
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);
  const state = opts.state;
  // A `?buy=` arrival opens no pay sheet while the product's papers are still "arriving" (its page shows no Buy then; a combo: any of its series).
  const arriving = (isC12Combo(product) ? C12_COMBO_INFO[product].components : [product]).some((p) => c12ReadyCount(p) === 0);
  useEffect(() => {
    if (resumeDone.current || opts.authLoading || !readC12BuyParam(location.search, product)) return;
    if (uid && (!state || state.phase === "loading" || state.phase === "signed-out")) return; // ownership first
    resumeDone.current = true;
    const rest = new URLSearchParams(location.search);
    rest.delete("buy");
    const search = rest.toString();
    navigate({ pathname: location.pathname, search: search ? `?${search}` : "", hash: location.hash }, { replace: true });
    if (arriving) return;
    if (!uid) {
      if (c12PayFirstMode() !== null) void onBuyRef.current({ resumed: true });
      return;
    }
    if (state?.phase !== "ready" || state.owns) return;
    // Review fix 1 (money): a signed-in arrival never auto-charges a POSSIBLE owner. A guest purchase of this product may still be
    // attaching (the sign-in claim in flight): wait for that claim to settle (claimOncePerSession joins the running one, or runs it
    // once), re-read ownership from the server, and only then open the checkout - an owner sees "You own ..." instead. A failed
    // re-read starts nothing. The student's own Buy tap is unchanged (one tap, Razorpay at once).
    const buyer = uid;
    setResuming(true);
    void (async () => {
      try {
        await claimOncePerSession(buyer).catch(() => null);
        const fresh = await readC12Ownership(product).catch(() => null);
        if (!aliveRef.current) return;
        if (fresh === null) return;
        if (fresh.owns) {
          refresh();
          return;
        }
        await onBuyRef.current({ resumed: true });
      } finally {
        if (aliveRef.current) setResuming(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.authLoading, uid, state, location.search, location.pathname, location.hash, product, navigate]);

  // A sign-in claim (or "Put it on this account") attached THIS product: re-read ownership so the page says "You own".
  useEffect(() => {
    const onClaimed = (e: Event) => {
      const d = (e as CustomEvent<GuestClaimedDetail>).detail;
      if (d && Array.isArray(d.items) && d.items.some((i) => i.sku === info.sku)) refresh();
    };
    window.addEventListener(GUEST_CLAIMED_EVENT, onClaimed);
    return () => window.removeEventListener(GUEST_CLAIMED_EVENT, onClaimed);
  }, [info.sku, refresh]);

  const name = c12PayName(info.sku) ?? info.shortLabel;
  const sheet: ReactNode = guest ? (
    <Suspense fallback={null}>
      <C12PayFirst product={product} mode={guest.mode} tap={guest.tap} returnPath={returnPath} onClose={() => setGuest(null)} />
    </Suspense>
  ) : paid ? (
    <PaidSheetLazy
      surface={surface}
      itemKind="pack"
      itemName={name}
      bought={null}
      primaryLabel={"Start your Test Series \u2192"}
      onFail={() => setPaid(null)}
      onPrimary={() => {
        setPaid(null);
        navigate(isC12Combo(product) ? c12BuyPath(product) : `${c12SeriesPath(product)}#c12-ts-tests`);
      }}
      onClose={() => setPaid(null)}
      moved={Boolean(paid.moved)}
      onMoved={() => {
        setPaid((p) => (p ? { ...p, moved: true } : p));
        refresh();
      }}
      move={{ orderId: paid.orderId, item: name }}
    />
  ) : null;
  // While a signed-in `?buy=` arrival waits for the claim / ownership re-read, the Buy shows busy (no second order from a tap).
  const rescueCard: ReactNode = rescue ? (
    <PayRescueCard
      kind="pack"
      buy={{ kind: "pack", sku: info.sku }}
      packLabel={name}
      onRetry={() => void onBuyRef.current()}
      onClose={() => setRescue(false)}
    />
  ) : null;
  return { buying: resuming && buying === "idle" ? ("busy" as Buying) : buying, onBuy, sheet, rescue: rescueCard };
}

/**
 * C12-PAYFIRST-1: Class 10's page-level hosts for a signed-out pay-first Buy - the in-app guard sheet (#2103 copy-first) and, only while a
 * Class 12 order of this device is pending, the page-reset resume (PAY-RETURN-1). Nothing when pay-first is off.
 */
export function C12PayFirstHosts() {
  if (c12PayFirstMode() === null) return null;
  return (
    <>
      <InAppPayGuardHost />
      {hasC12PendingOrder() && <PayReturnResume />}
    </>
  );
}

export function BuyStatus({ buying }: { buying: Buying }) {
  if (buying === "paid")
    return (
      <p className="lt-ts-offer__checks" role="status" data-testid="c12-ts-paid">
        Payment received. Your Test Series is ready.
      </p>
    );
  if (buying === "pending")
    return (
      <p className="lt-ts-offer__checks" role="status">
        Checking your payment…
      </p>
    );
  if (buying === "failed")
    return (
      <p className="lt-ts-offer__checks" role="status">
        Payment didn't go through. You haven't been charged twice - try again.
      </p>
    );
  if (buying === "expired")
    return (
      <p className="lt-ts-offer__checks" role="status">
        This order expired - start again.
      </p>
    );
  if (buying === "already_owned")
    return (
      <p className="lt-ts-offer__checks" role="status">
        You already own this Test Series.
      </p>
    );
  return null;
}

export function OfferCard({
  product,
  items,
  state,
  refresh,
  buying,
  onBuy,
  cardRef,
  signedOut = false,
  rescue = null,
  arriving = false,
}: {
  product: C12Product;
  items: C12SeriesItems;
  state: C12OwnershipState;
  refresh: () => void;
  buying: Buying;
  onBuy: () => void;
  cardRef: React.RefObject<HTMLDivElement | null>;
  /** C12-PAYFIRST-1: a resolved signed-out visitor (auth done, no account). Absent/false: the card exactly as before. */
  signedOut?: boolean;
  /** C12-PAYFIRST-1: Class 10's PayRescueCard after a failed payment closed the sheet (useC12Buy's `rescue`). */
  rescue?: ReactNode;
  /** CHEM-PRODUCT-1: none of the product's papers is ready yet - an honest "arriving" line instead of a Buy (nothing is sold before it exists). */
  arriving?: boolean;
}) {
  const info = C12_PRODUCT_INFO[product];
  const total = items.chapters.length + items.mocks.length;
  const [shareFallback, setShareFallback] = useState<string | null>(null);
  // C12-PAYFIRST-1: signed out with pay-first on -> Class 10's signed-out pieces: the up-front "Pay in Chrome / Safari" option under the
  // Buy (in-app browsers only) and, with "pay, then who uses it" on, "Forward link to parents" opens the parent panel (WhatsApp, then a
  // QR; the parent pays signed out, then puts it on the child's number). The old share message ("pay on my phone while I'm signed in")
  // stays for a signed-in student and whenever pay-first is off.
  const payFirst = signedOut ? c12PayFirstMode() : null;
  const parentPanelOn = payFirst === "who" && isSelfAttachClientEnabled() && !isParentPayFirstDisabled();
  const [parentPanel, setParentPanel] = useState(false);
  const forward = async () => {
    setShareFallback(null);
    const text = c12ParentMessage(product, `${window.location.origin}${c12SeriesPath(product)}`);
    const nav = (typeof navigator !== "undefined" ? navigator : undefined) as ShareNavigator | undefined;
    if (nav && typeof nav.share === "function") {
      try {
        await nav.share({ text });
        return;
      } catch (e) {
        if (e && typeof e === "object" && "name" in e && (e as { name: unknown }).name === "AbortError") return;
      }
    }
    if (!openWhatsAppLink(text, (url, target) => window.open(url, target))) setShareFallback(whatsAppShareUrl(text));
  };
  const selling = !(state.phase === "ready" && state.owns) && state.phase !== "loading" && !arriving;
  return (
    <div className="lt-ts-offer lt-ts-offer--ts lt-ts-offer--hero lt-c12-ts-offer" data-testid="c12-ts-offer" ref={cardRef}>
      <p className="lt-ts-offer__tag">Class 12 · {info.shortLabel}</p>
      <div className="lt-c12-ts-offer__head">
        <p className="lt-ts-offer__name">Test Series</p>
        <p className="lt-tspt lt-c12-ts-offer__per">
          <span className="lt-tspt__badge" data-testid="c12-ts-per-test">
            {c12PerTestLine(info.baseInr, total)}
          </span>
        </p>
      </div>
      <p className="lt-ts-offer__price" data-testid="c12-ts-price">
        {c12PriceLine()}
      </p>
      <p className="lt-ts-offer__valid">
        All {total} {info.shortLabel} tests: {items.chapters.length} chapter tests + {items.mocks.length} full-length board papers.
      </p>
      <ul className="lt-ts-offer__list">
        <li>
          Written answers, Sections B to E, checked step by step: <strong>{c12ChecksShort()}</strong>
        </li>
        <li>Your scorecard and graded answer sheet on screen</li>
        <li>Download and print every paper</li>
      </ul>
      {state.phase === "ready" && state.owns ? (
        <p className="lt-ts-offer__owner" data-testid="c12-ts-owned">
          You own the {info.shortLabel} Test Series.
        </p>
      ) : state.phase === "loading" ? (
        <p className="lt-ts-offer__owner" data-testid="c12-ts-checking">
          Checking your plan…
        </p>
      ) : arriving ? (
        <p className="lt-ts-offer__owner" data-testid="c12-ts-arriving-buy">
          The papers are being set now. You can buy the Test Series as soon as they are ready.
        </p>
      ) : (
        <>
          <PayTrustRow testId="c12-ts-trust" />
          <button
            type="button"
            className="lt-ts-btn lt-ts-btn--primary lt-ts-offer__btn"
            disabled={buying === "busy"}
            onClick={() => void onBuy()}
            data-testid="c12-ts-buy"
          >
            <span>{buying === "busy" ? "Opening payment…" : `Get the Test Series · ${buyDisplay(info.baseInr)}`}</span>
          </button>
          {payFirst && <InAppPayChoice buy={{ kind: "pack", sku: info.sku }} surface={C12_TS_SURFACE} onPayHere={() => void onBuy()} />}
          <div className="lt-ts-forward">
            <button
              type="button"
              className="lt-ts-btn lt-ts-forward__btn"
              onClick={() => (parentPanelOn ? setParentPanel((v) => !v) : void forward())}
              {...(parentPanelOn ? { "aria-expanded": parentPanel } : {})}
              data-testid="c12-ts-forward"
            >
              {C12_TS_PARENT_LABEL}
            </button>
            {parentPanelOn && parentPanel && (
              <div className="lt-ts-forward__panel" data-testid="c12-ts-parent-panel">
                <Suspense fallback={null}>
                  <ParentForwardGuest item={{ kind: "pack", sku: info.sku, label: c12PayName(info.sku) ?? info.shortLabel }} flow="attach" surface={C12_TS_SURFACE} />
                </Suspense>
              </div>
            )}
            {shareFallback && (
              <a
                className="lt-ts-forward__wa"
                href={shareFallback}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="c12-ts-forward-wa"
              >
                Send it on WhatsApp
              </a>
            )}
          </div>
          {state.phase === "error" && (
            <button type="button" className="lt-ts-btn lt-ts-btn--ghost" onClick={refresh} data-testid="c12-ts-retry">
              Couldn't confirm your purchase - retry
            </button>
          )}
        </>
      )}
      {selling && (
        <p className="lt-ts-offer__checks" data-testid="c12-ts-checks">
          {checksPolicyLive() ? `${C12_CHECKS_SELLING_LINE[0].toUpperCase()}${C12_CHECKS_SELLING_LINE.slice(1)}.` : testSeriesChecksExplainer(false)}
        </p>
      )}
      <BuyStatus buying={buying} />
      {rescue}
    </div>
  );
}

/**
 * "Take 1 test free" (Class 10's TsFreeSamplePicker box, its classes). C12-FREE-SIGNEDOUT-1 (owner ruling 26 Dec 2026): both tiles (chapter
 * test 1, full paper 1) open and can be sat signed out, as Class 10's samples; sign-in is asked for at marking. With the switch off, sign in first.
 * Signed in without the series: the server's free-test state for THIS product (none pinned yet -> two quick starts; pinned -> that paper).
 */
function FreeTestBox({
  items,
  signedIn,
  freeTest,
  fullMarks = 80,
}: {
  items: C12SeriesItems;
  /** CHEM-PRODUCT-1: the product's full-paper marks (Maths 80, Chemistry 70). */
  fullMarks?: number;
  signedIn: boolean;
  freeTest: {
    paperKey: string | null;
    checksPerPaper: number;
    used: number;
  } | null;
}) {
  const pinned = signedIn && freeTest ? paperTitleOfKey(items, freeTest.paperKey) : null;
  const first = items.chapters[0];
  const fm1 = items.mocks[0];
  const picks = pinned
    ? [
        {
          key: "pinned",
          href: pinned.href,
          name: "Open your free test",
          detail: pinned.title,
        },
      ]
    : [
        ...(first
          ? [
              {
                key: "ct",
                href: first.href,
                name: "Chapter test",
                detail: first.label,
              },
            ]
          : []),
        ...(fm1
          ? [
              {
                key: "fm",
                href: fm1.href,
                name: "Full-length paper",
                detail: `Paper ${fm1.n} · ${fullMarks} marks, 3 hours`,
              },
            ]
          : []),
      ];
  const line = pinned
    ? `Written answers on this paper are marked free: ${freeTest!.used} of ${freeTest!.checksPerPaper} checks used.`
    : signedIn
      ? "Your first test is free, and its written answers are marked too. Pick one to start."
      : isC12SignedOutSample({ classLevel: "12", number: 1 })
        ? "Start now, no sign-in needed. Sign in at the end and your first test is marked free, written answers too."
        : "Sign in, then take your first test free. Its written answers are marked too.";
  return (
    <div className="lt-ts-free" data-testid="c12-ts-free">
      <p className="lt-ts-free__title" id="c12-ts-free-title">
        {pinned ? "Your free test" : "Take 1 test free"}
      </p>
      <p className="lt-ts-free__line">{line}</p>
      <ul className="lt-ts-free__grid" aria-labelledby="c12-ts-free-title">
        {picks.map((p) => (
          <li key={p.key}>
            <Link className="lt-ts-free__pick" to={p.href} data-testid={`c12-ts-free-${p.key}`}>
              <span className="lt-ts-free__name">{p.name}</span>
              <span className="lt-ts-free__detail">{p.detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Calendar({ rows, current }: { rows: C12ScheduleRow[]; current: C12ScheduleRow["id"] | null }) {
  return (
    <ol className="lt-ts-cal" data-testid="c12-ts-schedule">
      {rows.map((r, i) => (
        <li key={r.id} className="lt-ts-cal__row" data-testid={`c12-ts-cal-${r.id}`}>
          <span className="lt-ts-cal__dot" aria-hidden="true">
            {i + 1}
          </span>
          <span className="lt-ts-cal__when">
            <span>{r.when}</span>
            <span className="lt-ts-cal__now">
              {current === r.id ? (
                <span data-lt-clock="" data-testid="c12-ts-cal-now">
                  Now
                </span>
              ) : null}
            </span>
          </span>
          <strong className="lt-ts-cal__title">{r.title}</strong>
          <span className="lt-ts-cal__body">{r.body}</span>
        </li>
      ))}
    </ol>
  );
}

/** Class 10's footer row (PublicLegalFooter's classes and order), Class 12 links only. */
function Class12Footer({ paperSlug, maths = true, physics = false, biology = false }: { paperSlug: string; maths?: boolean; physics?: boolean; biology?: boolean }) {
  return (
    <footer className="lt-public-legal lt-c12-ts-foot" aria-label="Legal" data-testid="c12-ts-footer">
      <span>{`© 2026 ${LEGAL_ENTITY_NAME}`}</span>
      <Link to="/class-12">Class 12 home</Link>
      {maths && <Link to={class12SurfacePath("maths", "exam-trends", paperSlug)}>Class 12 Maths exam trends</Link>}
      {/* CHIPS-2027-1: Chemistry's footer names its own Exam Trends (the Chemistry page is on only with VITE_C12_CHEM=1). */}
      {/* PHYS-LAUNCH-1: Physics has its own Exam Trends page now, so its footer names it (never a link to another subject's). */}
      {/* BIO-PRODUCT-1: Biology has no Exam Trends page yet, so its footer names none. */}
      {!maths && !physics && !biology && <Link to={class12SurfacePath("chemistry", "exam-trends")}>Class 12 Chemistry exam trends</Link>}
      {physics && <Link to={class12SurfacePath("physics", "exam-trends")}>Class 12 Physics exam trends</Link>}
      <Link to="/legal/privacy">Privacy</Link>
      <Link to="/legal/terms">Terms</Link>
      <Link to="/legal/refund">Cancellation Policy</Link>
      <Link to="/contact">Contact</Link>
      {FOOTER_SOCIAL.map(({ label, href }) => (
        <a key={href} href={href} target="_blank" rel="me noopener">
          {label}
        </a>
      ))}
    </footer>
  );
}

function SeriesBody({ product }: { product: C12Product }) {
  const info = C12_PRODUCT_INFO[product];
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const signedIn = Boolean(user?.uid) && !user?.isLocalSession;
  const uid = signedIn ? (user?.uid ?? null) : null;
  const items = useMemo(() => c12SeriesItems(product), [product]);
  const { state, refresh } = useC12Ownership(uid, product);
  const { buying, onBuy, sheet, rescue } = useC12Buy(product, uid, refresh, { authLoading, state });
  const isMaths = info.subjectSlug === "maths";
  const fullMarks = C12_FM_TOTAL_MARKS_OF[product];
  const seriesName = c12SeriesName(product);
  // C12-TS-SUBJECT-TABS-1: this subject's tab is the one the sidebar "Test Series" opens next time (a UI preference; grants nothing).
  useEffect(() => {
    rememberTsSubject(info.subjectSlug);
  }, [info.subjectSlug]);
  // CHEM-PRODUCT-1: a product whose papers have not landed yet (Chemistry before CHEM-PAPERS) shows "papers arriving", never a picker
  // of papers that do not exist, no free test and no Buy.
  const arriving = useMemo(() => c12ReadyCount(product) === 0, [product]);
  const [progress, setProgress] = useState<SeriesProgress | null>(null);
  useEffect(() => {
    if (authLoading || !signedIn || !user?.uid) {
      setProgress(null);
      return undefined;
    }
    let live = true;
    // ONLY this student's Class 12 records (sessionRecordsC12) - never a Class 10 record.
    getSessionRecordsFromCloudIn(user.uid, "c12")
      .then((rs) => live && setProgress(c12SeriesProgress(product, rs)))
      .catch(() => live && setProgress(c12SeriesProgress(product, [])));
    return () => {
      live = false;
    };
  }, [authLoading, signedIn, user?.uid, product]);
  const total = items.chapters.length + items.mocks.length;
  // MISTAKE-NOTEBOOK-PDF-1: the notebook section mounts on the tap (so the signed-out page and first paint are unchanged).
  const [notebookOpen, setNotebookOpen] = useState(false);
  useEffect(() => {
    if (notebookOpen) document.getElementById("c12-mistake-notebook")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [notebookOpen]);
  const owns = state.phase === "ready" && state.owns;
  const freeOn = !freeWrittenCheckDisabled();
  // The free box: signed out (once auth has resolved), or signed in without the series and with the server's free-test state.
  const freeTest = state.phase === "ready" && !state.owns ? state.freeTest : null;
  const showFree = freeOn && !arriving && !authLoading && (!signedIn || freeTest !== null);
  const allTests = useMemo(() => [...items.chapters, ...items.mocks], [items]);
  const nextTest = progress ? (allTests.find((t) => (progress.byCode[t.code]?.status ?? "not-started") === "not-started") ?? null) : null;

  // The calendar's "Now" row: after mount (no clock in the first render).
  const schedule = useMemo(() => c12Schedule(product), [product]);
  const [current, setCurrent] = useState<C12ScheduleRow["id"] | null>(null);
  useEffect(() => {
    if (schedule) setCurrent(c12CurrentRow(schedule, istToday(new Date())));
  }, [schedule]);

  // Phones: a sticky Buy bar once the plan card has scrolled above the screen (CSS shows it below 768 px only).
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [cardGone, setCardGone] = useState(false);
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => setCardGone(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [owns]);
  const showSticky = cardGone && !owns && !arriving && state.phase !== "loading";

  const choosePoints = [
    {
      title: "Board pattern",
      body: isMaths
        ? `Every full-length paper is an ${fullMarks}-mark, 3-hour ${info.label} (${info.code}) paper in Sections A to E, as in the 2026-27 board paper.`
        : `Every full-length paper is a ${fullMarks}-mark, 3-hour ${info.label} (${info.code}) theory paper in Sections A to E, as in the 2026-27 board paper (the 30-mark practical is assessed at school).`,
    },
    {
      title: "Competency-based share",
      body: `At least ${cbqMarksOf(product)} of the ${fullMarks} marks in each full-length paper are competency-based questions.`,
    },
    {
      title: "Step marking",
      body: "You write on paper and upload a photo; every written answer is marked step by step, the way a CBSE examiner marks.",
    },
    {
      title: "Where the marks went",
      body: "Your scorecard and your graded answer sheet show where each mark was lost.",
    },
    {
      title: "Price",
      body: `One payment of ${buyDisplay(info.baseInr)}, valid till ${C12_SERIES_VALID_TILL}. Nothing renews.`,
    },
  ];
  const faq = [
    isMaths
      ? {
          q: "Standard (041) or Applied (241): which one should I buy?",
          a: "Buy the one your school has registered you for. They are separate board papers and separate Test Series, each with its own 80 tests; one does not include the other. If you are not sure, ask your school which Maths paper is on your registration.",
        }
      : {
          q: `Does the ${info.label} Test Series include Maths?`,
          a: `No. The Class 12 ${info.label} Test Series (${info.code}) is its own product with its own 80 tests. The Class 12 Maths Test Series (Standard 041, Applied 241) is bought separately, and neither includes the other.`,
        },
    {
      q: "What do Section A and Sections B to E mean?",
      a: "Section A is the MCQs and Assertion-Reason questions: they are marked the moment you submit. Sections B to E are written answers: you write them on paper, upload a photo, and each answer is marked step by step.",
    },
    {
      q: "How many times can a paper be checked?",
      a: checksPolicyLive() ? CHECKS_FAQ_A : testSeriesChecksExplainer(false),
    },
    {
      q: "How long does it last?",
      a: `Till ${C12_SERIES_VALID_TILL}. One payment of ${buyDisplay(info.baseInr)}; nothing renews.`,
    },
  ];

  const paperSeg = !isMaths ? undefined : (
    <div className="lt-tsc-seg" role="group" aria-label="Maths paper" data-testid="c12-ts-paper-seg">
      {(["standard", "applied"] as const).map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={p === product}
          onClick={() => {
            if (p === product) return;
            rememberMathsPaper(p);
            navigate(class12SurfacePath("maths", "test-series", p));
          }}
          data-testid={`c12-ts-paper-${p}`}
        >
          {C12_PRODUCT_INFO[p].shortLabel}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <main
        className="lt-sp lt-ts lt-c12-ts"
        aria-label={isMaths ? `LazyTopper Class 12 Maths Test Series ${info.shortLabel}` : `LazyTopper ${seriesName}`}
        data-testid="c12-test-series"
        data-product={product}
      >
        <C12SubjectTabs product={product} />
        <header className="lt-ts-hero" aria-labelledby="c12-ts-h1">
          <div className="lt-sp__w lt-ts-hero__in">
            <div className="lt-ts-hero__copy">
              <h1 id="c12-ts-h1" className="lt-ts-hero__h1">
                <span className="lt-sp-eyebrow lt-ts-hero__eyebrow" data-testid="c12-ts-eyebrow">
                  CBSE {seriesName}
                </span>{" "}
                <span className="lt-ts-hero__h1-l">{C12_TS_H1_LINES[0]}</span>{" "}
                <span className="lt-ts-hero__h1-l">{C12_TS_H1_LINES[1]}</span>
              </h1>
              <ol className="lt-ts-hero__steps">
                {C12_TS_HERO_STEPS.map((t, i) => (
                  <li key={t} className="lt-ts-hero__step">
                    <span className="lt-ts-hero__stepn" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ol>
              <p className="lt-ts-hero__lede" data-testid="c12-ts-contents">
                <strong>
                  {items.chapters.length} chapter tests + {items.mocks.length} full-length board papers
                </strong>
                {arriving ? " · the papers are being set now" : freeOn ? " · your first test is free, written answers marked too" : ""}
              </p>
            </div>
            <div className="lt-ts-hero__side">
              {owns ? (
                <div className="lt-ts-hero__cta lt-c12-ts-owner" data-testid="c12-ts-owner-box">
                  <p className="lt-c12-ts-owner__txt" data-testid="c12-ts-owned">
                    You own the {info.shortLabel} Test Series, valid till {C12_SERIES_VALID_TILL}.
                  </p>
                  {nextTest ? (
                    <Link className="lt-ts-btn lt-ts-btn--primary" to={nextTest.href} data-testid="c12-ts-continue">
                      Continue: {nextTest.kind === "chapter" ? `${nextTest.label} chapter test` : `Full-length paper ${nextTest.n}`}
                    </Link>
                  ) : (
                    <a className="lt-ts-btn lt-ts-btn--primary" href="#c12-ts-tests" data-testid="c12-ts-continue">
                      Pick your next test
                    </a>
                  )}
                </div>
              ) : (
                <OfferCard
                  product={product}
                  items={items}
                  state={state}
                  refresh={refresh}
                  buying={buying}
                  onBuy={onBuy}
                  cardRef={cardRef}
                  signedOut={!authLoading && !signedIn}
                  rescue={rescue}
                  arriving={arriving}
                />
              )}
              {!owns && c12ComboEnabled() && (
                <p className="lt-c12-ts-pcm">
                  <Link to="/class-12/pricing#pcm" data-testid="c12-ts-pcm-link">
                    Taking Physics, Chemistry and Maths? All three for {formatInr(C12_COMBO_BASE_INR)} + GST &rarr;
                  </Link>
                </p>
              )}
              {/* C12-MARKED-SAMPLE-1: proof beside the price, for anyone who does not own the series. */}
              {!owns && !arriving && <C12MarkedSample />}
              <div className="lt-ts-me" data-testid="c12-ts-progress">
                {!signedIn ? (
                  <>
                    <p className="lt-ts-me__txt">Track your progress through all {total} tests.</p>
                    <Link
                      className="lt-ts-me__signin"
                      to={`/login?redirect=${encodeURIComponent(c12SeriesPath(product))}`}
                      data-testid="c12-ts-signin"
                    >
                      Sign in
                    </Link>
                  </>
                ) : progress ? (
                  <>
                    <p className="lt-ts-me__txt">
                      <strong>
                        {progress.done} of {progress.total}
                      </strong>{" "}
                      tests done.
                    </p>
                    <progress className="lt-ts-me__bar" max={progress.total} value={progress.done} aria-label="Tests done" />
                    {progress.done > 0 && (
                      <a href="#c12-mistake-notebook" className="lt-ts-me__nb" data-testid="c12-ts-notebook-link" onClick={() => setNotebookOpen(true)}>
                        Open my mistake notebook
                      </a>
                    )}
                  </>
                ) : (
                  <p className="lt-ts-me__txt">Loading your progress…</p>
                )}
              </div>
            </div>
            {showFree && (
              <div className="lt-ts-hero__free lt-c12-ts-free">
                <FreeTestBox items={items} signedIn={signedIn} freeTest={freeTest} fullMarks={fullMarks} />
              </div>
            )}
          </div>
        </header>

        <section className="lt-sp__w lt-ts-sec" id="c12-ts-tests" aria-labelledby="c12-ts-tests-h">
          <h2 id="c12-ts-tests-h" className="lt-sp-h2">
            Take a test
          </h2>
          {arriving ? (
            <div className="lt-et-empty" data-testid="c12-ts-arriving">
              The {items.chapters.length} chapter tests and {items.mocks.length} full-length papers ({fullMarks} marks, 3 hours) are being
              set and checked now. They will appear here as soon as they are ready; nothing is open to take yet.
            </div>
          ) : (
          <>
          <p className="lt-sp-lede" data-testid="c12-ts-picker-lede">
            {items.chapters.length} board-pattern chapter tests, plus {items.mocks.length} full-length board papers ({fullMarks} marks, 3 hours).
            {isMaths ? " Pick your paper, then a test." : " Pick a test."}
          </p>
          <TestSeriesPaperPicker
            chapters={items.chapters}
            mocks={items.mocks}
            rounds={items.rounds}
            progress={progress}
            mocksPerSubject={items.mocks.length}
            subjects={[c12PickerSubject(product)]}
            difficulty={C12_PAPER_DIFFICULTY}
            difficultyKeyOf={c12DifficultyKeyOf}
            memoryKey={memoryKeyOf(product)}
            roundLabel={(r) => `Full-length papers ${r.from}–${r.to}`}
            lead={paperSeg}
            fullPaperMarks={fullMarks}
            layout="tiles"
            howHref="#c12-ts-how-h"
          />
          </>
          )}
        </section>

        <section className="lt-sp__w lt-ts-sec" aria-labelledby="c12-ts-how-h">
          <div className="lt-ts-how" data-testid="c12-ts-how">
            <h2 id="c12-ts-how-h" className="lt-sp-h2">
              How your tests are marked
            </h2>
            <ol className="lt-c12-ts-how">
              <li>
                <span className="lt-ts-hero__stepn" aria-hidden="true">
                  1
                </span>
                <span>
                  <strong>Submit:</strong> Section A (the MCQs and Assertion-Reason) is marked the moment you submit.
                </span>
              </li>
              <li>
                <span className="lt-ts-hero__stepn" aria-hidden="true">
                  2
                </span>
                <span>
                  <strong>Upload:</strong> write Sections B to E on paper and upload a photo. Every written answer is checked step by step,
                  like a CBSE examiner, {c12ChecksShort()}.
                </span>
              </li>
              <li>
                <span className="lt-ts-hero__stepn" aria-hidden="true">
                  3
                </span>
                <span>
                  <strong>Review:</strong> your scorecard and graded answer sheet show where each mark was lost.
                </span>
              </li>
            </ol>
          </div>
        </section>

        <section className="lt-sp__w lt-ts-sec" aria-labelledby="c12-ts-choose-h" data-testid="c12-ts-choose">
          <h2 id="c12-ts-choose-h" className="lt-sp-h2">
            How to choose a CBSE Class 12 {info.label === "Applied Mathematics" ? "Applied Maths" : isMaths ? "Maths" : info.label} test series for 2027
          </h2>
          <p className="lt-sp-lede">
            Check five things before you pay: the papers follow the 2026-27 {info.label} ({info.code}) board pattern, about half the marks
            are competency-based, written answers are marked step by step, you see where each mark was lost, and the price is clear and paid
            once.
          </p>
          <ul className="lt-ts-how__list">
            {choosePoints.map((p) => (
              <li key={p.title}>
                <strong>{p.title}:</strong> {p.body}
              </li>
            ))}
          </ul>
        </section>

        <div className="lt-sp__w lt-ts-sec">
          <SalesFaq items={faq} headingId="c12-ts-faq-h" testId="c12-ts-faq" />
        </div>

        {schedule && !arriving && (
          <section className="lt-sp__w lt-ts-sec" aria-labelledby="c12-ts-cal-h">
            <h2 id="c12-ts-cal-h" className="lt-sp-h2">
              Your pre-boards calendar
            </h2>
            <p className="lt-sp-lede">A recommended plan, not a lock: every test is open now, and your school sets its own pre-boards.</p>
            <Calendar rows={schedule} current={current} />
          </section>
        )}
        {/* MISTAKE-NOTEBOOK-PDF-1 - last in the page, so opening it moves nothing above it (the Class 10 page's rule). */}
        {notebookOpen && progress && uid && (
          <section className="lt-sp__w" id="c12-mistake-notebook" aria-label="Mistake notebook" data-testid="c12-ts-notebook">
            <Suspense fallback={null}>
              <C12MistakeNotebookSection uid={uid} product={product} seriesName={seriesName} productLabel={info.shortLabel} returnTo={c12SeriesPath(product)} />
            </Suspense>
          </section>
        )}
      </main>
      <div className="lt-ts-foot lt-c12-ts-footwrap">
        <Class12Footer paperSlug={info.paperSlug} maths={isMaths} physics={product === "physics"} biology={product === "biology"} />
      </div>
      {sheet}
      <C12PayFirstHosts />
      {/* In <body>: the phone shell's <main> animates with a transform, which would pin a fixed bar to it instead of the screen. */}
      {typeof document !== "undefined" &&
        createPortal(
          <div className="lt-sp lt-ts lt-c12-ts-sticky" data-testid="c12-ts-sticky" hidden={!showSticky} aria-hidden={!showSticky}>
            <span className="lt-c12-ts-sticky__price">
              <strong>Test Series</strong>
              <span>{c12PriceLine()}</span>
            </span>
            <button
              type="button"
              className="lt-ts-btn lt-ts-btn--primary"
              disabled={buying === "busy"}
              tabIndex={showSticky ? undefined : -1}
              onClick={() => void onBuy()}
              data-testid="c12-ts-sticky-buy"
            >
              {buying === "busy" ? "Opening payment…" : "Get the Test Series"}
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

/**
 * `/class-12/maths/:paper/test-series` and (CHEM-PRODUCT-1) `/class-12/chemistry/test-series` - the SAME page for every Class 12 product.
 * Chemistry is served only while the registry marks it live (VITE_C12_CHEM=1); otherwise its honest coming-soon subject page.
 */
export default function Class12TestSeries({ science = "chemistry" }: { science?: "chemistry" | "physics" | "biology" } = {}) {
  const { subject: subjectParam, paper: paperSlug } = useParams();
  // The static `chemistry/test-series` route carries no params: it is the Chemistry page. PHYS-PRODUCT-1: the static
  // `physics/test-series` route passes science="physics"; BIO-PRODUCT-1: `biology/test-series` passes science="biology".
  const subject = subjectParam ?? (paperSlug === undefined ? science : undefined);
  const entry = findSubject("12", subject);
  const paper = entry ? findPaper(entry, paperSlug) : null;
  const product = c12ProductOfRoute(entry?.slug, paper?.slug);
  const label = product ? (c12IsScienceProduct(product) ? C12_PRODUCT_INFO[product].label : paper?.label) : null;
  useClass12Title(label ? `Class 12 ${label} Test Series` : "Class 12");
  if (!entry) return <Navigate to="/class-12" replace />;
  if (!product || (c12IsScienceProduct(product) && entry.status !== "live")) return <Navigate to={`/class-12/${entry.slug}`} replace />;
  return (
    <Class12Page title="Test Series" subtitle={`Class 12 ${label}`} bare>
      {c12ProductEnabled(product) ? <SeriesBody product={product} /> : <ComingSoon product={product} />}
    </Class12Page>
  );
}
