// VISITOR-GEO-1 — the island's copy of the visit half of visitorGeo.ts: same edge / endpoint / tab keys as the original, one
// anonymous visit per tab (shared with the app), nothing when the edge has no country, never a token.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ISLAND_GEO, ISLAND_GEO_SHAPE, islandVisitorGeo } from "./islandAnalytics";
import { GEO_EDGE_PATH, GEO_FIELD_SHAPE, GEO_ENDPOINT, GEO_PLACE_KEY, GEO_VISIT_SENT_KEY, __resetVisitorGeoForTests, startVisitorGeo } from "../analytics/visitorGeo";

function fake(edge: unknown) {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const f = vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return (url === GEO_EDGE_PATH ? { ok: true, json: async () => edge } : { ok: true, status: 204 }) as unknown as Response;
  }) as unknown as typeof fetch;
  return { calls, f };
}

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  __resetVisitorGeoForTests();
});

describe("islandVisitorGeo", () => {
  it("PARITY: the same edge path, endpoint and tab keys as visitorGeo.ts", () => {
    expect(ISLAND_GEO).toEqual({ edge: GEO_EDGE_PATH, endpoint: GEO_ENDPOINT, placeKey: GEO_PLACE_KEY, visitKey: GEO_VISIT_SENT_KEY });
  });

  it("PARITY: the three field regexes are identical to visitorGeo.ts", () => {
    for (const k of ["country", "region", "city"] as const) {
      expect(ISLAND_GEO_SHAPE[k].source).toBe(GEO_FIELD_SHAPE[k].source);
      expect(ISLAND_GEO_SHAPE[k].flags).toBe(GEO_FIELD_SHAPE[k].flags);
    }
  });

  it("PARITY: posts the same body the app would, with no Authorization header", async () => {
    const edge = { city: "Pune", region: "MH", country: "IN", ip: "1.2.3.4" };
    const a = fake(edge);
    await islandVisitorGeo(a.f);
    sessionStorage.clear();
    const b = fake(edge);
    await startVisitorGeo({ fetchImpl: b.f });
    const post = (c: typeof a.calls) => c.find((x) => x.url === GEO_ENDPOINT)!;
    expect(post(a.calls).init?.body).toBe(post(b.calls).init?.body);
    expect(JSON.parse(String(post(a.calls).init?.body))).toEqual({ city: "Pune", region: "MH", country: "IN", visit: true });
    expect((post(a.calls).init?.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it("one visit per tab, shared with the app: the app sends no second visit after the island", async () => {
    const a = fake({ country: "IN", city: "Pune" });
    await islandVisitorGeo(a.f);
    await islandVisitorGeo(a.f);
    expect(a.calls.filter((c) => c.url === GEO_ENDPOINT)).toHaveLength(1);
    const b = fake({ country: "IN" });
    await startVisitorGeo({ fetchImpl: b.f });
    expect(b.calls).toEqual([]);
  });

  it("no country -> nothing posted; the owner's device -> nothing at all", async () => {
    const a = fake({});
    await islandVisitorGeo(a.f);
    expect(a.calls.map((c) => c.url)).toEqual([GEO_EDGE_PATH]);
    sessionStorage.clear();
    localStorage.setItem("lazytopper.internal", "1");
    const b = fake({ country: "IN" });
    await islandVisitorGeo(b.f);
    expect(b.calls).toEqual([]);
  });
});
