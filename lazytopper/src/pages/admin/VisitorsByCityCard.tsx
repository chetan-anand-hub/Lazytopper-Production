/**
 * VisitorsByCityCard - VISITOR-GEO-1 (owner approved 1 Dec 2026). "Visitors by city" on /admin/students: per APPROXIMATE city
 * (from the hosting provider's connection geo; never an IP, never GPS) over the last 7 or 30 IST days - visits, sign-ups,
 * checkouts begun, buyers and revenue. Counts only, read-only, admin-gated by the server, loads on request (the whole admin
 * page is a lazy chunk). Sortable by any column. Orders whose account has no recorded city (e.g. an unclaimed guest checkout)
 * are shown honestly as "City not known", never guessed.
 */
import { useCallback, useMemo, useState } from "react";
import { fetchAdmin, formatInr, placeText } from "./studentsAdminModel";

export const VISITORS_BY_CITY_URL = "/api/admin/visitors-by-city";

export interface CityRow {
  country: string | null;
  region: string | null;
  city: string | null;
  visits: number;
  signups: number;
  checkouts: number;
  paidOrders: number;
  buyers: number;
  revenueInr: number;
}
export interface VisitorsByCityResponse {
  ok: true;
  days: 7 | 30;
  from: string;
  to: string;
  rows: CityRow[];
  totals: Omit<CityRow, "country" | "region" | "city">;
  truncated?: boolean;
}

export type SortKey = "place" | "visits" | "signups" | "checkouts" | "buyers" | "revenueInr";

type State = { status: "idle" } | { status: "loading" } | { status: "ok"; data: VisitorsByCityResponse } | { status: "failed" };

export function visitorsByCityUrl(days: 7 | 30): string {
  return `${VISITORS_BY_CITY_URL}?days=${days}`;
}

export function cityLabel(r: Pick<CityRow, "country" | "region" | "city">): string {
  if (!r.country) return "City not known";
  return r.city ? placeText(r) : `${placeText(r)} (city not known)`;
}

/** PURE. Sort a copy; numbers descending by default, place A-Z; ties keep visits order. */
export function sortCityRows(rows: CityRow[], key: SortKey, desc: boolean): CityRow[] {
  const dir = desc ? -1 : 1;
  return [...rows].sort((a, b) => {
    if (key === "place") return dir * cityLabel(a).localeCompare(cityLabel(b));
    return dir * (a[key] - b[key]) || b.visits - a.visits;
  });
}

const COLUMNS: Array<{ key: SortKey; label: string }> = [
  { key: "place", label: "City" },
  { key: "visits", label: "Visits" },
  { key: "signups", label: "Sign-ups" },
  { key: "checkouts", label: "Checkouts" },
  { key: "buyers", label: "Buyers" },
  { key: "revenueInr", label: "Revenue" },
];

export default function VisitorsByCityCard({ getToken }: { getToken: () => Promise<string | null> }) {
  const [days, setDays] = useState<7 | 30>(7);
  const [state, setState] = useState<State>({ status: "idle" });
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "visits", desc: true });

  const load = useCallback(
    (d: 7 | 30) => {
      setDays(d);
      setState({ status: "loading" });
      void fetchAdmin<VisitorsByCityResponse>(visitorsByCityUrl(d), getToken).then((r) => {
        if (r.ok && r.data && Array.isArray(r.data.rows)) setState({ status: "ok", data: r.data });
        else setState({ status: "failed" });
      });
    },
    [getToken],
  );

  const rows = useMemo(() => (state.status === "ok" ? sortCityRows(state.data.rows, sort.key, sort.desc) : []), [state, sort]);

  const onSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, desc: !s.desc } : { key, desc: key !== "place" }));

  return (
    <section className="gh-card" aria-labelledby="vbc-title" data-testid="visitors-by-city">
      <h2 id="vbc-title" className="gh-title">
        Visitors by city
      </h2>
      <p className="sa-muted gh-note">
        Approximate city from the visitor&apos;s internet connection (never the IP address or exact location). A visit is one browser
        tab session. Sign-ups are new accounts in the city they were first seen. Checkouts, buyers and revenue (incl. GST) use the
        city of the ordering account. Admin accounts are left out. IST days.
      </p>
      <div className="sa-filters">
        {([7, 30] as const).map((d) => (
          <button key={d} type="button" className="sa-btn sa-btn-small" data-testid={`vbc-${d}d`} disabled={state.status === "loading"} onClick={() => load(d)}>
            Last {d} days
          </button>
        ))}
      </div>
      {state.status === "loading" && <p className="sa-muted">Loading…</p>}
      {state.status === "failed" && (
        <p className="sa-note sa-warn" role="alert" data-testid="vbc-failed">
          The city numbers could not be loaded.{" "}
          <button type="button" className="sa-btn sa-btn-small" onClick={() => load(days)}>
            Try again
          </button>
        </p>
      )}
      {state.status === "ok" &&
        (rows.length === 0 ? (
          <p className="sa-empty" data-testid="vbc-empty">
            No visits recorded by city in this window yet.
          </p>
        ) : (
          <>
            <p data-testid="vbc-total">
              {state.data.from} to {state.data.to}: {state.data.totals.visits} visits · {state.data.totals.signups} sign-ups ·{" "}
              {state.data.totals.checkouts} checkouts · {state.data.totals.buyers} buyers · {formatInr(state.data.totals.revenueInr)}
            </p>
            {state.data.truncated ? (
              <p className="sa-note sa-warn" data-testid="vbc-truncated">
                Only the newest orders were read; older orders in this window are not counted.
              </p>
            ) : null}
            <div className="sa-table-wrap">
              <table className="sa-table" data-testid="vbc-table">
                <thead>
                  <tr>
                    {COLUMNS.map((c) => (
                      <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.desc ? "descending" : "ascending") : "none"}>
                        <button type="button" className="sa-btn sa-btn-small" data-testid={`vbc-sort-${c.key}`} onClick={() => onSort(c.key)}>
                          {c.label}
                          {sort.key === c.key ? (sort.desc ? " ↓" : " ↑") : ""}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={`${r.country}|${r.region}|${r.city}`} data-testid="vbc-row">
                      <td>{cityLabel(r)}</td>
                      <td>{r.visits}</td>
                      <td>{r.signups}</td>
                      <td>{r.checkouts}</td>
                      <td>{r.buyers}</td>
                      <td>{formatInr(r.revenueInr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ))}
    </section>
  );
}
