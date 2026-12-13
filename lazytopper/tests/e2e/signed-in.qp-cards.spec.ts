/**
 * QP-CARDS-1 — a SIGNED-IN student on the Quick Practice preset chooser, in a real browser, at
 * 1280 px and 360 px.
 *
 * Owner, 9 Dec: "the cards are still not clickable". A card tap only SELECTED the preset (a small
 * tick) and "Start practising" sat below the fold, so nothing visible happened. Now:
 *   (1) a card tap STARTS that set: the chooser goes, the built set is a history entry (`built=1`),
 *       the ONE `practice_regenerate_click` event names that preset + the page's topic, and the
 *       Timer switch carries into the set (clock on with it, off without it);
 *   (2) a double tap starts ONCE (one history entry, one event);
 *   (3) "My weak areas", when the student's named weak concepts are all in ANOTHER chapter, is not
 *       a start: it shows its reason, a tap on it does nothing, and its own link opens that
 *       concept's set in its own chapter;
 *   (4) "My weak areas" with a concept IN this chapter starts that concept's exact set, once.
 *
 * The weak-areas data is REAL Me data: graded Quick Practice attempts on real bank ids, seeded into
 * the Firestore emulator (practiceInsights/<uid>/attempts), spread over the last month so the
 * subject rung passes Me's gate. Nothing is graded and nothing is charged.
 * Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts for how to run it).
 */
import type { Page } from "@playwright/test";

import { trialPacksMine } from "./support/gradeWorksheet";
import { expect, routeApi, seedDoc, signInThroughLogin, test, type TestStudent } from "./support/signedIn";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop-signed-in", "signed-in spec: e2e-desktop-signed-in project only");
});

const VIEWPORTS = [
  { name: "desktop 1280", width: 1280, height: 800 },
  { name: "mobile 360", width: 360, height: 740 },
] as const;

const CHOOSER = "/practice/10/Maths?topic=real-numbers&source=practice";
const TELEMETRY_KEY = "lazytopper.ux.telemetry.v1";

/** Real served bank ids: Real Numbers' "Fundamental Theorem of Arithmetic" rows, and
 *  Trigonometry's "Trigonometric Identities" rows (bankIdIndex.generated). */
const RN_FTA = ["RN-M02", "RN-M05", "RN-E02", "RN-E08", "RN-E12", "RN-E13", "RN-E17", "RN-M10"];
const TRIG_IDENTITIES = ["TG3-004", "TG3-013", "TG3-017", "TG3-020", "TG3-026", "TG3-036", "TG3-037", "TG3-040"];

/** Eight graded answers (1 of 3 marks each, the 2 lost marks a knowledge gap), four in each half of the last month. */
async function seedGradedAttempts(student: TestStudent, ids: string[], topicKey: string) {
  const now = Date.now();
  for (const [i, id] of ids.entries()) {
    const daysAgo = i < 4 ? 2 + i : 20 + i;
    await seedDoc(`practiceInsights/${student.uid}/attempts/qpc-${id}`, {
      id: `qpc-${id}`, questionId: id, topicKey, subject: "maths", difficulty: "medium", correct: false,
      marksScored: 1, marksAvailable: 3, mode: "graded", timestamp: now - daysAgo * 86_400_000,
      // MI-FIX-1 (owner rulings 13 Dec 2026): only KNOWLEDGE-GAP marks name a weak concept. A real
      // graded answer records its loss by type (GRADER-CORE-1 v2), as these 2 conceptual marks do.
      marksLostByType: { conceptual: 2, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0 },
      marksLostByTypeVersion: 1,
    });
  }
}

async function dismissGuides(page: Page) {
  const focusOverlay = page.getByTestId("start-here-focus");
  if (await focusOverlay.waitFor({ state: "visible", timeout: 3_000 }).then(() => true, () => false)) {
    await page.keyboard.press("Escape");
    await expect(focusOverlay).toBeHidden();
  }
  const gotIt = page.getByRole("button", { name: "Got it" }).first();
  if (await gotIt.waitFor({ state: "visible", timeout: 2_000 }).then(() => true, () => false)) await gotIt.click();
}

async function openChooser(page: Page) {
  await page.goto(CHOOSER);
  await dismissGuides(page);
  const entry = page.locator("section.qp-entry");
  await expect(entry).toBeVisible({ timeout: 30_000 });
  await page.evaluate((k) => localStorage.removeItem(k), TELEMETRY_KEY);
  return entry;
}

async function presetStarts(page: Page) {
  return page.evaluate((k) => {
    const all = JSON.parse(localStorage.getItem(k) || "[]") as Array<{ name: string; meta?: Record<string, unknown> }>;
    return all.filter((e) => e.name === "practice_regenerate_click" && e.meta?.action === "build_set");
  }, TELEMETRY_KEY);
}

const card = (page: Page, label: string) => page.locator("button.qp-preset").filter({ hasText: label });

test.describe("QP-CARDS-1 — a preset card tap starts that set", () => {
  for (const vp of VIEWPORTS) {
    test(`${vp.name}: tap starts the right preset; the Timer carries; a double tap starts once`, async ({ page, student }) => {
      test.setTimeout(180_000);
      await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
      await signInThroughLogin(page, student);
      await page.setViewportSize({ width: vp.width, height: vp.height });

      // (1) Timer ON, double tap "Quick drill" → ONE start of the quick preset, clock showing.
      const entry = await openChooser(page);
      const quick = card(page, "Quick drill");
      await expect(quick).toContainText("Start →");
      const timer = page.locator("button.qp-timer-toggle");
      await timer.click();
      await expect(timer).toHaveAttribute("aria-pressed", "true");
      const historyBefore = await page.evaluate(() => history.length);
      await quick.dblclick();
      await expect(entry).toBeHidden({ timeout: 15_000 });
      await expect(page).toHaveURL(/[?&]built=1(?:&|$)/);
      await expect(page.locator(".qp-run-clock")).toBeVisible({ timeout: 30_000 });
      expect(await page.evaluate(() => history.length), "one history entry for a double tap").toBe(historyBefore + 1);
      const starts = await presetStarts(page);
      expect(starts, "exactly one start event").toHaveLength(1);
      expect(starts[0].meta).toMatchObject({ preset: "quick", topic: "real-numbers", subject: "Maths", questionCount: 5 });

      // (2) Timer OFF (fresh visit), single tap "High-marks" → the high preset, no clock.
      const entry2 = await openChooser(page);
      await expect(page.locator("button.qp-timer-toggle")).toHaveAttribute("aria-pressed", "false");
      await card(page, "High-marks").click();
      await expect(entry2).toBeHidden({ timeout: 15_000 });
      await expect(page).toHaveURL(/[?&]built=1(?:&|$)/);
      const starts2 = await presetStarts(page);
      expect(starts2).toHaveLength(1);
      expect(starts2[0].meta).toMatchObject({ preset: "high", topic: "real-numbers", questionCount: 4 });
      await page.waitForTimeout(1_500);
      await expect(page.locator(".qp-run-clock")).toHaveCount(0);

      // Back returns to the chooser (the built set was a real history entry).
      await page.goBack();
      await expect(page.locator("section.qp-entry")).toBeVisible({ timeout: 15_000 });
    });
  }
});

test.describe("QP-CARDS-1 — 'My weak areas'", () => {
  test("weak concepts only in ANOTHER chapter: a visible reason, no start, and a link to that chapter's set", async ({ page, student }) => {
    test.setTimeout(180_000);
    await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
    await seedGradedAttempts(student, TRIG_IDENTITIES, "trigonometry");
    await signInThroughLogin(page, student);
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const entry = await openChooser(page);
      const weak = page.getByTestId("qp-weak-elsewhere");
      await expect(weak, `${vp.name}: the card names why it cannot start here`).toBeVisible({ timeout: 30_000 });
      await expect(weak).toContainText("Not in this chapter yet");
      await expect(page.getByTestId("qp-weak-reason")).toContainText("it is in Trigonometry, not this chapter.");
      expect(await weak.evaluate((el) => el.tagName)).toBe("DIV");
      // No link look on the card's own text.
      const deco = await page.getByTestId("qp-weak-reason").evaluate((el) => getComputedStyle(el).textDecorationLine);
      expect(deco).toBe("none");
      const url = page.url();
      await weak.locator(".qp-p-name").click();
      await page.waitForTimeout(1_000);
      expect(page.url(), `${vp.name}: a tap on the card itself does not start anything`).toBe(url);
      await expect(entry).toBeVisible();
      expect(await presetStarts(page)).toHaveLength(0);
    }
    const sw = page.getByTestId("qp-weak-switch");
    await expect(sw).toHaveText("Practise it in Trigonometry →");
    await sw.click();
    await expect(page).toHaveURL(/[?&]topic=trigonometry(?:&|$)/, { timeout: 20_000 });
    await expect(page).toHaveURL(/[?&]focus=Trig/);
  });

  test("a weak concept IN this chapter: the card starts that concept's exact set, once", async ({ page, student }) => {
    test.setTimeout(180_000);
    await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
    await seedGradedAttempts(student, RN_FTA, "real-numbers");
    await signInThroughLogin(page, student);
    await page.setViewportSize({ width: 360, height: 740 });
    await openChooser(page);
    const live = page.getByTestId("qp-weak-live");
    await expect(live).toBeVisible({ timeout: 30_000 });
    await expect(live).toContainText("A set on Fundamental Theorem of Arithmetic");
    await expect(live).toContainText("Start →");
    expect(await live.locator(".qp-p-desc").evaluate((el) => getComputedStyle(el.parentElement!).textDecorationLine)).toBe("none");
    const historyBefore = await page.evaluate(() => history.length);
    await live.dblclick();
    await expect(page).toHaveURL(/[?&]focus=Fundamental\+Theorem\+of\+Arithmetic(?:&|$)/, { timeout: 20_000 });
    await expect(page).toHaveURL(/[?&]topic=real-numbers(?:&|$)/);
    await expect(page.locator("section.qp-entry")).toBeHidden({ timeout: 15_000 });
    await page.waitForTimeout(1_500);
    expect(await page.evaluate(() => history.length), "one navigation for a double tap").toBe(historyBefore + 1);
  });
});
