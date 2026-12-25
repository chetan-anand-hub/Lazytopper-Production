import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import InAppPayChoice from "../../components/payRescue/InAppPayChoice";
import { isParentPayFirstDisabled } from "../../components/payRescue/parentForward";
import PayTrustRow from "../../components/pricing/PayTrustRow";
import { whatsAppShareUrl } from "../../components/results/share/shareCardModel";
import { buyDisplay, formatInr } from "../../config/pricing";
import { isSelfAttachClientEnabled } from "../../services/checkoutWho";
import { c12PayFirstMode, readC12BuyParam } from "../../lib/testSeriesC12/c12Checkout";
import { useC12Ownership } from "../../lib/testSeriesC12/c12Ownership";
import { c12PayName } from "../../lib/testSeriesC12/c12PayNames";
import { C12_COMBO_INFO, C12_COMBO_SAVING_INR, C12_SERIES_BASE_INR, c12ComboPriceLine, type C12Combo } from "../../lib/testSeriesC12/c12Products";
import { BuyStatus, C12_TS_PARENT_LABEL, useC12Buy } from "./Class12TestSeries";
import "./class12Pcm.css";

const ParentForwardGuest = lazy(() => import("../../components/payRescue/ParentForwardGuest"));

const SURFACE = "c12_pricing";
const PAGE = "/class-12/pricing";
const COMBOS: readonly C12Combo[] = ["pcm-standard", "pcm-applied"];

/**
 * C12-PCM-1 (owner ruling 25 Dec 2026: "PCM combo pack should be 2500+gst") - Physics + Chemistry + one Maths paper in one payment, at
 * the top of `/class-12/pricing`. The Buy is the page's own useC12Buy (same order, Razorpay, pay-first and parent hand-off), selling the
 * combo SKU; the server opens the three series. Not shown to an account that already owns two or more of the three: the one left costs
 * less on its own (the server refuses that order too).
 */
export default function C12ComboCard({ uid, authLoading, onBought }: { uid: string | null; authLoading: boolean; onBought: () => void }) {
  const location = useLocation();
  const [combo, setCombo] = useState<C12Combo>(() => (readC12BuyParam(location.search, "pcm-applied") ? "pcm-applied" : "pcm-standard"));
  const info = C12_COMBO_INFO[combo];
  const { state, refresh } = useC12Ownership(uid, combo);
  const { buying, onBuy, sheet, rescue } = useC12Buy(
    combo,
    uid,
    () => {
      refresh();
      onBought();
    },
    { returnPath: PAGE, surface: SURFACE, authLoading, state },
  );
  const [parentPanel, setParentPanel] = useState(false);
  const signedOut = !authLoading && !uid;
  const payFirst = signedOut ? c12PayFirstMode() : null;
  const parentPanelOn = payFirst === "who" && isSelfAttachClientEnabled() && !isParentPayFirstDisabled();
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (location.hash === "#pcm") ref.current?.scrollIntoView?.({ block: "start" });
  }, [location.hash]);

  const owns = state.phase === "ready" && state.owns;
  const name = c12PayName(info.sku) ?? info.shortLabel;
  const parentText =
    `I'd like the LazyTopper ${name}: ${c12ComboPriceLine()}. One payment, nothing renews.\n${typeof window === "undefined" ? "" : window.location.origin}${PAGE}#pcm\n` +
    "It has to be bought on my account, so please pay on my phone while I'm signed in.";
  // The paid pop-up (`sheet`) keeps ONE place in the tree: it outlives the offer, which goes once the account owns the three.
  return (
    <>
      {!owns && (
        <section className="lt-c12p-pcm" id="pcm" ref={ref} aria-labelledby="c12-pcm-h" data-testid="c12-pcm-card" data-sku={info.sku}>
          <div className="lt-c12p-pcm__main">
            <p className="lt-c12p-pcm__tag">PCM pack</p>
            <h2 className="lt-c12p-pcm__h" id="c12-pcm-h">
              Physics, Chemistry and Maths together
            </h2>
            <p className="lt-c12p-pcm__txt">
              All three Test Series in one payment: 90 chapter tests and 150 full papers, with written answers checked step by step.
            </p>
            <fieldset className="lt-c12p-pcm__pick" disabled={buying === "busy"}>
              <legend>Your Maths paper</legend>
              {COMBOS.map((c) => (
                <label key={c} className={c === combo ? "is-on" : undefined}>
                  <input type="radio" name="c12-pcm-maths" checked={c === combo} onChange={() => setCombo(c)} data-testid={`c12-pcm-pick-${c}`} />
                  {C12_COMBO_INFO[c].mathsLabel} ({c === "pcm-applied" ? "241" : "041"})
                </label>
              ))}
            </fieldset>
          </div>
          <div className="lt-c12p-pcm__buy">
            <p className="lt-c12p-pcm__price" data-testid="c12-pcm-price">
              {c12ComboPriceLine()}
            </p>
            {/* The saving is against all three bought one by one, so an owner of one of them is not shown it. */}
            {!(state.phase === "ready" && state.ownedCount) && (
              <p className="lt-c12p-pcm__save" data-testid="c12-pcm-save">
                {formatInr(C12_COMBO_SAVING_INR)} less than buying the three at {formatInr(C12_SERIES_BASE_INR)} each
              </p>
            )}
            <PayTrustRow testId="c12-pcm-trust" />
            <button
              type="button"
              className="lt-ts-btn lt-ts-btn--primary lt-ts-offer__btn"
              disabled={buying === "busy" || state.phase === "loading"}
              onClick={() => void onBuy()}
              data-testid="c12-pcm-buy"
            >
              <span>{buying === "busy" ? "Opening payment…" : `Get the PCM pack · ${buyDisplay(info.baseInr)}`}</span>
            </button>
            {payFirst && <InAppPayChoice buy={{ kind: "pack", sku: info.sku }} surface={SURFACE} onPayHere={() => void onBuy()} />}
            {parentPanelOn ? (
              <button
                type="button"
                className="lt-ts-btn lt-ts-forward__btn"
                aria-expanded={parentPanel}
                onClick={() => setParentPanel((v) => !v)}
                data-testid="c12-pcm-forward"
              >
                {C12_TS_PARENT_LABEL}
              </button>
            ) : (
              <a
                className="lt-ts-btn lt-ts-forward__btn"
                href={whatsAppShareUrl(parentText)}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="c12-pcm-forward"
              >
                {C12_TS_PARENT_LABEL}
              </a>
            )}
            {parentPanelOn && parentPanel && (
              <Suspense fallback={null}>
                <ParentForwardGuest key={info.sku} item={{ kind: "pack", sku: info.sku, label: name }} flow="attach" surface={SURFACE} />
              </Suspense>
            )}
            <BuyStatus buying={buying} />
            {rescue}
          </div>
        </section>
      )}
      {sheet}
    </>
  );
}
