/**
 * REVEAL-SUBJECT-1 (live bug 10 Dec 2026) — a Maths Full Mock opened from "My results" on the SCIENCE route, "I didn't answer
 * the written part — show all answers" confirmed: the paper finalised, but its record was saved as Science ("My results" moved it
 * from the Maths tab to the Science tab) and its stored graded sheet header read "Science · Maths · Mock #2".
 *
 * Here, in a real browser against the Firestore emulator: a signed-in trial student sits Maths · Full-Length Test 1 (the Test
 * Series free test) and submits with NO sheet uploaded ("Awaiting sheet"). On /full-mock/10/Science, "My results" (Maths tab)
 * opens it; "See the answers" -> "show all answers" -> confirm. After a RELOAD (the record read back from Firestore) the panel
 * still files it under Maths (Maths · 1 / Science · 0) and the Science tab is empty. Nothing is graded or charged.
 *
 * Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts for how to run it).
 */
import { trialPacksMine } from "./support/gradeWorksheet";
import { submitPaper } from "./support/paperJourney";
import { FIRESTORE_EMULATOR, PROJECT_ID, expect, routeApi, signInThroughLogin, test } from "./support/signedIn";

/** The student's full-mock records AS STORED (the emulator's admin read — what the app wrote, before any display repair). */
const DOCS = `${FIRESTORE_EMULATOR}/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const ADMIN = { authorization: "Bearer owner" }; // the emulator's documented admin credential; meaningless outside it
async function storedFullMockRecords(uid: string): Promise<Array<{ id: string; subject: string; status: string }>> {
  const res = await fetch(`${DOCS}/sessionRecords/${uid}/records`, { headers: ADMIN });
  const json = (await res.json()) as { documents?: Array<{ fields: Record<string, { stringValue?: string }> }> };
  return (json.documents ?? [])
    .map((d) => ({ id: d.fields.id?.stringValue ?? "", subject: d.fields.subject?.stringValue ?? "", status: d.fields.status?.stringValue ?? "", surface: d.fields.surface?.stringValue ?? "" }))
    .filter((r) => r.surface === "full-mock");
}

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop-signed-in", "signed-in spec: e2e-desktop-signed-in project only");
});

test("signed in: reveal-all on a Maths mock opened from the Science route keeps it a MATHS result", async ({ page, student }) => {
  test.setTimeout(180_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  const grades: string[] = [];
  await page.route((url) => url.pathname === "/api/grade-worksheet", async (route) => {
    grades.push(route.request().url());
    await route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false }) });
  });
  const reveals: number[][] = [];
  await page.route((url) => url.pathname === "/api/reveal-answer", async (route) => {
    const b = route.request().postDataJSON() as { worksheetId: string; questions: Array<{ qNumber: number }> };
    reveals.push(b.questions.map((q) => q.qNumber));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, worksheetId: b.worksheetId, revealed: b.questions.map((q) => q.qNumber) }),
    });
  });

  await test.step("sit Maths · Full-Length Test 1 and submit — no sheet uploaded", async () => {
    await signInThroughLogin(page, student);
    await page.goto("/practice-hub?ct=1");
    const series = page.getByRole("dialog", { name: "Test Series" });
    await series.getByRole("button", { name: "Full-length tests" }).click();
    await series.getByRole("button", { name: "Start Maths · Full-Length Test 1 →" }).click();
    await expect(page).toHaveURL(/\/full-mock\/10\/Maths\?paper=1/);
    await page.getByRole("button", { name: "Start the mock →" }).click();
    // submitPaper: Submit -> the partial scorecard -> "Upload" -> the upload step ("objective scored a/b"): the sitting is
    // now "Awaiting sheet" on this device, its record written.
    await submitPaper(page);
    // The paper's saved copy (written in the background) is what "My results" re-opens: wait for it before leaving the page.
    await expect
      .poll(async () => (await fetch(`${DOCS}/sessionRecords/${student.uid}/fullMockPapers`, { headers: ADMIN }).then((r) => r.json()) as { documents?: unknown[] }).documents?.length ?? 0, { timeout: 20_000 })
      .toBe(1);
    await expect.poll(async () => (await storedFullMockRecords(student.uid)).length, { timeout: 20_000 }).toBe(1);
  });

  const panel = page.getByTestId("fm-history-panel");
  const openPanel = async () => {
    await page.getByTestId("fm-history-button").click();
    await expect(panel).toBeVisible({ timeout: 20_000 });
    await expect(panel.getByText("Loading your mocks…")).toHaveCount(0, { timeout: 20_000 });
  };

  await test.step("on the SCIENCE route, My results lists it under Maths; open it from the Maths tab", async () => {
    await page.goto("/full-mock/10/Science?paper=1");
    await openPanel();
    await expect(panel.getByRole("tab", { name: "Maths · 1" })).toBeVisible();
    await expect(panel.getByRole("tab", { name: "Science · 0" })).toBeVisible();
    await panel.getByRole("tab", { name: "Maths · 1" }).click();
    // The saved mock's card (its "Awaiting sheet" pill) — never the device's "In progress" resume card above the list.
    await panel.locator("button.lt-ct__hcard", { hasText: "Awaiting sheet" }).first().click();
    await expect(page.getByTestId("fm-reveal-entry")).toBeVisible({ timeout: 20_000 });
  });

  await test.step("'show all answers' -> confirm: the paper is final, nothing graded", async () => {
    await page.getByTestId("fm-reveal-open").click();
    const block = page.getByRole("dialog", { name: "Session scorecard" }).getByTestId("sc-reveal-answer");
    await block.getByTestId("sc-reveal-all").click();
    await block.getByTestId("sc-reveal-yes").click();
    await expect.poll(() => reveals.length, { timeout: 20_000 }).toBe(1);
    await expect(page.getByRole("dialog", { name: "Session scorecard" }).getByTestId("sc-reveal-btn")).toHaveCount(0, { timeout: 20_000 });
    expect(grades, "nothing was graded or charged").toHaveLength(0);
    // The record the reveal-all wrote carries the PAPER's subject — on trunk it was the route's ("science").
    await expect
      .poll(async () => (await storedFullMockRecords(student.uid)).map((r) => `${r.id}:${r.subject}:${r.status}`), { timeout: 20_000 })
      .toEqual([expect.stringMatching(/^FM-M-\d+:maths:graded$/)]);
    await page.screenshot({ path: test.info().outputPath("cross-subject-revealed.png") });
  });

  await test.step("after a reload (read back from Firestore) it is still a MATHS result, on either route", async () => {
    await page.reload();
    await page.goto("/full-mock/10/Science?paper=1");
    await openPanel();
    await expect(panel.getByRole("tab", { name: "Maths · 1" })).toBeVisible();
    await expect(panel.getByRole("tab", { name: "Science · 0" })).toBeVisible();
    await expect(panel.getByText(/No full mocks yet/)).toBeVisible(); // the Science tab (this route's default) is empty
    await panel.getByRole("tab", { name: "Maths · 1" }).click();
    await expect(panel.getByText("Maths · Full-Length Test 1").first()).toBeVisible();
    await page.screenshot({ path: test.info().outputPath("cross-subject-after-reload.png") });
  });
});
