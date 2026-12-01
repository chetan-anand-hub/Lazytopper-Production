import { AD_CLICK_KEY, isOrderSourceClientDisabled, looksLikeMobile } from "./visitSource";

/**
 * CLICKID-1 (owner ruling 1 Dec 2026) - the Google Ads click-id VALUES on this device. visitSource.ts's header gives the
 * limits; this is the code. A SEPARATE, LAZY module on purpose: visitSource.ts is in the entry chunk (PERF-3 budget), so
 * this loads only when a landing carries a click id or an order / parent link is created. The island keeps its own copy
 * (islands/islandAnalytics.ts), checked by islandAnalytics.parity.test.ts.
 */

/** localStorage key: { gclid?, gbraid?, wbraid?, at, exp }. Defined in visitSource.ts (adClickBody checks it before loading this). */
export { AD_CLICK_KEY };
const AD_CLICK_MS = 7 * 24 * 60 * 60 * 1000;
const AD_CLICK_ID_KEYS = ["gclid", "gbraid", "wbraid"] as const;
const AD_CLICK_ID_RE = /^[A-Za-z0-9_.-]{10,200}$/;

/** What an order-create / parent-link mint body carries as `adClick` (re-validated by server/services/adClick.cjs). */
export interface AdClick {
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  /** When the ad click landed (ms, device clock). */
  clickAt: number;
}

const cleanId = (raw: unknown): string | null => {
  const v = typeof raw === "string" ? raw.trim() : "";
  return AD_CLICK_ID_RE.test(v) && !looksLikeMobile(v) ? v : null;
};

/** PURE: the Google click-id values on a landing's query, or null when there is none valid (never fbclid). */
export function captureAdClickIds(search: string): Record<string, string> | null {
  try {
    const params = new URLSearchParams(search || "");
    const out: Record<string, string> = {};
    for (const k of AD_CLICK_ID_KEYS) {
      const v = cleanId(params.get(k));
      if (v) out[k] = v;
    }
    return Object.keys(out).length ? out : null;
  } catch {
    return null;
  }
}

/** A landing that carries a click id replaces the stored one (a new ad click is a new click), for 7 days. Never throws. */
export function rememberAdClick(search: string): void {
  try {
    const ids = captureAdClickIds(search);
    if (!ids) return;
    const nowMs = Date.now();
    window.localStorage.setItem(AD_CLICK_KEY, JSON.stringify({ ...ids, at: nowMs, exp: nowMs + AD_CLICK_MS }));
  } catch {
    /* blocked storage: the order simply carries no click id */
  }
}

/** The unexpired stored click, re-validated, or null. Expired / unreadable copies are removed. Never throws. */
export function readAdClick(): AdClick | null {
  try {
    const raw = window.localStorage.getItem(AD_CLICK_KEY);
    if (raw === null) return null;
    const nowMs = Date.now();
    const v = JSON.parse(raw) as Record<string, unknown> | null;
    const exp = v && typeof v.exp === "number" ? v.exp : 0;
    const at = v && typeof v.at === "number" && Number.isFinite(v.at) ? v.at : NaN;
    if (!v || exp <= nowMs || exp > nowMs + AD_CLICK_MS + 60_000 || !Number.isFinite(at)) {
      window.localStorage.removeItem(AD_CLICK_KEY);
      return null;
    }
    const out: AdClick = { clickAt: at };
    let any = false;
    for (const k of AD_CLICK_ID_KEYS) {
      const id = cleanId(v[k]);
      if (id) {
        out[k] = id;
        any = true;
      }
    }
    return any ? out : null;
  } catch {
    return null;
  }
}

/** `{ adClick }` or `{}` (nothing stored / kill switch VITE_ORDER_SOURCE_DISABLED). */
export function adClickFields(): { adClick?: AdClick } {
  if (isOrderSourceClientDisabled()) return {};
  const adClick = readAdClick();
  return adClick ? { adClick } : {};
}
