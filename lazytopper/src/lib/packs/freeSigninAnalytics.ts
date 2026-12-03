/**
 * FREE-TRACK-1 (owner, 3 Dec 2026: "create tracking events for these also") - the free resources that need a FREE sign-in.
 *
 * The funnel, all GA4 (no uid, no email, no phone, no URL):
 *   free_pdf_download   a tap on any /free/*.pdf link (chapter PYQs, "All PYQs", rubric, syllabus). Sent by the small inline
 *                       listener in index.html, so a tap on the prerendered page counts before the app has loaded.
 *   free_signin_tap     a signed-out tap on a "free sign-in" link for a free file (same inline listener).
 *   free_signin_return  the student came back from sign-in to the file (`?pyq=` / `?sample=`) and the "ready" link showed.
 *                       Sent from here, once per resource per page load: this is the sign-up the free file brought in.
 */
import { sendAnalyticsHit } from "../../analytics/analytics";

export type FreeSigninResource = "pyq_all" | "mini_sample";

const sent = new Set<string>();

export function trackFreeSigninReturn(resourceType: FreeSigninResource, item: string): void {
  const key = `${resourceType}:${item}`;
  if (sent.has(key)) return;
  sent.add(key);
  try {
    const data = { resource_type: resourceType, item };
    sendAnalyticsHit("event", { name: "free_signin_return", data }, { ga4: data });
  } catch {
    /* analytics must never break the page */
  }
}

/** Test seam: forget what was sent. */
export function __resetFreeSigninReturnForTests(): void {
  sent.clear();
}
