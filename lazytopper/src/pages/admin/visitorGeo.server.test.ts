// VISITOR-GEO-1, server half: POST /api/metrics/geo (counters + the signed-in student's approxCities row) and
// GET /api/admin/visitors-by-city (admin-gated aggregate). Drives the real CommonJS route modules.
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-require-imports */
import { test } from "vitest";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { createRequire } from "node:module";
const req_ = createRequire(import.meta.url);
const { createVisitorGeoRoutes, validateGeo, placeKey, MAX_PLACES_PER_DAY, RATE_MAX } = req_("../../../server/routes/visitorGeo.cjs");
const { createAdminVisitorsByCityRoutes, aggregateVisitorsByCity, parseDays } = req_("../../../server/routes/adminVisitorsByCity.cjs");
const { approxCityFields } = req_("../../../server/routes/adminStudents.cjs");

const NOW = Date.parse("2030-06-15T20:00:00.000Z"); // 01:30 IST on the 16th
const UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36";
const PUNE = { city: "Pune", region: "MH", country: "IN", visit: true };

function makeReq(body?: any, headers: any = {}) {
  const req: any = new EventEmitter();
  req.headers = { "user-agent": UA, "x-forwarded-for": "1.2.3.4", ...headers };
  req.url = headers.__url || "/";
  process.nextTick(() => {
    if (body !== undefined) req.emit("data", Buffer.from(typeof body === "string" ? body : JSON.stringify(body)));
    req.emit("end");
  });
  return req;
}
const makeRes = (): any => {
  const res: any = { statusCode: 0, body: null };
  res.end = () => {};
  return res;
};
const sendJson = (res: any, status: any, body: any) => {
  res.statusCode = status;
  res.body = body;
};

function world(opts: { createdMs?: number; userMissing?: boolean } = {}): any {
  const docs = new Map<string, any>();
  const sets: any[] = [];
  const deleted: string[] = [];
  const ref = (c: string, id: string) => ({
    path: `${c}/${id}`,
    get: async () => ({ exists: docs.has(`${c}/${id}`), data: () => docs.get(`${c}/${id}`) }),
    set: async (data: any, o: any) => {
      sets.push({ c, id, data, opts: o });
      docs.set(`${c}/${id}`, { ...(docs.get(`${c}/${id}`) || {}), ...data });
    },
    delete: async () => {
      deleted.push(`${c}/${id}`);
      docs.delete(`${c}/${id}`);
    },
  });
  const adminFirestore = {
    collection: (c: string) => ({ doc: (id: string) => ref(c, id) }),
    runTransaction: async (fn: any) => fn({ get: (r: any) => r.get(), set: (r: any, d: any, o: any) => r.set(d, o) }),
  };
  const firebaseAdmin = {
    firestore: { FieldValue: { increment: (n: any) => ({ inc: n }) } },
    auth: () => ({
      getUser: async () => {
        if (opts.userMissing) throw Object.assign(new Error("gone"), { code: "auth/user-not-found" });
        return { metadata: { creationTime: new Date(opts.createdMs ?? NOW - 3600000).toUTCString() } };
      },
    }),
  };
  const verifiedCaller = { resolveVerifiedCaller: async (r: any) => ({ uid: r.headers.authorization === "Bearer good" ? "uid1" : "" }) };
  return { docs, sets, deleted, adminFirestore, firebaseAdmin, verifiedCaller };
}
const mk = (w: any, env: any = {}) =>
  createVisitorGeoRoutes({ sendJson, adminFirestore: w.adminFirestore, firebaseAdmin: w.firebaseAdmin, verifiedCaller: w.verifiedCaller, env, now: () => NOW });

test("validateGeo: strict shapes; no country -> data null (store nothing); unknown fields / bad values refused", () => {
  assert.deepEqual(validateGeo(PUNE), { ok: true, data: { city: "Pune", region: "MH", country: "IN", visit: true } });
  assert.deepEqual(validateGeo({ visit: true }), { ok: true, data: null });
  assert.deepEqual(validateGeo({ city: null, region: null, country: null, visit: true }), { ok: true, data: null });
  assert.equal(validateGeo({ ...PUNE, ip: "1.2.3.4" }).ok, false);
  assert.equal(validateGeo({ ...PUNE, country: "in" }).ok, false);
  assert.equal(validateGeo({ ...PUNE, city: "Pune|X" }).ok, false);
  assert.equal(validateGeo({ ...PUNE, city: "x".repeat(61) }).ok, false);
  assert.equal(validateGeo({ ...PUNE, visit: "yes" }).ok, false);
  assert.equal(validateGeo({ city: "München", country: "DE", visit: false }).ok, true);
  assert.equal(placeKey({ country: "IN", region: null, city: null }, "v"), "IN|||v");
});

test("an anonymous visit -> one counter, IST day, no student row, no IP stored", async () => {
  const w = world();
  const res = makeRes();
  await mk(w).handle(makeReq(PUNE), res);
  assert.equal(res.statusCode, 204);
  assert.equal(w.sets.length, 1);
  assert.deepEqual(w.sets[0], { c: "geoDaily", id: "2030-06-16", data: { counts: { "IN|MH|Pune|v": { inc: 1 } } }, opts: { merge: true } });
  assert.ok(!JSON.stringify(w.sets).includes("1.2.3.4"));
});

test("missing geo (no country from the edge) -> 204 and nothing written", async () => {
  const w = world();
  const res = makeRes();
  await mk(w).handle(makeReq({ city: null, region: null, country: null, visit: true }), res);
  assert.equal(res.statusCode, 204);
  assert.equal(w.sets.length, 0);
});

test("a verified NEW account: first/last row on approxCities/{token uid} + one sign-up count; later calls only move `last`", async () => {
  const w = world({ createdMs: NOW - 3600000 });
  const r = mk(w);
  await r.handle(makeReq({ ...PUNE, visit: false }, { authorization: "Bearer good" }), makeRes());
  const row = w.docs.get("approxCities/uid1");
  assert.deepEqual(row.first, { city: "Pune", region: "MH", country: "IN", at: NOW });
  assert.deepEqual(row.last, row.first);
  const counter = w.sets.find((s: any) => s.c === "geoDaily");
  assert.deepEqual(counter.data, { counts: { "IN|MH|Pune|s": { inc: 1 } } }); // visit:false -> no visit count
  await r.handle(makeReq({ city: "Mumbai", region: "MH", country: "IN", visit: false }, { authorization: "Bearer good", "x-forwarded-for": "5.5.5.5" }), makeRes());
  assert.equal(w.docs.get("approxCities/uid1").first.city, "Pune");
  assert.equal(w.docs.get("approxCities/uid1").last.city, "Mumbai");
  assert.equal(w.sets.filter((s: any) => s.c === "geoDaily").length, 1, "a second sighting is not a second sign-up");
});

test("an OLD account is stamped but never counted as a sign-up; a bad token stamps nothing", async () => {
  const w = world({ createdMs: NOW - 3 * 86400000 });
  await mk(w).handle(makeReq(PUNE, { authorization: "Bearer good" }), makeRes());
  assert.ok(w.docs.has("approxCities/uid1"));
  assert.deepEqual(w.sets.find((s: any) => s.c === "geoDaily").data.counts, { "IN|MH|Pune|v": { inc: 1 } });
  const w2 = world();
  await mk(w2).handle(makeReq(PUNE, { authorization: "Bearer forged" }), makeRes());
  assert.equal(w2.docs.has("approxCities/uid1"), false);
});

test("erasure race: account gone after the write -> the row just written is deleted", async () => {
  const w = world({ userMissing: true });
  await mk(w).handle(makeReq(PUNE, { authorization: "Bearer good" }), makeRes());
  assert.deepEqual(w.deleted, ["approxCities/uid1"]);
  assert.equal(w.docs.has("approxCities/uid1"), false);
});

test("bots, the kill switch, oversize and per-IP cap", async () => {
  const w = world();
  const bot = makeRes();
  await mk(w).handle(makeReq(PUNE, { "user-agent": "Googlebot/2.1" }), bot);
  const off = makeRes();
  await mk(w, { VISITOR_GEO_DISABLED: "1" }).handle(makeReq(PUNE), off);
  assert.equal(bot.statusCode, 204);
  assert.equal(off.statusCode, 204);
  assert.equal(w.sets.length, 0);
  const big = makeRes();
  await mk(w).handle(makeReq({ ...PUNE, city: "x".repeat(500) }), big);
  assert.equal(big.statusCode, 413);
  const r = mk(w);
  for (let i = 0; i < RATE_MAX; i += 1) await r.handle(makeReq(PUNE), makeRes());
  const over = makeRes();
  await r.handle(makeReq(PUNE), over);
  assert.equal(over.statusCode, 429);
});

test("bounded: past MAX_PLACES_PER_DAY distinct places a new city counts as (other)", async () => {
  const w = world();
  const r = mk(w);
  // Fill the per-day set without the rate cap getting in the way (one IP per call).
  for (let i = 0; i < MAX_PLACES_PER_DAY; i += 1) {
    const name = `C${String.fromCharCode(97 + (i % 26))}${String.fromCharCode(97 + Math.floor(i / 26) % 26)}${String.fromCharCode(97 + Math.floor(i / 676))}`;
    await r.handle(makeReq({ ...PUNE, city: name }, { "x-forwarded-for": `10.0.${Math.floor(i / 250)}.${i % 250}` }), makeRes());
  }
  w.sets.length = 0;
  await r.handle(makeReq({ ...PUNE, city: "Newtown" }, { "x-forwarded-for": "9.9.9.9" }), makeRes());
  assert.deepEqual(w.sets[0].data.counts, { "IN|MH|(other)|v": { inc: 1 } });
});

/* ── admin aggregate ──────────────────────────────────────────────────────────────── */

test("aggregateVisitorsByCity: counters + orders joined to the account's city; guest / unknown honestly separate", () => {
  const from = Date.parse("2030-06-10T00:00:00+05:30");
  const out = aggregateVisitorsByCity(
    [{ "IN|MH|Pune|v": 10, "IN|MH|Pune|s": 2, "IN|KA|Bengaluru|v": 4, junk: 3, "XX|Y|bad": 1 }],
    [
      { uid: "a", createdMs: from + 1, paid: true, paidMs: from + 2, amountInr: 999 },
      { uid: "a", createdMs: from + 3, paid: true, paidMs: from + 4, amountInr: 249 },
      { uid: "b", createdMs: from + 5, paid: false, paidMs: null, amountInr: 999 },
      { uid: null, createdMs: from + 6, paid: false, paidMs: null, amountInr: 499 },
      { uid: "a", createdMs: from - 99, paid: true, paidMs: from - 1, amountInr: 1 }, // before the window
    ],
    { a: { country: "IN", region: "MH", city: "Pune" }, b: null },
    from,
  );
  const pune = out.rows.find((r: any) => r.city === "Pune");
  assert.deepEqual(pune, { country: "IN", region: "MH", city: "Pune", visits: 10, signups: 2, checkouts: 2, paidOrders: 2, buyers: 1, revenueInr: 1248 });
  const unknown = out.rows.find((r: any) => r.country === null);
  assert.equal(unknown.checkouts, 2);
  assert.equal(unknown.paidOrders, 0);
  assert.deepEqual(out.totals, { visits: 14, signups: 2, checkouts: 4, paidOrders: 2, buyers: 1, revenueInr: 1248 });
  assert.equal(parseDays("/x?days=30"), 30);
  assert.equal(parseDays("/x?days=9999"), 7);
});

function adminWorld(): any {
  const reads: string[] = [];
  const snap = (id: string, data: any) => ({ id, exists: true, data: () => data });
  const q = (docs: any[]) => ({ where: () => q(docs), orderBy: () => q(docs), limit: () => q(docs), get: async () => (reads.push("payOrders"), { docs }) });
  const orders = [snap("o1", { uid: "a", status: "paid", paymentId: "pay_1", paidAt: NOW - 1000, createdAt: NOW - 2000, amountPaise: 99900 })];
  const adminFirestore = {
    collection: (c: string) => {
      if (c === "payOrders") return q(orders);
      return { doc: (id: string) => ({ c, id, get: async () => (reads.push(`${c}/${id}`), c === "geoDaily" && id === "2030-06-16" ? snap(id, { counts: { "IN|MH|Pune|v": 3 } }) : { exists: false }) }) };
    },
    getAll: async (...refs: any[]) => (reads.push("approxCities"), refs.map((r: any) => (r.id === "a" ? snap("a", { last: { city: "Pune", region: "MH", country: "IN", at: NOW } }) : { exists: false }))),
  };
  return { reads, adminFirestore };
}

test("admin route: a non-admin is refused BEFORE any read; an admin gets places + counts only (no uid / ids)", async () => {
  const w = adminWorld();
  const refused = makeRes();
  await createAdminVisitorsByCityRoutes({ sendJson, adminFirestore: w.adminFirestore, requireAdmin: async () => ({ ok: false, status: 403, error: "Forbidden" }), now: () => NOW }).handle(makeReq(undefined, { __url: "/api/admin/visitors-by-city?days=7" }), refused);
  assert.equal(refused.statusCode, 403);
  assert.deepEqual(w.reads, []);
  const ok = makeRes();
  await createAdminVisitorsByCityRoutes({ sendJson, adminFirestore: w.adminFirestore, requireAdmin: async () => ({ ok: true, uid: "admin" }), now: () => NOW, env: {} }).handle(makeReq(undefined, { __url: "/api/admin/visitors-by-city?days=7" }), ok);
  assert.equal(ok.statusCode, 200);
  assert.equal(ok.body.days, 7);
  assert.deepEqual(ok.body.rows, [{ country: "IN", region: "MH", city: "Pune", visits: 3, signups: 0, checkouts: 1, paidOrders: 1, buyers: 1, revenueInr: 999 }]);
  const text = JSON.stringify(ok.body);
  for (const leak of ['"a"', "pay_1", "o1", "uid"]) assert.ok(!text.includes(leak), `leaked ${leak}`);
});

test("adminStudents approxCityFields: first/last place only; malformed -> null", () => {
  assert.deepEqual(approxCityFields({ first: { city: "Pune", region: "MH", country: "IN", at: 5 }, last: { city: "Mumbai", region: "MH", country: "IN", at: 9 }, ip: "1.2.3.4" }), {
    first: { city: "Pune", region: "MH", country: "IN", atMs: 5 },
    last: { city: "Mumbai", region: "MH", country: "IN", atMs: 9 },
  });
  assert.equal(approxCityFields({ first: { country: "india" } }), null);
  assert.equal(approxCityFields(undefined), null);
});
