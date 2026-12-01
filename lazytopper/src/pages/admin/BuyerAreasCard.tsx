/**
 * BuyerAreasCard - BUYER-GEO-1 (owner approved 1 Dec 2026). Paying buyers by state / PIN area on /admin/students, for Google Ads
 * city targeting. Counts and revenue only - the server returns no name, email, phone, order id or uid. A full PIN is shown only
 * when at least 3 different buyers share it; every other PIN is rolled up into its 3-digit prefix (postal sorting district).
 * Loads on request; CSV download of the same rows. Read-only.
 */
import { useState } from "react";
import { fetchAdmin } from "./studentsAdminModel";

export const BUYER_AREAS_URL = "/api/admin/purchases/buyer-areas";

export type BuyerAreaLevel = "pin" | "prefix" | "state";
export interface BuyerAreaRow {
  level: BuyerAreaLevel;
  stateCode: string;
  stateName: string;
  pinPrefix: string | null;
  pin: string | null;
  paidOrders: number;
  buyers: number;
  revenueInr: number;
  products: { pass: number; test_series: number; pack: number; cbq: number; topup: number; other: number };
}
export interface BuyerAreasResponse {
  ok: true;
  from: string;
  to: string;
  days: number;
  kMin: number;
  rows: BuyerAreaRow[];
  unknown: { paidOrders: number; revenueInr: number };
  totals: { paidOrders: number; buyers: number; revenueInr: number };
  truncated: boolean;
}

type State = { status: "idle" } | { status: "loading" } | { status: "ok"; data: BuyerAreasResponse } | { status: "failed" };

export function buyerAreasUrl(from: string, to: string, csv = false): string {
  const q = new URLSearchParams();
  if (from) q.set("from", from);
  if (to) q.set("to", to);
  if (csv) q.set("format", "csv");
  const s = q.toString();
  return s ? `${BUYER_AREAS_URL}?${s}` : BUYER_AREAS_URL;
}

/** "560xxx" for a rolled-up prefix row, the PIN for a pin row, "PIN not given" for a state-only row. */
export function areaLabel(r: Pick<BuyerAreaRow, "level" | "pin" | "pinPrefix">): string {
  if (r.level === "pin" && r.pin) return r.pin;
  if (r.level === "prefix" && r.pinPrefix) return `${r.pinPrefix}xxx`;
  return "PIN not given";
}

const rupees = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export function productMixText(p: BuyerAreaRow["products"]): string {
  const parts: string[] = [];
  if (p.pass) parts.push(`Pass ${p.pass}`);
  if (p.test_series) parts.push(`Test Series ${p.test_series}`);
  if (p.pack) parts.push(`Packs ${p.pack}`);
  if (p.cbq) parts.push(`CBQ ${p.cbq}`);
  if (p.topup) parts.push(`Top-up ${p.topup}`);
  if (p.other) parts.push(`Other ${p.other}`);
  return parts.join(" · ") || "—";
}

export default function BuyerAreasCard({ getToken }: { getToken: () => Promise<string | null> }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const [dlFailed, setDlFailed] = useState(false);

  const load = () => {
    setState({ status: "loading" });
    void fetchAdmin<BuyerAreasResponse>(buyerAreasUrl(from, to), getToken).then((r) => {
      setState(r.ok && r.data && Array.isArray(r.data.rows) ? { status: "ok", data: r.data } : { status: "failed" });
    });
  };

  const download = async () => {
    setDlFailed(false);
    try {
      const token = await getToken();
      if (!token) throw new Error("no token");
      const res = await fetch(buyerAreasUrl(from, to, true), { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `buyer-areas-${from || "last30"}-to-${to || "today"}.csv`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      setDlFailed(true);
    }
  };

  return (
    <section className="gh-card" aria-labelledby="ba-title" data-testid="buyer-areas">
      <h2 id="ba-title" className="gh-title">
        Buyer areas (paid orders by state / PIN)
      </h2>
      <p className="sa-muted gh-note">
        From the state + PIN buyers give for the GST invoice. Counts and revenue only (GST-inclusive), no buyer is identified. A full
        PIN is shown only when 3 or more buyers share it; otherwise it is rolled up to its first 3 digits. Admin and test accounts,
        refunds and duplicates are left out. IST dates; empty = last 30 days; at most 180 days.
      </p>
      <div className="gst-range">
        <label>
          From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} data-testid="ba-from" />
        </label>
        <label>
          To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} data-testid="ba-to" />
        </label>
        <button type="button" className="sa-btn" data-testid="ba-load" disabled={state.status === "loading"} onClick={load}>
          {state.status === "ok" ? "Reload" : "Load"}
        </button>
        <button type="button" className="sa-btn sa-btn-small" data-testid="ba-csv" onClick={() => void download()}>
          Download CSV
        </button>
      </div>
      {dlFailed && (
        <p className="sa-note sa-warn" role="alert" data-testid="ba-dl-failed">
          That download failed. Try again.
        </p>
      )}
      {state.status === "loading" && <p className="sa-muted">Loading…</p>}
      {state.status === "failed" && (
        <p className="sa-note sa-warn" role="alert" data-testid="ba-failed">
          The buyer areas could not be loaded.
        </p>
      )}
      {state.status === "ok" && (
        <>
          <p data-testid="ba-total">
            {state.data.from} to {state.data.to}: {state.data.totals.paidOrders} paid order(s) from {state.data.totals.buyers} buyer(s),{" "}
            {rupees(state.data.totals.revenueInr)}. No state or PIN given: {state.data.unknown.paidOrders} order(s).
          </p>
          {state.data.truncated && (
            <p className="sa-note sa-warn" data-testid="ba-truncated">
              The read hit its limit: older orders in this range may be missing. Choose a shorter range.
            </p>
          )}
          {state.data.rows.length === 0 ? (
            <p className="sa-empty" data-testid="ba-empty">
              No paid order with a state in this range yet.
            </p>
          ) : (
            <div className="sa-table-wrap">
              <table className="sa-table" data-testid="ba-table">
                <thead>
                  <tr>
                    <th>State</th>
                    <th>PIN area</th>
                    <th>Buyers</th>
                    <th>Paid orders</th>
                    <th>Revenue</th>
                    <th>Products</th>
                  </tr>
                </thead>
                <tbody>
                  {state.data.rows.map((r) => (
                    <tr key={`${r.level}|${r.stateCode}|${r.pinPrefix ?? ""}|${r.pin ?? ""}`} data-level={r.level}>
                      <td>{r.stateName}</td>
                      <td>{areaLabel(r)}</td>
                      <td>{r.buyers}</td>
                      <td>{r.paidOrders}</td>
                      <td>{rupees(r.revenueInr)}</td>
                      <td>{productMixText(r.products)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
