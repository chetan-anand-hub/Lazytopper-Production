/**
 * AccountReadyPanel — the thank-you screen of "pay first, the account is made for them" (PAY-ACCOUNT-1, owner 4 Nov 2026).
 *
 * Shown by CheckoutSheet after a CONFIRMED recipient payment while VITE_PAY_AUTO_ACCOUNT_ENABLED is on (the server made the
 * recipient's account at payment, or it already existed - the screen is the same either way: nothing here says which).
 *
 *   "Payment received ✓ <product>." + "It goes onto the student's LazyTopper account." (the same true words whether the
 *   account was made, already existed, or is still waiting, and whichever identifier's account received it)
 *   a. "It's for me — open it now" (signed-out payer only):
 *        mobile -> the EXISTING phone OTP sign-in (AuthContext sendPhoneOtp / verifyPhoneOtp), number already filled in:
 *                  only the code to type; then My packs (pack) / Home (Board Pass).
 *        email  -> "Send me the sign-in link" (Firebase sendSignInLinkToEmail) + "Check your inbox".
 *   b. "Send it to my child": the Web Share API with a message that names WHAT to sign in with, never the value; fallback a
 *      WhatsApp share of ONLY that text (no number in any URL) + "Copy message".
 *
 * EMAIL-CODE-1 (dark behind VITE_EMAIL_CODE_SIGNIN_ENABLED): the email case becomes "It's for me — get a code" -> a 6-digit
 *   code from that inbox, typed right here (EmailCodeSignIn) -> signed in -> My packs / Home. Flag off: the link, as above.
 *
 * What the payer typed lives in memory only: never a URL, storage or an analytics event.
 */
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useIsDesktop } from "../../hooks/useIsDesktop";
import { useAuth } from "../../context/AuthContext";
import { isEmailCodeSigninClientEnabled } from "../../services/emailCodeFlag";
import {
  COPY_MESSAGE,
  MESSAGE_COPIED,
  OPEN_FOR_ME,
  SEND_ME_LINK,
  SEND_TO_CHILD,
  ACCOUNT_LINE,
  childShareText,
  landingPath,
  welcomeLandingPath,
  whatsappShareUrl,
  type Recipient,
} from "../../services/checkoutWho";
import type { GuestItem } from "../../services/guestPay";
import CodeSentTo from "../auth/CodeSentTo";
import { c12PayPath } from "../../lib/testSeriesC12/c12PayNames";

const RECAPTCHA_ID = "lt-who-recaptcha";
/** EMAIL-CODE-1: the email case's button while the email-code switch is on. */
export const GET_A_CODE = "It's for me — get a code";
const EmailCodeSignIn = lazy(() => import("../auth/EmailCodeSignIn"));

export interface AccountReadyPanelProps {
  item: GuestItem & { label: string };
  recipient: Recipient;
  /** The PAYER is signed in (bought for someone else): no "It's for me". */
  payerSignedIn: boolean;
  onClose: () => void;
  /** Test seams. */
  go?: (path: string) => void;
  sendEmailLink?: (email: string, landing: string) => Promise<void>;
  /** EMAIL-CODE-1 test seam: the email-code switch (default: VITE_EMAIL_CODE_SIGNIN_ENABLED). */
  emailCodeEnabled?: boolean;
  /**
   * SELFPAY-ATTACH-1: the buyer chose "Me" (or the 10 minutes ran out): the code is sent as this mounts (number prefilled, code only),
   * there is no "send it to my child" and no account line, a "Resend code" link, and the landing carries ?welcome= (Home / My packs
   * then say the purchase is active). Absent = exactly as before.
   */
  attachMe?: boolean;
}

type Me = { phase: "idle" } | { phase: "sending" } | { phase: "code"; error?: string } | { phase: "verifying" } | { phase: "link-sent" } | { phase: "email-code" } | { phase: "error"; message: string };

async function defaultSendEmailLink(email: string, landing: string): Promise<void> {
  const m = await import("../../services/linkSignInEmail");
  await m.sendSignInLinkForEmail(email, landing);
}

export default function AccountReadyPanel({ item, recipient, payerSignedIn, onClose, go, sendEmailLink = defaultSendEmailLink, emailCodeEnabled, attachMe = false }: AccountReadyPanelProps) {
  const { sendPhoneOtp, verifyPhoneOtp } = useAuth();
  const [me, setMe] = useState<Me>({ phase: "idle" });
  const [code, setCode] = useState("");
  const [shareFallback, setShareFallback] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareText = childShareText(item.label, recipient);
  const viaPhone = !!recipient.phone && (recipient.first === "phone" || !recipient.email);
  const navigate = go || ((path: string) => window.location.assign(path));
  const desktop = useIsDesktop();
  // C12-PAYFIRST-1: a Class 12 Test Series lands on ITS page ("You own the ... Test Series"), never Class 10's My packs. Class 10: unchanged.
  const c12Landing = item.kind === "pack" ? c12PayPath(item.sku) : null;
  const landing = c12Landing ? c12Landing : attachMe ? welcomeLandingPath(item.kind, desktop, item.kind === "pack" ? `${item.sku}:${item.sku === "pack_bundle" || item.sku === "test_series" ? "all" : item.target ?? ""}` : undefined) : landingPath(item.kind);
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!attachMe || autoStarted.current) return;
    autoStarted.current = true;
    void openForMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const byCode = !viaPhone && !!recipient.email && (emailCodeEnabled ?? isEmailCodeSigninClientEnabled());

  async function openForMe() {
    if (viaPhone && recipient.phone) {
      setMe({ phase: "sending" });
      try {
        await sendPhoneOtp(recipient.phone, RECAPTCHA_ID);
        setMe({ phase: "code" });
      } catch {
        setMe({ phase: "error", message: "We couldn't send the code just now. Please try again." });
      }
      return;
    }
    if (recipient.email && byCode) {
      // EMAIL-CODE-1: EmailCodeSignIn sends the code as it mounts and takes the six digits.
      setMe({ phase: "email-code" });
      return;
    }
    if (recipient.email) {
      setMe({ phase: "sending" });
      try {
        await sendEmailLink(recipient.email, landing);
        setMe({ phase: "link-sent" });
      } catch {
        setMe({ phase: "error", message: "We couldn't send the link just now. Please try again." });
      }
    }
  }

  async function verify() {
    const c = code.replace(/\D/g, "");
    if (c.length !== 6) {
      setMe({ phase: "code", error: "Enter the 6-digit code from the SMS." });
      return;
    }
    setMe({ phase: "verifying" });
    try {
      await verifyPhoneOtp(c);
      navigate(landing);
    } catch {
      setMe({ phase: "code", error: "That code didn't work. Check it and try again." });
    }
  }

  async function sendToChild() {
    const nav = typeof navigator !== "undefined" ? (navigator as Navigator & { share?: (d: ShareData) => Promise<void> }) : null;
    if (nav && typeof nav.share === "function") {
      try {
        await nav.share({ text: shareText });
        return;
      } catch (e) {
        // The payer closed the share sheet: nothing to do. Anything else: offer the fallback.
        if (e && typeof e === "object" && (e as { name?: string }).name === "AbortError") return;
      }
    }
    setShareFallback(true);
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const busy = me.phase === "sending" || me.phase === "verifying";
  return (
    <>
      <p className="lt-gps__ok" role="status" data-testid="who-paid">Payment received ✓ {item.label}</p>
      {!attachMe && <p className="lt-gps__line" data-testid="who-account-ready">{ACCOUNT_LINE}</p>}

      {me.phase === "code" || me.phase === "verifying" ? (
        <form
          className="lt-gps__panel-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void verify();
          }}
        >
          {/* CODE-WHERE-1: where the SMS went. No "Change it" here: the payment is already recorded against this number. */}
          {recipient.phone && <CodeSentTo kind="phone" to={recipient.phone} testId="who-code-sent-to" />}
          <label className="lt-gps__label" htmlFor="lt-who-otp">Enter the 6-digit code</label>
          <div className="lt-gps__field">
            <input
              id="lt-who-otp"
              className="lt-gps__input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              disabled={me.phase === "verifying"}
              onChange={(e) => setCode(e.target.value)}
              data-testid="who-otp"
            />
          </div>
          {me.phase === "code" && me.error && <p className="lt-gps__error" role="alert">{me.error}</p>}
          <button type="submit" className="lt-gps__primary" disabled={me.phase === "verifying"} data-testid="who-otp-verify">
            {me.phase === "verifying" ? "Opening…" : attachMe ? "Sign in" : "Open LazyTopper"}
          </button>
          {attachMe && (
            <button type="button" className="lt-gps__textlink" disabled={me.phase === "verifying"} onClick={() => void openForMe()} data-testid="who-otp-resend">
              Resend code
            </button>
          )}
        </form>
      ) : me.phase === "email-code" && recipient.email ? (
        <Suspense fallback={<p className="lt-gps__line" role="status">Please wait…</p>}>
          <EmailCodeSignIn email={recipient.email} sendOnMount onSignedIn={() => navigate(landing)} />
        </Suspense>
      ) : me.phase === "link-sent" ? (
        recipient.email && (
          <div data-testid="who-link-sent">
            {/* CODE-WHERE-1: name where the link went; no "Change it" (the payment is recorded against this address). */}
            <CodeSentTo kind="email" what="link" to={recipient.email} testId="who-link-sent-to" />
            <p className="lt-gps__fine">Tap the link in it to open LazyTopper.</p>
          </div>
        )
      ) : (
        !payerSignedIn && !attachMe && (
          <button type="button" className="lt-gps__primary" disabled={busy} onClick={() => void openForMe()} data-testid="who-open-me">
            {busy ? "Please wait…" : viaPhone ? OPEN_FOR_ME : byCode ? GET_A_CODE : SEND_ME_LINK}
          </button>
        )
      )}
      {!payerSignedIn && !viaPhone && me.phase === "idle" && (
        <p className="lt-gps__fine">
          {byCode ? "For you? We email a 6-digit code to that address. Type it here to open your account." : "For you? We email a one-tap sign-in link to that address."}
        </p>
      )}
      {me.phase === "error" && <p className="lt-gps__error" role="alert">{me.message}</p>}

      {!attachMe && (
        <button type="button" className={payerSignedIn ? "lt-gps__primary" : "lt-who__secondary"} onClick={() => void sendToChild()} data-testid="who-send-child">
          {SEND_TO_CHILD}
        </button>
      )}
      {shareFallback && (
        <div className="lt-who__share" data-testid="who-share-fallback">
          <p className="lt-gps__fine lt-who__share-text">{shareText}</p>
          <a className="lt-who__secondary" href={whatsappShareUrl(shareText)} target="_blank" rel="noopener noreferrer" data-testid="who-share-whatsapp">
            Send on WhatsApp
          </a>
          <button type="button" className="lt-gps__textlink" onClick={() => void copyMessage()} data-testid="who-share-copy">
            {copied ? MESSAGE_COPIED : COPY_MESSAGE}
          </button>
        </div>
      )}
      {payerSignedIn && (
        <button type="button" className="lt-gps__textlink" onClick={onClose} data-testid="who-done">Done</button>
      )}
      <div id={RECAPTCHA_ID} />
    </>
  );
}
