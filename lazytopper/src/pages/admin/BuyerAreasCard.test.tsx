// BUYER-GEO-1 — the admin card: loads on request with the admin token, labels rolled-up areas, honest empty / failed states.
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent, cleanup } from "@testing-library/react";
import BuyerAreasCard, { areaLabel, buyerAreasUrl, productMixText } from "./BuyerAreasCard";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const products = { pass: 2, test_series: 1, pack: 0, cbq: 0, topup: 0, other: 0 };
const data = {
  ok: true, from: "2030-05-18", to: "2030-06-16", days: 30, kMin: 3,
  rows: [
    { level: "pin", stateCode: "29", stateName: "Karnataka", pinPrefix: "560", pin: "560001", paidOrders: 3, buyers: 3, revenueInr: 3176.82, products },
    { level: "prefix", stateCode: "29", stateName: "Karnataka", pinPrefix: "560", pin: null, paidOrders: 1, buyers: 1, revenueInr: 999, products: { ...products, pass: 1, test_series: 0 } },
    { level: "state", stateCode: "07", stateName: "Delhi", pinPrefix: null, pin: null, paidOrders: 1, buyers: 1, revenueInr: 234.82, products: { ...products, pass: 0, test_series: 0, cbq: 1 } },
  ],
  unknown: { paidOrders: 2, revenueInr: 1998 },
  totals: { paidOrders: 7, buyers: 7, revenueInr: 6408.64 },
  truncated: false,
};

describe("BuyerAreasCard", () => {
  it("helpers", () => {
    expect(buyerAreasUrl("", "")).toBe("/api/admin/purchases/buyer-areas");
    expect(buyerAreasUrl("2030-06-01", "2030-06-16", true)).toBe("/api/admin/purchases/buyer-areas?from=2030-06-01&to=2030-06-16&format=csv");
    expect(areaLabel({ level: "pin", pin: "560001", pinPrefix: "560" })).toBe("560001");
    expect(areaLabel({ level: "prefix", pin: null, pinPrefix: "560" })).toBe("560xxx");
    expect(areaLabel({ level: "state", pin: null, pinPrefix: null })).toBe("PIN not given");
    expect(productMixText(products)).toBe("Pass 2 · Test Series 1");
  });
  it("loads on request with the admin token and renders area rows", async () => {
    const fetchMock = vi.fn(async (..._a: unknown[]) => ({ ok: true, status: 200, json: async () => data }));
    vi.stubGlobal("fetch", fetchMock);
    render(<BuyerAreasCard getToken={async () => "tok"} />);
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("ba-load"));
    await waitFor(() => expect(screen.getByTestId("ba-table")).toBeTruthy());
    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/admin/purchases/buyer-areas");
    expect((fetchMock.mock.calls[0][1] as { headers: Record<string, string> }).headers.Authorization).toBe("Bearer tok");
    const rows = screen.getByTestId("ba-table").querySelectorAll("tbody tr");
    expect(rows.length).toBe(3);
    expect(rows[0].getAttribute("data-level")).toBe("pin");
    expect(rows[1].textContent).toContain("560xxx");
    expect(rows[2].textContent).toContain("PIN not given");
    expect(screen.getByTestId("ba-total").textContent).toContain("7 paid order(s) from 7 buyer(s)");
    expect(screen.getByTestId("ba-total").textContent).toContain("No state or PIN given: 2 order(s)");
  });
  it("empty and failed states are honest", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ ...data, rows: [], truncated: true }) })));
    render(<BuyerAreasCard getToken={async () => "tok"} />);
    fireEvent.click(screen.getByTestId("ba-load"));
    await waitFor(() => expect(screen.getByTestId("ba-empty")).toBeTruthy());
    expect(screen.getByTestId("ba-truncated")).toBeTruthy();
    cleanup();
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })));
    render(<BuyerAreasCard getToken={async () => "tok"} />);
    fireEvent.click(screen.getByTestId("ba-load"));
    await waitFor(() => expect(screen.getByTestId("ba-failed")).toBeTruthy());
  });
});
