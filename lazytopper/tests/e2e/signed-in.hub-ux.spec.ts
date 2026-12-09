/**
 * HUB-UX-1 — a SIGNED-IN student on the Practice hub, in a real browser at 1280 and 360 px:
 *   - step 1 opens on the subject and chapter of the student's newest saved session (seeded here as
 *     one Science · Electricity chapter-test record on this device), so the cards are ready at once;
 *   - the Quick Practice card carries no "My results" link of its own (the page-level button does);
 *   - the locked mistake-focus switch says why, in words that match its rule (no mistakes logged).
 * Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts for how to run it).
 * Nothing is graded and nothing is charged.
 */
import type { Page } from "@playwright/test";

import { trialPacksMine } from "./support/gradeWorksheet";
import { KNOWN_UNRECORDED_API } from "./support/paperJourney";
import { expect, routeApi, signInThroughLogin, test, type TestStudent } from "./support/signedIn";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop-signed-in", "signed-in spec: e2e-desktop-signed-in project only");
});

const VIEWPORTS = [
  { name: "desktop 1280", width: 1280, height: 800 },
  { name: "mobile 360", width: 360, height: 740 },
] as const;

async function dismissGuides(page: Page) {
  const focusOverlay = page.getByTestId("start-here-focus");
  if (await focusOverlay.waitFor({ state: "visible", timeout: 3_000 }).then(() => true, () => false)) {
    await page.keyboard.press("Escape");
    await expect(focusOverlay).toBeHidden();
  }
  const gotIt = page.getByRole("button", { name: "Got it" }).first();
  if (await gotIt.waitFor({ state: "visible", timeout: 2_000 }).then(() => true, () => false)) await gotIt.click();
}

async function seedLastSession(page: Page, student: TestStudent) {
  const record = {
    id: "CT-S-ELEC-0001", worksheetId: "CT-S-ELEC-0001", surface: "chapter-test", title: "Electricity · Chapter Test",
    subject: "science", topicKeys: ["electricity"], questionIds: ["q-1", "q-2"], marksAwarded: 6, marksTotal: 10,
    status: "graded", fourType: { conceptual: 1, calculation: 0, silly: 1, presentation: 0 }, sectionBreakdown: null,
    gradedAt: Date.now() - 60_000, perQuestionRef: "CT-S-ELEC-0001", dedupKey: `${student.uid}::CT-S-ELEC-0001`,
  };
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [
    `lazytopper.user.${student.uid}.sessionRecords.v1`,
    JSON.stringify([record]),
  ]);
}

test("signed in: step 1 opens on the last practised subject + chapter; no in-card 'My results' (1280 + 360)", async ({ page, student, net, pageErrors }) => {
  test.setTimeout(150_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  await signInThroughLogin(page, student);
  await seedLastSession(page, student);

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await test.step(`${vp.name}: Science · Electricity pre-selected, the cards ready`, async () => {
      await page.goto("/practice-hub");
      await dismissGuides(page);
      const trigger = page.getByTestId("hub-topic-trigger");
      await expect(trigger).toHaveText(/Electricity/, { timeout: 20_000 });
      const scopeCard = page.getByLabel("What to work on");
      const science = scopeCard.getByRole("button", { name: "Science", exact: true });
      expect(await science.evaluate((el) => getComputedStyle(el).color)).toBe("rgb(255, 255, 255)"); // the active pill
      const qp = page.getByTestId("hub-mode-cta-quick");
      await expect(qp).toHaveText(/Start quick practice/);

      // One "My results" on the hub: the page-level button, none inside the Quick Practice card.
      await expect(page.getByTestId("hub-sessions-button")).toBeVisible();
      await expect(page.locator('.lt-mode-card[data-mode="quick"]')).not.toContainText("My results");
      await expect(page.getByTestId("hub-qp-history-link")).toHaveCount(0);

      // No mistakes logged for this new account: locked, with the reason on the card.
      const reason = page.getByTestId("hub-switch-mistake-mini-reason");
      await expect(reason).toHaveText("Unlocks after a graded mistake (last 7 days)", { timeout: 15_000 });

      const card = page.locator('.lt-mode-card[data-mode="quick"]');
      await card.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center" }));
      await qp.click();
      await expect(page).toHaveURL(/\/practice\/10\/Science\?topic=electricity&/, { timeout: 15_000 });
    });
  }

  const unexpected = [...new Set(net.unmockedApi)].filter((call) => !KNOWN_UNRECORDED_API.has(call));
  expect(unexpected, "an /api call this suite has not been told about").toEqual([]);
  expect(pageErrors.errors).toEqual([]);
});
