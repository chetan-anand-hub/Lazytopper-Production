import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { packSampleFor, type PackSampleSurface } from "../../lib/packs/packSamples";
import {
  MINI_SAMPLE_LINK_TEXT,
  miniSampleFromSearch,
  miniSampleSignInPath,
  miniSamplesEnabled,
  packMiniSampleById,
  packMiniSampleHref,
} from "../../lib/packs/packMiniSamples";
import { trackPackSampleDownload } from "../../lib/packs/packAnalytics";
import { trackFreeSigninReturn } from "../../lib/packs/freeSigninAnalytics";
import type { PackSku } from "../../services/packs";
import "./packSampleLink.css";

/**
 * PackMiniSampleLink - the "Free sample pack" link (SAMPLE-MINI-1, owner ruling 2 Dec 2026).
 *
 * The mini sample (cover, real questions from the pack, their step-marked solutions, what the full pack holds) is behind a FREE
 * sign-in; the one-page sample beside it stays open to everyone as the preview.
 *   signed in  -> a same-origin download of /samples/mini/<id>.pdf, sending the same `pack_sample_download` { pack, surface } as the
 *                 one-page sample (so the one follow-up email still fires);
 *   signed out -> /login, returning to THIS page with `?sample=<id>`; back on the page the link says the file is ready.
 * Plain anchors, no router: it renders anywhere the one-page link does. Nothing here grants access to a paid file. Renders nothing
 * for a pack with no mini sample or when VITE_SAMPLE_MINI_DISABLED=1.
 */
export interface PackMiniSampleLinkProps {
  sku: PackSku;
  target?: string | null;
  surface: PackSampleSurface;
  tone?: "light" | "on-dark";
  /** Replaces the default words (e.g. "Maths" inside a Maths / Science pair). */
  label?: string;
  onTapped?: () => void;
}

/** The auth state, or null where there is no AuthProvider (useAuth always runs useContext first, so the hook order is stable). */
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

export default function PackMiniSampleLink({ sku, target, surface, tone = "light", label, onTapped }: PackMiniSampleLinkProps) {
  const auth = useAuthIfAny();
  const one = packSampleFor(sku, target);
  const mini = one ? packMiniSampleById(one.id) : null;
  // Read after mount: the prerendered HTML carries no query string, so the "ready" state is decided in the browser only.
  const [loc, setLoc] = useState<{ pathname: string; search: string }>({ pathname: "/", search: "" });
  useEffect(() => setLoc(currentLocation()), []);
  const signedIn = Boolean(auth?.user) && !auth?.loading;
  const ready = Boolean(mini) && signedIn && miniSampleFromSearch(loc.search) === mini?.id;
  useEffect(() => {
    // back from sign-in: bring the link into view (once per page load)
    if (!ready || !mini) return;
    // FREE-TRACK-1: the sign-up this free sample brought in.
    trackFreeSigninReturn("mini_sample", mini.id);
    if (typeof document !== "undefined") document.querySelector(`[data-testid="pack-mini-${mini.id}"]`)?.scrollIntoView?.({ block: "center" });
  }, [ready, mini]);
  if (!one || !mini || !miniSamplesEnabled()) return null;
  const cls = ["lt-psm", tone === "on-dark" ? "lt-psm--dark" : "", ready ? "lt-psm--ready" : ""].filter(Boolean).join(" ");
  // In a Maths / Science pair the label is the subject: keep it, so the student knows which file is ready.
  const words = ready ? (label ? `${label}: ready, download` : "Your free sample is ready: download") : label ?? MINI_SAMPLE_LINK_TEXT;

  if (signedIn) {
    return (
      <a
        className={cls}
        href={packMiniSampleHref(mini)}
        download={`${mini.id}.pdf`}
        target="_blank"
        rel="noopener"
        onClick={() => {
          trackPackSampleDownload(`${one.sku}:${one.target}`, surface);
          onTapped?.();
        }}
        data-testid={`pack-mini-${mini.id}`}
        data-surface={surface}
        data-state={ready ? "ready" : "download"}
      >
        <span className="lt-psm__icon" aria-hidden="true">&#8681;</span>
        {words}
        <span className="lt-psl__sr"> (PDF: real questions with the marks for every step)</span>
      </a>
    );
  }
  return (
    <a
      className={cls}
      href={miniSampleSignInPath(loc.pathname, loc.search, mini.id)}
      onClick={(e) => {
        // the href is built after mount; a tap before that reads the location now
        const now = currentLocation();
        e.currentTarget.href = miniSampleSignInPath(now.pathname, now.search, mini.id);
      }}
      data-testid={`pack-mini-${mini.id}`}
      data-surface={surface}
      data-state="sign-in"
      data-signin-cta=""
    >
      <span className="lt-psm__icon" aria-hidden="true">&#8681;</span>
      {words}
      <span className="lt-psm__tag">free sign-in</span>
      <span className="lt-psl__sr"> (sign in free to download: real questions with the marks for every step)</span>
    </a>
  );
}
