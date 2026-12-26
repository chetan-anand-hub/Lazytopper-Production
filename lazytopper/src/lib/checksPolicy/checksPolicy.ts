/**
 * CHECKS-POLICY-1 (owner rulings 12 Dec 2026, 19:35-19:39 IST) - the CLIENT's words and display arithmetic for the per-paper check
 * allowance. PURE and tiny (no services, no bank) so selling pages, the pricing hub and the scorecard can all import it.
 *
 *   NEW buyers (from the cutoff): ONE check per FULL paper, TWO per chapter test; a full paper can be re-checked for Rs 29 + GST;
 *   pages we could not read or did not receive are re-uploaded free.
 *   EXISTING buyers keep today's allowance; on in-product surfaces their wording comes from the SERVER's status (`policy`), never
 *   from this file's switch.
 *
 * ★ THE SERVER DECIDES EVERY CHECK (server/services/checksPolicy.cjs + testSeriesChecks.cjs). This file decides only which SELLING
 *   words a page shows, from VITE_CHECKS_POLICY_CUTOFF_MS (the same instant the owner sets as CHECKS_POLICY_CUTOFF_MS on the
 *   server) and VITE_CHECKS_POLICY_DISABLED (the client twin of the server kill switch). Unset -> today's words everywhere.
 */

import { formatInr, withGstInr } from "../../config/pricing";

/** The re-check's product key and base price (server-priced; this is only the label). */
export const RECHECK_SKU = "recheck_29";
export const RECHECK_BASE_INR = 29;
/**
 * Review N11 (house format): "₹29 + GST (₹34 total)" on every line that names the price. The total is the pricing module's ONE GST
 * computation (withGstInr; no clock read here - the GST cut-off passed on 7 Nov 2026), never typed.
 */
export const RECHECK_TOTAL_INR = withGstInr(RECHECK_BASE_INR);
export const RECHECK_PRICE_LABEL = `${formatInr(RECHECK_BASE_INR)} + GST (${formatInr(RECHECK_TOTAL_INR)} total)`;
/** The scorecard offer on a full paper whose included check is used (owner ruling 5's words, with the house total - N11). */
export const RECHECK_OFFER_LABEL = `Check again after fixing — ${RECHECK_PRICE_LABEL}`;

/** The new-buyer allowance in one line (owner ruling 6, word for word). */
export const NEW_BUYER_CHECKS_LINE =
  `1 check per full paper, 2 per chapter test; re-check any full paper for ${RECHECK_PRICE_LABEL}; unreadable pages re-uploaded free`;
/** The short form for lists that already say "checked step by step". */
export const NEW_BUYER_CHECKS_SHORT = "1 check per full paper, 2 per chapter test";
/** What the allowance means, before buying (the TS-UX-PAGE-1 explainer's new-buyer twin). */
export const NEW_BUYER_CHECKS_EXPLAINER =
  `Each full paper is checked once and each chapter test twice: upload your answers and see your marks. To check a full paper again after fixing your answers, it's ${RECHECK_PRICE_LABEL}. Pages we couldn't read or didn't receive are re-uploaded free.`;
/** The FAQ entry on /test-series and /board-pass. */
export const CHECKS_FAQ_Q = "How many times is each paper checked?";
export const CHECKS_FAQ_A =
  `Each full-length paper is checked once and each chapter test twice. If you want a full paper checked again after fixing your answers, you can re-check it for ${RECHECK_PRICE_LABEL}. If we couldn't read a page or didn't receive it, you re-upload it free. If you think a question was marked wrongly, use "Report a marking issue" on its scorecard and we'll look at it.`;

/**
 * Ruling 3 on the missing-page box (policy live): the server re-marks answers it could not read / did not receive WITHOUT a check,
 * up to 3 such re-uploads per paper (server/services/checksPolicy.cjs UNREAD_REMARKS_PER_PAPER) - so the line names the limit.
 */
export const UNREAD_FREE_LINE = "Re-uploading pages we couldn't read or didn't receive doesn't use a check (up to 3 times per paper).";

/** The report sheet's words. */
export const REPORT_ISSUE_ACTION = "Report a marking issue";

type Env = Record<string, string | boolean | undefined> | undefined;
const viteEnv = (): Env => (typeof import.meta !== "undefined" ? (import.meta.env as Env) : undefined);

/** The cutoff instant from VITE_CHECKS_POLICY_CUTOFF_MS (epoch ms or ISO), or null. PURE. */
export function checksPolicyCutoffMs(env: Env = viteEnv()): number | null {
  const raw = String((env && env.VITE_CHECKS_POLICY_CUTOFF_MS) ?? "").trim();
  if (!raw) return null;
  const n = /^\d{12,14}$/.test(raw) ? Number(raw) : Date.parse(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Do the SELLING pages show the new-buyer words at `nowMs`? (A cutoff is set, it has passed, not switched off.) The clock is read
 * ONLY when a cutoff is set (so a build without one never reads it - nor does any test that leaves the variable unset).
 */
export function checksPolicyLive(nowMs?: number, env: Env = viteEnv()): boolean {
  const off = String((env && env.VITE_CHECKS_POLICY_DISABLED) ?? "").trim().toLowerCase();
  if (["1", "true", "on", "yes"].includes(off)) return false;
  const c = checksPolicyCutoffMs(env);
  if (c === null) return false;
  const n = nowMs ?? Date.now();
  return Number.isFinite(n) && n >= c;
}

/** A per-paper key the server counts on a FULL paper: "TS-FM-…", "TS-CU-…", "BP|TS-FM-…", "BP|fm-…" (never a focus set). PURE. */
export function isFullPaperKey(key: string | null | undefined): boolean {
  const k = typeof key === "string" ? key.replace(/^BP\|/, "") : "";
  if (/^TS-FS-/.test(k) || /^fm-tsfs-/.test(k)) return false;
  // C12-CHECKS-1: a Class 12 full-length paper ("TS12S-FM-01" / "TS12A-FM-50") is a full paper too.
  return /^TS-FM-/.test(k) || /^TS-CU-/.test(k) || /^TS12[SACPB]-FM-/.test(k) || /^fm-/.test(k);
}

/** The server's status shape this module reads (Test Series owner, free test or Board Pass v2). */
export interface PaperChecksStatus {
  checksPerPaper?: number;
  checksPerFullPaper?: number;
  checksPerChapterPaper?: number;
  used: Readonly<Record<string, number>>;
  extra?: Readonly<Record<string, number>>;
  policy?: "v1" | "v2";
  recheckBaseInr?: number;
}

/** The checks this paper allows (included for its class + extra granted), from the SERVER's status. PURE. */
export function checksAllowedOn(status: PaperChecksStatus, key: string): number {
  const full = isFullPaperKey(key);
  const base = full
    ? status.checksPerFullPaper ?? status.checksPerPaper ?? 2
    : status.checksPerChapterPaper ?? status.checksPerPaper ?? 2;
  const extra = status.extra && typeof status.extra[key] === "number" ? Math.max(0, Math.floor(status.extra[key])) : 0;
  return base + extra;
}

/** { used, allowed, left } on one paper, from the SERVER's status. PURE. */
export function checksOnPaper(status: PaperChecksStatus, key: string): { used: number; allowed: number; left: number } {
  const allowed = checksAllowedOn(status, key);
  const used = Math.min(allowed, Math.max(0, Math.floor(status.used[key] ?? 0)));
  return { used, allowed, left: Math.max(0, allowed - used) };
}

/** Is the Rs 29 re-check offered on this paper? A full paper, its checks all used, and the SERVER says the re-check is on sale. PURE. */
export function recheckOffered(status: PaperChecksStatus | null | undefined, key: string | null): boolean {
  if (!status || !key || !isFullPaperKey(key) || !Number.isInteger(status.recheckBaseInr)) return false;
  return checksOnPaper(status, key).left === 0;
}

/** The Board Pass per-paper key the server uses: "BP|<series key>" for a series paper, else "BP|<worksheetId>". PURE. */
export function boardPassKeyFor(worksheetId: string | null | undefined, seriesKey: string | null | undefined): string | null {
  if (seriesKey && /^TS-[A-Z0-9-]{2,40}$/.test(seriesKey)) return `BP|${seriesKey}`;
  const id = typeof worksheetId === "string" ? worksheetId.trim() : "";
  return /^[a-z0-9-]{4,120}$/.test(id) ? `BP|${id}` : null;
}
