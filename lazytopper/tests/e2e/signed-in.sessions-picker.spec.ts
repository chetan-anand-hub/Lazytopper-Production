/**
 * SESSIONS-PICKER-1 — a SIGNED-IN student on the Practice hub, in a real browser, at 1280 px and at
 * 360 px: the raised green "Your sessions" button is visible and at least 44 px tall, it opens the
 * picker (Worksheets / Quick Practice / Important Questions), and each choice lands on that page
 * WITH its history panel already open (`?history=1`, consumed and stripped by the page):
 *   Worksheets          -> /practice/worksheets?subject=Maths&scope=full-subject -> "Your worksheets"
 *   Quick Practice      -> /practice/10/Maths                                    -> "Your sessions" (QP)
 *   Important Questions -> Quick Practice's list (it keeps no sessions of its own)
 * The page's own history control wears the same raised key there.
 *
 * Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts for how to run it);
 * the 360 px pass resizes that project's page. Nothing is graded and nothing is charged.
 */
import type { Page } from "@playwright/test";

import { trialPacksMine } from "./support/gradeWorksheet";
import { KNOWN_UNRECORDED_API } from "./support/paperJourney";
import { expect, routeApi, signInThroughLogin, test } from "./support/signedIn";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop-signed-in", "signed-in spec: e2e-desktop-signed-in project only");
});

const VIEWPORTS = [
  { name: "desktop 1280", width: 1280, height: 800 },
  { name: "mobile 360", width: 360, height: 740 },
] as const;

/** The hub, with Byte's first-visit "What do you want to do today?" overlay dismissed if it shows. */
async function openHub(page: Page) {
  await page.goto("/practice-hub");
  const focusOverlay = page.getByTestId("start-here-focus");
  if (await focusOverlay.waitFor({ state: "visible", timeout: 4_000 }).then(() => true, () => false)) {
    await page.keyboard.press("Escape");
    await expect(focusOverlay).toBeHidden();
  }
  const btn = page.getByTestId("hub-sessions-button");
  await expect(btn).toBeVisible({ timeout: 15_000 });
  return btn;
}

async function pick(page: Page, testId: string) {
  const btn = await openHub(page);
  const box = await btn.boundingBox();
  expect(box && box.height, "the hub's 'Your sessions' button is a >= 44 px tap target").toBeGreaterThanOrEqual(44);
  // the raised key: a gradient fill, not the old flat white control
  expect(await btn.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain("linear-gradient");
  await btn.click();
  const picker = page.getByRole("dialog", { name: "Your sessions" });
  await expect(picker).toBeVisible({ timeout: 15_000 });
  await expect(picker.getByTestId("sessions-pick-worksheet")).toBeVisible();
  await expect(picker.getByTestId("sessions-pick-quick-practice")).toBeVisible();
  await expect(picker.getByTestId("sessions-pick-important-questions")).toContainText("saved in Quick Practice");
  await picker.getByTestId(testId).click();
}

test("signed in: the hub's 'Your sessions' picker opens each page's history panel (1280 + 360)", async ({ page, student, net, pageErrors }) => {
  test.setTimeout(150_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });

  await test.step("sign in", async () => {
    await signInThroughLogin(page, student);
  });

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    await test.step(`${vp.name}: Worksheets -> 'Your worksheets' open`, async () => {
      await pick(page, "sessions-pick-worksheet");
      await expect(page).toHaveURL(/\/practice\/worksheets\?subject=Maths&scope=full-subject$/, { timeout: 15_000 });
      await expect(page.getByRole("dialog", { name: "Your worksheets" })).toBeVisible({ timeout: 15_000 });
      const own = page.getByTestId("ws-history-button");
      await expect(own).toHaveClass(/lt-sesbtn/);
    });

    await test.step(`${vp.name}: Quick Practice -> its 'Your sessions' panel open`, async () => {
      await pick(page, "sessions-pick-quick-practice");
      await expect(page).toHaveURL(/\/practice\/10\/Maths$/, { timeout: 15_000 });
      await expect(page.getByTestId("qp-history-panel")).toBeVisible({ timeout: 15_000 });
    });

    await test.step(`${vp.name}: Important Questions -> Quick Practice's panel`, async () => {
      await pick(page, "sessions-pick-important-questions");
      await expect(page).toHaveURL(/\/practice\/10\/Maths$/, { timeout: 15_000 });
      await expect(page.getByTestId("qp-history-panel")).toBeVisible({ timeout: 15_000 });
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("qp-history-panel")).toBeHidden();
      await expect(page.getByTestId("qp-history-button")).toHaveClass(/lt-sesbtn/);
    });

    await test.step(`${vp.name}: no horizontal overflow on the hub`, async () => {
      await openHub(page);
      const { sw, iw } = await page.evaluate(() => ({ sw: document.scrollingElement!.scrollWidth, iw: window.innerWidth }));
      expect(sw).toBeLessThanOrEqual(iw);
    });
  }

  const unexpected = [...new Set(net.unmockedApi)].filter((call) => !KNOWN_UNRECORDED_API.has(call));
  expect(unexpected, "an /api call this suite has not been told about").toEqual([]);
  expect(pageErrors.errors).toEqual([]);
});
