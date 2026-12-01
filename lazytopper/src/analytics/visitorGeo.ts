/**
 * VISITOR-GEO-1 (owner approved 1 Dec 2026) — the visitor's APPROXIMATE city, once per tab session.
 *
 * LOADED LATE: engaged10.ts (itself loaded on idle ~2 s after the first page view) and the content island (on idle) import
 * this module dynamically, so nothing here is in the entry chunk and nothing runs before first paint or a checkout tap.
 *
 *   1. `GET /__geo` — our own Vercel edge (middleware.ts) answers `{ city, region, country }` from the connection. No GPS,
 *      no browser permission prompt, never the IP.
 *   2. `POST /api/metrics/geo { city, region, country, visit: true }` — counted as one visit for that city (counters only).
 *   3. If a student is (or becomes, in this tab) signed in, the same three fields are posted once more with their ID token
 *      (`visit: false`), so the server can keep the city on their account (admin dashboard only; in their export, removed on
 *      erasure). An anonymous visit is never linked to an account: the visit call carries no token.
 *
 * Kept in sessionStorage (tab-scoped, gone when the tab closes): the place (so the edge is asked once) and a "sent" flag per
 * call. Skipped: automated contexts (caller-gated), /admin/*, the owner's device (`lazytopper.internal`). Never throws.
 * KILL SWITCH: VITE_VISITOR_GEO_DISABLED=1 — inert.
 */

export const GEO_EDGE_PATH = "/__geo";
export const GEO_ENDPOINT = "/api/metrics/geo";
export const GEO_PLACE_KEY = "lazytopper.geoPlace";
export const GEO_VISIT_SENT_KEY = "lazytopper.geoVisit";
export const GEO_UID_SENT_KEY = "lazytopper.geoUid";

export interface GeoPlace {
  city?: string;
  region?: string;
  country?: string;
}

/** The slice of Firebase Auth this module needs; injected so the module never imports Firebase itself. */
export interface GeoAuth {
  currentUser: { uid: string; getIdToken: () => Promise<string> } | null;
  authStateReady?: () => Promise<void>;
  onAuthStateChanged?: (cb: (user: { uid: string; getIdToken: () => Promise<string> } | null) => void) => unknown;
}

export interface StartVisitorGeoOptions {
  loadAuth?: () => Promise<GeoAuth | null>;
  fetchImpl?: typeof fetch;
}

export function isVisitorGeoDisabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_VISITOR_GEO_DISABLED;
    return /^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return false;
  }
}

const COUNTRY = /^[A-Z]{2}$/;
const REGION = /^[A-Z0-9]{1,3}$/;
const CITY = /^[\p{L}\p{M}][\p{L}\p{M} .'()-]{0,59}$/u;
/** The three field checks, exported so the island's copy is pinned to them (islandVisitorGeo.test.ts). */
export const GEO_FIELD_SHAPE = { country: COUNTRY, region: REGION, city: CITY } as const;

/** PURE. Whatever the edge answered -> the three allowed fields, or null when there is no usable country (store nothing). */
export function sanitisePlace(raw: unknown): GeoPlace | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.country !== "string" || !COUNTRY.test(r.country)) return null;
  const out: GeoPlace = { country: r.country };
  if (typeof r.region === "string" && REGION.test(r.region)) out.region = r.region;
  if (typeof r.city === "string" && CITY.test(r.city)) out.city = r.city;
  return out;
}

function store(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function skipThisPage(): boolean {
  try {
    if (/^\/admin(?:\/|$)/.test(window.location.pathname)) return true;
    return window.localStorage.getItem("lazytopper.internal") === "1";
  } catch {
    return true;
  }
}

async function placeForSession(f: typeof fetch): Promise<GeoPlace | null> {
  const s = store();
  try {
    const cached = s?.getItem(GEO_PLACE_KEY);
    if (cached) return sanitisePlace(JSON.parse(cached));
  } catch {
    /* fall through to the edge */
  }
  const res = await f(GEO_EDGE_PATH, { cache: "no-store", credentials: "omit" });
  if (!res.ok) return null;
  const place = sanitisePlace(await res.json());
  try {
    s?.setItem(GEO_PLACE_KEY, JSON.stringify(place ?? {}));
  } catch {
    /* no storage: the edge is asked again next session start */
  }
  return place;
}

function post(f: typeof fetch, place: GeoPlace, visit: boolean, token?: string): Promise<unknown> {
  return f(GEO_ENDPOINT, {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ city: place.city ?? null, region: place.region ?? null, country: place.country, visit }),
  });
}

let started = false;

/** Idempotent per document. Never throws, never rejects. */
export async function startVisitorGeo(opts: StartVisitorGeoOptions = {}): Promise<void> {
  if (started) return;
  started = true;
  try {
    if (isVisitorGeoDisabled() || typeof window === "undefined" || skipThisPage()) return;
    const f = opts.fetchImpl ?? window.fetch.bind(window);
    const place = await placeForSession(f);
    if (!place) return; // no country from the edge: nothing is sent or stored
    const s = store();
    if (s && s.getItem(GEO_VISIT_SENT_KEY) !== "1") {
      s.setItem(GEO_VISIT_SENT_KEY, "1");
      await post(f, place, true).catch(() => undefined);
    }
    if (!opts.loadAuth || !s) return;
    const auth = await opts.loadAuth().catch(() => null);
    if (!auth) return;
    const stamp = async (user: GeoAuth["currentUser"]) => {
      try {
        if (!user || s.getItem(GEO_UID_SENT_KEY) === user.uid) return;
        const token = await user.getIdToken();
        s.setItem(GEO_UID_SENT_KEY, user.uid);
        await post(f, place, false, token);
      } catch {
        /* a city is never worth a broken page */
      }
    };
    if (typeof auth.authStateReady === "function") await auth.authStateReady().catch(() => undefined);
    await stamp(auth.currentUser);
    // A sign-up or sign-in later in this tab: stamp that account once too.
    if (typeof auth.onAuthStateChanged === "function") auth.onAuthStateChanged((u) => void stamp(u));
  } catch {
    /* analytics must never break the page */
  }
}

/** Test seam. */
export function __resetVisitorGeoForTests(): void {
  started = false;
}
