/**
 * IQ-RESULTS-2 — Important Questions "My results", a SIGNED-IN student, in a real browser, 1280 and 360 px.
 *
 *   - the per-chapter summary on top (built only from the saved checks seeded below): one card per
 *     chapter, marks with a bar, "Most marks lost to …" only where the saved grade carries the marks
 *     split; tapping a card filters the list (aria-pressed), "All chapters" resets;
 *   - a saved row opens the Answer Checker's STORED scorecard (the real ResultsScorecard);
 *   - "Download graded sheet" (on the row, and on the opened card) saves a real PDF with ink on every page,
 *     under its proper name (IQ-RESULTS-3: download.suggestedFilename()), with an Important Questions header;
 *   - IQ-RESULTS-3: the opened card shows the step-by-step result and a student-facing line, never the id.
 *
 * Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts for how to run it).
 * Nothing is graded and nothing is charged: the checks are seeded into this device's store.
 * Set IQ2_SHOTS=<dir> to also write the summary screenshots there (the PR's evidence).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

import { trialPacksMine } from "./support/gradeWorksheet";
import { KNOWN_UNRECORDED_API } from "./support/paperJourney";
import { readPdf } from "./support/pdfFile";
import { expect, routeApi, signInThroughLogin, test, type TestStudent } from "./support/signedIn";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop-signed-in", "signed-in spec: e2e-desktop-signed-in project only");
});

const VIEWPORTS = [
  { name: "desktop-1280", width: 1280, height: 800 },
  { name: "mobile-360", width: 360, height: 740 },
] as const;

const RN_Q = "Prove that 3 + 2√5 is irrational.";
const RN_Q2 = "Find the HCF of 96 and 404 by prime factorisation.";
const PL_Q = "Find the zeroes of x² − 3x + 2 and verify the relationship with the coefficients.";

type Lost = Partial<Record<"conceptual" | "calculation" | "silly" | "presentation" | "unattempted" | "untyped", number>>;
/** A graded one-question check in the shape the page saves (the Answer Checker single response). */
function iqCheck(uid: string, id: string, questionId: string, questionText: string, topic: string, awarded: number, total: number, gradedAt: number, lost?: Lost) {
  // The CheckSolutionAnnotatedStep shape the grader returns (ai/aiClient.ts).
  const steps = Array.from({ length: total }, (_, i) => ({
    stepNumber: i + 1,
    description: i < awarded ? `Step ${i + 1} written correctly` : `Step ${i + 1} incomplete`,
    studentWork: i < awarded ? `working line ${i + 1}` : `unfinished line ${i + 1}`,
    status: i < awarded ? "correct" : "incorrect",
    marksAwarded: i < awarded ? 1 : 0,
    marksDeducted: i < awarded ? 0 : 1,
    teacherAnnotation: i < awarded ? "Correct" : "Write the reason in full",
    mistakeType: i < awarded ? null : "presentation",
    correctedWorking: null,
  }));
  const result = {
    qNumber: 1, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: Math.round((awarded / total) * 100),
    annotatedSteps: steps,
    mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: total - awarded },
    teacherNote: "Finish every step with its reason.",
    ...(lost ? { marksLostByType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0, ...lost } } : {}),
  };
  return {
    id, questionId, questionText, subject: "maths", topic, marksAwarded: awarded, marksTotal: total, gradedAt,
    attemptId: `${uid}::solution-checker::::${questionId}::a:t:${id}`, v: 1,
    response: { ok: true, results: [result], totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: awarded, gradedMarksTotal: total, worksheetTotalMarks: total },
  };
}

async function seed(page: Page, student: TestStudent) {
  const now = Date.now();
  const checks = [
    iqCheck(student.uid, "IQ-M-1A2B3C4D", "rn-hpq-101", RN_Q, "Real Numbers", 2, 3, now - 100_000, { presentation: 1 }),
    iqCheck(student.uid, "IQ-M-2B3C4D5E", "rn-hpq-102", RN_Q2, "Real Numbers", 1, 3, now - 200_000, { presentation: 1, calculation: 1 }),
    iqCheck(student.uid, "IQ-M-3C4D5E6F", "pl-hpq-101", PL_Q, "Polynomials", 3, 5, now - 50_000),
  ];
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [`lazytopper.user.${student.uid}.iqChecks.v1`, JSON.stringify(checks)]);
}

/** Byte's first-visit overlays (the focus card, a page guide's "Got it"). */
async function dismissGuides(page: Page) {
  const focusOverlay = page.getByTestId("start-here-focus");
  if (await focusOverlay.waitFor({ state: "visible", timeout: 3_000 }).then(() => true, () => false)) {
    await page.keyboard.press("Escape");
    await expect(focusOverlay).toBeHidden();
  }
  const gotIt = page.getByRole("button", { name: "Got it" }).first();
  if (await gotIt.waitFor({ state: "visible", timeout: 2_000 }).then(() => true, () => false)) await gotIt.click();
}

/** Decode a page image (a JPEG, or a PDF-LIGHT-1 palette page as PNG) in the page; the share of sampled pixels that are not white. */
const inkShare = (page: Page, b64: string, mime = "image/jpeg") =>
  page.evaluate(async ([data, type]) => {
    const img = new Image();
    img.src = `data:${type};base64,${data}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let ink = 0;
    let n = 0;
    for (let k = 0; k < d.length; k += 4 * 11) {
      n += 1;
      if (d[k] < 235 || d[k + 1] < 235 || d[k + 2] < 235) ink += 1;
    }
    return ink / n;
  }, [b64, mime] as const);

async function expectRealPdf(page: Page, click: () => Promise<void>, what: string, filename: string) {
  const download = page.waitForEvent("download", { timeout: 120_000 });
  await click();
  const dl = await download;
  // IQ-RESULTS-3 - the name Chrome is handed for the saved file (the <a download> attribute).
  expect(dl.suggestedFilename(), `${what}: the file name`).toBe(filename);
  const file = readFileSync((await dl.path())!);
  expect(file.subarray(0, 5).toString("latin1"), `${what}: a PDF`).toBe("%PDF-");
  const { pages, jpegs } = readPdf(file);
  const bodies = jpegs.filter((j) => j.width >= 1000);
  expect(pages, `${what}: at least one page`).toBeGreaterThan(0);
  expect(bodies).toHaveLength(pages);
  for (const [i, b] of bodies.entries()) expect(await inkShare(page, b.b64, b.mime), `${what}: page ${i + 1} has ink`).toBeGreaterThan(0.002);
  // IQ-RESULTS-3 - the sheet's header is part of the page image (the print doc, unit-tested in
  // CheckImproveGradedPrintDoc.header.test.tsx); keep page 1 as evidence when IQ2_SHOTS is set.
  const shots = process.env.IQ2_SHOTS;
  if (shots && bodies[0]) writeFileSync(join(shots, `${filename.replace(/\.pdf$/, "")}-p1.jpg`), Buffer.from(bodies[0].b64, "base64"));
  return pages;
}

test("signed in: Important Questions 'My results' - chapter summary, the stored scorecard, the graded sheet (1280 + 360)", async ({ page, student, net, pageErrors }, testInfo) => {
  test.setTimeout(300_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  await signInThroughLogin(page, student);
  await seed(page, student);
  const shots = process.env.IQ2_SHOTS;
  if (shots) mkdirSync(shots, { recursive: true });

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/highly-probable/10/Maths");
    const btn = page.getByTestId("iq-history-button");
    await expect(btn).toBeVisible({ timeout: 30_000 });
    await dismissGuides(page);
    await expect(btn).toContainText("My results · 3");
    await btn.click();
    const panel = page.getByTestId("iq-history-panel");
    await expect(panel).toBeVisible({ timeout: 15_000 });

    await test.step(`${vp.name}: the chapter summary, from the saved checks only`, async () => {
      const summary = panel.getByTestId("iq-chapter-summary");
      await expect(summary).toBeVisible();
      const cards = summary.getByTestId("iq-chapter-card");
      await expect(cards).toHaveCount(2);
      // Newest-active first: Polynomials (checked last), then Real Numbers.
      await expect(cards.nth(0)).toContainText("Polynomials");
      await expect(cards.nth(0)).toContainText("1 question checked");
      await expect(cards.nth(0)).toContainText("3/5");
      await expect(cards.nth(0).getByTestId("iq-chapter-loss")).toHaveCount(0); // no marks split saved -> no type line
      await expect(cards.nth(1)).toContainText("Real Numbers");
      await expect(cards.nth(1)).toContainText("2 questions checked");
      await expect(cards.nth(1)).toContainText("3/6");
      await expect(cards.nth(1).getByTestId("iq-chapter-loss")).toHaveText("Most marks lost to Presentation");
      for (const i of [0, 1]) {
        const box = await cards.nth(i).boundingBox();
        expect(box && box.height, "a chapter card is a >= 44 px tap target").toBeGreaterThanOrEqual(44);
      }
      const all = summary.getByTestId("iq-chapter-all");
      const allBox = await all.boundingBox();
      expect(allBox && allBox.height, "'All chapters' is a >= 44 px tap target").toBeGreaterThanOrEqual(44);
      if (vp.width <= 360) {
        // The cards stack on a phone.
        const a = await cards.nth(0).boundingBox();
        const b = await cards.nth(1).boundingBox();
        expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1);
      }
      const { sw, iw } = await page.evaluate(() => ({ sw: document.scrollingElement!.scrollWidth, iw: window.innerWidth }));
      expect(sw, "no horizontal overflow").toBeLessThanOrEqual(iw);
      const png = await panel.locator(".lt-iqr__panel").screenshot();
      await testInfo.attach(`iq-summary-${vp.name}`, { body: png, contentType: "image/png" });
      if (shots) await panel.locator(".lt-iqr__panel").screenshot({ path: join(shots, `iq-summary-${vp.name}.png`) });
    });

    await test.step(`${vp.name}: tap a chapter -> the list shows that chapter; 'All chapters' resets`, async () => {
      const cards = panel.getByTestId("iq-chapter-card");
      const all = panel.getByTestId("iq-chapter-all");
      await expect(panel.getByTestId("iq-result-row")).toHaveCount(3);
      await expect(all).toHaveAttribute("aria-pressed", "true");
      await cards.nth(1).click();
      await expect(cards.nth(1)).toHaveAttribute("aria-pressed", "true");
      await expect(all).toHaveAttribute("aria-pressed", "false");
      await expect(panel.getByTestId("iq-result-row")).toHaveCount(2);
      await expect(panel.getByTestId("iq-result-row").filter({ hasText: "Polynomials" })).toHaveCount(0);
      if (shots) await panel.locator(".lt-iqr__panel").screenshot({ path: join(shots, `iq-summary-filtered-${vp.name}.png`) });
      await all.click();
      await expect(panel.getByTestId("iq-result-row")).toHaveCount(3);
      await expect(cards.nth(1)).toHaveAttribute("aria-pressed", "false");
    });

    await test.step(`${vp.name}: a saved row opens the Answer Checker's stored scorecard`, async () => {
      const row = panel.getByTestId("iq-result-row").filter({ hasText: RN_Q });
      await row.getByTestId("iq-result-open").click();
      const card = page.getByRole("dialog", { name: "Session scorecard" });
      await expect(card).toBeVisible({ timeout: 20_000 });
      await expect(card).toContainText(RN_Q);
      // IQ-RESULTS-3 - the student-facing line, never the internal id.
      await expect(card).toContainText("Real Numbers · Important question · 3 marks · graded");
      await expect(card).not.toContainText("IQ-M-1A2B3C4D");
      // IQ-RESULTS-3 - the step-by-step result on screen: steps with their marks, the examiner note.
      const sheet = card.getByText("Your graded answers");
      await sheet.scrollIntoViewIfNeeded();
      await expect(sheet).toBeVisible();
      await expect(card).toContainText("Your working, step by step");
      await expect(card).toContainText("Step 1 written correctly");
      await expect(card).toContainText("Step 3 incomplete");
      await expect(card).toContainText("Write the reason in full");
      await expect(card).toContainText("Finish every step with its reason.");
      if (shots) await page.screenshot({ path: join(shots, `iq-scorecard-steps-${vp.name}.png`) });
      await testInfo.attach(`iq-scorecard-steps-${vp.name}`, { body: await page.screenshot(), contentType: "image/png" });
      await card.getByText(RN_Q).first().scrollIntoViewIfNeeded();
      const { sw, iw } = await page.evaluate(() => ({ sw: document.scrollingElement!.scrollWidth, iw: window.innerWidth }));
      expect(sw, "no horizontal overflow with the card open").toBeLessThanOrEqual(iw);
      if (shots) await page.screenshot({ path: join(shots, `iq-scorecard-${vp.name}.png`) });
      await testInfo.attach(`iq-scorecard-${vp.name}`, { body: await page.screenshot(), contentType: "image/png" });

      const pages = await expectRealPdf(
        page,
        () => card.getByRole("button", { name: "Download graded solution (PDF)" }).click(),
        `${vp.name} scorecard download`,
        "lazytopper-real-numbers-important-question-graded.pdf",
      );
      console.log(`[iq-results-2] ${vp.name}: scorecard graded sheet ${pages} page(s)`);
      await page.keyboard.press("Escape");
      await expect(card).toBeHidden();
      await expect(panel).toBeVisible();
    });

    await test.step(`${vp.name}: 'Download graded sheet' on the row saves a real PDF`, async () => {
      const row = panel.getByTestId("iq-result-row").filter({ hasText: PL_Q });
      const dlBtn = row.getByTestId("iq-result-download");
      await expect(dlBtn).toHaveText("Download graded sheet");
      const pages = await expectRealPdf(page, () => dlBtn.click(), `${vp.name} row download`, "lazytopper-polynomials-important-question-graded.pdf");
      console.log(`[iq-results-2] ${vp.name}: row graded sheet ${pages} page(s)`);
      await expect(dlBtn).toHaveText("Download graded sheet");
      await expect(dlBtn).toBeEnabled();
    });

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  }

  const unexpected = [...new Set(net.unmockedApi)].filter((call) => !KNOWN_UNRECORDED_API.has(call));
  expect(unexpected, "an /api call this suite has not been told about").toEqual([]);
  expect(pageErrors.errors).toEqual([]);
});
