/**
 * SESSIONS-PICKER-1/-2 — a SIGNED-IN student, in a real browser.
 *
 * (1) The Practice hub at 1280 px and 360 px: the raised green "My results" button is visible and at
 *     least 44 px tall, it opens the picker (Worksheets / Quick Practice / Important Questions), and
 *     each choice lands on that page WITH its "My results" panel already open (`?history=1`):
 *       Worksheets          -> /practice/worksheets?subject=Maths&scope=full-subject
 *       Quick Practice      -> /practice/10/Maths
 *       Important Questions -> Quick Practice's list (it keeps no sessions of its own)
 *
 * (2) SESSIONS-PICKER-2 (owner, 9 Dec: "when i click your sessions button on mobile, the card doesnt
 *     open right there, i have to scroll down"). At 360 px, on EVERY surface with the button
 *     (Worksheet, Quick Practice, Full Mock, Answer Checker, Chapter Test) and on both `?history=1` deep links, the
 *     panel's heading AND its first row are inside the viewport right after the tap, with no scroll,
 *     and focus is on the "My results" heading. The cause was `position: fixed` inside the app's
 *     <main class="animate-float-up"> (an identity transform), which pinned the sheet to <main>.
 *
 * Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts for how to run it);
 * the 360 px passes resize that project's page. Nothing is graded and nothing is charged.
 */
import type { Locator, Page } from "@playwright/test";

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

/** Byte's first-visit overlays (the "What do you want to do today?" focus card, a page guide's "Got it"). */
async function dismissGuides(page: Page) {
  const focusOverlay = page.getByTestId("start-here-focus");
  if (await focusOverlay.waitFor({ state: "visible", timeout: 3_000 }).then(() => true, () => false)) {
    await page.keyboard.press("Escape");
    await expect(focusOverlay).toBeHidden();
  }
  const gotIt = page.getByRole("button", { name: "Got it" }).first();
  if (await gotIt.waitFor({ state: "visible", timeout: 2_000 }).then(() => true, () => false)) await gotIt.click();
}

async function openHub(page: Page) {
  await page.goto("/practice-hub");
  await dismissGuides(page);
  const btn = page.getByTestId("hub-sessions-button");
  await expect(btn).toBeVisible({ timeout: 15_000 });
  await expect(btn).toContainText("My results");
  return btn;
}

async function pick(page: Page, testId: string) {
  const btn = await openHub(page);
  const box = await btn.boundingBox();
  expect(box && box.height, "the hub's 'My results' button is a >= 44 px tap target").toBeGreaterThanOrEqual(44);
  expect(await btn.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain("linear-gradient");
  await btn.click();
  const picker = page.getByRole("dialog", { name: "My results" });
  await expect(picker).toBeVisible({ timeout: 15_000 });
  await expect(picker.getByTestId("sessions-pick-worksheet")).toBeVisible();
  await expect(picker.getByTestId("sessions-pick-quick-practice")).toBeVisible();
  await expect(picker.getByTestId("sessions-pick-important-questions")).toContainText("saved in Quick Practice");
  await picker.getByTestId(testId).click();
}

/** The element's box lies wholly inside the viewport (no scroll needed to see it). */
async function expectInViewport(el: Locator, what: string) {
  await expect(el).toBeVisible({ timeout: 15_000 });
  const r = await el.evaluate((n) => {
    const b = n.getBoundingClientRect();
    return { top: Math.round(b.top), bottom: Math.round(b.bottom), vh: window.innerHeight, sy: Math.round(window.scrollY) };
  });
  expect(r.top, `${what}: top ${r.top} must be >= 0 (viewport ${r.vh}, scrollY ${r.sy})`).toBeGreaterThanOrEqual(0);
  expect(r.bottom, `${what}: bottom ${r.bottom} must be <= the viewport height ${r.vh} (scrollY ${r.sy})`).toBeLessThanOrEqual(r.vh);
}

/** The opened panel: its "My results" heading has focus, and the heading + first row are on screen. */
async function expectPanelInView(page: Page, panelTestId: string, firstRow: Locator, what: string) {
  const panel = page.getByTestId(panelTestId);
  await expect(panel).toBeVisible({ timeout: 15_000 });
  const heading = panel.getByText("My results", { exact: true }).first();
  await expectInViewport(heading, `${what}: the "My results" heading`);
  await expect(heading).toBeFocused();
  await expectInViewport(firstRow, `${what}: the panel's first row`);
}

function rec(uid: string, id: string, surface: string, gradedAt: number, title: string) {
  return {
    id, worksheetId: id, surface, title, subject: "maths", topicKeys: ["real-numbers"], questionIds: ["q-1", "q-2"],
    marksAwarded: 5, marksTotal: 8, status: "graded",
    fourType: { conceptual: 1, calculation: 1, silly: 0, presentation: 1 }, sectionBreakdown: null, gradedAt,
    perQuestionRef: id, dedupKey: `${uid}::${id}`,
  };
}
/** One saved result per surface on this device, so every panel has a first row to look for. */
async function seedResults(page: Page, student: TestStudent) {
  const now = Date.now();
  const records = [
    rec(student.uid, "WS-M-REALNUMBERS-01", "worksheet", now - 1_000_000, "Real Numbers worksheet"),
    rec(student.uid, "QP-M-REAL-00000001", "quick-practice", now - 2_000_000, "Real Numbers · Practice set"),
    rec(student.uid, "FM-M-0001", "full-mock", now - 3_000_000, "Maths · Mock #1"),
    rec(student.uid, "CI-M-0001", "check-improve", now - 4_000_000, "Checked paper"),
    rec(student.uid, "CT-M-REAL-0001", "chapter-test", now - 5_000_000, "Real Numbers · Chapter Test"),
  ];
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [
    `lazytopper.user.${student.uid}.sessionRecords.v1`,
    JSON.stringify(records),
  ]);
}

test("signed in: the hub's 'My results' picker opens each page's panel (1280 + 360)", async ({ page, student, net, pageErrors }) => {
  test.setTimeout(150_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });

  await test.step("sign in", async () => {
    await signInThroughLogin(page, student);
  });

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    await test.step(`${vp.name}: Worksheets -> its 'My results' panel open`, async () => {
      await pick(page, "sessions-pick-worksheet");
      await expect(page).toHaveURL(/\/practice\/worksheets\?subject=Maths&scope=full-subject$/, { timeout: 15_000 });
      await expect(page.getByRole("dialog", { name: "My results · Worksheets" })).toBeVisible({ timeout: 15_000 });
      await expect(page.getByTestId("ws-history-button")).toHaveClass(/lt-sesbtn/);
    });

    await test.step(`${vp.name}: Quick Practice -> its 'My results' panel open`, async () => {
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

test("signed in, 360 px: every 'My results' panel opens in view - tap and ?history=1 (SESSIONS-PICKER-2)", async ({ page, student, net, pageErrors }) => {
  test.setTimeout(150_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  await signInThroughLogin(page, student);
  await seedResults(page, student);
  await page.setViewportSize({ width: 360, height: 740 });

  const SURFACES = [
    { name: "Worksheet", path: "/practice/worksheets?subject=Maths&scope=full-subject", button: "ws-history-button", panel: "ws-history-panel", row: "Real Numbers worksheet" },
    { name: "Quick Practice", path: "/practice/10/Maths", button: "qp-history-button", panel: "qp-history-panel", row: "Real Numbers · Practice set" },
    { name: "Full Mock", path: "/full-mock/10/Maths?paper=1", button: "fm-history-button", panel: "fm-history-panel", row: "Maths · Mock #1" },
    { name: "Answer Checker", path: "/check-improve", button: "ci-history-button", panel: "ci-history-panel", row: "Checked paper" },
    { name: "Chapter Test", path: "/chapter-test/10/Maths/real-numbers?series=1", button: "ct-history-button", panel: "ct-history-panel", row: "Real Numbers · Chapter Test" },
  ] as const;

  for (const s of SURFACES) {
    await test.step(`${s.name}: tap 'My results' -> the panel and its first row are on screen`, async () => {
      await page.goto(s.path);
      const btn = page.getByTestId(s.button);
      await expect(btn).toBeVisible({ timeout: 30_000 });
      await dismissGuides(page);
      await expect(btn).toContainText("My results");
      await btn.click();
      await expectPanelInView(page, s.panel, page.getByTestId(s.panel).getByText(s.row).first(), `${s.name} (tap)`);
      await page.keyboard.press("Escape");
      await expect(page.getByTestId(s.panel)).toBeHidden();
    });
  }

  for (const d of [
    { name: "Worksheet", path: "/practice/worksheets?subject=Maths&scope=full-subject&history=1", panel: "ws-history-panel", row: "Real Numbers worksheet" },
    { name: "Quick Practice", path: "/practice/10/Maths?history=1", panel: "qp-history-panel", row: "Real Numbers · Practice set" },
  ] as const) {
    await test.step(`${d.name}: ?history=1 -> the panel and its first row are on screen`, async () => {
      await page.goto(d.path);
      await expectPanelInView(page, d.panel, page.getByTestId(d.panel).getByText(d.row).first(), `${d.name} (?history=1)`);
    });
  }

  const unexpected = [...new Set(net.unmockedApi)].filter((call) => !KNOWN_UNRECORDED_API.has(call));
  expect(unexpected, "an /api call this suite has not been told about").toEqual([]);
  expect(pageErrors.errors).toEqual([]);
});
