import { Suspense, lazy } from "react";
import { useNavigate } from "react-router-dom";

import GuestPaySheet from "../../components/guestPay/GuestPaySheet";
import { gstBreakdownFor, payDisplay } from "../../config/pricing";
import { withSigninRedirect } from "../../services/freeCheckClient";
import type { GuestSigninState } from "../../services/guestPay";
import type { C12Product } from "../../lib/testSeriesC12/c12Catalogue";
import { c12CheckoutDescription, c12ResumePath, type C12PayFirstMode } from "../../lib/testSeriesC12/c12Checkout";
import { c12PayName } from "../../lib/testSeriesC12/c12PayNames";
import { C12_PRODUCT_INFO, c12SeriesPath } from "../../lib/testSeriesC12/c12Products";

/** The SAME sheet Class 10's Buy opens (its own lazy chunk; never in the entry). */
const CheckoutSheet = lazy(() => import("../../components/checkoutWho/CheckoutSheet"));

/**
 * C12-PAYFIRST-1 (owner 13 Dec 2026, 06:47 IST: "We took care of it in class 10 purchases where user first purchases and then enters
 * credentials. I want the same thing here.") - a SIGNED-OUT Class 12 Buy opens Class 10's own pay-first sheets, with a Class 12 item:
 *   mode "who"   -> CheckoutSheet. A real tap (`tap`) opens Razorpay at once (CHECKOUT-ONE-TAP-1, no contact field before it); after the
 *                   verified payment: "Who will use it?" -> Me (code to the paid-with number) / someone else -> signed in -> THIS
 *                   product's page, which shows "You own the ... Test Series, valid till 31 Mar 2027". A `?buy=` arrival (`tap`
 *                   false) shows the one Pay step first, exactly as Class 10.
 *   mode "phone" -> GuestPaySheet (pay with a phone number, then sign in with it).
 * "Have an account? Sign in first" returns to `<returnPath>?buy=<sku>` (the page resumes the signed-in checkout there). Nothing here
 * prices, grants or stores anything: the server prices the C12 SKU (isPackOnSale: TS_C12_ENABLED) and attaches `<sku>:all`.
 */
export interface C12PayFirstProps {
  product: C12Product;
  mode: Exclude<C12PayFirstMode, null>;
  /** A real Buy tap (Razorpay opens at once) vs a `?buy=` arrival (the Pay step first). */
  tap: boolean;
  /** The page the Buy was on (the Test Series page or /class-12/pricing): sign-in-first comes back here. */
  returnPath: string;
  onClose: () => void;
}

export function c12PayItem(product: C12Product) {
  const info = C12_PRODUCT_INFO[product];
  return {
    kind: "pack" as const,
    sku: info.sku,
    label: c12PayName(info.sku) ?? `Class 12 Maths Test Series · ${info.shortLabel}`,
    description: c12CheckoutDescription(product),
  };
}

export default function C12PayFirst({ product, mode, tap, returnPath, onClose }: C12PayFirstProps) {
  const navigate = useNavigate();
  const item = c12PayItem(product);
  const info = C12_PRODUCT_INFO[product];
  const resume = c12ResumePath(product, returnPath);
  // After paying, sign-in lands on the product's own page (no ?buy=: it is paid; the page re-reads ownership).
  const owned = c12SeriesPath(product);
  if (mode === "who") {
    return (
      <Suspense fallback={null}>
        <CheckoutSheet
          item={{ ...item, priceDisplay: payDisplay(info.baseInr), priceBreakdown: gstBreakdownFor(info.baseInr) }}
          signedIn={false}
          selfMasked={null}
          {...(tap ? { autoPaySelf: true } : {})}
          onPaySelf={() => undefined}
          onClose={onClose}
          onSignIn={() => navigate(withSigninRedirect("/login", resume))}
          onSignInWithNumber={(digits) => {
            const state: GuestSigninState = { guestPayPhone: digits };
            navigate(withSigninRedirect("/login", owned), { state });
          }}
          onSignInWithEmail={() => navigate(withSigninRedirect("/login", owned))}
        />
      </Suspense>
    );
  }
  return (
    <GuestPaySheet
      item={item}
      onClose={onClose}
      onSignInFirst={(method, digits, existingAccount) => {
        const state: GuestSigninState | undefined =
          method === "phone" ? { ...(digits ? { guestPayPhone: digits } : { phoneFirst: true }), ...(existingAccount ? { guestPayExisting: true as const } : {}) } : undefined;
        navigate(withSigninRedirect("/login", resume), state ? { state } : undefined);
      }}
      onSignInWithNumber={(digits) => {
        const state: GuestSigninState = { guestPayPhone: digits };
        navigate(withSigninRedirect("/login", owned), { state });
      }}
    />
  );
}
