/**
 * DURABLE-RESULTS-1 (owner request 10 Dec 2026) — "a student may accidentally close the window and lose his graded sheet …
 * even if he can't get scores right away he can come back later and see his results." Two journeys, real browser, real
 * Firestore (the emulator), real rules:
 *
 *   1. SUBMIT, THEN LEAVE AT ONCE. The Full Mock is submitted while every Firestore WRITE from the page is cut (the network
 *      drops as the student closes the tab), and the tab is closed straight away. The paper and the awaiting record are not
 *      in the account yet. The student opens the app again: the outbox sends them, and the saved paper is retrievable —
 *      [FU-FM-SUBMIT-SNAPSHOT-RACE].
 *   2. GRADE, THEN CLOSE BEFORE IT IS DONE. The written answers go to the (recorded) background job WITH the record plan; the
 *      job stays running and the tab is closed. The test then plays the grading server's part — the record and payload are
 *      built by the SAME builder the server loads (src/services/durableRecordPlan.ts) from the plan the page sent, and written
 *      with the admin bypass, flagged for MI. The student opens the app again: Home says the mock is graded, MI is fed (the
 *      intake is claimed, fed, done), and "See results" opens the result.
 *
 * Runs ONLY in the `e2e-desktop-signed-in` project (see signed-in.smoke.spec.ts for how to run it).
 */
import { gradedBodyFor, trialPacksMine } from "./support/gradeWorksheet";
import { submitPaper, uploadAndGrade } from "./support/paperJourney";
import { FIRESTORE_EMULATOR, PROJECT_ID, expect, routeApi, signInThroughLogin, test } from "./support/signedIn";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Page } from "@playwright/test";

const HERE = dirname(fileURLToPath(import.meta.url));
/** The grading server's own writer (server/grading/durableRecord.cjs `prepare`), run in Node exactly as the gateway runs it. */
const SERVER_WRITER = join(HERE, "..", "..", "server", "grading", "durableRecord.cjs");
interface ServerPrepared {
  record: { id: string } & Record<string, unknown>;
  payload: { ref: string } & Record<string, unknown>;
}
function serverPrepare(uid: string, plan: unknown, body: unknown): ServerPrepared | null {
  const script =
    "const d=require(process.argv[1]);const [u,p,b]=JSON.parse(require('fs').readFileSync(0,'utf8'));" +
    "process.stdout.write(JSON.stringify(d.createDurableRecords().prepare(u,JSON.stringify(p),JSON.stringify(b))));";
  const out = execFileSync(process.execPath, ["-e", script, SERVER_WRITER], { input: JSON.stringify([uid, plan, body]) }).toString();
  return JSON.parse(out) as ServerPrepared | null;
}
interface PlanLike {
  kind: string;
  code: string;
}

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop-signed-in", "signed-in spec: e2e-desktop-signed-in project only");
});

const ADMIN = { authorization: "Bearer owner", "content-type": "application/json" };
const DOCS = `${FIRESTORE_EMULATOR}/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const enc = (path: string) => path.split("/").map(encodeURIComponent).join("/");

type FsValue = Record<string, unknown>;
function fromFs(v: FsValue): unknown {
  if ("nullValue" in v) return null;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("stringValue" in v) return v.stringValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return ((v.arrayValue as { values?: FsValue[] }).values ?? []).map(fromFs);
  if ("mapValue" in v) return fieldsOf((v.mapValue as { fields?: Record<string, FsValue> }).fields ?? {});
  return undefined;
}
function fieldsOf(f: Record<string, FsValue>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(f).map(([k, v]) => [k, fromFs(v)]));
}
function toFs(v: unknown): FsValue {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === "string") return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toFs) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, toFs(x)])) } };
}
async function listDocs(collection: string): Promise<Array<{ id: string; data: Record<string, unknown> }>> {
  const res = await fetch(`${DOCS}/${enc(collection)}`, { headers: ADMIN });
  const body = (await res.json()) as { documents?: Array<{ name: string; fields?: Record<string, FsValue> }> };
  return (body.documents ?? []).map((d) => ({ id: decodeURIComponent(d.name.split("/").pop() ?? ""), data: fieldsOf(d.fields ?? {}) }));
}
async function readDoc(path: string): Promise<Record<string, unknown> | null> {
  const res = await fetch(`${DOCS}/${enc(path)}`, { headers: ADMIN });
  if (res.status === 404) return null;
  const body = (await res.json()) as { fields?: Record<string, FsValue> };
  return fieldsOf(body.fields ?? {});
}
async function writeDoc(path: string, data: Record<string, unknown>): Promise<void> {
  const res = await fetch(`${DOCS}/${enc(path)}`, {
    method: "PATCH",
    headers: ADMIN,
    body: JSON.stringify({ fields: (toFs(JSON.parse(JSON.stringify(data))) as { mapValue: { fields: unknown } }).mapValue.fields }),
  });
  if (!res.ok) throw new Error(`e2e: seed ${path} -> ${res.status} ${await res.text()}`);
}

/** Cut every Firestore WRITE from this page (the WebChannel Write stream and REST commits): reads still work. */
async function cutFirestoreWrites(page: Page): Promise<void> {
  await page.route(
    (url) => url.origin === FIRESTORE_EMULATOR && /Firestore\/Write|:commit|:batchWrite/.test(url.pathname),
    (route) => route.abort("internetdisconnected"),
  );
}

/** Start Maths · Full-Length Test 1 from the Test Series (the student's free test with written marking). */
async function startFullMock(page: Page): Promise<void> {
  await page.goto("/practice-hub?ct=1");
  const series = page.getByRole("dialog", { name: "Test Series" });
  await series.getByRole("button", { name: "Full-length tests" }).click();
  await series.getByRole("button", { name: "Start Maths · Full-Length Test 1 →" }).click();
  await expect(page.getByRole("heading", { name: "Maths · Full-Length Test 1", level: 1 })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Start the mock →" }).click();
  await expect(page.getByRole("button", { name: "Submit & exit →" })).toBeVisible({ timeout: 15_000 });
}

test("submit a Full Mock, leave at once with the network cut -> the next open saves the paper; it is retrievable", async ({ page, context, student }) => {
  test.setTimeout(120_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  await signInThroughLogin(page, student);
  await startFullMock(page);

  await cutFirestoreWrites(page);
  await page.getByRole("button", { name: "Submit & exit →" }).click();
  await page.getByRole("dialog", { name: "Confirm submit" }).getByRole("button", { name: "Submit now →" }).click();
  await expect(page.getByRole("dialog", { name: "Session scorecard" })).toBeVisible({ timeout: 15_000 });
  await page.close(); // the tab is closed right after submit

  // Nothing reached the account.
  expect(await listDocs(`sessionRecords/${student.uid}/fullMockPapers`)).toEqual([]);

  // The student opens the app again (same browser): the outbox sends the paper and the awaiting record.
  const again = await context.newPage();
  await routeApi(again, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  await again.goto("/");
  await expect
    .poll(async () => (await listDocs(`sessionRecords/${student.uid}/fullMockPapers`)).length, { timeout: 30_000 })
    .toBe(1);
  const [paperDoc] = await listDocs(`sessionRecords/${student.uid}/fullMockPapers`);
  expect((paperDoc.data.paper as { questions: unknown[] }).questions.length).toBe(38);
  await expect
    .poll(async () => (await readDoc(`sessionRecords/${student.uid}/records/${paperDoc.id}`))?.status ?? null, { timeout: 30_000 })
    .toBe("partial");
});

test("grade a Full Mock, close the tab before it is done -> the server's record shows on the next open; MI fed once", async ({ page, context, student }) => {
  test.setTimeout(150_000);
  await routeApi(page, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  // The background job: accepted, then ALWAYS still running (the tab closes before it ends).
  const posts: Array<Record<string, unknown>> = [];
  await page.route(
    (url) => url.pathname === "/api/grade-worksheet" || url.pathname.startsWith("/api/grade-worksheet/jobs/"),
    async (route) => {
      const req = route.request();
      const json = (status: number, body: unknown) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
      if (req.method() === "POST") {
        posts.push(req.postDataJSON() as Record<string, unknown>);
        return json(202, { ok: true, jobId: "d".repeat(40), state: "running", total: 18, pollAfterMs: 2500, pollPath: `/api/grade-worksheet/jobs/${"d".repeat(40)}` });
      }
      return json(200, { ok: true, jobId: "d".repeat(40), state: "running", total: 18, done: 0, pollAfterMs: 2500, results: [] });
    },
  );
  await signInThroughLogin(page, student);
  await startFullMock(page);
  await submitPaper(page);
  await uploadAndGrade(page);
  await expect.poll(() => posts.length, { timeout: 20_000 }).toBe(1);
  const plan = posts[0].recordPlan as PlanLike;
  expect(plan && plan.kind).toBe("full-mock");
  // let the submit-time writes land (this journey is about the GRADE, not the submit race)
  await expect.poll(async () => (await readDoc(`sessionRecords/${student.uid}/records/${plan.code}`))?.status ?? null, { timeout: 30_000 }).toBe("partial");
  await page.close(); // closed while the job is still running

  // THE SERVER finishes the job: its own writer builds the record + payload from the plan the page sent (server/grading/
  // durableRecord.cjs prepare, which loads the same builder the page uses), and they are written as its transaction writes them.
  const body = gradedBodyFor(posts[0] as { worksheetId: string; questions: never[] });
  const built = serverPrepare(student.uid, plan, body);
  expect(built).not.toBeNull();
  expect(built!.record.miIntake).toBe("pending");
  await writeDoc(`sessionRecords/${student.uid}/records/${built!.record.id}`, built!.record);
  await writeDoc(`sessionRecords/${student.uid}/perQuestion/${built!.payload.ref}`, built!.payload);

  // The student comes back: Home says it is graded; MI is fed and the flag cleared; the result opens.
  const again = await context.newPage();
  await routeApi(again, { "GET /api/packs/mine": { body: trialPacksMine(student) } });
  await again.goto("/");
  const notice = again.getByTestId("graded-while-away-graded");
  await expect(notice).toBeVisible({ timeout: 30_000 });
  await expect(notice).toContainText(`is graded — see results`);
  await expect
    .poll(async () => (await readDoc(`sessionRecords/${student.uid}/records/${plan.code}`))?.miIntake ?? null, { timeout: 30_000 })
    .toBe("done"); // claimed in a transaction by exactly one reader (this open), fed row by row, then done
  const rec = await readDoc(`sessionRecords/${student.uid}/records/${plan.code}`);
  expect(rec?.status).toBe("graded");
  await notice.getByRole("link", { name: "See results" }).click();
  await expect(again).toHaveURL(new RegExp(`review=${plan.code}`));
  await expect(again.getByRole("dialog", { name: "Session scorecard" })).toBeVisible({ timeout: 20_000 });
});
