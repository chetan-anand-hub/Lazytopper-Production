/**
 * C12-TS-UI-1 / C12-TS-RUNNER-1 - this signed-in student's Class 12 Test Series state, SERVER TRUTH ONLY: GET /api/packs/mine?c12=1
 * returns `c12: { std: {...}, app: {...} }` (C12-TS-RUNNER-1, server/routes/packs.cjs): `owns` (that product's own packId - never the
 * Class 10 series or a Board Pass), the owner's per-paper check counts, a non-owner's free-test state for THAT product. Without the
 * `c12` field (an older server) ownership falls back to the packs list. Display only: the server decides every written check.
 * No localStorage; one read per page load, retried once.
 */
import { useCallback, useEffect, useState } from "react";
import type { C12Product } from "./c12Catalogue";
import { C12_COMBO_INFO, isC12Combo, ownsC12Product, type C12Buyable, type C12Combo } from "./c12Products";

/** C12-CHECKS-1: the checks-policy fields the server sends while the policy is live (lib/checksPolicy reads them). */
export interface C12PolicyFields {
  policy?: "v1" | "v2";
  checksPerFullPaper?: number;
  checksPerChapterPaper?: number;
  extra?: Readonly<Record<string, number>>;
  recheckBaseInr?: number;
}
export interface C12SeriesStatus extends C12PolicyFields {
  validUntilMs: number;
  checksPerPaper: number;
  used: Readonly<Record<string, number>>;
  freeRecheck?: Readonly<Record<string, true>>;
}
export interface C12FreeTest extends C12PolicyFields {
  /** The paper the server pinned as this product's free test ("TS12S-FM-01"), or null (none yet). */
  paperKey: string | null;
  checksPerPaper: number;
  used: number;
  freeRecheck?: true;
}
export interface C12Ownership {
  owns: boolean;
  status: C12SeriesStatus | null;
  freeTest: C12FreeTest | null;
  /** C12-PCM-1: for a combo only - how many of its three series this account owns. */
  ownedCount?: number;
}

export type C12OwnershipState =
  | { phase: "signed-out" }
  | { phase: "loading" }
  | ({ phase: "ready" } & C12Ownership)
  | { phase: "error" };

export interface MineC12 {
  packs: ReadonlyArray<{ packId: string }>;
  c12?: unknown;
}
export type FetchPacks = () => Promise<MineC12>;

const C12_KEY = /^TS12[SACPB]-(CT|FM)-\d{2}$/; // CHEM-PRODUCT-1: + C; PHYS-PRODUCT-1: + P; BIO-PRODUCT-1: + B
const posInt = (v: unknown): number | undefined => (typeof v === "number" && Number.isInteger(v) && v > 0 ? v : undefined);
/** C12-CHECKS-1: the policy fields, sanitised (unknown / bad values dropped). PURE. */
export function readC12PolicyFields(raw: Record<string, unknown>): C12PolicyFields {
  const out: { -readonly [K in keyof C12PolicyFields]: C12PolicyFields[K] } = {};
  if (raw.policy === "v1" || raw.policy === "v2") out.policy = raw.policy;
  const full = posInt(raw.checksPerFullPaper);
  const chapter = posInt(raw.checksPerChapterPaper);
  const recheck = posInt(raw.recheckBaseInr);
  if (full) out.checksPerFullPaper = full;
  if (chapter) out.checksPerChapterPaper = chapter;
  if (recheck) out.recheckBaseInr = recheck;
  if (raw.extra && typeof raw.extra === "object") {
    const extra: Record<string, number> = {};
    for (const [k, v] of Object.entries(raw.extra as Record<string, unknown>)) { const n = posInt(v); if (C12_KEY.test(k) && n) extra[k] = n; }
    if (Object.keys(extra).length) out.extra = extra;
  }
  return out;
}
const FIELD: Record<C12Product, "std" | "app" | "chem" | "phys" | "bio"> = { standard: "std", applied: "app", chemistry: "chem", physics: "phys", biology: "bio" };

/** The server's `c12.<std|app>` entry -> a sane value. PURE. */
export function readC12Entry(raw: unknown, packs: ReadonlyArray<{ packId: string }>, product: C12Product): C12Ownership {
  const fallback: C12Ownership = { owns: ownsC12Product(packs, product), status: null, freeTest: null };
  if (!raw || typeof raw !== "object") return fallback;
  const e = (raw as Record<string, unknown>)[FIELD[product]];
  if (!e || typeof e !== "object") return fallback;
  const r = e as { owns?: unknown; status?: unknown; freeTest?: unknown };
  const owns = r.owns === true;
  let status: C12SeriesStatus | null = null;
  if (owns && r.status && typeof r.status === "object") {
    const s = r.status as { validUntilMs?: unknown; checksPerPaper?: unknown; used?: unknown; freeRecheck?: unknown };
    const per = typeof s.checksPerPaper === "number" && s.checksPerPaper > 0 ? Math.floor(s.checksPerPaper) : 2;
    const pol = readC12PolicyFields(s as Record<string, unknown>);
    const used: Record<string, number> = {};
    // C12-CHECKS-1: a count is clamped to THAT paper's allowance (v1: per; v2 / extra checks: the server's fields).
    const capOf = (k: string) => (/-FM-/.test(k) ? pol.checksPerFullPaper ?? per : pol.checksPerChapterPaper ?? per) + (pol.extra?.[k] ?? 0);
    if (s.used && typeof s.used === "object")
      for (const [k, v] of Object.entries(s.used as Record<string, unknown>)) if (C12_KEY.test(k) && typeof v === "number" && v > 0) used[k] = Math.min(capOf(k), Math.floor(v));
    const freeRecheck: Record<string, true> = {};
    if (s.freeRecheck && typeof s.freeRecheck === "object")
      for (const [k, v] of Object.entries(s.freeRecheck as Record<string, unknown>)) if (C12_KEY.test(k) && v === true) freeRecheck[k] = true;
    status = { validUntilMs: typeof s.validUntilMs === "number" ? s.validUntilMs : 0, checksPerPaper: per, used, ...(Object.keys(freeRecheck).length ? { freeRecheck } : {}), ...pol };
  }
  let freeTest: C12FreeTest | null = null;
  if (!owns && r.freeTest && typeof r.freeTest === "object") {
    const f = r.freeTest as { paperKey?: unknown; checksPerPaper?: unknown; used?: unknown; freeRecheck?: unknown };
    const paperKey = typeof f.paperKey === "string" && C12_KEY.test(f.paperKey) ? f.paperKey : f.paperKey === null ? null : undefined;
    if (paperKey !== undefined) {
      const per = typeof f.checksPerPaper === "number" && f.checksPerPaper > 0 ? Math.floor(f.checksPerPaper) : 2;
      const used = paperKey && typeof f.used === "number" && f.used > 0 ? Math.min(per, Math.floor(f.used)) : 0;
      freeTest = { paperKey, checksPerPaper: per, used, ...(paperKey && f.freeRecheck === true ? { freeRecheck: true as const } : {}), ...readC12PolicyFields(f as Record<string, unknown>) };
    }
  }
  return { owns, status, freeTest };
}

/** GET /api/packs/mine?c12=1 (the Class 10 fetchMyPacks is never asked for the Class 12 field). */
async function defaultFetch(): Promise<MineC12> {
  const [{ authHeaders }, { PACKS_MINE_ENDPOINT }] = await Promise.all([import("../../services/checkout"), import("../../services/packs")]);
  const res = await fetch(`${PACKS_MINE_ENDPOINT}?c12=1`, { headers: { ...(await authHeaders()) } });
  if (!res.ok) throw new Error(`request failed: ${res.status}`);
  const json = (await res.json()) as { packs?: unknown; c12?: unknown };
  const packs = Array.isArray(json.packs)
    ? json.packs.filter((p): p is { packId: string } => !!p && typeof (p as { packId?: unknown }).packId === "string")
    : [];
  return { packs, c12: json.c12 };
}

/**
 * C12-PCM-1: how many of a combo's three series this account owns. Two or three -> the combo is not sold to it (the server refuses the
 * order too, packProducts.refusesNewOrder): the one left costs less on its own.
 */
export function c12ComboOwnedCount(mine: MineC12, combo: C12Combo): number {
  return C12_COMBO_INFO[combo].components.filter((p) => readC12Entry(mine.c12, mine.packs, p).owns).length;
}

/** For a combo, `owns` means "not sold to this account" (two or more of its series are owned). */
export async function readC12Ownership(product: C12Buyable, fetchPacks: FetchPacks = defaultFetch): Promise<C12Ownership | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const mine = await fetchPacks();
      if (isC12Combo(product)) {
        const ownedCount = c12ComboOwnedCount(mine, product);
        return { owns: ownedCount >= 2, status: null, freeTest: null, ownedCount };
      }
      return readC12Entry(mine.c12, mine.packs, product);
    } catch {
      /* one quiet retry */
    }
  }
  return null;
}

export function useC12Ownership(uid: string | null, product: C12Buyable | null, fetchPacks: FetchPacks = defaultFetch) {
  const [state, setState] = useState<C12OwnershipState>(uid ? { phase: "loading" } : { phase: "signed-out" });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!uid || !product) {
      setState({ phase: "signed-out" });
      return undefined;
    }
    let live = true;
    setState({ phase: "loading" });
    void readC12Ownership(product, fetchPacks).then((r) => {
      if (live) setState(r === null ? { phase: "error" } : { phase: "ready", ...r });
    });
    return () => {
      live = false;
    };
    // fetchPacks is a stable module function in the app; tests pass a fixed one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, product, nonce]);
  const refresh = useCallback(() => setNonce((n) => n + 1), []);
  return { state, refresh };
}
