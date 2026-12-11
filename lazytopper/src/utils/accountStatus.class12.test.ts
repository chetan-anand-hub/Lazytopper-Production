/**
 * C12 review: deriveAccountStatus is neutral on Class 12 paths ONLY. Every other path returns exactly what it returned
 * before the change: the function below is the pre-change body, copied VERBATIM from trunk 610d85c
 * (`git show 610d85c:lazytopper/src/utils/accountStatus.ts`), and the table drives every combination through both.
 */
import { afterEach, describe, expect, it } from "vitest";

import { CLASS12_NEUTRAL_STATUS, deriveAccountStatus, paidAccessLabel, type AccountStatusInput, type AccountStatusView } from "./accountStatus";

// ---- pre-change body (verbatim) ----
function legacyDeriveAccountStatus({
  tier,
  isTrialActive,
  isTrialExpired,
  daysLeftInTrial,
  plan,
  passEnd,
}: AccountStatusInput): AccountStatusView {
  if (tier === "premium") {
    return {
      label: paidAccessLabel(plan, passEnd),
      detail: "Full access is active on this account.",
      color: "hsl(152, 55%, 28%)",
      bg: "hsla(152,55%,45%,0.12)",
      border: "hsla(152,55%,45%,0.25)",
      isActionable: false,
    };
  }

  if (isTrialActive) {
    const urgent = daysLeftInTrial <= 2;
    return {
      label:
        daysLeftInTrial <= 1
          ? "Trial ends today"
          : `Trial active - ${daysLeftInTrial} days left`,
      detail: "Your 3-day trial is tied to this account.",
      color: urgent ? "hsl(32, 95%, 38%)" : "hsl(152, 55%, 30%)",
      bg: urgent ? "hsla(32,95%,50%,0.12)" : "hsla(152,55%,45%,0.12)",
      border: urgent ? "hsla(32,95%,50%,0.28)" : "hsla(152,55%,45%,0.25)",
      isActionable: false,
    };
  }

  if (isTrialExpired) {
    return {
      label: "Trial ended - Choose plan",
      detail: "Choose a plan to keep using the full tools.",
      color: "hsl(0, 72%, 45%)",
      bg: "hsla(0,72%,50%,0.10)",
      border: "hsla(0,72%,50%,0.22)",
      isActionable: true,
    };
  }

  return {
    label: "Free account",
    detail: "No active trial is recorded for this account.",
    color: "hsl(220, 15%, 45%)",
    bg: "hsl(215, 28%, 95%)",
    border: "hsl(215, 25%, 90%)",
    isActionable: false,
  };
}

// ---- end of pre-change body ----

const TIERS = ["free", "trial", "premium"] as const;
const PLANS = [undefined, null, "none", "trial_7day", "premium_monthly", "premium_yearly", "pass_month", "pass_till_boards", "pass_extension"] as const;
const PASS_ENDS = [undefined, null, "2026-11-30T00:00:00.000Z", "not-a-date"] as const;
const DAYS = [0, 1, 2, 3, 7];
const ALL: AccountStatusInput[] = [];
for (const tier of TIERS)
  for (const isTrialActive of [false, true])
    for (const isTrialExpired of [false, true])
      for (const daysLeftInTrial of DAYS)
        for (const plan of PLANS)
          for (const passEnd of PASS_ENDS) ALL.push({ tier, isTrialActive, isTrialExpired, daysLeftInTrial, plan, passEnd } as AccountStatusInput);

const at = (path: string) => window.history.replaceState(null, "", path);
afterEach(() => at("/"));

describe("C12 review · deriveAccountStatus on Class 10 paths is unchanged", () => {
  it.each(["/", "/browse", "/exam-trends", "/me", "/pricing", "/class-120", "/class-12x", "/x/class-12"])("%s: every combination equals the pre-change output", (path) => {
    at(path);
    expect(ALL.length).toBe(TIERS.length * 2 * 2 * DAYS.length * PLANS.length * PASS_ENDS.length);
    for (const input of ALL) expect(deriveAccountStatus(input), JSON.stringify(input)).toEqual(legacyDeriveAccountStatus(input));
  });

  it("covers every Class 10 status (the table is not vacuous)", () => {
    at("/exam-trends");
    const labels = new Set(ALL.map((i) => deriveAccountStatus(i).label));
    for (const l of ["Board Pass", "Full access", "Trial ends today", "Trial active - 7 days left", "Trial ended - Choose plan", "Free account"]) {
      expect(labels.has(l), l).toBe(true);
    }
    expect(ALL.some((i) => deriveAccountStatus(i).isActionable)).toBe(true);
  });
});

describe("C12 review · deriveAccountStatus on Class 12 paths is neutral", () => {
  it.each(["/class-12", "/class-12/maths", "/class-12/maths/standard/exam-trends"])("%s: one neutral status, no plan / trial / price words", (path) => {
    at(path);
    for (const input of ALL) expect(deriveAccountStatus(input)).toEqual(CLASS12_NEUTRAL_STATUS);
    const v: AccountStatusView = CLASS12_NEUTRAL_STATUS;
    expect(`${v.label} ${v.detail}`).not.toMatch(/trial|plan|pass|premium|price|₹|access|choose/i);
    expect(v.isActionable).toBe(false);
  });
});
