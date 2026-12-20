/**
 * adminSetClassModel — the pure half of the admin "Set class" control (ADMIN-SET-CLASS-1).
 *
 * The SERVER decides everything that matters (POST /api/admin/students/set-class,
 * server/routes/adminSetStudentClass.cjs): who may set a class, the write, the audit entry, and whether the sign-up
 * class may still be corrected. This module only validates what the admin typed, writes the confirmation text, and
 * posts the request.
 */
import type { AdSourceFields } from "./adSourceNames";

export const SET_CLASS_API = "/api/admin/students/set-class";
export const SET_CLASS_MIN_REASON = 3;
export const SET_CLASS_MAX_REASON = 200;

export type ClassValue = "10" | "12";

/** The reason as the server will store it (spaces collapsed), or null when too short / too long. */
export function cleanSetClassReason(raw: string): string | null {
  const r = raw.replace(/\s+/g, " ").trim();
  return r.length >= SET_CLASS_MIN_REASON && r.length <= SET_CLASS_MAX_REASON ? r : null;
}

/** Where the student came from, for the confirm dialog (so the admin can see a Class 12 ad / page). */
export function sourceEvidence(source: AdSourceFields | null | undefined): string[] {
  if (!source) return ["No sign-up source recorded."];
  const lines = [
    source.landing ? `Landed on: ${source.landing}` : null,
    source.postSignupLanding ? `First page after sign-up: ${source.postSignupLanding}` : null,
    source.utm_campaign ? `Campaign: ${source.utm_campaign}` : null,
    source.utm_source ? `Source: ${source.utm_source}${source.utm_medium ? ` / ${source.utm_medium}` : ""}` : null,
    source.utm_term ? `Keyword: ${source.utm_term}` : null,
    source.ref ? `Referrer: ${source.ref}` : null,
  ].filter((l): l is string => !!l);
  return lines.length ? lines : ["Sign-up source recorded, but with no landing page or campaign."];
}

/** The honest confirmation line. `current` null = no class saved (treated as Class 10). */
export function setClassConfirmLine(student: string, current: ClassValue | null, to: ClassValue, correctSignup: boolean): string {
  const from = current ? `Class ${current}` : "no class saved (treated as Class 10)";
  const signup = correctSignup
    ? ` The sign-up class will also be recorded as Class ${to} (permanent).`
    : " The sign-up class is left as it is.";
  return `Set ${student} from ${from} to Class ${to}?${signup}`;
}

/** What setting the class does to a trial — shown under the checkbox (owner ruling 19 Dec 2026: Class 12 gets no trial). */
export function trialNote(to: ClassValue, correctSignup: boolean): string {
  if (to === "12" && correctSignup) {
    return "Class 12 has no trial: any trial on this account stops within a minute and can never come back, even if the class is set back to 10.";
  }
  if (to === "12") {
    return "Class 12 has no trial: any trial on this account is paused within a minute, for as long as the class is 12 (it would return if the class is set back to 10 before it ends).";
  }
  if (correctSignup) return "Recording the sign-up class as 10 does not start a trial.";
  return "Setting Class 10 does not start a trial. If this account signed up as Class 12, it still gets no trial.";
}

export interface SetClassResult {
  uid: string;
  changed: boolean;
  fromClass: ClassValue | null;
  toClass: ClassValue;
  signupClassSet: boolean;
}

export type SetClassOutcome = { ok: true; result: SetClassResult } | { ok: false; status: number | null; error: string };

export function setClassDoneLine(student: string, r: SetClassResult): string {
  if (!r.changed) return `No change: ${student} is already Class ${r.toClass}.`;
  return `Done: ${student} is now Class ${r.toClass}${r.signupClassSet ? " (sign-up class recorded too)" : ""}.`;
}

/** POST the change with the signed-in admin's ID token. Never throws. */
export async function postSetClass(
  body: { uid: string; studentClass: ClassValue; reason: string; correctSignupClass: boolean },
  getToken: () => Promise<string | null>,
): Promise<SetClassOutcome> {
  let token: string | null = null;
  try {
    token = await getToken();
  } catch {
    token = null;
  }
  if (!token) return { ok: false, status: null, error: "Not signed in as an admin." };
  try {
    const res = await fetch(SET_CLASS_API, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    let json: (Partial<SetClassResult> & { ok?: boolean; error?: string }) | null = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }
    if (res.ok && json && json.ok === true && (json.toClass === "10" || json.toClass === "12")) {
      return {
        ok: true,
        result: {
          uid: String(json.uid || body.uid),
          changed: json.changed === true,
          fromClass: json.fromClass === "10" || json.fromClass === "12" ? json.fromClass : null,
          toClass: json.toClass,
          signupClassSet: json.signupClassSet === true,
        },
      };
    }
    if (res.status === 401 || res.status === 403) return { ok: false, status: res.status, error: "Not authorised." };
    return { ok: false, status: res.status, error: (json && json.error) || "The class could not be set." };
  } catch {
    return { ok: false, status: null, error: "The class could not be set (network)." };
  }
}
