/**
 * TUTOR-MI-FIX-1 S4 — the daily "Fix 3 lost marks" done-state PER ACCOUNT (all devices), not per device.
 *
 * The cleared record (entry id -> IST day) is written to the student's own `tutorSessions/{uid}` document
 * (field `dailyFixCleared`, merged; the existing owner-only rule covers it) and mirrored in the device copy
 * `dailyFix.ts` already reads. On a device's first read the cloud copy is merged into the device copy.
 * Signed-out / local sessions never reach this (the callers pass a uid only for a live account).
 * Never a grade, never premium/trial state; a failed read or write only means a card may show again.
 */
import { isFirestoreEnabled, withFirestore } from "../../services/firestoreSdk";
import { DAILY_FIX_CHANGED_EVENT, markFixCleared, readClearedFixes } from "./dailyFix";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const KEY = /^[A-Za-z0-9_:.#|-]{1,200}$/;

/** Record a cleared fix on this device AND on the account. */
export function markFixClearedEverywhere(uid: string, key: string, dayKey: string): void {
  if (!uid || !key || !KEY.test(key) || !DAY.test(dayKey)) return;
  markFixCleared(uid, key, dayKey);
  if (!isFirestoreEnabled()) return;
  void withFirestore(({ fs, db }) =>
    fs.setDoc(fs.doc(db, "tutorSessions", uid), { dailyFixCleared: { [key]: dayKey } }, { merge: true }),
  ).catch((error) => console.warn("[dailyFix] cleared write failed", { error }));
}

/** Merge the account's cleared fixes into this device's copy (once per uid per page load). */
const synced = new Set<string>();
export async function syncClearedFixesFromCloud(uid: string): Promise<void> {
  if (!uid || synced.has(uid) || !isFirestoreEnabled()) return;
  synced.add(uid);
  try {
    const snap = await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, "tutorSessions", uid)));
    const raw = snap.exists() ? (snap.data() as { dailyFixCleared?: unknown }).dailyFixCleared : undefined;
    if (!raw || typeof raw !== "object") return;
    const local = readClearedFixes(uid);
    let changed = false;
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (typeof v !== "string" || !DAY.test(v) || !KEY.test(k)) continue;
      if (local[k] && local[k] >= v) continue;
      markFixCleared(uid, k, v);
      changed = true;
    }
    if (changed) {
      try {
        window.dispatchEvent(new Event(DAILY_FIX_CHANGED_EVENT));
      } catch {
        /* no window */
      }
    }
  } catch (error) {
    synced.delete(uid);
    console.warn("[dailyFix] cleared read failed", { error });
  }
}
