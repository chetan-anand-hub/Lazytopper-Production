// BUYER-GEO-1, server half (GET /api/admin/purchases/buyer-areas): drives the real CommonJS route module.
// A vitest file (like visitQuality.server.test.ts) so no package.json script is needed.
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-require-imports */
import { test, afterEach } from "vitest";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const req_ = createRequire(import.meta.url);
const { createAdminBuyerAreasRoutes, aggregateBuyerAreas, parseRange, productOf, exclusionOf, orderFact, buyerAreasCsv, CSV_COLUMNS, K_MIN } = req_(
  "../../../server/routes/adminBuyerAreas.cjs",
);

const NOW = Date.parse("2030-06-15T20:00:00.000Z"); // 01:30 IST on 16 Jun 2030
const IN_RANGE = new Date(Date.parse("2030-06-10T06:00:00.000Z"));
const OLD_ENV = { ...process.env };
afterEach(() => {
  process.env = { ...OLD_ENV };
});

const makeRes = (): any => {
  const res: any = { statusCode: 0, body: null, headers: null, raw: null };
  res.writeHead = (s: number, h: any) => {
    res.statusCode = s;
    res.headers = h;
  };
  res.end = (b: any) => {
    res.raw = b;
  };
  return res;
};
const sendJson = (res: any, status: any, body: any) => {
  res.statusCode = status;
  res.body = body;
};

let seq = 0;
function paid(uid: string, gstBuyer: any, extra: any = {}) {
  seq += 1;
  return { id: `o${seq}`, data: { status: "paid", paymentId: `pay_${seq}`, paidAt: IN_RANGE, uid, passType: "till_boards", amountPaise: 99900, gstBuyer, ...extra } };
}
function world(paidDocs: any[], guestDocs: any[] = []) {
  const reads: any[] = [];
  const snap = (docs: any[]) => ({ size: docs.length, forEach: (fn: any) => docs.forEach((d) => fn({ id: d.id, data: () => d.data })) });
  const query = (c: string, desc: any[] = []) => ({
    where: (f: string, op: string, v: any) => query(c, [...desc, [f, op, v]]),
    orderBy: () => query(c, desc),
    limit: () => query(c, desc),
    get: async () => {
      reads.push({ c, desc });
      const status = desc.find((d) => d[0] === "status");
      return snap(status ? guestDocs.filter((d) => d.data.status === status[2]) : paidDocs);
    },
  });
  return { reads, adminFirestore: { collection: (c: string) => query(c) } };
}
const ADMIN = async () => ({ ok: true, uid: "admin1" });
const run = async (w: any, url = "/api/admin/purchases/buyer-areas", requireAdmin: any = ADMIN) => {
  const res = makeRes();
  await createAdminBuyerAreasRoutes({ sendJson, adminFirestore: w.adminFirestore, requireAdmin, now: () => NOW }).handle({ url }, res);
  return res;
};

test("gate: a non-admin is refused BEFORE any read; a missing gate is 503", async () => {
  const w = world([paid("u1", { stateCode: "29", pin: "560001" })]);
  const r = await run(w, "/api/admin/purchases/buyer-areas?from=bad", async () => ({ ok: false, status: 403, error: "Forbidden" }));
  assert.equal(r.statusCode, 403);
  assert.equal(w.reads.length, 0);
  const res = makeRes();
  await createAdminBuyerAreasRoutes({ sendJson, adminFirestore: w.adminFirestore }).handle({ url: "/x" }, res);
  assert.equal(res.statusCode, 503);
  assert.equal(w.reads.length, 0);
});

test("range: default last 30 IST days, max 180, reversed / malformed is 400", async () => {
  const d = parseRange(new URLSearchParams(""), NOW);
  assert.equal(d.to, "2030-06-16");
  assert.equal(d.from, "2030-05-18");
  assert.equal(d.days, 30);
  assert.equal(parseRange(new URLSearchParams("from=2030-01-01&to=2030-06-29"), NOW).days, 180);
  assert.equal(parseRange(new URLSearchParams("from=2030-01-01&to=2030-06-30"), NOW), null);
  assert.equal(parseRange(new URLSearchParams("from=2030-06-10&to=2030-06-09"), NOW), null);
  assert.equal(parseRange(new URLSearchParams("from=2030-02-31&to=2030-03-01"), NOW), null);
  const w = world([]);
  assert.equal((await run(w, "/api/admin/purchases/buyer-areas?from=2030-06-10&to=2030-06-01")).statusCode, 400);
});

test("k-anonymity: a full PIN only with >= 3 distinct buyers, else rolled up to the 3-digit prefix", () => {
  const f = (buyerKey: string, stateCode: string | null, pin: string | null, product = "pass", amountPaise = 100000) => ({ buyerKey, stateCode, pin, product, amountPaise });
  const agg = aggregateBuyerAreas([
    f("u:a", "29", "560001"),
    f("u:b", "29", "560001"),
    f("u:c", "29", "560001", "cbq", 23500),
    f("u:d", "29", "560034"),
    f("u:d", "29", "560034", "pack"), // same buyer twice: 1 distinct buyer, so NOT shown as a full PIN
    f("u:e", "29", "560076"),
    f("u:f", "07", "110001"),
    f("u:g", "07", null),
    f("u:h", null, null, "test_series", 117900),
  ]);
  assert.equal(K_MIN, 3);
  const pinRow = agg.rows.find((r: any) => r.level === "pin");
  assert.deepEqual([pinRow.pin, pinRow.buyers, pinRow.paidOrders, pinRow.revenueInr], ["560001", 3, 3, 2235]);
  assert.equal(pinRow.products.cbq, 1);
  const ka = agg.rows.find((r: any) => r.level === "prefix" && r.pinPrefix === "560");
  assert.deepEqual([ka.pin, ka.buyers, ka.paidOrders], [null, 2, 3]);
  assert.equal(agg.rows.filter((r: any) => r.level === "pin").length, 1);
  assert.ok(agg.rows.every((r: any) => r.level !== "pin" || r.buyers >= 3));
  const dl = agg.rows.find((r: any) => r.level === "prefix" && r.stateCode === "07");
  assert.deepEqual([dl.pinPrefix, dl.pin, dl.stateName], ["110", null, "Delhi"]);
  const st = agg.rows.find((r: any) => r.level === "state");
  assert.deepEqual([st.stateCode, st.paidOrders], ["07", 1]);
  assert.deepEqual(agg.unknown, { paidOrders: 1, revenueInr: 1179 });
  assert.deepEqual(agg.totals, { paidOrders: 9, buyers: 8, revenueInr: 8000 - 1000 + 235 + 1179 });
  const csv = buyerAreasCsv(agg).split("\r\n");
  assert.equal(csv[0], CSV_COLUMNS.join(","));
  assert.ok(csv.some((l: string) => l.startsWith("unknown,")));
  assert.ok(!csv.join("\n").includes("560034") && !csv.join("\n").includes("560076"));
});

test("exclusions: admin / test / duplicate / refunded / revoked / erased; product buckets", () => {
  const flagged: any = new Set(["adminU", "testU"]);
  flagged.testEmails = new Set(["t@x.in"]);
  assert.equal(exclusionOf({ uid: "adminU" }, flagged), "admin_or_test");
  assert.equal(exclusionOf({ uid: null, payerUid: "testU" }, flagged), "admin_or_test");
  assert.equal(exclusionOf({ guestEmail: " T@x.in " }, flagged), "admin_or_test");
  assert.equal(exclusionOf({ uid: "u", duplicate: true }, flagged), "duplicate");
  assert.equal(exclusionOf({ uid: "u", refundedAt: 1 }, flagged), "refunded");
  assert.equal(exclusionOf({ uid: "u", gstBackdate: { status: "refunded" } }, flagged), "refunded");
  assert.equal(exclusionOf({ uid: "u", revokedAt: 5 }, flagged), "revoked");
  assert.equal(exclusionOf({ uid: "erased" }, flagged), "erased");
  assert.equal(exclusionOf({ uid: "u" }, flagged), null);
  assert.deepEqual(["month", "till_boards", "test_series", "pack_cbq", "pack_bundle", "topup_tutor", "x"].map(productOf), ["pass", "pass", "test_series", "cbq", "pack", "topup", "other"]);
  // An invalid state code or PIN is never trusted; a PIN without a valid state is dropped.
  assert.deepEqual([orderFact({ gstBuyer: { stateCode: "99", pin: "560001" } }, "o").stateCode, orderFact({ gstBuyer: { stateCode: "29", pin: "060001" } }, "o").pin], [null, null]);
});

test("end to end: response carries counts only - no uid, email, phone, order or payment id", async () => {
  process.env.ADMIN_FIREBASE_UIDS = "adminU";
  process.env.TEST_ACCOUNT_EMAILS = "";
  const docs = [
    paid("uid_alpha", { stateCode: "29", pin: "560001" }),
    paid("uid_beta", { stateCode: "29", pin: "560001" }),
    paid("uid_gamma", { stateCode: "29", pin: "560001" }, { passType: "test_series", amountPaise: 117882 }),
    paid("uid_delta", { stateCode: "29", pin: "560099" }),
    paid("adminU", { stateCode: "29", pin: "560001" }),
    paid("uid_eps", { stateCode: "29", pin: "560001" }, { duplicate: true }),
    paid("uid_old", { stateCode: "29", pin: "560001" }, { paidAt: new Date(Date.parse("2030-01-01T00:00:00Z")) }),
    paid("uid_created", { stateCode: "29", pin: "560001" }, { status: "created" }),
    paid("uid_nostate", undefined),
  ];
  const guests = [
    { id: "g1", data: { status: "paid_unclaimed", payer: "guest", uid: null, paymentId: "pay_g1", guestPaidAt: IN_RANGE, guestPhone: "+919876543210", passType: "pack_cbq", amountPaise: 23482, gstBuyer: { stateCode: "07" } } },
  ];
  const w = world(docs, guests);
  const r = await run(w, "/api/admin/purchases/buyer-areas?from=2030-06-01&to=2030-06-16");
  assert.equal(r.statusCode, 200);
  const b = r.body;
  assert.equal(b.ok, true);
  assert.deepEqual(b.totals, { paidOrders: 6, buyers: 6, revenueInr: 5409.64 });
  assert.deepEqual(b.unknown, { paidOrders: 1, revenueInr: 999 });
  assert.equal(b.excluded.admin_or_test, 1);
  assert.equal(b.excluded.duplicate, 1);
  assert.deepEqual(b.rows.map((x: any) => [x.level, x.pin || x.pinPrefix || x.stateCode, x.buyers]), [["pin", "560001", 3], ["prefix", "560", 1], ["state", "07", 1]]);
  const text = JSON.stringify(b);
  for (const secret of ["uid_", "pay_", "9876543210", "o1", "g1", "adminU"]) assert.ok(!text.includes(secret), `leaked ${secret}`);
  const csv = await run(w, "/api/admin/purchases/buyer-areas?from=2030-06-01&to=2030-06-16&format=csv");
  assert.equal(csv.statusCode, 200);
  assert.match(csv.headers["Content-Type"], /text\/csv/);
  assert.equal(csv.headers["Cache-Control"], "no-store");
  const body = String(csv.raw);
  assert.ok(body.includes("pin,29,Karnataka,560,560001,3,3,"));
  for (const secret of ["uid_", "pay_", "9876543210"]) assert.ok(!body.includes(secret));
});
