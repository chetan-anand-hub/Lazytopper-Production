/**
 * C12-ENTRY-DIET-1 (PERF-3) - the Class 12 checks SELLING words, moved unchanged out of ./c12Products.ts (see its header for why).
 * Read by the Class 12 Test Series page only.
 */
import { checksPolicyLive, NEW_BUYER_CHECKS_SHORT, RECHECK_PRICE_LABEL } from "../checksPolicy/checksPolicy";

/**
 * C12-CHECKS-1 (owner, 12 Dec 2026): Class 12 has no buyer from before the checks-policy cutoff, so once it passes EVERY Class 12 buyer
 * gets 1 check per full paper and 2 per chapter test (server: checksPolicy.cjs versionForProduct). These are the SELLING words; the
 * same switch as Class 10 (VITE_CHECKS_POLICY_CUTOFF_MS). Before the cutoff the server still allows 2 per paper, so the words say so.
 */
export const C12_CHECKS_SELLING_LINE =
  `1 check per full paper, 2 per chapter test; re-check a full paper for ${RECHECK_PRICE_LABEL}; pages we couldn't read re-uploaded free`;
export const C12_CHECKS_V1_SHORT = "2 checks per paper";
export function c12ChecksShort(live: boolean = checksPolicyLive()): string {
  return live ? NEW_BUYER_CHECKS_SHORT : C12_CHECKS_V1_SHORT;
}
