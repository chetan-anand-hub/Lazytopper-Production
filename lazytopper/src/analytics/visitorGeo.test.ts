// VISITOR-GEO-1 — the browser half: asks our edge once per tab, counts one visit (no token), stamps a signed-in account once
// (token), stores nothing when the edge has no country, skips /admin and the owner's device.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  GEO_PLACE_KEY,
  GEO_UID_SENT_KEY,
  GEO_VISIT_SENT_KEY,
  __resetVisitorGeoForTests,
  sanitisePlace,
  startVisitorGeo,
  type GeoAuth,
} from "./visitorGeo";

type Call = { url: string; init?: RequestInit };
function fakeFetch(edge: unknown) {
  const calls: Call[] = [];
  const f = vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    if (url === "/__geo") return { ok: true, json: async () => edge } as Response;
    return { ok: true, status: 204 } as Response;
  });
  return { calls, f: f as unknown as typeof fetch };
}
const posts = (calls: Call[]) => calls.filter((c) => c.url === "/api/metrics/geo");
const bodyOf = (c: Call) => JSON.parse(String(c.init?.body));
const authHeader = (c: Call) => (c.init?.headers as Record<string, string>).Authorization;

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  window.history.replaceState(null, "", "/pricing");
  __resetVisitorGeoForTests();
});
afterEach(() => vi.restoreAllMocks());

describe("sanitisePlace", () => {
  it("keeps the three fields, drops anything else or malformed", () => {
    expect(sanitisePlace({ city: "Pune", region: "MH", country: "IN", ip: "1.2.3.4" })).toEqual({ city: "Pune", region: "MH", country: "IN" });
    expect(sanitisePlace({})).toBeNull();
    expect(sanitisePlace({ country: "in" })).toBeNull();
    expect(sanitisePlace({ country: "IN", city: "<b>" })).toEqual({ country: "IN" });
  });
});

describe("startVisitorGeo", () => {
  it("signed out: one edge call, one anonymous visit post, nothing else", async () => {
    const { calls, f } = fakeFetch({ city: "Pune", region: "MH", country: "IN" });
    await startVisitorGeo({ fetchImpl: f, loadAuth: async () => ({ currentUser: null }) });
    expect(calls.map((c) => c.url)).toEqual(["/__geo", "/api/metrics/geo"]);
    expect(bodyOf(posts(calls)[0])).toEqual({ city: "Pune", region: "MH", country: "IN", visit: true });
    expect(authHeader(posts(calls)[0])).toBeUndefined();
    expect(sessionStorage.getItem(GEO_VISIT_SENT_KEY)).toBe("1");
  });

  it("signed in: the visit (no token) and ONE stamp with the token; a reload in the same tab sends neither again", async () => {
    const user = { uid: "u1", getIdToken: async () => "tok" };
    const auth: GeoAuth = { currentUser: user, authStateReady: async () => {} };
    const a = fakeFetch({ city: "Pune", region: "MH", country: "IN" });
    await startVisitorGeo({ fetchImpl: a.f, loadAuth: async () => auth });
    const p = posts(a.calls);
    expect(p).toHaveLength(2);
    expect(authHeader(p[0])).toBeUndefined();
    expect(bodyOf(p[1]).visit).toBe(false);
    expect(authHeader(p[1])).toBe("Bearer tok");
    expect(sessionStorage.getItem(GEO_UID_SENT_KEY)).toBe("u1");
    __resetVisitorGeoForTests();
    const b = fakeFetch({ city: "X", country: "IN" });
    await startVisitorGeo({ fetchImpl: b.f, loadAuth: async () => auth });
    expect(b.calls).toEqual([]); // place cached in this tab; both sends already done
  });

  it("a sign-up later in the tab is stamped once through onAuthStateChanged", async () => {
    let listener: ((u: GeoAuth["currentUser"]) => void) | null = null;
    const auth: GeoAuth = { currentUser: null, onAuthStateChanged: (cb) => (listener = cb) };
    const { calls, f } = fakeFetch({ country: "IN", region: "KA", city: "Bengaluru" });
    await startVisitorGeo({ fetchImpl: f, loadAuth: async () => auth });
    expect(posts(calls)).toHaveLength(1);
    listener!({ uid: "new", getIdToken: async () => "t2" });
    await vi.waitFor(() => expect(posts(calls)).toHaveLength(2));
    listener!({ uid: "new", getIdToken: async () => "t2" });
    await new Promise((r) => setTimeout(r, 0));
    expect(posts(calls)).toHaveLength(2);
  });

  it("no country from the edge -> nothing is posted", async () => {
    const { calls, f } = fakeFetch({});
    await startVisitorGeo({ fetchImpl: f });
    expect(calls.map((c) => c.url)).toEqual(["/__geo"]);
    expect(JSON.parse(sessionStorage.getItem(GEO_PLACE_KEY) || "null")).toEqual({});
  });

  it("skips /admin pages and the owner's device", async () => {
    window.history.replaceState(null, "", "/admin/students");
    const a = fakeFetch({ country: "IN" });
    await startVisitorGeo({ fetchImpl: a.f });
    expect(a.calls).toEqual([]);
    __resetVisitorGeoForTests();
    window.history.replaceState(null, "", "/");
    localStorage.setItem("lazytopper.internal", "1");
    const b = fakeFetch({ country: "IN" });
    await startVisitorGeo({ fetchImpl: b.f });
    expect(b.calls).toEqual([]);
  });

  it("never throws when the network fails", async () => {
    const f = vi.fn(async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    await expect(startVisitorGeo({ fetchImpl: f })).resolves.toBeUndefined();
  });
});
