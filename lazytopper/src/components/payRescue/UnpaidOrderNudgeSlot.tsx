/**
 * UnpaidOrderNudgeSlot - CHECKOUT-LEAK-1: what the selling pages mount. It only looks for the 48 h unpaid-order note (one localStorage
 * read, no clock, no server call); with no note - nearly every visit - it renders nothing and the nudge's own chunk (./UnpaidOrderNudge,
 * with the parent hand-off and the server check) is never fetched. Kill switch VITE_CHECKOUT_LEAK_DISABLED=1 -> nothing.
 */
import { lazy, Suspense, useState } from "react";

/** Same key as services/unpaidNote UNPAID_STORE_KEY and services/checkoutLeak UNPAID_NOTE_KEY (pinned by the tests). */
export const UNPAID_NOTE_KEY = "lt.unpaidOrder.v1";

const UnpaidOrderNudge = lazy(() => import("./UnpaidOrderNudge"));

function hasNote(): boolean {
  try {
    const off: unknown = import.meta.env.VITE_CHECKOUT_LEAK_DISABLED;
    if (/^(1|true|on|yes)$/i.test(off === undefined || off === null ? "" : String(off).trim())) return false;
    return typeof window !== "undefined" && Boolean(window.localStorage.getItem(UNPAID_NOTE_KEY));
  } catch {
    return false;
  }
}

export default function UnpaidOrderNudgeSlot() {
  const [note] = useState(hasNote);
  if (!note) return null;
  return (
    <Suspense fallback={null}>
      <UnpaidOrderNudge />
    </Suspense>
  );
}
