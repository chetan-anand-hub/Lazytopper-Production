import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  freePyqBundleFromSearch,
  freePyqBundleHref,
  freePyqBundleSignInPath,
  type FreePyqBundleSubject,
} from "../../lib/packs/freePyq";
import { trackFreeSigninReturn } from "../../lib/packs/freeSigninAnalytics";

/**
 * FreePyqBundleLink - "All Maths PYQs" / "All Science PYQs" in one file (FREE-PYQ-2, owner ruling 2 Dec 2026 19:01 IST).
 *
 * The whole-subject file needs a FREE sign-in (the chapter files beside it stay open to everyone):
 *   signed in  -> a same-origin download of the subject file;
 *   signed out -> /login, returning to THIS page with `?pyq=<subject>`; back on the page the link says the file is ready.
 * The prerendered page is signed out, so it always paints the sign-in link; the app swaps in the download once it knows the user.
 * Plain anchors, no router. Nothing here grants access to a paid file. `data-signin-cta` keeps the link (and its section) in the
 * prerendered page: the capture strips every other /login link with its whole <section>.
 */
function useAuthIfAny(): { user: unknown; loading: boolean } | null {
  try {
    return useAuth();
  } catch {
    return null;
  }
}

function currentLocation(): { pathname: string; search: string } {
  if (typeof window === "undefined") return { pathname: "/", search: "" };
  return { pathname: window.location.pathname, search: window.location.search };
}

export interface FreePyqBundleLinkProps {
  subject: FreePyqBundleSubject;
  pathname: string;
}

export default function FreePyqBundleLink({ subject, pathname }: FreePyqBundleLinkProps) {
  const auth = useAuthIfAny();
  const [search, setSearch] = useState("");
  useEffect(() => setSearch(currentLocation().search), []);
  const label = subject === "maths" ? "All Maths PYQs" : "All Science PYQs";
  const signedIn = Boolean(auth?.user) && !auth?.loading;
  const ready = signedIn && freePyqBundleFromSearch(search) === subject;
  const testId = `free-pyq-all-${subject}`;
  useEffect(() => {
    if (!ready) return;
    // FREE-TRACK-1: back from the free sign-in with the file offered: the sign-up this free file brought in.
    trackFreeSigninReturn("pyq_all", subject);
    if (typeof document !== "undefined") document.querySelector(`[data-testid="${testId}"]`)?.scrollIntoView?.({ block: "center" });
  }, [ready, testId, subject]);

  if (signedIn) {
    return (
      <a
        className="lt-seol__btn"
        href={freePyqBundleHref(subject)}
        download
        data-testid={testId}
        data-state={ready ? "ready" : "download"}
      >
        {ready ? `${label}: ready, download (PDF)` : `${label} in one file (PDF)`}
      </a>
    );
  }
  return (
    <a
      className="lt-seol__btn"
      href={freePyqBundleSignInPath(pathname, "", subject)}
      onClick={(e) => {
        const now = currentLocation();
        e.currentTarget.href = freePyqBundleSignInPath(now.pathname || pathname, now.search, subject);
      }}
      data-testid={testId}
      data-state="sign-in"
      data-signin-cta=""
    >
      {label} in one file (free sign-in)
    </a>
  );
}
