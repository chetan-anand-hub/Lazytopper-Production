import { useEffect, useMemo, useRef, useState } from "react";
import {
  trackParentReportShare,
  trackParentReportShared,
  trackParentReportShown,
  type ParentReportPlacement,
} from "../../analytics/analytics";
import {
  mintParentResultLink,
  parentResultUrl,
  withResultLink,
  type MintedResultLink,
  type ParentResultKind,
} from "./parentResultLink";
import {
  createParentFullReportLink,
  listParentFullReportLinks,
  parentFullReportShareText,
  parentFullReportUrl,
  revokeParentFullReportLink,
  type CreatedParentFullReportLink,
  type ParentFullReportListItem,
} from "./parentFullReportLink";
import { useSubscription } from "../../hooks/useSubscription";
import { isPaidPremium } from "../../services/subscriptionService";
import { readStudyModel, type StudyReadModel } from "../../services/progressReadModel";
import {
  downloadBlob,
  openWhatsAppLink,
  pickShareMethod,
  shareNative,
  type ShareNavigator,
} from "../results/share/shareScore";
import { buildParentReport, firstNameOf, parentReportShareText, type ParentFullReport, type ParentReport } from "./parentReportModel";
import { PARENT_REPORT_FILENAME, renderParentReportPng } from "./parentReportPng";

/**
 * PARENT-REPORT-1 — the "Share with parents" sheet. Loaded only when the student taps the
 * button (ShareWithParentsButton imports it lazily), so the read, the card and html-to-image add
 * nothing to the pages that host the button.
 *
 * On open it reads the shared read model ONCE for the last seven IST days (`istWeek`; synced data
 * only, no Tutor read), builds the card (parentReportModel — the honest states live there), draws
 * the PNG and shows THAT image as the preview, so what the student sees is exactly what is sent.
 * The image is ready before the Share tap, so the tap opens the OS share sheet inside its own
 * user activation; on desktop it opens wa.me with the text and saves the PNG (SHARE-SCORE-1's
 * helpers, reused).
 *
 * Student-initiated only: nothing is sent, stored or remembered about a parent. The first name
 * appears only when the student ticks the box (off by default).
 *
 * PARENT-REPORT-1 (result link, owner ask 22 Oct 2026) — opened from a scorecard with
 * `resultRef` (the session record id), the sheet ALSO asks the server for a private link to
 * THAT result and adds one line under the message: "See the full result: <link>". The link is
 * minted when the student opens this sheet from "Share with parents" (their explicit tap), in
 * parallel with drawing the image, so the Share tap still opens the OS sheet inside its own user
 * activation. If the link cannot be made (offline, the server not deployed yet, the record not
 * synced), the message goes exactly as before, without the line. The image is unchanged.
 */

type Phase = "loading" | "ready" | "error";
type SharePhase = "idle" | "busy" | "shared" | "saved" | "failed";

export interface ParentReportModalProps {
  uid: string;
  displayName: string | null;
  placement: ParentReportPlacement;
  onClose: () => void;
  /** Test seam: the read (default: the shared read model). */
  read?: (uid: string) => Promise<StudyReadModel>;
  /** Test seam: the PNG renderer. */
  render?: (report: ParentReport, paid?: boolean) => Promise<Blob>;
  /** PARENT-REPORT-1 — the id of the ONE result this sheet was opened from (a scorecard). Absent
   *  (Me, Home) → no result link; the sheet is exactly as before. */
  resultRef?: string | null;
  /** ME-PROGRESS-3 - the whole Progress page as a report ("Share full report with parents"): the card carries every section. */
  full?: ParentFullReport | null;
  /** Test seam: mint the result link (default: POST /api/parent-report/link). */
  mintLink?: (resultId: string) => Promise<MintedResultLink>;
  /** PARENT-REPORT-LINK-1 test seams (defaults: the server routes). Used only with `full`. */
  createFullLink?: (full: ParentFullReport, firstName: string | null) => Promise<CreatedParentFullReportLink>;
  listFullLinks?: () => Promise<ParentFullReportListItem[]>;
  revokeFullLink?: (id: string) => Promise<void>;
}

/** The result link's state: being made, made, or not available (the message goes without it). */
type LinkState = { kind: "pending" } | { kind: "ready"; url: string; resultKind: ParentResultKind } | { kind: "none" };

/** One retry after this long: the record's cloud write is fire-and-forget at grade time. */
const LINK_RETRY_MS = 1500;

function siteOrigin(): string {
  return typeof window !== "undefined" && window.location ? window.location.origin : "https://www.lazytopper.com";
}

function siteBase(): string {
  try {
    return String(import.meta.env.BASE_URL || "/");
  } catch {
    return "/";
  }
}

function browserNavigator(): ShareNavigator | undefined {
  return typeof navigator === "undefined" ? undefined : (navigator as unknown as ShareNavigator);
}

const defaultRead = (uid: string) => readStudyModel(uid, { window: "istWeek", tutor: false });

export default function ParentReportModal({
  uid,
  displayName,
  placement,
  onClose,
  read = defaultRead,
  render = renderParentReportPng,
  resultRef = null,
  full = null,
  mintLink = mintParentResultLink,
  createFullLink = createParentFullReportLink,
  listFullLinks = listParentFullReportLinks,
  revokeFullLink = revokeParentFullReportLink,
}: ParentReportModalProps) {
  // PARENT-PAID-1: display only — picks the PNG's footer text; the server decides nothing from it.
  const paid = isPaidPremium(useSubscription().status);
  const [link, setLink] = useState<LinkState>(resultRef ? { kind: "pending" } : { kind: "none" });
  // Set when the student shared while the link was still being made: that share went WITHOUT the
  // link, and a link that arrives later is dropped (never added to a later share of this sheet).
  const linkDropped = useRef(false);

  // PARENT-REPORT-1 — mint the result link once per open, with one retry. It NEVER blocks Share:
  // the mint has its own 5 s timeout, and a tap while it is pending shares the message as before.
  // Closing the sheet (unmount) cancels the retry: a sheet closed without a share mints no more.
  useEffect(() => {
    if (!resultRef) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const attempt = (left: number) => {
      mintLink(resultRef)
        .then((minted) => {
          if (!alive || linkDropped.current) return;
          setLink({ kind: "ready", url: parentResultUrl(minted.token, siteOrigin(), siteBase()), resultKind: minted.kind });
        })
        .catch(() => {
          if (!alive || linkDropped.current) return;
          if (left > 0) timer = setTimeout(() => attempt(left - 1), LINK_RETRY_MS);
          else setLink({ kind: "none" });
        });
    };
    attempt(1);
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [resultRef, mintLink]);
  const [phase, setPhase] = useState<Phase>("loading");
  const [showName, setShowName] = useState(false);
  const firstName = firstNameOf(displayName);

  // PARENT-REPORT-LINK-1 (owner ruling 14 Dec 2026) - "Share full report with parents" ALSO creates a private
  // read-only link (/r/<token>) to the report as it is drawn here. Made when the sheet opens (the student's tap),
  // so the Share tap itself never waits on the network; re-made if the first-name box changes (the link carries
  // exactly what the card shows). A link that was never shared is stopped again when it is replaced or the sheet
  // closes. A failure only means the message goes without the link, exactly as before.
  const [fullLink, setFullLink] = useState<{ id: string; url: string } | null>(null);
  const [linksVersion, setLinksVersion] = useState(0);
  const sharedLinkId = useRef<string | null>(null);
  const fullKey = useMemo(() => (full ? JSON.stringify(full) : ""), [full]);
  useEffect(() => {
    if (!full) return;
    let alive = true;
    let createdId: string | null = null;
    setFullLink(null);
    createFullLink(full, showName ? firstName : null)
      .then((made) => {
        createdId = made.id;
        if (!alive) {
          revokeFullLink(made.id).catch(() => {});
          return;
        }
        setFullLink({ id: made.id, url: parentFullReportUrl(made.token, siteOrigin(), siteBase()) });
        setLinksVersion((v) => v + 1);
      })
      .catch(() => {
        /* the message goes without the link */
      });
    return () => {
      alive = false;
      if (createdId && sharedLinkId.current !== createdId) revokeFullLink(createdId).catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `fullKey` is `full` by value
  }, [fullKey, showName, firstName, createFullLink, revokeFullLink]);
  const [model, setModel] = useState<StudyReadModel | null>(null);
  // The PNG drawn for a given card; a stale one (the name box changed) is never shown or sent.
  const [drawn, setDrawn] = useState<{ report: ParentReport; blob: Blob; url: string | null } | null>(null);
  const [share, setShare] = useState<SharePhase>("idle");
  const shownSent = useRef(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let alive = true;
    read(uid)
      .then((m) => {
        if (!alive) return;
        setModel(m);
        setPhase("ready");
      })
      .catch(() => {
        if (alive) setPhase("error");
      });
    return () => {
      alive = false;
    };
  }, [uid, read]);

  const report = useMemo(
    () => (model ? { ...buildParentReport(model, { firstName: showName ? firstName : null }), ...(full ? { full } : {}) } : null),
    [model, showName, firstName, full],
  );
  const png = drawn && drawn.report === report ? drawn : null;

  // `parent_report_shown` once per open, when the card is first built: placement + state only.
  useEffect(() => {
    if (!report || shownSent.current) return;
    shownSent.current = true;
    trackParentReportShown(placement, report.state);
  }, [report, placement]);

  // Draw the PNG for the current card (again when the name box changes).
  useEffect(() => {
    if (!report) return;
    let alive = true;
    let url: string | null = null;
    render(report, paid)
      .then((blob) => {
        if (!alive) return;
        url = typeof URL !== "undefined" && typeof URL.createObjectURL === "function" ? URL.createObjectURL(blob) : null;
        setDrawn({ report, blob, url });
      })
      .catch(() => {
        if (alive) setPhase("error");
      });
    return () => {
      alive = false;
      if (url && typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(url);
    };
  }, [report, render, paid]);

  useEffect(() => {
    closeRef.current?.focus();
    // Capture on window, so Escape closes THIS sheet only, not a host overlay under it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const onShare = async () => {
    if (!report || !png || share === "busy") return;
    if (link.kind === "pending") {
      // Never wait on the network inside the tap: share as before the link existed, drop the late link.
      linkDropped.current = true;
      setLink({ kind: "none" });
    }
    const ready = link.kind === "ready" ? link : null;
    const fullShared = full && fullLink ? fullLink : null;
    if (fullShared) sharedLinkId.current = fullShared.id;
    const text = fullShared
      ? parentFullReportShareText(report.firstName, full ? full.title : "", fullShared.url)
      : withResultLink(parentReportShareText(report), ready ? ready.url : null);
    const sharedWith = (method: "native" | "whatsapp_link") => {
      trackParentReportShare(placement, method);
      if (ready) trackParentReportShared(ready.resultKind, method);
    };
    const file = new File([png.blob], PARENT_REPORT_FILENAME, { type: "image/png" });
    const nav = browserNavigator();
    const method = pickShareMethod(nav, file);
    if (method === "native" && nav) {
      setShare("busy");
      const outcome = await shareNative(nav, file, text);
      if (outcome === "shared") {
        sharedWith("native");
        setShare("shared");
        return;
      }
      if (outcome === "failed") {
        downloadBlob(png.blob, PARENT_REPORT_FILENAME);
        setShare("failed");
        return;
      }
      setShare("idle");
      return;
    }
    // Desktop: wa.me opens inside this tap; the image is saved for the student to attach.
    const opened =
      typeof window !== "undefined" && typeof window.open === "function"
        ? openWhatsAppLink(text, (url, target) => window.open(url, target))
        : false;
    if (opened) sharedWith("whatsapp_link");
    downloadBlob(png.blob, PARENT_REPORT_FILENAME);
    setShare("saved");
  };

  return (
    <div
        className="lt-prm"
        role="presentation"
        onClick={(e) => {
          // Portalled, but React still bubbles to the host (e.g. the scorecard overlay): stop here.
          e.stopPropagation();
          onClose();
        }}
      >
      <style>{PRM_CSS}</style>
      <div
        className="lt-prm__sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lt-prm-title"
        data-testid="parent-report-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lt-prm__head">
          <h2 id="lt-prm-title" className="lt-prm__title">
            Share with your parents
          </h2>
          <button ref={closeRef} type="button" className="lt-prm__x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <p className="lt-prm__sub">
          {full ? "Your Progress report: scores, concepts and effort. No questions or answers." : "This week\u2019s totals only \u2014 no questions, no answers."}
          {firstName ? " Your name is shown only if you tick the box." : ""}
        </p>
        {full && fullLink && (
          <p className="lt-prm__sub" data-testid="prm-full-link-note">
            The message also carries a private link to this report. Parents open it without signing in; it works for 30
            days and you can stop sharing below.
          </p>
        )}
        {link.kind === "ready" && (
          <p className="lt-prm__sub" data-testid="prm-link-note">
            The message also carries a private link to this result: your first name, the score and where marks
            were lost — never your answers. It works for 30 days.
          </p>
        )}

        {phase === "error" ? (
          <p className="lt-prm__err" role="status" data-testid="prm-error">
            Couldn&rsquo;t make your report just now. Close this and try again.
          </p>
        ) : !png ? (
          <div className="lt-prm__loading" role="status" data-testid="prm-loading">
            {full ? "Preparing your Progress report…" : "Preparing your weekly report…"}
          </div>
        ) : (
          <img
            className="lt-prm__img"
            src={png.url ?? undefined}
            alt="Your weekly report card, as your parents will see it"
            data-testid="prm-preview"
          />
        )}

        {firstName && (
          <label className="lt-prm__name">
            <input
              type="checkbox"
              checked={showName}
              onChange={(e) => setShowName(e.target.checked)}
              data-testid="prm-show-name"
            />
            Show my first name ({firstName}) on the card
          </label>
        )}

        <button
          type="button"
          className="lt-prm__share"
          onClick={onShare}
          disabled={!png || share === "busy" || phase === "error"}
          data-testid="prm-share"
          data-result-link={link.kind}
        >
          {share === "busy" ? "Opening…" : "Share on WhatsApp"}
        </button>
        {full && (
          <ActiveLinks
            version={linksVersion}
            list={listFullLinks}
            revoke={revokeFullLink}
          />
        )}
        {share === "shared" && (
          <p className="lt-prm__ok" role="status" data-testid="prm-done">
            Shared. You can share it again any time.
          </p>
        )}
        {share === "saved" && (
          <p className="lt-prm__ok" role="status" data-testid="prm-saved">
            The image was saved — attach it to the WhatsApp message.
          </p>
        )}
        {share === "failed" && (
          <p className="lt-prm__err" role="status">
            Sharing didn&rsquo;t open, so the image was saved — attach it in WhatsApp.
          </p>
        )}
      </div>
    </div>
  );
}

/** "Links you have shared": the student's own active links, each with "Stop sharing". */
function ActiveLinks({
  version,
  list,
  revoke,
}: {
  version: number;
  list: () => Promise<ParentFullReportListItem[]>;
  revoke: (id: string) => Promise<void>;
}) {
  const [items, setItems] = useState<ParentFullReportListItem[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    list()
      .then((l) => alive && setItems(l))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [version, list]);
  if (items.length === 0 && !failed) return null;
  const stop = async (id: string) => {
    setBusy(id);
    setFailed(false);
    try {
      await revoke(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch {
      setFailed(true);
    }
    setBusy(null);
  };
  return (
    <div className="lt-prm__links" data-testid="prm-links">
      <h3 className="lt-prm__links-h">Links you are sharing</h3>
      <ul className="lt-prm__links-list">
        {items.map((i) => (
          <li key={i.id} className="lt-prm__link-row">
            <span>
              {i.title || "Progress report"}
              <span className="lt-prm__link-till"> · till {linkDate(i.expiresAt)}</span>
            </span>
            <button type="button" className="lt-prm__stop" disabled={busy === i.id} onClick={() => stop(i.id)} data-testid="prm-stop">
              Stop sharing
            </button>
          </li>
        ))}
      </ul>
      {failed && <p className="lt-prm__err">Couldn&rsquo;t stop that link. Please try again.</p>}
    </div>
  );
}

function linkDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}

const PRM_CSS = `
.lt-prm {
  position: fixed; inset: 0; z-index: 1100; background: rgba(9, 16, 30, 0.62);
  display: flex; align-items: center; justify-content: center; padding: 16px;
}
.lt-prm__sheet {
  width: 100%; max-width: 420px; max-height: calc(100vh - 32px); overflow-y: auto;
  background: #fff; color: #15233a; border-radius: 18px; padding: 18px 18px 20px; box-sizing: border-box;
  font-family: "Inter", ui-sans-serif, system-ui, sans-serif;
}
.lt-prm__head { display: flex; align-items: center; gap: 12px; }
.lt-prm__title { font-family: "Fraunces", Georgia, serif; font-size: 20px; font-weight: 700; margin: 0; }
.lt-prm__x {
  margin-left: auto; border: 0; background: transparent; font-size: 18px; cursor: pointer;
  color: #5b6b82; padding: 4px 8px; border-radius: 8px;
}
.lt-prm__sub { font-size: 13px; color: #5b6b82; margin: 6px 0 12px; line-height: 1.45; }
.lt-prm__img {
  display: block; width: 100%; height: auto; max-height: 58vh; object-fit: contain;
  border-radius: 12px; background: #15233a;
}
.lt-prm__loading {
  display: flex; align-items: center; justify-content: center; aspect-ratio: 1080 / 1350; max-height: 58vh;
  border-radius: 12px; background: #15233a; color: #cfd7e2; font-size: 14px;
}
.lt-prm__name { display: flex; align-items: center; gap: 8px; font-size: 13.5px; margin: 12px 0 0; cursor: pointer; }
.lt-prm__share {
  display: block; width: 100%; margin-top: 14px; padding: 12px 16px; border: 0; border-radius: 999px;
  background: var(--lt-green-fill, #257e55); color: #fff; font-weight: 700; font-size: 15px; cursor: pointer;
}
.lt-prm__share:disabled { opacity: 0.6; cursor: progress; }
.lt-prm__ok { font-size: 12.5px; color: hsl(152, 55%, 30%); margin: 8px 0 0; }
.lt-prm__err { font-size: 13px; color: #a14a12; margin: 10px 0 0; }
.lt-prm__links { margin-top: 16px; border-top: 1px solid #e3e8f3; padding-top: 12px; }
.lt-prm__links-h { font-size: 13px; font-weight: 700; margin: 0 0 8px; }
.lt-prm__links-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.lt-prm__link-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 13px; }
.lt-prm__link-till { color: #5b6b82; }
.lt-prm__stop { border: 1.5px solid #c9d2e6; background: #fff; color: #15233a; border-radius: 999px; padding: 6px 12px; font-weight: 600; font-size: 12.5px; cursor: pointer; white-space: nowrap; }
.lt-prm__stop:disabled { opacity: 0.6; cursor: progress; }
`;
