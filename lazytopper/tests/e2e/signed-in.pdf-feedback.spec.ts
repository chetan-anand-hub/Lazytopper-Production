/**
 * PDF-FEEDBACK-1 - the graded-sheet download on REAL surfaces, signed in, in a real browser (owner: "test it to confirm it worked").
 *
 *   Full Mock (structured path): after the graded result, "⤓ Graded sheet" says "Making your PDF… page X of N" while the sheet is
 *     made, the browser saves a PDF whose every page body has ink, and its page count is the N the button showed. Then a refused
 *     canvas (toDataURL -> "data:,", what an out-of-memory phone gives) shows the honest line instead of a silent nothing.
 *   Answer Checker (single-question path): the same refused canvas on the scorecard's "Download graded solution (PDF)" shows the
 *     honest line ON the scorecard (it used to go to a line hidden under the sheet) - on this desktop, without "or use a laptop"
 *     (PDF-FEEDBACK-2).
 *
 * The student owns a Maths Mock Pack (GET /api/packs/mine), which is what lets a non-Board-Pass student print a series mock's
 * graded sheet (PACK-DOWNLOAD-RESTORE). No model is called: the grade is the recorded reply (support/gradeWorksheet.ts).
 * Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts for how to run it).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { Page } from "@playwright/test";

import { routeGradeWorksheet, trialPacksMine } from "./support/gradeWorksheet";
import { KNOWN_UNRECORDED_API, expectGradedResult, submitPaper, uploadAndGrade } from "./support/paperJourney";
import { readPdf } from "./support/pdfFile";
import { expect, routeApi, signInThroughLogin, test } from "./support/signedIn";

const HONEST = "Couldn't make the PDF on this device. Please try again or use a laptop.";
const HONEST_DESKTOP = "Couldn't make the PDF on this device. Please try again.";
const PAPER_TOTAL = 80;

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop-signed-in", "signed-in spec: e2e-desktop-signed-in project only");
});

/** Record every text the element shows (a MutationObserver: a short-lived label is never missed between two polls). */
async function watchText(page: Page, selector: string): Promise<void> {
  await page.evaluate((sel) => {
    const seen: string[] = [];
    (window as unknown as { __seen: string[] }).__seen = seen;
    const grab = () => document.querySelectorAll(sel).forEach((el) => seen.push(el.textContent ?? ""));
    new MutationObserver(grab).observe(document.body, { childList: true, characterData: true, subtree: true });
  }, selector);
}
const seenTexts = (page: Page) => page.evaluate(() => (window as unknown as { __seen: string[] }).__seen);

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

test("signed in: Full Mock graded sheet - progress page X of N, every page has ink; a refused canvas shows the honest line", async ({ page, student, net, pageErrors }) => {
  test.setTimeout(180_000);
  await routeApi(page, {
    "GET /api/packs/mine": { body: { ...trialPacksMine(student), packs: [{ packId: "pack_mock:maths", sku: "pack_mock", target: "maths", pricePaidInr: 199, paidAt: Date.now() - 86_400_000 }] } },
  });
  const rec = await routeGradeWorksheet(page, "job");

  await signInThroughLogin(page, student);
  await page.goto("/practice-hub?ct=1");
  const series = page.getByRole("dialog", { name: "Test Series" });
  await series.getByRole("button", { name: "Full-length tests" }).click();
  await series.getByRole("button", { name: "Start Maths · Full-Length Test 1 →" }).click();
  await expect(page.getByRole("heading", { name: "Maths · Full-Length Test 1", level: 1 })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Start the mock →" }).click();
  await expect(page.getByRole("button", { name: "Submit & exit →" })).toBeVisible({ timeout: 15_000 });
  const objective = await submitPaper(page);
  await uploadAndGrade(page);
  await expectGradedResult(page, rec, objective, PAPER_TOTAL);
  // the page under the scorecard carries the "⤓ Graded sheet" button
  await page.getByRole("dialog", { name: "Session scorecard" }).getByRole("button", { name: "Close" }).first().click();

  const sheetButton = page.locator("button.lt-ct__btn", { hasText: /Graded sheet|Making your PDF/ });
  await expect(sheetButton).toBeVisible({ timeout: 15_000 });

  await test.step("the download: progress page X of N, a real PDF, every page with ink", async () => {
    await watchText(page, "button.lt-ct__btn");
    const download = page.waitForEvent("download", { timeout: 120_000 });
    await sheetButton.click();
    const file = readFileSync((await (await download).path())!);
    const labels = (await seenTexts(page)).filter((t) => t.startsWith("Making your PDF"));
    const total = Number(/of (\d+)$/.exec(labels.find((l) => /of \d+$/.test(l)) ?? "")?.[1]);
    expect(labels.length, "the button showed the progress").toBeGreaterThan(0);
    expect(labels).toContain(`Making your PDF… page 1 of ${total}`);
    expect(labels).toContain(`Making your PDF… page ${total} of ${total}`);
    const { pages, jpegs } = readPdf(file);
    const bodies = jpegs.filter((j) => j.width >= 1000);
    expect(pages).toBe(total);
    expect(bodies).toHaveLength(pages);
    const ink: number[] = [];
    for (const b of bodies) ink.push(await inkShare(page, b.b64, b.mime));
    console.log(`[pdf-feedback] Full Mock graded sheet: ${pages} pages, progress "page 1..${total} of ${total}", ink per page ${ink.map((x) => x.toFixed(4)).join(" ")}`);
    for (const [i, x] of ink.entries()) expect(x, `page ${i + 1} body is blank`).toBeGreaterThan(0.002);
    await expect(sheetButton).toHaveText(/Graded sheet/);
    await expect(sheetButton).toBeEnabled();
  });

  await test.step("a refused canvas: the honest line, no file", async () => {
    await page.evaluate(() => {
      HTMLCanvasElement.prototype.toDataURL = () => "data:,";
      // PDF-LIGHT-1: a graded sheet's pages are read with getImageData (no JPEG); a refused canvas reads back transparent there
      CanvasRenderingContext2D.prototype.getImageData = function (_x: number, _y: number, w: number, h: number) {
        return new ImageData(Math.max(1, w), Math.max(1, h));
      };
    });
    let downloaded = false;
    page.on("download", () => (downloaded = true));
    await sheetButton.click();
    await expect(page.getByTestId("pdf-error").first()).toHaveText(new RegExp(HONEST.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), { timeout: 60_000 });
    expect(downloaded).toBe(false);
  });

  // GET /api/usage/limits - components/packs/useMyPacksBridge.ts: a PACK OWNER's "My packs" bridge reads the server's grading
  // allowance (this student owns a Mock Pack; the Full Mock spec's student owns none). Unrecorded -> 404 -> the bridge stays dark.
  const known = new Set([...KNOWN_UNRECORDED_API, "GET /api/usage/limits"]);
  const unexpected = [...new Set(net.unmockedApi)].filter((call) => !known.has(call));
  expect(unexpected, "an /api call this suite has not been told about").toEqual([]);
  expect(pageErrors.errors).toEqual([]);
});

// The Answer Checker's recorded AI replies (as signed-in.answer-checker.spec.ts).
const HERE = dirname(fileURLToPath(import.meta.url));
const GOLDEN = join(HERE, "..", "..", "server", "eval", "golden");
const readJson = <T,>(rel: string): T => JSON.parse(readFileSync(join(GOLDEN, rel), "utf8")) as T;
type GoldenItem = { id: string; question: { text: string; marks: number }; cases: Array<{ caseId: string; text?: string }> };
type RecordedDetect = { topicSlug: string; subjectDetected: string; objective: boolean; marksSource: string; detectedAnswer: string | null };

test("signed in: Answer Checker scorecard download - a refused canvas shows the honest line on the scorecard", async ({ page, student, pageErrors }) => {
  test.setTimeout(120_000);
  const items = readJson<{ items?: GoldenItem[] } | GoldenItem[]>("data/verify/items.verified.json");
  const item = (Array.isArray(items) ? items : (items.items ?? [])).find((i) => i.id === "GS-M09")!;
  const answer = item.cases.find((c) => c.caseId === "GS-M09-b")!.text!;
  const detect = readJson<{ items: Record<string, RecordedDetect> }>("fixtures/ci_detect.audit-S3.json").items["GS-M09"];
  const graded = readJson<{ totalMarks: number; marksAwarded: number }>("responses/v2/GS-M09-b.single.json");
  const q = item.question;
  await routeApi(page, {
    "POST /api/detect-question": {
      body: {
        ok: true, detectedMarks: q.marks, detectedSubject: detect.subjectDetected, detectedTopic: detect.topicSlug, marksSource: detect.marksSource,
        detectedObjective: detect.objective, detectedAnswer: detect.detectedAnswer,
        questions: [{ questionNumber: 1, questionText: q.text, marks: q.marks, marksSource: detect.marksSource, objective: detect.objective, answer: detect.detectedAnswer }],
      },
    },
    "POST /api/check-solution": { body: graded },
  });
  await signInThroughLogin(page, student);
  await page.goto("/check-improve");
  await page.getByRole("textbox", { name: "Type the question" }).fill(q.text);
  await page.getByRole("button", { name: /Read the question/ }).click();
  await page.getByRole("tab", { name: "Type answer" }).click();
  await page.getByRole("textbox", { name: "Type your answer" }).fill(answer);
  await page.getByRole("button", { name: /Grade my answer/ }).click();
  await expect(page.getByText(`${graded.marksAwarded}/${graded.totalMarks}`, { exact: true }).first()).toBeVisible({ timeout: 20_000 });

  await page.evaluate(() => {
    HTMLCanvasElement.prototype.toDataURL = () => "data:,";
    // PDF-LIGHT-1: a graded sheet's pages are read with getImageData (no JPEG); a refused canvas reads back transparent there
    CanvasRenderingContext2D.prototype.getImageData = function (_x: number, _y: number, w: number, h: number) {
      return new ImageData(Math.max(1, w), Math.max(1, h));
    };
  });
  let downloaded = false;
  page.on("download", () => (downloaded = true));
  await watchText(page, "button");
  await page.getByRole("button", { name: /Download graded solution \(PDF\)/ }).first().click();
  const alert = page.getByTestId("scorecard-pdf-error");
  // PDF-FEEDBACK-2: the desktop Answer Checker (a fine pointer) says "Please try again." - no "use a laptop"
  await expect(alert).toHaveText(HONEST_DESKTOP, { timeout: 60_000 });
  await expect(alert).toBeVisible();
  expect(downloaded).toBe(false);
  const labels = (await seenTexts(page)).filter((t) => t.includes("Making your PDF"));
  expect(labels.length, "the scorecard button showed 'Making your PDF…' while it worked").toBeGreaterThan(0);
  expect(pageErrors.errors).toEqual([]);
});
