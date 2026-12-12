import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { c12ChapterTests, c12FullPapers, type C12Product } from "../../lib/testSeriesC12/c12Catalogue";
import { buyC12Series, type C12BuyOutcome } from "../../lib/testSeriesC12/c12Checkout";
import { C12_PAPER_DIFFICULTY } from "../../lib/testSeriesC12/c12Difficulty";
import { useC12Ownership } from "../../lib/testSeriesC12/c12Ownership";
import {
  C12_PRODUCT_INFO,
  c12PaperPath,
  c12PriceLine,
  c12ProductOfPaper,
  c12SeriesPath,
  c12TestSeriesEnabled,
} from "../../lib/testSeriesC12/c12Products";
import { DIFFICULTY_EXPLAINER } from "../../lib/testSeries/paperDifficulty";
import { class12PaperPath, class12SurfacePath, findPaper, findSubject } from "../registry";
import Class12Page, { Class12PaperSwitch, useClass12Title } from "./Class12Page";
import { rememberMathsPaper } from "./paperPref";

/**
 * `/class-12/maths/:paper/test-series` (C12-TS-UI-1): the Class 12 Maths Test Series of ONE paper (Standard 041 or Applied 241 - two
 * separate products, Rs 999 + GST each, valid till 31 Mar 2027). Chapter tests and full papers as two sections, each paper with the
 * Class 10 difficulty label; Buy above the fold on a phone. Dark until VITE_TS_C12_ENABLED=1: until then an honest "Coming soon".
 * Never offers or mentions a Class 10 product or price as covering Class 12.
 */
export const C12_TS_EXAMINER_LINE = "Your written answers marked step by step like a CBSE examiner";
export const C12_TS_ACCESS_LINE =
  "MCQs marked free · your first test is free, written answers included · after that, written answers are checked with this Test Series";

/** The page's extra CSS: only the difficulty chip and the price block (cards, buttons and chips are the Class 10 `.lt-et-*` ones). */
const C12_TS_CSS = `
.lt-c12-ts-price{font-size:1.25rem;font-weight:700;margin:.5rem 0 .25rem}
.lt-c12-ts-buy{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.5rem 0}
.lt-c12-ts-diff{display:inline-block;font-size:.75rem;font-weight:600;padding:.1rem .5rem;border-radius:999px;border:1px solid currentColor;margin-left:.5rem}
.lt-c12-ts-diff--easier{color:#1f7a4d}.lt-c12-ts-diff--standard{color:#4a5568}.lt-c12-ts-diff--harder{color:#a4471a}
.lt-c12-ts-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.5rem}
.lt-c12-ts-mini{display:flex;justify-content:space-between;align-items:center;padding:.6rem .75rem;min-height:44px}
`;

function DifficultyChip({ paperKey }: { paperKey: string }) {
  const label = C12_PAPER_DIFFICULTY[paperKey]?.label;
  if (!label) return null;
  return (
    <span className={`lt-c12-ts-diff lt-c12-ts-diff--${label.toLowerCase()}`} title={DIFFICULTY_EXPLAINER} data-testid="c12-ts-diff" data-label={label}>
      {label}
    </span>
  );
}

function BuyBox({ product }: { product: C12Product }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const uid = user?.uid ?? null;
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
  return (
    <div data-testid="c12-ts-buybox">
      <p className="lt-c12-ts-price" data-testid="c12-ts-price">
        {c12PriceLine()}
      </p>
      {state.phase === "ready" && state.owns ? (
        <p data-testid="c12-ts-owned">You own the {info.shortLabel} Test Series. Every written answer is checked.</p>
      ) : state.phase === "loading" ? (
        <p data-testid="c12-ts-checking">Checking your plan…</p>
      ) : (
        <div className="lt-c12-ts-buy">
          <button type="button" className="lt-et-btn lt-et-btn--primary" disabled={buying === "busy"} onClick={() => void onBuy()} data-testid="c12-ts-buy">
            {buying === "busy" ? "Opening payment…" : `Buy · ₹${info.baseInr} + GST`}
          </button>
          {state.phase === "error" && (
            <button type="button" className="lt-et-btn lt-et-btn--ghost" onClick={refresh} data-testid="c12-ts-retry">
              Couldn't confirm your purchase - retry
            </button>
          )}
        </div>
      )}
      {buying === "paid" && <p role="status" data-testid="c12-ts-paid">Payment received. Your Test Series is ready.</p>}
      {buying === "pending" && <p role="status">Checking your payment…</p>}
      {buying === "failed" && <p role="status">Payment didn't go through. You haven't been charged twice - try again.</p>}
      {buying === "expired" && <p role="status">This order expired - start again.</p>}
      {buying === "already_owned" && <p role="status">You already own this Test Series.</p>}
    </div>
  );
}

function ComingSoon({ product }: { product: C12Product }) {
  const info = C12_PRODUCT_INFO[product];
  return (
    <section data-testid="c12-ts-soon">
      <header className="lt-et-hero">
        <span className="lt-et-cred">Coming soon</span>
        <h1>CBSE Class 12 Maths Test Series · {info.shortLabel}</h1>
        <p>The Class 12 Maths Test Series is on its way. It is not open yet, so there is nothing to take or buy here today.</p>
      </header>
      <div className="lt-et-empty">
        <Link className="lt-et-btn lt-et-btn--primary" to={class12PaperPath("maths", info.paperSlug)}>
          Back to {info.label}
        </Link>
      </div>
    </section>
  );
}

function SeriesBody({ product }: { product: C12Product }) {
  const info = C12_PRODUCT_INFO[product];
  const navigate = useNavigate();
  const entry = findSubject("12", "maths");
  const cts = c12ChapterTests(product);
  const fms = c12FullPapers(product);
  return (
    <section data-testid="c12-test-series" data-product={product}>
      <header className="lt-et-hero">
        <span className="lt-et-cred" data-testid="c12-ts-eyebrow">
          CBSE Class 12 Maths Test Series · {info.shortLabel}
        </span>
        <h1>Write on paper. Snap a photo. {C12_TS_EXAMINER_LINE}.</h1>
        <p data-testid="c12-ts-contents">
          <strong>
            {cts.length} chapter tests + {fms.length} full-length board papers
          </strong>{" "}
          · {C12_TS_ACCESS_LINE}
        </p>
        <BuyBox product={product} />
        {entry && (
          <Class12PaperSwitch
            entry={entry}
            value={info.paperSlug}
            onChange={(p) => {
              rememberMathsPaper(p);
              navigate(class12SurfacePath("maths", "test-series", p));
            }}
          />
        )}
      </header>

      <h2 className="lt-et-title" id="c12-ts-ct-h">
        Chapter tests
      </h2>
      <p className="lt-et-unit">Board pattern: 6 MCQ / A-R, 4 × 2, 3 × 3 and 2 long or case questions, about 33 marks.</p>
      <div className="lt-et-rows" data-testid="c12-ts-chapter-list">
        {cts.map((d) => (
          <article className="lt-et-card" key={d.key} data-testid="c12-ts-ct" data-key={d.key}>
            <div className="lt-et-cardtop">
              <div className="lt-et-cardmain">
                <div className="lt-et-name">
                  <span className="lt-et-title">
                    {d.number}. {d.title}
                  </span>
                  <DifficultyChip paperKey={d.key} />
                </div>
                <div className="lt-et-unit">Unit {d.unit} · {d.paperCode}</div>
              </div>
              <div className="lt-et-actions">
                <Link className="lt-et-btn lt-et-btn--primary" to={c12PaperPath(product, "chapter", d.number)}>
                  Open
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <h2 className="lt-et-title" id="c12-ts-fm-h">
        Full-length board papers
      </h2>
      <p className="lt-et-unit">80 marks · 3 hours · Sections A to E · unit marks as the 2026-27 CBSE blueprint.</p>
      <div className="lt-c12-ts-grid" data-testid="c12-ts-full-list">
        {fms.map((d) => (
          <Link className="lt-et-card lt-c12-ts-mini" key={d.key} to={c12PaperPath(product, "mock", d.number)} data-testid="c12-ts-fm" data-key={d.key}>
            <span>Paper {d.number}</span>
            <DifficultyChip paperKey={d.key} />
          </Link>
        ))}
      </div>
      <p className="lt-et-note">{DIFFICULTY_EXPLAINER}</p>
    </section>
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
    <Class12Page title="Test Series" subtitle={`Class 12 ${paper.label}`} extraCss={C12_TS_CSS}>
      {c12TestSeriesEnabled() ? <SeriesBody product={product} /> : <ComingSoon product={product} />}
    </Class12Page>
  );
}
