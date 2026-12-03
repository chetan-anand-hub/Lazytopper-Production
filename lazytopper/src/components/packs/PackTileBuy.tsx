import { packGstBreakdown, packBuyLabel, packPriceLabel, subjectLabel, type PackSku, type PackSubject } from "../../services/packs";
import { OTHER_PAYMENT_BUSY_COPY, type PacksShopApi } from "./PacksShop";
import type { SampleBuy } from "./PackSampleLink";
import InAppPayChoice from "../payRescue/InAppPayChoice";
import PayTrustRow from "../pricing/PayTrustRow";
import ParentBesidePay, { PARENT_BESIDE_PAY_SURFACE_PACK } from "../payRescue/ParentBesidePay";
import { parentPackName } from "../../services/parentPayPack";
import "./packTileBuy.css";

/**
 * PackTileBuy - PACKS-TILE-BUY-1 (owner 2 Nov 2026): Buy buttons ON the pack tiles of /packs and the /pricing strip, so a
 * visitor does not have to open the pop-up to find Buy. Every button runs the shop's own buy flow (PacksShopApi.buyNow ->
 * handleBuy); "See inside" and the free-sample links stay as the secondary actions. Prices only from PACK_PRICE_INR
 * (packPriceLabel). An owned pack says "You own this". Premium does not matter here: packs are not part of Premium.
 */
const SUBJECTS: readonly PackSubject[] = ["maths", "science"];

function Owned({ label, testId }: { label?: string; testId: string }) {
  // Review fix 4: an outline pill with a check mark - never the look of a Buy button.
  return (
    <span className="lt-ptb__owned" data-testid={testId}>
      <span className="lt-ptb__tick" aria-hidden="true">&#10003;</span>
      {label ? `${label} · ` : ""}You own this
    </span>
  );
}

/** A tile Buy: disabled (with a visible reason) while another pack's payment is open or being checked (review fix 2). */
function BuyButton({ blocked, onClick, testId, className = "lt-ptb__btn", children, dialog = false }: {
  blocked: boolean;
  onClick: () => void;
  testId: string;
  className?: string;
  children: string;
  dialog?: boolean;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      disabled={blocked}
      aria-disabled={blocked}
      {...(dialog ? { "aria-haspopup": "dialog" as const } : {})}
      data-testid={testId}
    >
      {children}
    </button>
  );
}

/**
 * PARENT-BESIDE-PAY-1 (follow-up): the signed-out "Forward link to parents" under a TILE Buy (the /packs tiles and the /cbq-packs
 * cards buy straight from here, without the pop-up where #1968 first put it). Same gates as TileChoice; keyed by pack so a subject
 * switch never keeps a QR drawn for the other subject. Never for the Chapter Pack tile (its Buy opens the chapter picker, whose
 * pop-up Buy has its own) or a two-subject pair (one per pack; the pop-up offers it once a subject is chosen).
 */
function TileParent({ api, sku, target }: { api: PacksShopApi; sku: PackSku; target?: string }) {
  if (!api.signedOut || api.blockedBy(sku, target) || api.rescueShowing?.(sku, target) || api.ownsPack(sku, target)) return null;
  return (
    <ParentBesidePay
      key={`${sku}:${target ?? ""}`}
      item={{ kind: "pack", sku, ...(target ? { target } : {}), label: parentPackName(sku, target) }}
      surface={PARENT_BESIDE_PAY_SURFACE_PACK}
      testId={`tile-parent-beside-${sku}${target ? `-${target}` : ""}`}
    />
  );
}

/**
 * INAPP-PAY-CHOICE-1: the extra "Pay in Chrome / Safari" under a tile Buy. In-app browsers and SIGNED-OUT visitors only (the component
 * renders nothing elsewhere); never while the pack's own rescue card shows or another payment is open. `target` only for targeted packs.
 */
function TileChoice({ api, sku, target }: { api: PacksShopApi; sku: PackSku; target?: string }) {
  if (!api.signedOut || api.blockedBy(sku, target) || api.rescueShowing?.(sku, target) || api.ownsPack(sku, target)) return null;
  return <InAppPayChoice buy={{ kind: "pack", sku, ...(target ? { target } : {}) }} onPayHere={() => api.buyNow(sku, target)} />;
}

export { TileChoice as InAppTileChoice };

function BusyNote({ show }: { show: boolean }) {
  return show ? <span className="lt-ptb__busy" role="status">{OTHER_PAYMENT_BUSY_COPY}</span> : null;
}

/**
 * GST-EXCL-1 - the breakup next to a Buy, so the total on the button is explained before Razorpay opens:
 * "₹49 + ₹9 GST (18%) = ₹58". Nothing before the GST cut-off (00:00 IST 7 Nov 2026), so today's tile is unchanged.
 */
function GstNote({ sku, show }: { sku: PackSku; show: boolean }) {
  const line = show ? packGstBreakdown(sku) : null;
  return line ? <span className="lt-ptb__gst" data-testid={`tile-gst-${sku}`}>{line}</span> : null;
}

export default function PackTileBuy({ sku, api, tone = "light", subject, parentBeside = false }: { sku: PackSku; api: PacksShopApi; tone?: "light" | "on-dark"; /** PACKS-TIDY-1 (opt-in): Subject / Mock Pack - show the Buy of ONE chosen subject instead of both. */ subject?: PackSubject; /** PARENT-BESIDE-PAY-1 (opt-in, the pack's own page; off on the /pricing strip, which has the Board Pass one): the signed-out parent hand-off under Buy. */ parentBeside?: boolean }) {
  if (!api.buyEnabled) return null;
  // GST-EXCL-1: a Buy button names the amount CHARGED (base + GST from 7 Nov 2026).
  const price = packBuyLabel(sku);
  const cls = tone === "on-dark" ? "lt-ptb lt-ptb--dark" : "lt-ptb";

  if (sku === "pack_chapter") {
    const blocked = api.blockedBy(sku);
    return (
      <div className={cls}>
        <PayTrustRow testId="tile-trust-pack_chapter" />
        <BuyButton blocked={blocked} onClick={api.chooseChapter} dialog testId="tile-buy-pack_chapter">{`Choose chapter & buy · ${price}`}</BuyButton>
        <GstNote sku={sku} show />
        <BusyNote show={blocked} />
      </div>
    );
  }
  if (sku === "pack_bundle" || sku === "test_series") {
    const blocked = api.blockedBy(sku);
    return (
      <div className={cls}>
        {!api.ownsPack(sku) && <PayTrustRow testId={`tile-trust-${sku}`} />}
        {api.ownsPack(sku) ? (
          <Owned testId={`tile-owned-${sku}`} />
        ) : (
          <BuyButton blocked={blocked} onClick={() => api.buyNow(sku)} testId={`tile-buy-${sku}`}>{`Buy · ${price}`}</BuyButton>
        )}
        <TileChoice api={api} sku={sku} />
        {parentBeside && <TileParent api={api} sku={sku} />}
        <GstNote sku={sku} show={!api.ownsPack(sku)} />
        <BusyNote show={blocked && !api.ownsPack(sku)} />
      </div>
    );
  }
  if (sku === "pack_cbq") return null; // the CBQ cards use PackCbqBuy (one card per subject)
  const shown = subject ? [subject] : SUBJECTS;
  const anyBlocked = shown.some((s) => !api.ownsPack(sku, s) && api.blockedBy(sku, s));
  return (
    <div className={subject ? cls : `${cls} lt-ptb--pair`}>
      {shown.some((s) => !api.ownsPack(sku, s)) && <PayTrustRow testId={`tile-trust-${sku}`} />}
      {shown.map((s) =>
        api.ownsPack(sku, s) ? (
          <Owned key={s} label={subjectLabel(s)} testId={`tile-owned-${sku}-${s}`} />
        ) : (
          <BuyButton key={s} blocked={api.blockedBy(sku, s)} onClick={() => api.buyNow(sku, s)} testId={`tile-buy-${sku}-${s}`}>
            {`Buy ${subjectLabel(s)} ${price}`}
          </BuyButton>
        ),
      )}
      {shown.map((s) => <TileChoice key={s} api={api} sku={sku} target={s} />)}
      {parentBeside && subject && <TileParent api={api} sku={sku} target={subject} />}
      <GstNote sku={sku} show={shown.some((s) => !api.ownsPack(sku, s))} />
      <BusyNote show={anyBlocked} />
    </div>
  );
}

/** The CBQ card's actions (one card per subject): Buy first, then "See inside". */
export function PackCbqBuy({ subject, api, testPrefix, parentBeside = false }: { subject: PackSubject; api: PacksShopApi; testPrefix: string; /** PARENT-BESIDE-PAY-1 (opt-in): see PackTileBuy. */ parentBeside?: boolean }) {
  const see = (
    <button type="button" className="lt-ptb__see" onClick={() => api.openCbq(subject)} aria-haspopup="dialog" data-testid={`${testPrefix}-${subject}`}>
      See inside &rarr;
    </button>
  );
  if (!api.buyEnabled) {
    return (
      <button type="button" className="lt-cbq__btn" onClick={() => api.openCbq(subject)} aria-haspopup="dialog" data-testid={`${testPrefix}-${subject}`}>
        {`${subjectLabel(subject)} CBQ Pack · ${packPriceLabel("pack_cbq")}`}
      </button>
    );
  }
  return (
    <div className="lt-ptb lt-ptb--dark lt-ptb--cbq">
      {!api.ownsPack("pack_cbq", subject) && <PayTrustRow testId={`tile-trust-pack_cbq-${subject}`} />}
      {api.ownsPack("pack_cbq", subject) ? (
        <Owned testId={`tile-owned-pack_cbq-${subject}`} />
      ) : (
        <BuyButton
          blocked={api.blockedBy("pack_cbq", subject)}
          className="lt-cbq__btn"
          onClick={() => api.buyNow("pack_cbq", subject)}
          testId={`tile-buy-pack_cbq-${subject}`}
        >
          {`Buy ${subjectLabel(subject)} CBQ · ${packBuyLabel("pack_cbq")}`}
        </BuyButton>
      )}
      <TileChoice api={api} sku="pack_cbq" target={subject} />
      {parentBeside && <TileParent api={api} sku="pack_cbq" target={subject} />}
      <GstNote sku="pack_cbq" show={!api.ownsPack("pack_cbq", subject)} />
      <BusyNote show={!api.ownsPack("pack_cbq", subject) && api.blockedBy("pack_cbq", subject)} />
      {see}
    </div>
  );
}

/**
 * PACKS-CONVERT-1 - the "Liked the sample?" buy for a tile or CBQ card: the SAME action as that tile's Buy (one-tap buyNow, or the
 * chapter picker for the Chapter Pack), sending `pack_checkout` with `from: "sample"`. null while packs are dark or when the
 * account already owns that pack. `subject` is the sample that was tapped (null for the bundle).
 */
export function sampleBuyFor(api: PacksShopApi, sku: PackSku): (subject: PackSubject | null) => SampleBuy | null {
  return (subject) => {
    if (!api.buyEnabled) return null;
    if (sku === "pack_chapter") return { onBuy: () => api.chooseChapter({ from: "sample" }), blocked: api.blockedBy(sku) };
    if (sku === "pack_bundle") {
      if (api.ownsPack(sku)) return null;
      return { onBuy: () => api.buyNow(sku, undefined, { from: "sample" }), blocked: api.blockedBy(sku) };
    }
    if (!subject || api.ownsPack(sku, subject)) return null;
    return { onBuy: () => api.buyNow(sku, subject, { from: "sample" }), blocked: api.blockedBy(sku, subject) };
  };
}
