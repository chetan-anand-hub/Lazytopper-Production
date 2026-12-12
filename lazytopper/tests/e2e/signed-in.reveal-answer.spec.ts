/**
 * REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer", in a real browser at 1280 and 360.
 *
 * A signed-in trial student sits Real Numbers · Paper 1 (CT-M01, the Test Series free test), uploads ONE photo, and the recorded
 * grade reply leaves Q14 and Q15 NOT FOUND on the pages (counted "Not attempted · 0", still re-uploadable) and Q13 unreadable.
 * R2 (SCORECARD-HONEST-1): the scorecard offers the reveal ONLY on the unreadable Q13; Q14/Q15 (not found = Not attempted · 0) get none.
 * The student taps Q13's, sees the confirm ("You won't be able to upload an answer for this question afterwards."), cancels once,
 * then confirms: the page tells the server FIRST (POST /api/reveal-answer, recorded here), then Q13 shows "Not attempted · 0 / N marks"
 * with its model answer and its button is gone.
 *
 * Persisted: after a RELOAD the result re-opened from "My results" (read back from the Firestore emulator — the session record and
 * its per-question payload) still shows Q13 revealed; no reveal button remains on Q13, Q14 or Q15.
 *
 * MISSING-PAGE-1 (owner rulings A, 10 Dec 2026 — "Upload all pages again" is retired): once Q13 is revealed the box lists Q14 + Q15
 * (not found); its one button uploads ONE page and ONLY Q14 + Q15 are sent and merged into the same paper; Q13 stays revealed —
 * never sent, never marked, its answer still shown.
 *
 * No model is called; nothing is charged. Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts).
 */
import type { Page, Request } from "@playwright/test";
import { trialPacksMine } from "./support/gradeWorksheet";
import { ANSWER_PHOTO, submitPaper, uploadAndGrade } from "./support/paperJourney";
import { expect, routeApi, signInThroughLogin, test } from "./support/signedIn";

const NOT_FOUND_NOTE = "We couldn't find your answer to this question on the uploaded pages, so it has not been marked.";
const REVEALED_NOTE = "Not attempted · 0 — you chose to see the answer, so this question is not marked.";
const zeroLoss = () => ({ conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0 });

interface SentQ { qNumber: number; marks: number; questionText: string }

function fullRow(q: SentQ) {
  return {
    qNumber: q.qNumber, couldNotRead: false, ok: true, totalMarks: q.marks, marksAwarded: q.marks, percentage: 100,
    annotatedSteps: [{ stepNumber: 1, description: "Answer", studentWork: "worked answer", status: "correct", marksAwarded: q.marks, marksDeducted: 0, teacherAnnotation: "Correct.", marksAvailable: q.marks, mistakeType: null, correctedWorking: null }],
    mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, departure: 0 },
    marksLostByType: zeroLoss(), teacherNote: "Complete and well presented.",
    answerMismatch: null, departureKind: null, rubric: null, objectiveResolved: null, notGraded: null,
  };
}
const pendingRow = (q: SentQ, note: string) => ({ qNumber: q.qNumber, couldNotRead: true, totalMarks: q.marks, note });
const revealedRow = (q: SentQ) => ({
  qNumber: q.qNumber, couldNotRead: false, ok: true, totalMarks: q.marks, marksAwarded: 0, percentage: 0, annotatedSteps: [],
  mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, departure: 0 }, teacherNote: REVEALED_NOTE,
  questionDepartureError: false, revealedAnswer: true, marksLostByType: { ...zeroLoss(), unattempted: q.marks },
  answerMismatch: null, departureKind: null, rubric: null, notGraded: null,
});

function body(worksheetId: string, results: Array<Record<string, unknown>>) {
  const graded = results.filter((r) => r.couldNotRead !== true);
  const half = (n: number) => Math.round(n * 2) / 2;
  return {
    ok: true, worksheetId, results, totalQuestions: results.length, gradedCount: graded.length, pendingCount: results.length - graded.length,
    gradedMarksAwarded: half(graded.reduce((s, r) => s + Number(r.marksAwarded || 0), 0)),
    gradedMarksTotal: half(graded.reduce((s, r) => s + Number(r.totalMarks || 0), 0)),
    worksheetTotalMarks: half(results.reduce((s, r) => s + Number(r.totalMarks || 0), 0)),
    summary: "", provider: "recorded", model: "recorded",
  };
}

/** The grade route: the first paper grade leaves Q13 unreadable and Q14/Q15 not found; a later one answers as the SERVER does
 *  for a revealed question (its final row; every other question graded). Records every request. */
async function routeGrades(page: Page, revealed: Set<number>) {
  const posts: Array<{ qNumbers: number[]; hasPhoto: boolean }> = [];
  await page.route((url) => url.pathname === "/api/grade-worksheet", async (route) => {
    const req = route.request();
    const sent = req.postDataJSON() as { worksheetId: string; questions: SentQ[]; imageBase64?: string };
    posts.push({ qNumbers: sent.questions.map((q) => q.qNumber), hasPhoto: !!sent.imageBase64 });
    const first = posts.length === 1;
    const results = sent.questions.map((q) => {
      if (revealed.has(q.qNumber)) return revealedRow(q);
      if (first && q.qNumber === 13) return pendingRow(q, "We couldn't read this answer.");
      if (first && (q.qNumber === 14 || q.qNumber === 15)) return pendingRow(q, NOT_FOUND_NOTE);
      return fullRow(q);
    });
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body(sent.worksheetId, results)) });
  });
  return posts;
}

async function journey(page: Page, student: Parameters<typeof signInThroughLogin>[1], label: string) {
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  const revealed = new Set<number>();
  const posts = await routeGrades(page, revealed);
  const reveals: Array<{ auth: boolean; body: { worksheetId: string; questions: Array<{ qNumber: number; questionText: string }> } }> = [];
  await page.route((url) => url.pathname === "/api/reveal-answer", async (route) => {
    const req: Request = route.request();
    const b = req.postDataJSON() as (typeof reveals)[number]["body"];
    reveals.push({ auth: /^Bearer\s+\S+/.test(req.headers()["authorization"] ?? ""), body: b });
    for (const q of b.questions) revealed.add(q.qNumber);
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, worksheetId: b.worksheetId, revealed: [...revealed] }) });
  });

  await test.step(`${label}: sign in, sit Real Numbers · Paper 1, submit, upload one photo, grade`, async () => {
    await signInThroughLogin(page, student);
    await page.goto("/practice-hub?ct=1");
    await page.getByRole("dialog", { name: "Test Series" }).getByRole("button", { name: "Start Real Numbers · Paper 1 →" }).click();
    await expect(page.getByText(/This is your 1 free test — written answers marked step by step/)).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: "Start the test →" }).click();
    await expect(page.getByText(/Section A · Q1 of 15/)).toBeVisible();
    await submitPaper(page);
    await uploadAndGrade(page);
  });

  const card = page.getByRole("dialog", { name: "Session scorecard" });
  const block = card.getByTestId("sc-reveal-answer");
  const btn = (q: number) => block.getByRole("button", { name: `I didn't answer this — show the answer for Q${q}` });

  await test.step(`${label}: the reveal is offered ONLY on the unreadable Q13 (R2: Q14 + Q15, not found, are already Not attempted · 0 - no button)`, async () => {
    await expect(block).toBeVisible({ timeout: 30_000 });
    await expect(block.getByTestId("sc-reveal-btn")).toHaveCount(1);
    await expect(btn(13)).toBeVisible();
    for (const q of [14, 15]) await expect(btn(q)).toHaveCount(0);
    await expect(card.getByTestId("sc-missing-page-not-found")).toHaveText(/^Q14, Q15 · No answer found on your pages — (counted as Not attempted · 0|not marked yet)\.$/);
    await block.scrollIntoViewIfNeeded();
    const box = await btn(13).boundingBox();
    expect(box && box.height, "a >= 44 px tap target").toBeGreaterThanOrEqual(44);
    const vw = page.viewportSize()!.width;
    expect(box && box.x + box.width <= vw + 1, "the button fits the screen").toBe(true);
  });

  await test.step(`${label}: it asks first; Cancel changes nothing; 'Show the answer' tells the server, then shows the answer`, async () => {
    await btn(13).click();
    await expect(block.getByTestId("sc-reveal-confirm")).toContainText("You won't be able to upload an answer for this question afterwards.");
    await block.getByTestId("sc-reveal-no").click();
    expect(reveals, "Cancel sends nothing").toHaveLength(0);
    await btn(13).click();
    await block.getByTestId("sc-reveal-yes").click();
    await expect(block.getByTestId("sc-revealed")).toContainText("Q13");
    await expect(block.getByTestId("sc-revealed")).toContainText(/Not attempted · 0 \/ \d+ marks?/);
    await expect(block.getByTestId("sc-revealed").getByText("Model answer", { exact: true })).toBeVisible();
    await expect(btn(13)).toHaveCount(0);
    await expect(btn(14)).toHaveCount(0);
    await expect(btn(15)).toHaveCount(0);
    expect(reveals).toHaveLength(1);
    expect(reveals[0].auth, "the reveal carries the student's Bearer token").toBe(true);
    expect(reveals[0].body.questions.map((q) => q.qNumber)).toEqual([13]);
    expect(reveals[0].body.questions[0].questionText.length, "the question's text goes with it").toBeGreaterThan(10);
    await page.screenshot({ path: test.info().outputPath(`${label}-revealed.png`), fullPage: false });
  });

  return { posts, reveals, block, btn, card };
}

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop-signed-in", "signed-in spec: e2e-desktop-signed-in project only");
});

test("signed in, 1280: reveal on the fresh result -> persisted after a reload (My results) -> a re-upload keeps it final", async ({ page, student }) => {
  test.setTimeout(150_000);
  const j = await journey(page, student, "1280");

  await test.step("1280: after a reload, the result re-opened from My results still shows Q13 revealed (from Firestore)", async () => {
    await page.reload();
    await page.goto("/chapter-test/10/Maths/real-numbers?series=1");
    await page.getByTestId("ct-history-button").click();
    const panel = page.getByTestId("ct-history-panel");
    await expect(panel).toBeVisible({ timeout: 20_000 });
    await panel.locator("button.lt-ct__hcard").first().click();
    const card = page.getByRole("dialog", { name: "Session scorecard" });
    const block = card.getByTestId("sc-reveal-answer");
    await expect(block.getByTestId("sc-revealed")).toContainText("Q13", { timeout: 20_000 });
    await expect(block.getByTestId("sc-revealed")).toContainText(/Not attempted · 0 \/ \d+ marks?/);
    for (const q of [13, 14, 15]) await expect(block.getByRole("button", { name: `I didn't answer this — show the answer for Q${q}` })).toHaveCount(0);
    await page.screenshot({ path: test.info().outputPath("1280-reopened.png") });
  });

  await test.step("1280: MISSING-PAGE-1 — the box lists Q14 + Q15 (not found; Q13 was revealed, so it is no longer listed); its ONE button grades ONLY those from one page", async () => {
    const card = page.getByRole("dialog", { name: "Session scorecard" });
    const box = card.getByTestId("sc-missing-page");
    await expect(box.getByTestId("sc-missing-page-not-found")).toHaveText(/^Q14, Q15 · No answer found on your pages — (counted as Not attempted · 0|not marked yet)\.$/);
    await expect(box.getByTestId("sc-missing-page-unreadable")).toHaveCount(0);
    await expect(card).not.toContainText("Upload all pages again");
    await expect(card).not.toContainText("upload all your pages again");
    // "Mark it on your photo" and the reveal sit INSIDE the one box (never three stacked boxes)
    await expect(box.getByTestId("sc-reveal-answer")).toBeVisible();
    await box.getByTestId("sc-missing-page-btn").click();
    const dialog = page.getByTestId("missing-page-dialog");
    await expect(dialog).toContainText("Q14, Q15 · No answer found on your pages");
    const chooser = page.waitForEvent("filechooser");
    await dialog.getByTestId("missing-page-pick").click();
    await (await chooser).setFiles(ANSWER_PHOTO);
    await dialog.getByRole("button", { name: "Use whole photo" }).click();
    // the dialog now takes SEVERAL pages (a missed answer often spans pages): the page joins the tray, and one tap sends them
    await dialog.getByTestId("missing-pages-send").click();
    await expect.poll(() => j.posts.length, { timeout: 20_000 }).toBe(2);
    expect(j.posts[1].qNumbers, "ONLY the listed questions are graded (Q13 revealed is never sent)").toEqual([14, 15]);
    expect(j.posts[1].hasPhoto, "the one page goes as the document").toBe(true);
    // merged into the SAME paper: the box is gone, Q13 stays revealed (never marked), no second reveal call
    const fresh = page.getByRole("dialog", { name: "Session scorecard" });
    await expect(fresh.getByTestId("sc-missing-page")).toHaveCount(0, { timeout: 30_000 });
    await expect(fresh.getByTestId("sc-revealed")).toContainText("Q13");
    await expect(fresh.getByTestId("sc-revealed")).toContainText(/Not attempted · 0 \/ \d+ marks?/);
    expect(j.reveals, "no second reveal call").toHaveLength(1);
    await page.screenshot({ path: test.info().outputPath("1280-missing-page-merged.png") });
  });
});

test("signed in, 360: the same reveal on a phone-width screen", async ({ page, student }) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await journey(page, student, "360");
});

/* ── Coordinator ruling (10 Dec 2026) — the paper whose written answers are NEVER uploaded ("⏳ Awaiting sheet"). ── */

async function noUploadJourney(page: Page, student: Parameters<typeof signInThroughLogin>[1], label: string) {
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  const revealed = new Set<number>();
  const posts = await routeGrades(page, revealed);
  const reveals: Array<{ questions: Array<{ qNumber: number }> }> = [];
  await page.route((url) => url.pathname === "/api/reveal-answer", async (route) => {
    const b = route.request().postDataJSON() as { worksheetId: string; questions: Array<{ qNumber: number }> };
    reveals.push(b);
    for (const q of b.questions) revealed.add(q.qNumber);
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, worksheetId: b.worksheetId, revealed: [...revealed] }) });
  });

  await test.step(`${label}: sit Real Numbers · Paper 1 and submit — no sheet uploaded`, async () => {
    await signInThroughLogin(page, student);
    await page.goto("/practice-hub?ct=1");
    await page.getByRole("dialog", { name: "Test Series" }).getByRole("button", { name: "Start Real Numbers · Paper 1 →" }).click();
    await expect(page.getByText(/This is your 1 free test — written answers marked step by step/)).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: "Start the test →" }).click();
    await expect(page.getByText(/Section A · Q1 of 15/)).toBeVisible();
    await page.getByRole("button", { name: "Submit & exit →" }).click();
    await page.getByRole("dialog", { name: "Confirm submit" }).getByRole("button", { name: "Submit now →" }).click();
  });

  const card = page.getByRole("dialog", { name: "Session scorecard" });
  const block = card.getByTestId("sc-reveal-answer");
  const btn = (q: number) => block.getByRole("button", { name: `I didn't answer this — show the answer for Q${q}` });

  await test.step(`${label}: the submitted (awaiting) result offers the reveal on every written question; reveal Q15`, async () => {
    await expect(block).toBeVisible({ timeout: 20_000 });
    await expect(block.getByTestId("sc-reveal-btn")).toHaveCount(9);
    await expect(block.getByTestId("sc-reveal-all")).toBeVisible();
    await btn(15).click();
    await block.getByTestId("sc-reveal-yes").click();
    await expect(block.getByTestId("sc-revealed")).toContainText("Q15");
    await expect(block.getByTestId("sc-revealed")).toContainText(/Not attempted · 0 \/ \d+ marks?/);
    await expect(block.getByTestId("sc-reveal-btn")).toHaveCount(8);
    await page.screenshot({ path: test.info().outputPath(`${label}-no-upload-one.png`) });
  });

  await test.step(`${label}: upload later -> reload -> My results ("Awaiting sheet") still shows Q15 revealed, the rest offered`, async () => {
    await page.keyboard.press("Escape"); // leave the result without uploading (the record stays "Awaiting sheet")
    await page.reload();
    await page.goto("/chapter-test/10/Maths/real-numbers?series=1");
    await page.getByTestId("ct-history-button").click();
    await page.getByTestId("ct-history-panel").locator("button.lt-ct__hcard").first().click();
    await page.getByTestId("ct-reveal-open").click();
    await expect(block.getByTestId("sc-revealed")).toContainText("Q15", { timeout: 20_000 });
    await expect(block.getByTestId("sc-reveal-btn")).toHaveCount(8);
    await page.screenshot({ path: test.info().outputPath(`${label}-no-upload-reopened.png`) });
  });

  await test.step(`${label}: "I didn't answer the written part — show all answers" (lists them, asks first) -> the paper is final`, async () => {
    await block.getByTestId("sc-reveal-all").click();
    await expect(block.getByTestId("sc-reveal-confirm")).toContainText("Q7, Q8, Q9, Q10, Q11, Q12, Q13, Q14:");
    await expect(block.getByTestId("sc-reveal-confirm")).toContainText("You won't be able to upload an answer for these questions afterwards.");
    await block.getByTestId("sc-reveal-yes").click();
    const fin = page.getByRole("dialog", { name: "Session scorecard" }).getByTestId("sc-reveal-answer");
    await expect(fin.getByTestId("sc-revealed")).toHaveCount(9, { timeout: 20_000 });
    await expect(fin.getByTestId("sc-reveal-btn")).toHaveCount(0);
    expect(reveals.map((r) => r.questions.map((q) => q.qNumber))).toEqual([[15], [7, 8, 9, 10, 11, 12, 13, 14]]);
    expect(posts, "nothing was graded or charged").toHaveLength(0);
    await page.screenshot({ path: test.info().outputPath(`${label}-no-upload-final.png`) });
  });

  await test.step(`${label}: after a reload, My results opens the final result with every written answer revealed`, async () => {
    await page.reload();
    await page.goto("/chapter-test/10/Maths/real-numbers?series=1");
    await page.getByTestId("ct-history-button").click();
    await page.getByTestId("ct-history-panel").locator("button.lt-ct__hcard").first().click();
    const again = page.getByRole("dialog", { name: "Session scorecard" }).getByTestId("sc-reveal-answer");
    await expect(again.getByTestId("sc-revealed")).toHaveCount(9, { timeout: 20_000 });
  });
}

test("signed in, 1280: a paper never uploaded — reveal one, persisted (Awaiting sheet), then the whole written part -> final", async ({ page, student }) => {
  test.setTimeout(240_000);
  await noUploadJourney(page, student, "1280");
});

test("signed in, 360: a paper never uploaded — the same at phone width", async ({ page, student }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await noUploadJourney(page, student, "360");
});
