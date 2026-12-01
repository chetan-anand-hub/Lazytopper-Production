// VISITOR-GEO-1 — the edge half (middleware.ts `GET /__geo`): only city / state / country leave, decoded and checked; a missing
// country answers {} (nothing stored downstream); no IP, latitude, longitude or postal code ever appears; other paths untouched.
import { describe, expect, it } from "vitest";
import middleware, { GEO_PATH, geoResponse, visitorGeoFrom } from "../../../middleware";

const h = (o: Record<string, string>) => new Headers(o);
const FULL = {
  "x-vercel-ip-country": "IN",
  "x-vercel-ip-country-region": "MH",
  "x-vercel-ip-city": "Navi%20Mumbai",
  "x-vercel-ip-latitude": "19.03",
  "x-vercel-ip-longitude": "73.02",
  "x-vercel-ip-postal-code": "400703",
  "x-forwarded-for": "203.0.113.9",
  "x-real-ip": "203.0.113.9",
};

describe("visitorGeoFrom", () => {
  it("decodes the RFC 3986 city and keeps only the three fields", () => {
    expect(visitorGeoFrom(h(FULL))).toEqual({ country: "IN", region: "MH", city: "Navi Mumbai" });
  });
  it("non-ASCII city names survive decoding", () => {
    expect(visitorGeoFrom(h({ "x-vercel-ip-country": "DE", "x-vercel-ip-city": "M%C3%BCnchen" })).city).toBe("München");
  });
  it("missing headers -> {} (nothing usable, nothing stored)", () => {
    expect(visitorGeoFrom(h({}))).toEqual({});
    expect(visitorGeoFrom(h({ "x-vercel-ip-city": "Pune", "x-vercel-ip-country-region": "MH" }))).toEqual({});
  });
  it("malformed or odd values are dropped, never fixed", () => {
    expect(visitorGeoFrom(h({ "x-vercel-ip-country": "IN", "x-vercel-ip-city": "%E0%A4" }))).toEqual({ country: "IN" });
    expect(visitorGeoFrom(h({ "x-vercel-ip-country": "IN", "x-vercel-ip-city": "<script>" }))).toEqual({ country: "IN" });
    expect(visitorGeoFrom(h({ "x-vercel-ip-country": "IN", "x-vercel-ip-city": "a|b" }))).toEqual({ country: "IN" });
    expect(visitorGeoFrom(h({ "x-vercel-ip-country": "IND" }))).toEqual({});
    expect(visitorGeoFrom(h({ "x-vercel-ip-country": "IN", "x-vercel-ip-country-region": "MAHA" }))).toEqual({ country: "IN" });
  });
});

describe("GET /__geo", () => {
  it("answers JSON, private no-store, with no IP / coordinates / postal code anywhere", async () => {
    const res = geoResponse(new Request(`https://www.lazytopper.com${GEO_PATH}`, { headers: FULL }));
    expect(res).toBeDefined();
    expect(res!.status).toBe(200);
    expect(res!.headers.get("cache-control")).toBe("private, no-store");
    // The CDN must never store it either (measured: without these the preview edge cached it).
    expect(res!.headers.get("cdn-cache-control")).toBe("no-store");
    expect(res!.headers.get("vercel-cdn-cache-control")).toBe("no-store");
    const text = await res!.text();
    expect(JSON.parse(text)).toEqual({ country: "IN", region: "MH", city: "Navi Mumbai" });
    for (const leak of ["203.0.113.9", "19.03", "73.02", "400703"]) expect(text).not.toContain(leak);
  });
  it("the default middleware export serves it before page handling; other paths and methods fall through", async () => {
    const res = middleware(new Request(`https://www.lazytopper.com${GEO_PATH}`, { headers: { "x-vercel-ip-country": "IN" } }));
    expect(await res!.json()).toEqual({ country: "IN" });
    expect(geoResponse(new Request("https://www.lazytopper.com/pricing"))).toBeUndefined();
    expect(geoResponse(new Request(`https://www.lazytopper.com${GEO_PATH}`, { method: "POST" }))).toBeUndefined();
  });
});
