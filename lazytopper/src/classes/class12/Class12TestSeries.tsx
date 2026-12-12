import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";

import TestSeriesPaperPicker from "../../components/testSeries/TestSeriesPaperPicker";
import { useAuth } from "../../context/AuthContext";
import { DIFFICULTY_EXPLAINER } from "../../lib/testSeries/paperDifficulty";
import { c12ChapterTests, c12FullPapers, type C12Product } from "../../lib/testSeriesC12/c12Catalogue";
import { buyC12Series, type C12BuyOutcome } from "../../lib/testSeriesC12/c12Checkout";
import { C12_PAPER_DIFFICULTY } from "../../lib/testSeriesC12/c12Difficulty";
import { useC12Ownership } from "../../lib/testSeriesC12/c12Ownership";
import {
  C12_PRODUCT_INFO,
  C12_SERIES_VALID_TILL,
  c12PriceLine,
  c12ProductOfPaper,
  c12SeriesPath,
  c12TestSeriesEnabled,
} from "../../lib/testSeriesC12/c12Products";
import { c12DifficultyKeyOf, c12SeriesItems, c12SeriesProgress } from "../../lib/testSeriesC12/c12SeriesModel";
import type { SeriesProgress } from "../../lib/testSeries/testSeries";
import { getSessionRecordsFromCloud } from "../../services/sessionRecords";
import { class12PaperPath, class12SurfacePath, findPaper, findSubject } from "../registry";
import Class12Page, { Class12PaperSwitch, useClass12Title } from "./Class12Page";
import { rememberMathsPaper } from "./paperPref";
import "../../components/salesPages/salesPages.css";
import "../../pages/testSeriesPage.css";
import "../../components/packs/testSeriesPerTest.css";
import "../../components/packs/subjectSwitch.css";

/**
 * `/class-12/maths/:paper/test-series` (C12-TS-UI-1, rebuilt by C12-TS-RUNNER-1 for design parity - owner ruling 12 Dec 2026, 09:53:
 * "maintain the same design grammar/language/UI as class 10th test series"). The Class 10 /test-series page's OWN markup and classes
 * (testSeriesPage.css, salesPages.css: the hero, the steps, the offer card with Buy above the fold, the "Take a test" section) and its
 * OWN paper picker component (TestSeriesPaperPicker, parameterised additively: one subject, Class 12 difficulty labels, its own memory
 * key). Only the content is Class 12: one product (Standard 041 or Applied 241), Rs 999 + GST, valid till 31 Mar 2027, 30 chapter
 * tests + 50 full papers. No Board Pass, no Class 10 product or price anywhere. Dark until VITE_TS_C12_ENABLED=1 ("Coming soon").
 */
export const C12_TS_EXAMINER_LINE = "Your written answers marked step by step like a CBSE examiner";
export const C12_TS_ACCESS_LINE =
  "Your first test is free, written answers included · after that, written answers are checked with this Test Series";
const C12_TS_HERO_STEPS: readonly string[] = ["Take the test", "Upload your answer sheet", "See marks for every step and where you lost them"];
/** The picker's remembered choice, per product (never Class 10's "lt-ts-picker"). */
const memoryKeyOf = (product: C12Product) => `lt-ts-picker-c12-${product}`;

function OfferCard({ product, hero }: { product: C12Product; hero: boolean }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const uid = user?.uid && !user.isLocalSession ? user.uid : null;
  const { state, refresh } = useC12Ownership(uid, product);
  const [buying, setBuying] = useState<"idle" | "busy" | C12BuyOutcome["status"]>("idle");
  const info = C12_PRODUCT_INFO[product];
  const onBuy = async () => {
    if (!uid) {
      navigate(`/login?redirect=${encodeURIComponent(c12SeriesPath(product))}`);
      return;
    }
    setBuying("busy");
    const out = await buyC12Series(product);
    setBuying(out.status);
    if (out.status === "paid" || out.status === "already_owned" || out.status === "pending") refresh();
  };
  const total = c12ChapterTests(product).length + c12FullPapers(product).length;
  return (
    <div className={`lt-ts-offer lt-ts-offer--ts${hero ? " lt-ts-offer--hero" : ""}`} data-testid={hero ? "c12-ts-hero-offer" : "c12-ts-offer"}>
      <p className="lt-ts-offer__tag">Class 12 · {info.shortLabel}</p>
      <p className="lt-ts-offer__name">Test Series</p>
      <p className="lt-ts-offer__price" data-testid="c12-ts-price">
        {c12PriceLine()}
      </p>
      <p className="lt-ts-offer__valid">One payment, valid till {C12_SERIES_VALID_TILL}. Nothing renews.</p>
      {!hero && (
        <ul className="lt-ts-offer__list">
          <li>
            All {total} tests: {c12ChapterTests(product).length} chapter tests + {c12FullPapers(product).length} full-length board papers
          </li>
          <li>
            Written answers, Sections B to E, checked step by step: <strong>2 checks per paper</strong>
          </li>
          <li>Full scorecard and your graded answer sheet on screen</li>
          <li>Download and print every paper</li>
        </ul>
      )}
      {state.phase === "ready" && state.owns ? (
        <p className="lt-ts-offer__owner" data-testid="c12-ts-owned">
          You own the {info.shortLabel} Test Series.
        </p>
      ) : state.phase === "loading" ? (
        <p className="lt-ts-offer__owner" data-testid="c12-ts-checking">
          Checking your plan…
        </p>
      ) : (
        <>
          <button
            type="button"
            className="lt-ts-btn lt-ts-btn--primary lt-ts-offer__btn"
            disabled={buying === "busy"}
            onClick={() => void onBuy()}
            data-testid={hero ? "c12-ts-buy" : "c12-ts-buy-2"}
          >
            <span>{buying === "busy" ? "Opening payment…" : `Get the Test Series · ₹${info.baseInr} + GST`}</span>
          </button>
          {state.phase === "error" && (
            <button type="button" className="lt-ts-btn lt-ts-btn--ghost" onClick={refresh} data-testid="c12-ts-retry">
              Couldn't confirm your purchase - retry
            </button>
          )}
        </>
      )}
      {buying === "paid" && (
        <p className="lt-ts-offer__checks" role="status" data-testid="c12-ts-paid">
          Payment received. Your Test Series is ready.
        </p>
      )}
      {buying === "pending" && <p className="lt-ts-offer__checks" role="status">Checking your payment…</p>}
      {buying === "failed" && <p className="lt-ts-offer__checks" role="status">Payment didn't go through. You haven't been charged twice - try again.</p>}
      {buying === "expired" && <p className="lt-ts-offer__checks" role="status">This order expired - start again.</p>}
      {buying === "already_owned" && <p className="lt-ts-offer__checks" role="status">You already own this Test Series.</p>}
    </div>
  );
}

function ComingSoon({ product }: { product: C12Product }) {
  const info = C12_PRODUCT_INFO[product];
  return (
    <main className="lt-sp lt-ts" data-testid="c12-ts-soon">
      <header className="lt-ts-hero">
        <div className="lt-sp__w lt-ts-hero__in">
          <div className="lt-ts-hero__copy">
            <h1 className="lt-ts-hero__h1">
              <span className="lt-sp-eyebrow lt-ts-hero__eyebrow">CBSE Class 12 Maths Test Series · {info.shortLabel}</span>{" "}
              <span className="lt-ts-hero__h1-l">Coming soon.</span>
            </h1>
            <p className="lt-ts-hero__lede">The Class 12 Maths Test Series is on its way. It is not open yet, so there is nothing to take or buy here today.</p>
            <Link className="lt-ts-btn lt-ts-btn--ghost" to={class12PaperPath("maths", info.paperSlug)}>
              Back to {info.label}
            </Link>
          </div>
        </div>
      </header>
    </main>
  );
}

function SeriesBody({ product }: { product: C12Product }) {
  const info = C12_PRODUCT_INFO[product];
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const signedIn = Boolean(user?.uid) && !user?.isLocalSession;
  const items = useMemo(() => c12SeriesItems(product), [product]);
  const entry = findSubject("12", "maths");
  const [progress, setProgress] = useState<SeriesProgress | null>(null);
  useEffect(() => {
    if (authLoading || !signedIn || !user?.uid) {
      setProgress(null);
      return undefined;
    }
    let live = true;
    // ONLY this student's Class 12 records (sessionRecordsC12) - never a Class 10 record.
    getSessionRecordsFromCloud(user.uid, { ns: "c12" })
      .then((rs) => live && setProgress(c12SeriesProgress(product, rs)))
      .catch(() => live && setProgress(c12SeriesProgress(product, [])));
    return () => {
      live = false;
    };
  }, [authLoading, signedIn, user?.uid, product]);
  const total = items.chapters.length + items.mocks.length;
  return (
    <main className="lt-sp lt-ts" aria-label={`LazyTopper Class 12 Maths Test Series ${info.shortLabel}`} data-testid="c12-test-series" data-product={product}>
      <header className="lt-ts-hero" aria-labelledby="c12-ts-h1">
        <div className="lt-sp__w lt-ts-hero__in">
          <div className="lt-ts-hero__copy">
            <h1 id="c12-ts-h1" className="lt-ts-hero__h1">
              <span className="lt-sp-eyebrow lt-ts-hero__eyebrow" data-testid="c12-ts-eyebrow">
                CBSE Class 12 Maths Test Series · {info.shortLabel}
              </span>{" "}
              <span className="lt-ts-hero__h1-l">Write on paper. Snap a photo.</span>{" "}
              <span className="lt-ts-hero__h1-l">{C12_TS_EXAMINER_LINE}.</span>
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
              </strong>{" "}
              · your first test is free — written answers marked too
            </p>
          </div>
          <div className="lt-ts-hero__side">
            <OfferCard product={product} hero />
            <div className="lt-ts-me" data-testid="c12-ts-progress">
              {!signedIn ? (
                <p className="lt-ts-me__txt">Sign in to track your progress through all {total} tests.</p>
              ) : progress ? (
                <>
                  <p className="lt-ts-me__txt">
                    <strong>
                      {progress.done} of {progress.total}
                    </strong>{" "}
                    tests done.
                  </p>
                  <progress className="lt-ts-me__bar" max={progress.total} value={progress.done} aria-label="Tests done" />
                </>
              ) : (
                <p className="lt-ts-me__txt">Loading your progress…</p>
              )}
            </div>
          </div>
          <div className="lt-ts-hero__more">
            <p className="lt-tspt__examiner">{C12_TS_EXAMINER_LINE}.</p>
            <p className="lt-ts-hero__rule" data-testid="c12-ts-rule">
              {C12_TS_ACCESS_LINE}
            </p>
            {entry && (
              <Class12PaperSwitch
                entry={entry}
                tone="on-dark"
                value={info.paperSlug}
                onChange={(p) => {
                  rememberMathsPaper(p);
                  navigate(class12SurfacePath("maths", "test-series", p));
                }}
              />
            )}
          </div>
        </div>
      </header>

      <section className="lt-sp__w lt-ts-sec" aria-labelledby="c12-ts-tests-h">
        <h2 id="c12-ts-tests-h" className="lt-sp-h2">
          Take a test
        </h2>
        <p className="lt-sp-lede" data-testid="c12-ts-picker-lede">
          {items.chapters.length} board-pattern chapter tests, plus {items.mocks.length} full-length board papers (80 marks, 3 hours). Pick one
          and start.
        </p>
        <TestSeriesPaperPicker
          chapters={items.chapters}
          mocks={items.mocks}
          rounds={items.rounds}
          progress={progress}
          mocksPerSubject={items.mocks.length}
          subjects={["Maths"]}
          difficulty={C12_PAPER_DIFFICULTY}
          difficultyKeyOf={c12DifficultyKeyOf}
          memoryKey={memoryKeyOf(product)}
          roundLabel={(r) => `Full-length papers ${r.from}–${r.to}`}
        />
        <p className="lt-sp-lede">{DIFFICULTY_EXPLAINER}</p>
      </section>

      <section className="lt-sp__w lt-ts-sec" aria-labelledby="c12-ts-offers-h">
        <h2 id="c12-ts-offers-h" className="lt-sp-h2">
          Take all {total} tests
        </h2>
        <div className="lt-ts-offers" data-testid="c12-ts-offers">
          <OfferCard product={product} hero={false} />
        </div>
      </section>

      <section className="lt-sp__w lt-ts-sec" aria-labelledby="c12-ts-how-h">
        <div className="lt-ts-how">
          <h2 id="c12-ts-how-h" className="lt-sp-h2">
            How your tests are marked
          </h2>
          <ul className="lt-ts-how__list">
            <li>Section A (the MCQs and Assertion-Reason) is marked the moment you submit.</li>
            <li>
              Sections B to E: write on paper and upload a photo. <strong>The Test Series checks every written answer step by step</strong>, 2
              checks per paper, like a CBSE examiner, and shows where each mark was lost.
            </li>
            <li>Downloading and printing these papers comes with this Test Series.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}

export default function Class12TestSeries() {
  const { subject, paper: paperSlug } = useParams();
  const entry = findSubject("12", subject);
  const paper = entry ? findPaper(entry, paperSlug) : null;
  const product = c12ProductOfPaper(paper?.slug);
  useClass12Title(paper ? `Class 12 ${paper.label} Test Series` : "Class 12");
  if (!entry) return <Navigate to="/class-12" replace />;
  if (!paper || !product || entry.slug !== "maths") return <Navigate to={`/class-12/${entry.slug}`} replace />;
  return (
    <Class12Page title="Test Series" subtitle={`Class 12 ${paper.label}`} bare>
      {c12TestSeriesEnabled() ? <SeriesBody product={product} /> : <ComingSoon product={product} />}
    </Class12Page>
  );
}
