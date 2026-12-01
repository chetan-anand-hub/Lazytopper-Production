// VISITOR-GEO-1 — the admin card: loads on request with the admin token, sortable, honest unknown / empty / failed states.
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent, cleanup } from "@testing-library/react";
import VisitorsByCityCard, { cityLabel, sortCityRows, visitorsByCityUrl, type CityRow } from "./VisitorsByCityCard";
import { approxCityText } from "./studentsAdminModel";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const row = (city: string | null, visits: number, revenueInr: number, country: string | null = "IN"): CityRow => ({
  country, region: country ? "MH" : null, city, visits, signups: 1, checkouts: 2, paidOrders: 1, buyers: 1, revenueInr,
});
const data = {
  ok: true, days: 7, from: "2030-06-10", to: "2030-06-16",
  rows: [row("Pune", 10, 249), row("Mumbai", 5, 999), row(null, 0, 0, null)],
  totals: { visits: 15, signups: 3, checkouts: 6, paidOrders: 3, buyers: 3, revenueInr: 1248 },
};

describe("VisitorsByCityCard", () => {
  it("helpers", () => {
    expect(visitorsByCityUrl(30)).toBe("/api/admin/visitors-by-city?days=30");
    expect(cityLabel(row("Pune", 1, 0))).toBe("Pune, MH, IN");
    expect(cityLabel(row(null, 1, 0, null))).toBe("City not known");
    expect(sortCityRows(data.rows, "revenueInr", true).map((r) => r.city)).toEqual(["Mumbai", "Pune", null]);
    expect(approxCityText({ first: { city: "Pune", region: "MH", country: "IN", atMs: 1 }, last: { city: "Mumbai", region: "MH", country: "IN", atMs: 2 } })).toBe(
      "Mumbai, MH, IN (first: Pune, MH, IN)",
    );
    expect(approxCityText(null)).toBe("—");
  });

  it("loads on request with the admin token; sorts by a column", async () => {
    const fetchMock = vi.fn(async (..._a: unknown[]) => ({ ok: true, status: 200, json: async () => data }));
    vi.stubGlobal("fetch", fetchMock);
    render(<VisitorsByCityCard getToken={async () => "tok"} />);
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("vbc-7d"));
    await waitFor(() => expect(screen.getByTestId("vbc-table")).toBeTruthy());
    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/admin/visitors-by-city?days=7");
    expect((fetchMock.mock.calls[0][1] as { headers: Record<string, string> }).headers.Authorization).toBe("Bearer tok");
    const cities = () => screen.getAllByTestId("vbc-row").map((r) => r.querySelector("td")!.textContent);
    expect(cities()).toEqual(["Pune, MH, IN", "Mumbai, MH, IN", "City not known"]);
    fireEvent.click(screen.getByTestId("vbc-sort-revenueInr"));
    expect(cities()[0]).toBe("Mumbai, MH, IN");
  });

  it("empty and failed states are honest", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ ...data, rows: [] }) })));
    render(<VisitorsByCityCard getToken={async () => "tok"} />);
    fireEvent.click(screen.getByTestId("vbc-30d"));
    await waitFor(() => expect(screen.getByTestId("vbc-empty")).toBeTruthy());
    cleanup();
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 403, json: async () => ({ ok: false }) })));
    render(<VisitorsByCityCard getToken={async () => "tok"} />);
    fireEvent.click(screen.getByTestId("vbc-7d"));
    await waitFor(() => expect(screen.getByTestId("vbc-failed")).toBeTruthy());
  });
});
