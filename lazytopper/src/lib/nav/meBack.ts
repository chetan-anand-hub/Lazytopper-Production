// ME-PROGRESS-4 - the ONE back rule for anything opened from the Progress page (`source=me&returnTo=/me#section`).
// It shows ONE top-left "← Progress" that returns to /me at the section the student left (the `#section` anchor), and replaces
// every other Back on that surface. Validation reuses the app's existing `safeInternalReturnTo`. Navigation only.
import { safeInternalReturnTo } from "../../pages/tutor/tutorPath";

export const ME_BACK_LABEL = "Progress";
export const ME_SOURCE = "me";

export interface MeBackTarget {
  /** A validated in-app path under /me, with the section anchor when the page carried one. */
  to: string;
  /** "Progress" - rendered as "← Progress". */
  label: string;
}

/** The back target for a URL query, or null unless it is `source=me` with a safe `returnTo` under /me. */
export function meBackFromSearch(search: string): MeBackTarget | null {
  const sp = new URLSearchParams(search);
  if (sp.get("source") !== ME_SOURCE) return null;
  const to = safeInternalReturnTo(sp.get("returnTo"));
  if (!to || !/^\/me(?:[?#]|$)/.test(to)) return null;
  return { to, label: ME_BACK_LABEL };
}

/** `/me` + `#sectionId` - the returnTo a Progress card puts on the pages it opens. */
export function meReturnTo(sectionId?: string): string {
  return sectionId ? `/me#${sectionId}` : "/me";
}

/** The element id to scroll to on /me for a location hash ("#me-easy-marks"), or null. */
export function meSectionFromHash(hash: string): string | null {
  const id = hash.replace(/^#/, "");
  return /^me-[a-z0-9-]+$/.test(id) ? id : null;
}
