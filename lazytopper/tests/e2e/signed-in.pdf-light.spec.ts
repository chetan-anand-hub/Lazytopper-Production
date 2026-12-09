/**
 * PDF-LIGHT-1 - the two live findings on trunk 790a9730 (owner's account, desktop Chrome 1280, Answer Checker -> My results ->
 * reopened paper CI-S-CHEM-03 -> "Download graded solution (PDF)"), in the REAL app, signed in:
 *   1. page 1's sheet printed as a narrow card (~60% of the page) - the Answer Checker page's grading-wait stylesheet styled the
 *      graded sheet's root class `.lt-gp` (max-width 520 px). Every page's ink must now span the page width, page 1 like the rest;
 *   2. the last page held only the sheet's closing padding and border line. The last page must carry text;
 * and the same download is a light file - PDF-TEXT-1: a real-text PDF (selectable text in embedded fonts, no page pictures; before it,
 * PDF-LIGHT-1's palette pages, not ~450 KB JPEGs). Then the same checks on Important Questions' opened
 * saved check (the other stored-result path into the same printer).
 * Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts for how to run it). Nothing is graded and nothing is
 * charged: the checked paper is seeded into this device's store.
 */
import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";

import { trialPacksMine } from "./support/gradeWorksheet";
import { KNOWN_UNRECORDED_API } from "./support/paperJourney";
import { readPdf, readPdfText } from "./support/pdfFile";
import { expect, routeApi, signInThroughLogin, test, type TestStudent } from "./support/signedIn";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop-signed-in", "signed-in spec: e2e-desktop-signed-in project only");
});

const LONG =
  "Write the balanced chemical equation for the reaction of zinc with dilute sulphuric acid, name the gas evolved, describe a test " +
  "for it, and state the type of reaction with a one-line reason. ";

/** A graded multi-question Answer Checker paper (the shape the page stores), long enough for three pages. */
function chemPaper(uid: string, gradedAt: number) {
  const results = Array.from({ length: 9 }, (_, i) => ({
    qNumber: i + 1,
    couldNotRead: false,
    totalMarks: 3,
    marksAwarded: i % 3,
    annotatedSteps: [1, 2, 3].map((k) => ({
      stepNumber: k,
      description: `Step ${k}`,
      studentWork: `Zn + H2SO4 -> ZnSO4 + H2 (line ${k} of question ${i + 1})`,
      status: k <= i % 3 ? "correct" : "incorrect",
      marksAwarded: k <= i % 3 ? 1 : 0,
      marksDeducted: k <= i % 3 ? 0 : 1,
      teacherAnnotation: k <= i % 3 ? "Correct." : "Write the state symbols and name the gas.",
      mistakeType: k <= i % 3 ? null : "presentation",
      correctedWorking: k <= i % 3 ? null : "Zn(s) + H2SO4(aq) -> ZnSO4(aq) + H2(g); hydrogen burns with a pop.",
    })),
    mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 3 - (i % 3) },
    marksLostByType: { conceptual: 0, calculation: 0, silly: 0, presentation: 3 - (i % 3), unattempted: 0, untyped: 0 },
    teacherNote: "State symbols and the gas test earn marks of their own.",
  }));
  const awarded = results.reduce((s, r) => s + r.marksAwarded, 0);
  const response = { ok: true, results, totalQuestions: 9, gradedCount: 9, pendingCount: 0, gradedMarksAwarded: awarded, gradedMarksTotal: 27, worksheetTotalMarks: 27 };
  const id = "CI-S-CHEM-03";
  const record = {
    id, worksheetId: id, surface: "check-improve", title: "Chemical Reactions · Answer Checker paper", subject: "science",
    topicKeys: ["chemical-reactions-and-equations"], questionIds: results.map((r) => `q-${r.qNumber}`),
    marksAwarded: awarded, marksTotal: 27, status: "graded",
    fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 27 - awarded }, sectionBreakdown: null, gradedAt,
    perQuestionRef: id, dedupKey: `${uid}::${id}`,
  };
  const payload = { ref: id, code: id, worksheetId: id, surface: "check-improve", gradedAt, response, questionTexts: results.map((r) => `Q${r.qNumber}. ${LONG}`) };
  return { record, payload };
}

async function seed(page: Page, student: TestStudent) {
  const { record, payload } = chemPaper(student.uid, Date.now() - 60_000);
  await page.evaluate(
    ([k1, v1, k2, v2]) => {
      localStorage.setItem(k1, v1);
      localStorage.setItem(k2, v2);
    },
    [
      `lazytopper.user.${student.uid}.sessionRecords.v1`,
      JSON.stringify([record]),
      `lazytopper.user.${student.uid}.sessionPerQuestion.v1`,
      JSON.stringify({ [payload.ref]: payload }),
    ],
  );
}

async function dismissGuides(page: Page) {
  const focusOverlay = page.getByTestId("start-here-focus");
  if (await focusOverlay.waitFor({ state: "visible", timeout: 3_000 }).then(() => true, () => false)) {
    await page.keyboard.press("Escape");
  }
  const gotIt = page.getByRole("button", { name: "Got it" }).first();
  if (await gotIt.waitFor({ state: "visible", timeout: 2_000 }).then(() => true, () => false)) await gotIt.click();
}

/** Download through `click`, then check the file: a real-text PDF (PDF-TEXT-1), its body text across the width on every full page
 *  (the right-aligned marks column sits at ~0.91 of the A4 width; the squeezed sheet stopped near 0.6), text on the last page. */
async function checkSheet(page: Page, click: () => Promise<void>, what: string) {
  const download = page.waitForEvent("download", { timeout: 120_000 });
  await click();
  const file = readFileSync((await (await download).path())!);
  const { pages, jpegs } = readPdf(file);
  expect(jpegs.filter((j) => j.width >= 1500 && j.height >= 1000), `${what}: no page pictures (a real-text PDF)`).toHaveLength(0);
  const text = await readPdfText(file);
  expect(text.fontPrograms, `${what}: embedded fonts`).toBeGreaterThan(0);
  expect(text.pages).toHaveLength(pages);
  const m = text.pages;
  console.log(`[pdf-light] ${what}: ${file.length} B, ${pages} pages; body text extent ${m.map((x) => `${x.left.toFixed(2)}-${x.right.toFixed(2)}`).join(" ")}; body text runs ${m.map((x) => x.bodyItems).join(" ")}`);
  for (const [i, x] of m.entries()) {
    if (x.bodyItems < 20) continue;
    expect(x.right, `${what}: page ${i + 1} text reaches across (was ~0.6 for page 1)`).toBeGreaterThan(0.85);
    expect(x.left, `${what}: page ${i + 1} starts at the margin`).toBeLessThan(0.15);
    expect(Math.abs(x.right - m[0].right), `${what}: page ${i + 1} vs page 1`).toBeLessThan(0.06);
  }
  expect(m[m.length - 1].bodyItems, `${what}: the last page carries text, not just the sheet's closing border`).toBeGreaterThanOrEqual(2);
  return pages;
}

test("signed in: the reopened Answer Checker paper's graded sheet fills every page and ends on real text (1280)", async ({ page, student, net, pageErrors }) => {
  test.setTimeout(240_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  await signInThroughLogin(page, student);
  await seed(page, student);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/check-improve");
  const btn = page.getByTestId("ci-history-button");
  await expect(btn).toBeVisible({ timeout: 30_000 });
  await dismissGuides(page);
  await btn.click();
  const panel = page.getByTestId("ci-history-panel");
  await expect(panel).toBeVisible({ timeout: 15_000 });
  await panel.getByRole("button", { name: /Chemical Reactions · Answer Checker paper/ }).click();
  const dl = page.getByRole("button", { name: /Download graded solution/ }).first();
  await expect(dl).toBeVisible({ timeout: 20_000 });
  // the grading-wait panel's stylesheet (the cause; its pulse keyframes under the old or the new class name) is on this page
  const waitCss = await page.evaluate(() =>
    Array.from(document.styleSheets).some((s) => {
      try {
        return Array.from(s.cssRules).some((r) => /lt-gp(rog)?-pulse/.test(r.cssText));
      } catch {
        return false;
      }
    }),
  );
  expect(waitCss, "the Answer Checker page's grading-wait stylesheet is loaded").toBe(true);
  const pages = await checkSheet(page, () => dl.click(), "Answer Checker reopened paper");
  expect(pages).toBeGreaterThanOrEqual(2);

  const unexpected = [...new Set(net.unmockedApi)].filter((call) => !KNOWN_UNRECORDED_API.has(call));
  expect(unexpected, "an /api call this suite has not been told about").toEqual([]);
  expect(pageErrors.errors).toEqual([]);
});

test("signed in: Important Questions' opened saved check prints a full-width sheet after the Answer Checker page was visited", async ({ page, student, net, pageErrors }) => {
  test.setTimeout(240_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  await signInThroughLogin(page, student);
  const now = Date.now();
  const steps = [1, 2, 3].map((k) => ({ stepNumber: k, description: `Step ${k}`, studentWork: `line ${k}`, status: k < 3 ? "correct" : "incorrect", marksAwarded: k < 3 ? 1 : 0, marksDeducted: k < 3 ? 0 : 1, teacherAnnotation: k < 3 ? "Correct" : "Give the reason", mistakeType: k < 3 ? null : "conceptual", correctedWorking: null }));
  const check = {
    id: "IQ-M-1A2B3C4D", questionId: "rn-hpq-101", questionText: "Prove that 3 + 2√5 is irrational.", subject: "maths", topic: "Real Numbers",
    marksAwarded: 2, marksTotal: 3, gradedAt: now - 50_000, attemptId: `${student.uid}::solution-checker::::rn-hpq-101::a:t:x`, v: 1,
    response: { ok: true, results: [{ qNumber: 1, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: 2, percentage: 67, annotatedSteps: steps, mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "Finish the contradiction." }], totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: 2, gradedMarksTotal: 3, worksheetTotalMarks: 3 },
  };
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [`lazytopper.user.${student.uid}.iqChecks.v1`, JSON.stringify([check])]);
  // the Answer Checker page first (its stylesheet stays loaded in this tab), then Important Questions in-app
  await page.goto("/check-improve");
  await expect(page.getByTestId("ci-history-button")).toBeVisible({ timeout: 30_000 });
  await page.evaluate(() => {
    window.history.pushState({}, "", "/highly-probable/10/Maths");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  const btn = page.getByTestId("iq-history-button");
  await expect(btn).toBeVisible({ timeout: 30_000 });
  await dismissGuides(page);
  await btn.click();
  const panel = page.getByTestId("iq-history-panel");
  await panel.getByTestId("iq-result-row").first().getByTestId("iq-result-open").click();
  const card = page.getByRole("dialog", { name: "Session scorecard" });
  await expect(card).toBeVisible({ timeout: 20_000 });
  await checkSheet(page, () => card.getByRole("button", { name: "Download graded solution (PDF)" }).click(), "Important Questions opened check");

  const unexpected = [...new Set(net.unmockedApi)].filter((call) => !KNOWN_UNRECORDED_API.has(call));
  expect(unexpected, "an /api call this suite has not been told about").toEqual([]);
  expect(pageErrors.errors).toEqual([]);
});
