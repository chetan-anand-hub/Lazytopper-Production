import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import type { C12Product } from "../../lib/testSeriesC12/c12Catalogue";
import { useC12Ownership } from "../../lib/testSeriesC12/c12Ownership";
import { C12_PRODUCT_INFO, C12_SERIES_VALID_TILL, c12BioEnabled, c12ChemEnabled, c12PhysEnabled, c12SeriesPath, c12TestSeriesEnabled } from "../../lib/testSeriesC12/c12Products";
import { c12ReadyCount } from "../../lib/testSeriesC12/c12Paper";
import { c12SeriesItems } from "../../lib/testSeriesC12/c12SeriesModel";
import { c12ComboEnabled } from "../../lib/testSeriesC12/c12Flag";
import C12ComboCard from "./C12ComboCard";
import Class12Page, { useClass12Title } from "./Class12Page";
import { C12PayFirstHosts, OfferCard, useC12Buy } from "./Class12TestSeries";
import "../../components/salesPages/salesPages.css";
import "../../pages/testSeriesPage.css";
import "../../components/packs/testSeriesPerTest.css";
import "./class12TestSeries.css";
import "./class12Pricing.css";

/**
 * C12-ANNOUNCE-1 (owner ruling 13 Dec 2026, 02:15) — `/class-12/pricing`: the Class 12 Maths Test Series plans, side by side
 * (Standard 041 | Applied 241), modelled on Class 10's /pricing. Each card IS the Test Series page's own plan card
 * (Class12TestSeries OfferCard + useC12Buy -> buyC12Series: same order, Razorpay, parent-forward, ownership, checks line),
 * plus a "See details" link to that product's Test Series page. Nothing about payment is re-implemented here.
 * Lazy (Class12App), so none of it is in the entry chunk. Gate: VITE_TS_C12_ENABLED, as the Test Series pages ("Coming soon").
 */
export const C12_PRICING_PATH = "/class-12/pricing";
export const C12_PRICING_HELPER = "Which one do I need? The one your school offers: 041 Standard or 241 Applied.";
const MATHS_PRODUCTS: readonly C12Product[] = ["standard", "applied"];
/** CHEM-PRODUCT-1: the Chemistry (043) card joins the two Maths cards once VITE_C12_CHEM=1 (same card, same pay-first checkout). */
/** PHYS-PRODUCT-1: the Physics (042) card likewise, once VITE_C12_PHYS=1. Flags off: exactly the cards shown before. */
export function c12PricingProducts(): readonly C12Product[] {
  const out: C12Product[] = [...MATHS_PRODUCTS];
  if (c12ChemEnabled()) out.push("chemistry");
  if (c12PhysEnabled()) out.push("physics");
  if (c12BioEnabled()) out.push("biology"); // BIO-PRODUCT-1: likewise, once VITE_C12_BIO=1
  return out.length === MATHS_PRODUCTS.length ? MATHS_PRODUCTS : out;
}
export const C12_PRICING_HELPER_CHEM = "Chemistry (043) is its own Test Series: buy it on its own or with your Maths paper.";
/** PHYS-PRODUCT-1: the helper line when Physics is on sale too (Chemistry's line above is unchanged when only Chemistry is). */
export const C12_PRICING_HELPER_PHYS = "Physics (042) is its own Test Series: buy it on its own or with any other paper.";
/** BIO-PRODUCT-1: the helper line when Biology is on sale too. */
export const C12_PRICING_HELPER_BIO = "Biology (044) is its own Test Series: buy it on its own or with any other paper.";

/** C12-PAYFIRST-1: the analytics surface of a Buy on this page. */
export const C12_PRICING_SURFACE = "c12_pricing";

function PlanCard({ product, uid, authLoading }: { product: C12Product; uid: string | null; authLoading: boolean }) {
  const info = C12_PRODUCT_INFO[product];
  const items = useMemo(() => c12SeriesItems(product), [product]);
  const { state, refresh } = useC12Ownership(uid, product);
  // C12-PAYFIRST-1: signed out, the same pay-first sheet as the Test Series page; sign-in-first and `?buy=` come back to THIS page.
  const { buying, onBuy, sheet, rescue } = useC12Buy(product, uid, refresh, { returnPath: C12_PRICING_PATH, surface: C12_PRICING_SURFACE, authLoading, state });
  const cardRef = useRef<HTMLDivElement | null>(null);
  const owns = state.phase === "ready" && state.owns;
  // CHEM-PRODUCT-1: a product whose papers have not landed shows "arriving" in place of the Buy (as on its Test Series page).
  const arriving = useMemo(() => c12ReadyCount(product) === 0, [product]);
  return (
    <section className="lt-c12p-card" aria-label={`${info.label} (${info.code})`} data-testid={`c12-pricing-card-${product}`} data-sku={info.sku}>
      <h2 className="lt-c12p-card__h">
        <Link to={c12SeriesPath(product)}>
          {info.label} <span className="lt-c12p-card__code">({info.code})</span>
        </Link>
      </h2>
      <p className="lt-c12p-card__valid">Valid till {C12_SERIES_VALID_TILL}</p>
      <OfferCard product={product} items={items} state={state} refresh={refresh} buying={buying} onBuy={onBuy} cardRef={cardRef} signedOut={!authLoading && !uid} rescue={rescue} arriving={arriving} />
      {sheet}
      <Link className="lt-c12p-card__more" to={c12SeriesPath(product)} data-testid={`c12-pricing-details-${product}`}>
        {owns ? "Open your tests" : "See details"} &rarr;
      </Link>
    </section>
  );
}

function PricingBody() {
  const { user, loading: authLoading } = useAuth();
  const uid = user?.uid && !user.isLocalSession ? user.uid : null;
  const products = c12PricingProducts();
  // C12-PCM-1: a combo purchase opens three series, so every card re-reads what this account owns.
  const [bought, setBought] = useState(0);
  const chem = products.includes("chemistry");
  const phys = products.includes("physics");
  const bio = products.includes("biology");
  // PHYS-PRODUCT-1: "science" = a non-Maths card is on the page (the copy then names the Test Series, not the Maths paper).
  const science = chem || phys || bio;
  return (
    <main
      className="lt-sp lt-ts lt-c12-ts lt-c12p"
      aria-label={science ? "LazyTopper Class 12 Test Series plans" : "LazyTopper Class 12 Maths Test Series plans"}
      data-testid="c12-pricing"
    >
      <header className="lt-c12p-head">
        <p className="lt-sp-eyebrow">{science ? "Class 12 Test Series" : "Class 12 Maths Test Series"} · CBSE 2026-27</p>
        <h1 className="lt-c12p-h1">{science ? "Choose your Test Series" : "Choose your Maths paper"}</h1>
        <p className="lt-c12p-help" data-testid="c12-pricing-helper">{C12_PRICING_HELPER}</p>
        {chem && <p className="lt-c12p-help" data-testid="c12-pricing-helper-chem">{C12_PRICING_HELPER_CHEM}</p>}
        {phys && <p className="lt-c12p-help" data-testid="c12-pricing-helper-phys">{C12_PRICING_HELPER_PHYS}</p>}
        {bio && <p className="lt-c12p-help" data-testid="c12-pricing-helper-bio">{C12_PRICING_HELPER_BIO}</p>}
      </header>
      {c12ComboEnabled() && <C12ComboCard uid={uid} authLoading={authLoading} onBought={() => setBought((n) => n + 1)} />}
      <div className={products.length === 4 ? "lt-c12p-grid lt-c12p-grid--4" : products.length === 3 || products.length === 5 ? "lt-c12p-grid lt-c12p-grid--3" : "lt-c12p-grid"}>
        {products.map((p) => (
          <PlanCard key={`${p}-${bought}`} product={p} uid={uid} authLoading={authLoading} />
        ))}
      </div>
      <C12PayFirstHosts />
    </main>
  );
}

function ComingSoon() {
  return (
    <main className="lt-sp lt-ts lt-c12-ts lt-c12p" data-testid="c12-pricing-soon">
      <header className="lt-c12p-head">
        <p className="lt-sp-eyebrow">Class 12 Maths Test Series · CBSE 2026-27</p>
        <h1 className="lt-c12p-h1">Coming soon.</h1>
        <p className="lt-c12p-help">
          The Class 12 Maths Test Series (Standard 041 and Applied 241) is on its way. It is not open yet, so there is nothing to buy
          here today.
        </p>
        <Link className="lt-ts-btn lt-ts-btn--ghost" to="/class-12/maths">
          Back to Class 12 Maths
        </Link>
      </header>
    </main>
  );
}

export default function Class12Pricing() {
  useClass12Title("Class 12 Maths Test Series plans");
  return (
    <Class12Page title="Plans" subtitle="Class 12 Maths Test Series" bare>
      {c12TestSeriesEnabled() ? <PricingBody /> : <ComingSoon />}
    </Class12Page>
  );
}
