/**
 * studentDataMap.test — the DRIFT GUARD.
 *
 * ★★ A data map written once is wrong within a month, and the erasure built on it then
 * reports success while leaving a child's data behind. So this suite does not trust the
 * map: it RE-DERIVES the collection set from the source tree on every run and fails if
 * the two disagree in either direction.
 *
 * ★ Every enumeration here carries a CONTROL. An absence claim from a scanner nobody
 * proved can fire is indistinguishable from a dead scanner, so each scan first proves it
 * finds something known to exist before its "nothing else found" is believed.
 */
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

import {
  STUDENT_DATA_MAP,
  adminOnlyLocations,
  unreachableLocations,
  firestoreCollectionNames,
  subcollectionsOf,
  NON_STUDENT_COLLECTIONS,
} from "./studentDataMap";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LAZYTOPPER = path.resolve(HERE, "..", ".."); // lazytopper/
const REPO = path.resolve(LAZYTOPPER, ".."); // repo root
const RULES = path.join(REPO, "firestore.rules");

function walk(dir: string, exts: readonly string[]): string[] {
  let out: string[] = [];
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry === "node_modules" || entry === "dist" || entry === ".git") continue;
    const full = path.join(dir, entry);
    let s;
    try {
      s = statSync(full);
    } catch {
      continue;
    }
    if (s.isDirectory()) out = out.concat(walk(full, exts));
    else if (exts.some((e) => entry.endsWith(e)) && !/\.test\./.test(entry)) out.push(full);
  }
  return out;
}

/**
 * Scan the product for Firestore top-level collection names.
 *
 * ★ Two forms must both be caught, and the second is the one a naive scan misses:
 *   doc(firestoreDb, "learnerProfiles", uid)     — a literal
 *   doc(firestoreDb, FIRESTORE_COLLECTION, uid)  — a CONSTANT
 * `subscriptions` and `qrUploadSlots` are reachable ONLY through the constant form, so a
 * literal-only scan silently under-reports by two collections — including the one holding
 * the child's entitlement.
 */
/**
 * ★ PURE. The scan is split from the file-walking on purpose.
 *
 * A parser that is only ever run over the real tree can be shown to ACCEPT something,
 * never to REJECT it — every "nothing else found" result is then unfalsifiable. Keeping
 * the text scan pure lets `collectionsInTexts` be driven with fixtures below, so the
 * guard's blind spots are demonstrated rather than assumed.
 */
function collectionsInTexts(texts: readonly string[]): Set<string> {
  const found = new Set<string>();
  const constants = new Map<string, string>();

  for (const text of texts) {
    // Resolve `const X = 'name';` so constant-named collections are not missed.
    for (const m of text.matchAll(
      /const\s+([A-Z][A-Z0-9_]*)\s*=\s*['"]([a-zA-Z][a-zA-Z0-9]*)['"]/g
    )) {
      constants.set(m[1], m[2]);
    }

    // Web SDK: collection(db, "name" | CONST, ...)
    //
    // ★ `\s*!?\s*` is load-bearing and was ADDED by USERS-1. `firestoreDb` is nullable, so
    // `doc(firestoreDb!, "x", uid)` is a legal and natural way to write a call site — and
    // the previous pattern required a comma immediately after the identifier, so the
    // non-null-assertion form slipped through the whole guard unseen. Found by a mutation
    // that was expected to go red and did not. No product call site uses that form today
    // (all 34 use the truthiness-guard style), so nothing was actually being missed — but
    // the next one written that way would have been invisible to the drift guard whose
    // entire promise is that no collection is missed.
    for (const m of text.matchAll(
      /(?:collection|doc)\(\s*(?:firestoreDb|db|firestore)\s*!?\s*,\s*(?:["'`]([a-zA-Z][a-zA-Z0-9]*)["'`]|([A-Z][A-Z0-9_]*))/g
    )) {
      if (m[1]) found.add(m[1]);
      else if (m[2] && constants.has(m[2])) found.add(constants.get(m[2])!);
    }

    // Admin SDK: adminFirestore.collection('name' | CONST | module.CONST)
    //
    // ★ GUEST-ABANDON-1 review D2: the optional `module.` prefix is load-bearing. A server file that imports a
    // module and writes `.collection(guestEmail.GUEST_NUDGE_EMAILS_COLLECTION)` was invisible to this guard (it
    // passed vacuously). The constant is still resolved from its `const X = 'name'` definition in whichever file.
    for (const m of text.matchAll(
      /\.collection\(\s*(?:['"`]([a-zA-Z][a-zA-Z0-9]*)['"`]|(?:[a-zA-Z_$][\w$]*\.)?([A-Z][A-Z0-9_]*))\s*\)/g
    )) {
      if (m[1]) found.add(m[1]);
      else if (m[2] && constants.has(m[2])) found.add(constants.get(m[2])!);
    }
  }
  return found;
}

function scanCollectionsFromSource(): Set<string> {
  const files = [
    ...walk(path.join(LAZYTOPPER, "src", "services"), [".ts"]),
    ...walk(path.join(LAZYTOPPER, "server"), [".cjs"]),
  ];
  return collectionsInTexts(files.map((f) => readFileSync(f, "utf8")));
}

/** Every `match /<name>/{uid}` block declared in firestore.rules. */
function scanCollectionsFromRules(): Set<string> {
  const text = readFileSync(RULES, "utf8");
  const found = new Set<string>();
  for (const m of text.matchAll(/match\s+\/([a-zA-Z][a-zA-Z0-9]*)\/\{uid\}/g)) found.add(m[1]);
  return found;
}

describe("studentDataMap — the source scanner, driven by FIXTURES", () => {
  // ★★ Run against the real tree the scanner can only ever be shown to ACCEPT. These
  // fixtures are the only place it can be shown to REJECT, and the only place its blind
  // spots are recorded as facts instead of assumptions.

  it("★ catches the literal form", () => {
    expect([...collectionsInTexts([`doc(firestoreDb, "alpha", uid)`])]).toEqual(["alpha"]);
  });

  it("★ catches the CONSTANT form, resolving the constant", () => {
    const text = `const FIRESTORE_COLLECTION = "beta";\ndoc(firestoreDb, FIRESTORE_COLLECTION, uid)`;
    expect([...collectionsInTexts([text])]).toEqual(["beta"]);
  });

  it("★★ catches the NON-NULL-ASSERTION form — the hole USERS-1 closed", () => {
    // `firestoreDb` is nullable, so this is a legal call site. Before USERS-1 the pattern
    // demanded a comma directly after the identifier and this returned an EMPTY set, so a
    // collection written this way was invisible to the entire drift guard. A mutation that
    // failed to go red is what exposed it.
    expect([...collectionsInTexts([`doc(firestoreDb!, "gamma", uid)`])]).toEqual(["gamma"]);
    expect([...collectionsInTexts([`collection(db !, "delta")`])]).toEqual(["delta"]);
  });

  it("★ catches the Admin-SDK .collection() form", () => {
    expect([...collectionsInTexts([`adminFirestore.collection('epsilon')`])]).toEqual(["epsilon"]);
    // GUEST-ABANDON-1 review D2: a constant read off an imported module.
    expect([...collectionsInTexts([`const OMEGA_COLLECTION = 'omega';`, `db.collection(mod.OMEGA_COLLECTION).doc(k)`])]).toEqual(["omega"]);
  });

  it("★★ REJECTS things that are not a top-level collection reference", () => {
    // Without a demonstrated rejection, "found nothing" is indistinguishable from a dead
    // scanner matching everything or nothing.
    expect([...collectionsInTexts([`const users = getUsers();`])]).toEqual([]);
    expect([...collectionsInTexts([`someOtherApi(firestoreDb, "zeta", uid)`])]).toEqual([]);
    expect([...collectionsInTexts([`doc(notTheDb, "eta", uid)`])]).toEqual([]);
    // An UNRESOLVED constant must not be invented as a collection name.
    expect([...collectionsInTexts([`doc(firestoreDb, UNKNOWN_CONST, uid)`])]).toEqual([]);
  });

  it("★ resolves constants across files, and finds every collection in a batch", () => {
    const found = collectionsInTexts([
      `const COLLECTION = "theta";`,
      `doc(firestoreDb, "iota", uid); adminDb.collection(COLLECTION);`,
    ]);
    expect([...found].sort()).toEqual(["iota", "theta"]);
  });
});

describe("studentDataMap — the scanners are alive (CONTROL)", () => {
  it("★ CONTROL: the source scan finds collections that certainly exist", () => {
    const found = scanCollectionsFromSource();
    // If these ever stop appearing, the scanner has died and every "no new collection"
    // result below is vacuous.
    expect(found.has("learnerProfiles")).toBe(true);
    expect(found.has("sessionRecords")).toBe(true);
    expect(found.size).toBeGreaterThanOrEqual(10);
  });

  it("★ CONTROL: the source scan resolves CONSTANT-named collections, not just literals", () => {
    const found = scanCollectionsFromSource();
    // `subscriptions` appears only as `doc(firestoreDb, FIRESTORE_COLLECTION, uid)` and
    // `qrUploadSlots` only as `.collection(COLLECTION)`. A literal-only scan misses both.
    expect(found.has("subscriptions")).toBe(true);
    expect(found.has("qrUploadSlots")).toBe(true);
  });

  it("★ CONTROL: the rules scan finds declared collections", () => {
    const declared = scanCollectionsFromRules();
    expect(declared.has("subscriptions")).toBe(true);
    expect(declared.size).toBeGreaterThanOrEqual(10);
  });
});

describe("studentDataMap — drift guard", () => {
  it("★★ every collection in the SOURCE is present in the map", () => {
    const found = scanCollectionsFromSource();
    const mapped = new Set(firestoreCollectionNames());
    // ★ The ONLY names exempt from the map are NON_STUDENT_COLLECTIONS (owner ruling
    // OR-3): server-only, identifier-free aggregates with nothing to erase. The
    // exemption list itself is pinned exactly in the next test.
    const exempt = new Set(NON_STUDENT_COLLECTIONS);
    const missing = [...found].filter((c) => !mapped.has(c) && !exempt.has(c)).sort();
    expect(
      missing,
      `Collection(s) exist in the product but are NOT in STUDENT_DATA_MAP: ${missing.join(", ")}. ` +
        `Any erasure built on this map would silently leave them behind — add them.`
    ).toEqual([]);
  });

  it("★★ the non-student exemption is EXACT, disjoint from the map, and not dead (OR-3)", () => {
    // An exemption list that can grow silently is how a drift guard stops guarding.
    // Exact (toEqual), so adding a name here is a deliberate, reviewed edit.
    // TRIAL-END-1 (review finding 1): `trialEmailDaily` — one counter per IST day, no uid.
    // OPS-REPORT-1: `opsReports` - the daily health email's send claim, one per IST day, no uid.
    // GST-INVOICE-1: `gstInvoiceCounters` - the last tax-invoice number issued, one doc per financial year, no uid.
    // GST-INVOICE-BACKDATE-1: `gstInvoiceEmailDaily` - the per-IST-day count of later invoice emails (form, reminder, invoice).
    expect([...NON_STUDENT_COLLECTIONS]).toEqual(["freeCheckDaily", "trialEmailDaily", "nudgeEmailDaily", "opsReports", "gstInvoiceCounters", "gstInvoiceEmailDaily", "adminMoves", "aiCostDaily", "visitDaily", "geoDaily"]);
    // An exempt name must never ALSO be a student-data location.
    const mapped = new Set(firestoreCollectionNames());
    expect(NON_STUDENT_COLLECTIONS.filter((c) => mapped.has(c))).toEqual([]);
    // CONTROL: the exemption is live — the scanner really finds the collection in the
    // server source, so this is not an exemption for something that does not exist.
    const found = scanCollectionsFromSource();
    for (const c of NON_STUDENT_COLLECTIONS) expect(found.has(c), `${c} not found in source`).toBe(true);
  });

  it("★★ every collection declared in firestore.rules is present in the map", () => {
    const declared = scanCollectionsFromRules();
    const mapped = new Set(firestoreCollectionNames());
    const missing = [...declared].filter((c) => !mapped.has(c)).sort();
    expect(missing, `Declared in firestore.rules but absent from the map: ${missing.join(", ")}`).toEqual(
      []
    );
  });

  it("★ records the collections firestore.rules does NOT declare", () => {
    const found = scanCollectionsFromSource();
    const declared = scanCollectionsFromRules();
    const undeclared = [...found].filter((c) => !declared.has(c)).sort();
    // `qrUploadSlots` falls through to the deny-all `match /{document=**}` catch-all, so
    // it is not erasable from a browser. If this set changes, the erasure architecture
    // changes.
    //
    // ★★ THIS WAS `["qrUploadSlots", "users"]` UNTIL USERS-1, and the assertion is still
    // EXACT (toEqual, not "contains") on purpose. `users` left this set because USERS-1
    // deleted the product's only `users` write — NOT because the collection became
    // declared or safe. Two consequences, both intended:
    //   1. Re-introducing a `users` write anywhere under src/services or server/ puts
    //      "users" back into `found`, and this assertion goes RED. That is the guard that
    //      keeps the identity sink closed.
    //   2. Anything else undeclared appearing here also goes RED — the general drift
    //      property is unchanged.
    // Do NOT relax this to a subset check to make a future write pass.
    // ★ `visitDaily` JOINED this set with QUICK-LEAVE-1: anonymous visit counters, Admin-SDK only, no client rule (deny-all catch-all); exempt, not student data.
    //
    //
    // ★ `freeCheckDaily` JOINED this set with FREE-CHECK-1a (owner ruling OR-3). It is a
    // server-only day document of three identifier-free counters, written only through
    // the Admin SDK, so — exactly like `qrUploadSlots` — it must match NO client rule and
    // fall through to the deny-all catch-all. It is here because it is undeclared on
    // purpose, not because the guard was loosened: the assertion is still EXACT.
    //
    // ★ `usageLedger` JOINED this set with METER-1. Same shape as the two above: written
    // only by server/services/usageLedger.cjs through the Admin SDK, read by no client,
    // so it is undeclared on purpose and falls to the deny-all catch-all. Unlike
    // `freeCheckDaily` it IS student data (uid-keyed) — it is in the map, not exempted.
    //
    // ★ `payOrders` JOINED this set with RAZORPAY-1. Written only by
    // server/routes/payments.cjs and passGrant.cjs through the Admin SDK; no client may
    // read or write a payment order, so it is undeclared on purpose (deny-all catch-all).
    // It IS student data (a `uid` field) — mapped, anonymised on erasure (Z7).
    //
    // ★ `activityLog` JOINED this set with STUDENT-ACTIVITY-1. Written only by
    // server/routes/studentActivity.cjs through the Admin SDK; the owner ruling makes it
    // ADMIN-ONLY, so no client rule may match it (deny-all catch-all). It IS student data
    // (uid-keyed) — in the map, erased and exported, not exempted.
    //
    // ★ `signupSources` JOINED this set with SOURCE-1. Written only by
    // server/routes/signupSource.cjs through the Admin SDK (create-only, verified uid); no
    // client may read or write it, so it is undeclared on purpose (deny-all catch-all).
    // `firestore.rules` is deliberately NOT edited. It IS student data (a doc per uid) — in
    // the map, erased and exported, not exempted.
    //
    // ★ `gradingResults` JOINED this set with LOW-END-1 R4. Written only by
    // server/services/fairUse.cjs (createGradingIdempotency) through the Admin SDK; no client
    // reads or writes it, so it is undeclared on purpose (deny-all catch-all). It IS student
    // data (uid-keyed graded results, 24 h) — in the map, erased and exported, not exempted.
    //
    // ★ `parentPayLinks` JOINED this set with ASK-PARENTS-PAY-1. Written only by
    // server/routes/parentPay.cjs through the Admin SDK; no client may read or write a pay
    // link (it holds the child's uid), so it is undeclared on purpose (deny-all catch-all).
    // It IS student data (a `uid` field) — in the map, deleted on erasure and exported.
    //
    // ★ `keyDisputeReports` JOINED this set with TUTOR-KEY-TRUST-1. Written only by
    // server/services/keyDisputes.cjs through the Admin SDK (a field-keyed `uid` report, one per
    // question/kind/day); no client reads or writes it (deny-all catch-all). It IS student data - in
    // the map, erased and exported, not exempted.
    //
    // ★ `trialEmails` JOINED this set with TRIAL-END-1. Written only by
    // server/services/trialEndingEmail.cjs through the Admin SDK (a transactional claim per
    // trial, then the outcome or a skip marker, and the unsubscribe opt-out); no client reads or
    // writes it, so it is undeclared on purpose (deny-all catch-all). It IS student data (a doc
    // per uid) - in the map, erased and exported, not exempted. Its day counter
    // `trialEmailDaily` (review finding 1) is uid-free and exempt, like `freeCheckDaily`.
    //
    // ★ `nudgeEmails` JOINED this set with EMAIL-NUDGE-1. Written only by
    // server/services/nudgeEmail.cjs through the Admin SDK (a transactional claim per email, then
    // the outcome or a skip marker); no client reads or writes it, so it is undeclared on purpose
    // (deny-all catch-all). It IS student data (a doc per uid) - in the map, erased and exported.
    // Its day counter `nudgeEmailDaily` is uid-free and exempt, like `trialEmailDaily`.
    //
    // ★ `packEntitlements` JOINED this set with PACKS-SERVER-1: server-only (Admin SDK), written by a verified
    // payment, deny-all catch-all, student data (erased + exported through this map).
    // ★ `usageCredits` JOINED this set with TOPUP-1. Written only by server/services/usageCredit.cjs
    // through the Admin SDK; no client reads or writes it, so it is undeclared on purpose (deny-all
    // catch-all). It IS student data (uid-keyed balance + grants) - in the map, erased and exported.
    //
    // ★ `parentReports` JOINED this set with PARENT-REPORT-1. Written only by
    // server/routes/parentReport.cjs through the Admin SDK; no client may read or write a
    // parent result link (it holds the student's uid), so it is undeclared on purpose
    // (deny-all catch-all; firestore.rules is NOT edited). It IS student data (a `uid`
    // field) — in the map, deleted on erasure and exported.
    //
    // ★ `opsReports` JOINED this set with OPS-REPORT-1. Written only by
    // server/services/opsReport.cjs through the Admin SDK; no client reads or writes it, so it is
    // undeclared on purpose (deny-all catch-all; firestore.rules is NOT edited). Uid-free and
    // exempt (NON_STUDENT_COLLECTIONS), like `trialEmailDaily`.
    //
    // ★ `emailSuppression` and `guestNudgeEmails` JOINED this set with GUEST-ABANDON-1 (and were only SEEN once
    // review D2 taught the scanner the `module.CONST` form). Written only by server/services/nudgeEmail.cjs through
    // the Admin SDK, keyed by an email-address hash; undeclared on purpose (deny-all catch-all). Mapped:
    // guestNudgeEmails deleted on erasure, emailSuppression deliberately retained (a stop request).
    // ★ `gstInvoiceCounters` JOINED this set with GST-INVOICE-1: one number per financial year, written only by
    // server/services/gstInvoice.cjs inside the issuing transaction; uid-free and exempt (NON_STUDENT_COLLECTIONS).
    // ★ `adminMoves` JOINED this set with ADMIN-MOVE-1: the admin purchase-move audit trail, uids only, written only by
    // server/services/adminMovePurchase.cjs through the Admin SDK (deny-all catch-all); exempt (NON_STUDENT_COLLECTIONS).
    // ★ `approxCities` (student data, mapped) and `geoDaily` (uid-free city counters, exempt) JOINED this set with
    // VISITOR-GEO-1: written only by server/routes/visitorGeo.cjs through the Admin SDK (deny-all catch-all).
    // ★ `revealedAnswers` JOINED this set with REVEAL-ANSWER-1: written only by server/services/revealedAnswers.cjs through the
    // Admin SDK from a verified sign-in (deny-all catch-all; firestore.rules NOT edited). Student data - mapped, erased, exported.
    expect(undeclared).toEqual(["activityLog", "adminMoves", "aiCostDaily", "approxCities", "emailSuppression", "freeCheckDaily", "geoDaily", "gradingResults", "gstInvoiceCounters", "gstInvoiceEmailDaily", "guestNudgeEmails", "keyDisputeReports", "nudgeEmailDaily", "nudgeEmails", "opsReports", "packEntitlements", "parentFullReports", "parentPayLinks", "parentReports", "payOrders", "qrUploadSlots", "revealedAnswers", "signupSources", "studentClasses", "trialEmailDaily", "trialEmails", "usageCredits", "usageLedger", "visitDaily"]);
  });

  it("★★ the map still declares `users` even though no code writes it (OWNER RULING)", () => {
    // ★★ READ BEFORE DELETING THIS TEST OR THE MAP ENTRY IT PINS.
    //
    // USERS-1 removed the product's only write to `users/{uid}`. The obvious follow-on —
    // "so drop it from the map" — is the ONE move that could make a future erasure lie
    // about its coverage: the COMMITTED firestore.rules are not the DEPLOYED rules, and
    // an erasure that never sweeps the path cannot discover it was wrong. Erasing a path
    // that was never written is a harmless no-op; failing to erase one that was is not.
    //
    // So the map deliberately holds a location no current code touches, and this test
    // exists so that is a decision rather than an oversight a later agent quietly undoes.
    const users = STUDENT_DATA_MAP.find((l) => l.id === "users");
    expect(users, "the `users` entry was removed from STUDENT_DATA_MAP — see this test").toBeDefined();
    expect(users!.path).toBe("users/{uid}");
    // Undeclared in rules => a browser delete is refused => the erasure needs the Admin SDK.
    expect(users!.mechanism).toBe("admin-sdk-required");
    // The notes must keep explaining WHY a write-less path stays mapped.
    expect(users!.notes).toMatch(/KEPT LISTED DELIBERATELY/);

    // CONTROL: `users` really is absent from the product source now, so the assertions
    // above are pinning the write-removed state and not silently passing on the old one.
    expect(scanCollectionsFromSource().has("users")).toBe(false);
  });
});

describe("studentDataMap — the AI usage ledger is STUDENT data (METER-1, M4)", () => {
  // ★★ The ledger is keyed on the student's uid, so it is erased with the account and
  // included in the export. Exempting it as NON_STUDENT would make both silently skip it.
  // MUTATION: move "usageLedger" into NON_STUDENT_COLLECTIONS (or drop either map entry)
  // => RED here.
  it("★★ usageLedger is mapped, uid-keyed, exportable, and NOT exempted", () => {
    const parent = STUDENT_DATA_MAP.find((l) => l.id === "usageLedger");
    const days = STUDENT_DATA_MAP.find((l) => l.id === "usageLedger.days");
    expect(parent, "usageLedger is missing from STUDENT_DATA_MAP").toBeDefined();
    expect(days, "usageLedger.days is missing from STUDENT_DATA_MAP").toBeDefined();
    expect(parent!.path).toBe("usageLedger/{uid}");
    expect(days!.path).toBe("usageLedger/{uid}/days/{dayKey}");
    expect(days!.kind).toBe("firestore-subcollection");
    expect(days!.parentId).toBe("usageLedger");
    expect(parent!.exportable).toBe(true);
    expect(days!.exportable).toBe(true);
    // Server-only: undeclared in rules, so only the Admin SDK can erase it.
    expect(parent!.mechanism).toBe("admin-sdk-required");
    expect(days!.mechanism).toBe("admin-sdk-required");
    expect(NON_STUDENT_COLLECTIONS).not.toContain("usageLedger");
    expect(firestoreCollectionNames()).toContain("usageLedger");
    expect(subcollectionsOf("usageLedger").map((l) => l.id)).toEqual(["usageLedger.days", "usageLedger.limits"]);
  });

  it("★ CONTROL: the source scan really finds the ledger's collection (the writer is live)", () => {
    expect(scanCollectionsFromSource().has("usageLedger")).toBe(true);
    // The subcollection segment must NOT surface as a phantom top-level collection.
    expect(scanCollectionsFromSource().has("days")).toBe(false);
  });

  it("★★ firestore.rules declares no client block for usageLedger — default-deny covers it", () => {
    expect(scanCollectionsFromRules().has("usageLedger")).toBe(false);
    expect(readFileSync(RULES, "utf8")).not.toMatch(/usageLedger/);
  });
});

describe("studentDataMap — the activity log is STUDENT data (STUDENT-ACTIVITY-1, R3)", () => {
  const parent = STUDENT_DATA_MAP.find((l) => l.id === "activityLog");
  const days = STUDENT_DATA_MAP.find((l) => l.id === "activityLog.activityDays");

  it("★★ activityLog is mapped, uid-keyed, exportable, admin-only and NOT exempted", () => {
    expect(parent, "activityLog missing from STUDENT_DATA_MAP").toBeDefined();
    expect(days, "activityLog.activityDays missing from STUDENT_DATA_MAP").toBeDefined();
    expect(parent!.path).toBe("activityLog/{uid}");
    expect(days!.path).toBe("activityLog/{uid}/activityDays/{dayKey}");
    expect(days!.kind).toBe("firestore-subcollection");
    expect(days!.parentId).toBe("activityLog");
    expect(parent!.exportable).toBe(true);
    expect(days!.exportable).toBe(true);
    expect(parent!.mechanism).toBe("admin-sdk-required");
    expect(days!.mechanism).toBe("admin-sdk-required");
    expect(parent!.onErase ?? "delete").toBe("delete");
    expect(days!.onErase ?? "delete").toBe("delete");
    expect(NON_STUDENT_COLLECTIONS).not.toContain("activityLog");
    expect(subcollectionsOf("activityLog").map((l) => l.id)).toEqual(["activityLog.activityDays"]);
  });

  it("★ CONTROL: the source scan really finds activityLog (the writer is live), and no phantom top-level activityDays", () => {
    expect(scanCollectionsFromSource().has("activityLog")).toBe(true);
    expect(scanCollectionsFromSource().has("activityDays")).toBe(false);
  });

  it("★★ D6 ADMIN-ONLY: firestore.rules never names activityLog, and the ONLY top-level recursive match is the deny-all", () => {
    const rules = readFileSync(RULES, "utf8");
    expect(rules).not.toMatch(/activityLog|activityDays/);
    expect(scanCollectionsFromRules().has("activityLog")).toBe(false);
    // Every `match /{document=**}` must be NESTED under a named collection, except one
    // top-level catch-all that denies everything. A top-level recursive wildcard that
    // allowed anything would expose activityLog/** — this is that check.
    const lines = rules.split(/\r?\n/);
    const topLevelRecursive: string[] = [];
    let depth = 0;
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i].replace(/\/\/.*$/, "");
      if (/match\s+\/\{document=\*\*\}/.test(line) && depth === 2) {
        topLevelRecursive.push(lines.slice(i, i + 3).join(" "));
      }
      depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
    }
    expect(topLevelRecursive).toHaveLength(1);
    expect(topLevelRecursive[0]).toMatch(/allow read, write: if false;/);
  });
});

describe("studentDataMap — where a new account came from is STUDENT data (SOURCE-1)", () => {
  // ★★ signupSources/{uid} holds the coarse landing source of the visit that created the
  // account (server/routes/signupSource.cjs). One document per uid, written create-only
  // through the Admin SDK, read only by the admin Students page. Student data: it is
  // mapped, erased and exported, never exempted.
  it("★★ signupSources is mapped, uid-keyed, exportable, admin-sdk-only and NOT exempted", () => {
    const loc = STUDENT_DATA_MAP.find((l) => l.id === "signupSources");
    expect(loc, "signupSources missing from STUDENT_DATA_MAP").toBeDefined();
    expect(loc!.kind).toBe("firestore-collection");
    expect(loc!.path).toBe("signupSources/{uid}");
    expect(loc!.mechanism).toBe("admin-sdk-required");
    expect(loc!.exportable).toBe(true);
    expect(NON_STUDENT_COLLECTIONS).not.toContain("signupSources");
  });

  it("★ CONTROL: the source scan really finds signupSources (the writer is live)", () => {
    expect(scanCollectionsFromSource().has("signupSources")).toBe(true);
  });

  it("★★ firestore.rules never names signupSources — default-deny covers it, and firestore.rules is not edited", () => {
    expect(scanCollectionsFromRules().has("signupSources")).toBe(false);
    const rules = readFileSync(RULES, "utf8");
    expect(rules).not.toMatch(/signupSources/);
  });

  it("★ the device half is listed under the existing local-storage entry, not as a new location", () => {
    const local = STUDENT_DATA_MAP.find((l) => l.id === "local-storage");
    expect(local!.holds).toContain("lazytopper.visitSource");
    expect(local!.holds).toContain("sessionStorage");
    expect(STUDENT_DATA_MAP.filter((l) => l.kind === "local-storage")).toHaveLength(1);
  });
});

describe("studentDataMap — stored grading results are STUDENT data (LOW-END-1 R4)", () => {
  // ★★ A retried check is answered from a stored result (fairUse.cjs createGradingIdempotency).
  // That result is the student's graded work, keyed on their uid, so it must be erased with
  // the account and included in the export. MUTATION: drop either entry => RED here (and the
  // drift guard above goes RED on the `gradingResults` collection the server writes).
  const parent = STUDENT_DATA_MAP.find((l) => l.id === "gradingResults");
  const attempts = STUDENT_DATA_MAP.find((l) => l.id === "gradingResults.attempts");

  it("★★ gradingResults is mapped, uid-keyed, exportable, admin-only and NOT exempted", () => {
    expect(parent, "gradingResults missing from STUDENT_DATA_MAP").toBeDefined();
    expect(attempts, "gradingResults.attempts missing from STUDENT_DATA_MAP").toBeDefined();
    expect(parent!.path).toBe("gradingResults/{uid}");
    expect(attempts!.path).toBe("gradingResults/{uid}/attempts/{attemptId}");
    expect(attempts!.kind).toBe("firestore-subcollection");
    expect(attempts!.parentId).toBe("gradingResults");
    expect(parent!.exportable).toBe(true);
    expect(attempts!.exportable).toBe(true);
    expect(parent!.mechanism).toBe("admin-sdk-required");
    expect(attempts!.mechanism).toBe("admin-sdk-required");
    expect(parent!.onErase ?? "delete").toBe("delete");
    expect(attempts!.onErase ?? "delete").toBe("delete");
    expect(NON_STUDENT_COLLECTIONS).not.toContain("gradingResults");
    expect(subcollectionsOf("gradingResults").map((l) => l.id)).toEqual(["gradingResults.attempts"]);
  });

  it("★ CONTROL: the source scan really finds gradingResults (the writer is live), and no phantom top-level attempts", () => {
    expect(scanCollectionsFromSource().has("gradingResults")).toBe(true);
    expect(scanCollectionsFromSource().has("attempts")).toBe(false);
  });

  it("★★ firestore.rules never names gradingResults — default-deny covers it", () => {
    expect(scanCollectionsFromRules().has("gradingResults")).toBe(false);
    expect(readFileSync(RULES, "utf8")).not.toMatch(/gradingResults/);
  });
});

describe("studentDataMap — per-location properties", () => {
  // ★★ PER-LOCATION, not one blanket assertion. A single "everything is mapped" check
  // passes while a collection is missing — which is exactly how this fails in production.
  const REQUIRED_IDS = [
    "auth-account",
    "users",
    "learnerProfiles",
    "learnerProfiles.sessions",
    "learnerProfiles.sessions.messages",
    "learnerProfiles.mistakeLogs",
    "learnerProfiles.savedWorksheets",
    "learnerProfiles.worksheetActivity",
    "sessionRecords",
    "sessionRecords.records",
    "sessionRecords.perQuestion",
    "sessionRecords.fullMockPapers",
    "sessionRecords.chapterTestPapers",
    "sessionRecords.worksheetPapers",
    "practiceInsights",
    "practiceInsights.attempts",
    "practiceInsights.feedbackNotes",
    "mockScoreHistory",
    "mockScoreHistory.entries",
    "weakAreaSummary",
    "topicMastery",
    "learnerProgress",
    "srSchedules",
    "learningPaths",
    "dashboardPrefs",
    "tutorSessions",
    "tutorSessions.topics",
    "subscriptions",
    "subscriptions.payments",
    "subscriptions.adminGrants",
    "payOrders",
    "usageLedger",
    "usageLedger.days",
    "usageLedger.limits",
    "activityLog",
    "activityLog.activityDays",
    "gradingResults",
    "gradingResults.attempts",
    "signupSources",
    "keyDisputeReports",
    "qrUploadSlots",
    "storage.qr-uploads",
    "local-storage",
    "third-party.gemini",
    // TRIAL-END-1 — the trial-ending email's ledger and the provider that delivers it.
    "trialEmails",
    "nudgeEmails",
    "third-party.email-provider",
  ] as const;

  for (const id of REQUIRED_IDS) {
    it(`★ maps location: ${id}`, () => {
      const loc = STUDENT_DATA_MAP.find((l) => l.id === id);
      expect(loc, `${id} is missing from STUDENT_DATA_MAP`).toBeDefined();
      expect(loc!.path.length).toBeGreaterThan(0);
      expect(loc!.holds.length).toBeGreaterThan(0);
    });
  }

  it("location ids are unique", () => {
    const ids = STUDENT_DATA_MAP.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("★ every subcollection names a parent that exists — Firestore does not cascade", () => {
    const ids = new Set(STUDENT_DATA_MAP.map((l) => l.id));
    for (const loc of STUDENT_DATA_MAP) {
      if (loc.kind === "firestore-subcollection") {
        expect(loc.parentId, `${loc.id} has no parentId`).toBeDefined();
        expect(ids.has(loc.parentId!), `${loc.id} parent ${loc.parentId} missing`).toBe(true);
      }
    }
  });

  it("★ the deep tutor-message subcollection is reachable through its parent chain", () => {
    // Two levels deep: a one-level delete strands these.
    const sessions = subcollectionsOf("learnerProfiles").map((l) => l.id);
    expect(sessions).toContain("learnerProfiles.sessions");
    const messages = subcollectionsOf("learnerProfiles.sessions").map((l) => l.id);
    expect(messages).toContain("learnerProfiles.sessions.messages");
  });
});

describe("studentDataMap — payment records are STUDENT data (RAZORPAY-1, Z7/Z9)", () => {
  // MUTATION: drop either entry, or move "payOrders" into NON_STUDENT_COLLECTIONS => RED.
  it("★★ payOrders is mapped, FIELD-keyed, exportable, anonymised (not deleted) on erasure", () => {
    const orders = STUDENT_DATA_MAP.find((l) => l.id === "payOrders");
    expect(orders, "payOrders is missing from STUDENT_DATA_MAP").toBeDefined();
    expect(orders!.kind).toBe("firestore-collection");
    // No {uid} segment: the uid is a FIELD, so export and erasure must QUERY it.
    expect(orders!.path).toBe("payOrders/{orderId}");
    expect(orders!.path).not.toContain("{uid}");
    expect(orders!.exportable).toBe(true);
    expect(orders!.mechanism).toBe("admin-sdk-required");
    expect(orders!.onErase).toBe("anonymise-uid");
    expect(NON_STUDENT_COLLECTIONS).not.toContain("payOrders");
    expect(firestoreCollectionNames()).toContain("payOrders");
    // Nothing else in the map is kept on erasure.
    expect(STUDENT_DATA_MAP.filter((l) => l.onErase === "anonymise-uid").map((l) => l.id)).toEqual([
      "payOrders",
    ]);
  });

  it("★★ subscriptions.payments is mapped under subscriptions, exportable, and DELETED on erasure", () => {
    const pays = STUDENT_DATA_MAP.find((l) => l.id === "subscriptions.payments");
    expect(pays, "subscriptions.payments is missing from STUDENT_DATA_MAP").toBeDefined();
    expect(pays!.kind).toBe("firestore-subcollection");
    expect(pays!.parentId).toBe("subscriptions");
    expect(pays!.path).toBe("subscriptions/{uid}/payments/{paymentRef}");
    expect(pays!.exportable).toBe(true);
    expect(pays!.mechanism).toBe("admin-sdk-required");
    expect(pays!.onErase === undefined || pays!.onErase === "delete").toBe(true);
    expect(subcollectionsOf("subscriptions").map((l) => l.id)).toEqual([
      "subscriptions.payments",
      "subscriptions.adminGrants",
    ]);
  });

  it("★★ ADMIN-EXTEND-1: subscriptions.adminGrants is mapped under subscriptions, admin-only, DELETED on erasure", () => {
    const grants = STUDENT_DATA_MAP.find((l) => l.id === "subscriptions.adminGrants");
    expect(grants, "subscriptions.adminGrants is missing from STUDENT_DATA_MAP").toBeDefined();
    expect(grants!.kind).toBe("firestore-subcollection");
    expect(grants!.parentId).toBe("subscriptions");
    expect(grants!.path).toBe("subscriptions/{uid}/adminGrants/{requestId}");
    expect(grants!.exportable).toBe(true);
    expect(grants!.mechanism).toBe("admin-sdk-required");
    expect(grants!.onErase === undefined || grants!.onErase === "delete").toBe(true);
    // The writer really uses this segment name (held as a property, not a top-level collection).
    const writer = readFileSync(path.join(LAZYTOPPER, "server", "services", "premiumExtension.cjs"), "utf8");
    expect(writer).toContain("adminGrants: 'adminGrants'");
    expect(scanCollectionsFromSource().has("adminGrants")).toBe(false);
  });

  it("★ CONTROL: the source scan really finds payOrders (the writer is live), and no phantom `payments`", () => {
    expect(scanCollectionsFromSource().has("payOrders")).toBe(true);
    expect(scanCollectionsFromSource().has("payments")).toBe(false);
  });

  it("★★ firestore.rules declares no client block for payOrders — default-deny covers it", () => {
    expect(scanCollectionsFromRules().has("payOrders")).toBe(false);
    expect(readFileSync(RULES, "utf8")).not.toMatch(/payOrders/);
  });
});

describe("studentDataMap — erasure architecture facts", () => {
  it("★★ subscriptions is admin-only because firestore.rules REFUSES client delete", () => {
    const rules = readFileSync(RULES, "utf8");
    // The literal rule that forces an admin-credential erasure path.
    expect(rules).toContain("allow delete: if false;");
    const subs = STUDENT_DATA_MAP.find((l) => l.id === "subscriptions")!;
    expect(subs.mechanism).toBe("admin-sdk-required");
  });

  it("★★ the handwriting images are mapped and admin-only", () => {
    const storage = STUDENT_DATA_MAP.find((l) => l.id === "storage.qr-uploads")!;
    expect(storage.kind).toBe("storage-prefix");
    expect(storage.mechanism).toBe("admin-sdk-required");
    // The path really is what the server writes.
    const channel = readFileSync(
      path.join(LAZYTOPPER, "server", "services", "qrUploadChannel.cjs"),
      "utf8"
    );
    expect(channel).toContain("const STORAGE_PREFIX = 'qr-uploads'");
    expect(storage.path.startsWith("qr-uploads/")).toBe(true);
  });

  it("★ qrUploadSlots is keyed by a uid FIELD, so erasure must QUERY not get-by-id", () => {
    const channel = readFileSync(
      path.join(LAZYTOPPER, "server", "services", "qrUploadChannel.cjs"),
      "utf8"
    );
    expect(channel).toContain("where('uid', '==', uid)");
    const slots = STUDENT_DATA_MAP.find((l) => l.id === "qrUploadSlots")!;
    expect(slots.notes).toMatch(/FIELD/);
  });

  it("★★ at least one location is provably unreachable from a browser", () => {
    const adminOnly = adminOnlyLocations().map((l) => l.id);
    // Each of these individually forces the server path.
    expect(adminOnly).toContain("subscriptions");
    expect(adminOnly).toContain("subscriptions.payments");
    expect(adminOnly).toContain("payOrders");
    expect(adminOnly).toContain("qrUploadSlots");
    expect(adminOnly).toContain("storage.qr-uploads");
    expect(adminOnly).toContain("users");
    expect(adminOnly).toContain("auth-account");
  });

  it("★★ the map names what CANNOT be deleted, so an export can disclose it", () => {
    const unreachable = unreachableLocations();
    expect(unreachable.length).toBeGreaterThan(0);
    expect(unreachable.map((l) => l.id)).toContain("third-party.gemini");
    // Not exportable and not deletable — the export must say so rather than omit it.
    expect(unreachable.every((l) => l.exportable === false)).toBe(true);
  });

  it("★ localStorage is client-local — a server-only erasure cannot reach the device", () => {
    const ls = STUDENT_DATA_MAP.find((l) => l.id === "local-storage")!;
    expect(ls.mechanism).toBe("client-local");
  });
});

describe("studentDataMap — LOGIN-HOME-1 check-one handover key", () => {
  it("★ lazytopper.checkOneHandover is listed under the existing local-storage entry (sessionStorage, never the uid)", () => {
    const local = STUDENT_DATA_MAP.find((l) => l.id === "local-storage");
    expect(local!.holds).toContain("`lazytopper.checkOneHandover`");
  });
});

describe("studentDataMap — HOME-LADDER-2 ladder marker key", () => {
  it("★ lazytopper.ladderQuestion is listed under the existing local-storage entry (sessionStorage, this tab)", () => {
    const local = STUDENT_DATA_MAP.find((l) => l.id === "local-storage");
    expect(local!.holds).toContain("`lazytopper.ladderQuestion`");
  });
});

describe("studentDataMap — FOLLOWUPS-2 F2 Start-here shown dedupe key", () => {
  it("★ lazytopper.startHereShown.<surface> is listed under the existing local-storage entry (sessionStorage, never the uid)", () => {
    const local = STUDENT_DATA_MAP.find((l) => l.id === "local-storage");
    expect(local!.holds).toContain("`lazytopper.startHereShown.<surface>`");
    expect(STUDENT_DATA_MAP.filter((l) => l.kind === "local-storage")).toHaveLength(1);
  });
});

describe("studentDataMap — FEEDBACK-2 repeat-ask keys", () => {
  it("★ the session flag and the `a` timestamp are described under the local-storage entry", () => {
    const local = STUDENT_DATA_MAP.find((l) => l.id === "local-storage");
    expect(local!.holds).toContain("`lazytopper.feedbackGradedAsked`");
    expect(local!.holds).toContain("`a`");
    expect(STUDENT_DATA_MAP.filter((l) => l.kind === "local-storage")).toHaveLength(1);
  });
});

describe("studentDataMap — email-address-keyed locations (GUEST-ABANDON-1 review D2)", () => {
  it("★★ guestNudgeEmails is deleted by email key on erasure; emailSuppression is RETAINED on purpose and says why", () => {
    const ledger = STUDENT_DATA_MAP.find((l) => l.id === "guestNudgeEmails");
    const stop = STUDENT_DATA_MAP.find((l) => l.id === "emailSuppression");
    expect(ledger?.path).toBe("guestNudgeEmails/{emailKey}");
    expect(ledger?.onErase).toBe("delete-by-email-key");
    expect(stop?.path).toBe("emailSuppression/{emailKey}");
    expect(stop?.onErase).toBe("retain-email-key");
    expect(stop?.notes).toMatch(/KEPT ON ERASURE, DELIBERATELY/);
    // CONTROL: the scanner really finds both (it did not before the module.CONST fix).
    const found = scanCollectionsFromSource();
    expect(found.has("guestNudgeEmails") && found.has("emailSuppression")).toBe(true);
  });
});

// VISITOR-GEO-1 — a student's approximate city is student data: mapped (so erasure deletes it and the export includes it),
// never exempt; the city-level counters are exempt (no id). MUTATION: drop the `approxCities` entry => RED.
describe("studentDataMap — VISITOR-GEO-1", () => {
  it("approxCities is mapped, admin-only, exportable; geoDaily is exempt and not mapped", () => {
    const loc = STUDENT_DATA_MAP.find((l) => l.id === "approxCities");
    expect(loc?.path).toBe("approxCities/{uid}");
    expect(loc?.mechanism).toBe("admin-sdk-required");
    expect(loc?.exportable).toBe(true);
    expect(NON_STUDENT_COLLECTIONS).not.toContain("approxCities");
    expect(NON_STUDENT_COLLECTIONS).toContain("geoDaily");
    expect(firestoreCollectionNames()).not.toContain("geoDaily");
  });
});
