import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * C12 S2 — THE GRADE GUARD (C12 surface plan §1 "Latent leak", §4 item 9).
 *
 * The Class 10 `:grade` routes (practice, chapter-test, full-mock, tutor, topic-hub, highly-probable, and the legacy
 * mentor / mock-builder / topic-mock redirects) also accept `12`: `/chapter-test/12/maths/x` used to mount the CLASS 10
 * page with Class 10 banks. A grade-12 address now goes to its Class 12 equivalent instead:
 *   /topic-hub/12/<subject>   -> /class-12/<subject>/exam-trends   (Class 10's /topic-hub/10/<subject> is its trends hub)
 *   any other grade-12 route  -> /class-12/<subject>
 * Class12App settles the rest (an unknown subject goes to /class-12, a surface the subject does not serve to its home),
 * so this module holds no subject list and stays a few bytes in the entry chunk.
 *
 * The family match is case-insensitive, as React Router's own matching is (`/Chapter-Test/12/...` mounts the page too).
 * ONLY grade "12" is redirected. Grade 10, a missing grade and any other value behave exactly as before.
 * Mounted once, from RouteCanonical (the one router-root component outside the forbidden shell files). A plain effect,
 * exactly like <Navigate>: a layout effect fires before the router's own history listener is attached on first mount,
 * so its navigation is lost (measured: react-router 7.18 MemoryRouter). On a cold load the redirect normally fires while
 * the Class 10 page's lazy chunk is still loading; if that chunk is already cached, the Class 10 page can paint once
 * before the redirect (the same as any <Navigate>).
 */
const GRADE_12_ROUTE =
  /^\/(practice|chapter-test|full-mock|tutor|topic-hub|highly-probable|topic-mock|mock-builder|mentor|ai-mentor)\/12\/([^/]+)(\/[^/]+)?\/?$/i;

export function class12EquivalentPath(pathname: string): string | null {
  const m = GRADE_12_ROUTE.exec(pathname);
  if (!m) return null;
  const [, family, rawSubject, rest] = m;
  let subject = "";
  try {
    subject = decodeURIComponent(rawSubject).toLowerCase();
  } catch {
    subject = "";
  }
  if (!/^[a-z]+$/.test(subject)) return "/class-12";
  if (family.toLowerCase() === "topic-hub" && !rest) return `/class-12/${subject}/exam-trends`;
  return `/class-12/${subject}`;
}

export function useClass12GradeRedirect(): void {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const to = class12EquivalentPath(pathname);
    if (to) navigate(to, { replace: true });
  }, [pathname, navigate]);
}
