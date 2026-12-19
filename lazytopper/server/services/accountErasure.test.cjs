/**
 * accountErasure.test.cjs — guards for the DPDP map-walking account erasure.
 *
 * Run: node --test lazytopper/server/services/accountErasure.test.cjs
 * Wired into `lazytopper` test:matrix:all, which CI gates on every PR. A test that
 * nothing executes is not a gate — and `ci_docs_lane_acceptance.mjs` enumerates every
 * server/**\/*.test.cjs from disk and fails when one is missing from that chain.
 *
 * ★★ THE PROPERTY THAT MATTERS MOST is not "documents get deleted". It is that a
 * delete which matched NOTHING is reported as `notFound` and never as success.
 * `qrUploadSlots` keys the student's uid as a FIELD, so a doc-id delete against it
 * matches nothing, throws nothing, and returns cleanly. Ship that and a parent is
 * told the account was erased while the child's handwriting photographs are live.
 * Every zero-match assertion below exists for that one sentence.
 *
 * ★ THE SECOND PROPERTY: subcollections are targeted by their OWN path. Firestore
 * does not cascade, so asserting the parent was deleted proves nothing about the
 * orphan underneath it. Every subcollection assertion here names the CHILD path.
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  createAccountErasureService,
  ensureTsRequireHook,
  loadStudentDataMap,
  planErasure,
  classifyLocation,
  storagePrefixFor,
  templateSegments,
  STRATEGY,
  STATUS,
  UID_FIELD,
} = require('./accountErasure.cjs');

/* ── in-memory Firestore ───────────────────────────────────────────────────────
   Paths are the keys, exactly as Firestore addresses them, so an assertion can name
   `learnerProfiles/u1/sessions/s1/messages/m1` literally rather than through a mock
   object graph. `listDocuments()` returns ancestor paths that hold no fields of
   their own — real Firestore's "missing documents", and the shape that hides
   orphaned subcollections from a `get()`.
   ─────────────────────────────────────────────────────────────────────────────── */
function makeFirestore(seed = {}, failOnDelete = null) {
  const docs = new Map(Object.entries(seed));
  const deleted = [];
  const updated = [];
  const queriedByField = [];

  function docRef(fullPath) {
    return {
      path: fullPath,
      id: fullPath.split('/').pop(),
      collection: (name) => collRef(`${fullPath}/${name}`),
      async get() {
        return { exists: docs.has(fullPath), id: this.id, ref: this, data: () => docs.get(fullPath) };
      },
      async delete() {
        if (failOnDelete && failOnDelete === fullPath) throw new Error(`simulated delete failure`);
        deleted.push(fullPath);
        docs.delete(fullPath);
      },
      // RAZORPAY-1 · Z7: an anonymise is an UPDATE of an existing document.
      async update(fields) {
        if (!docs.has(fullPath)) throw new Error(`NOT_FOUND: no document to update at ${fullPath}`);
        updated.push({ path: fullPath, fields });
        docs.set(fullPath, { ...docs.get(fullPath), ...fields });
      },
    };
  }

  function childDocPaths(collPath) {
    const prefix = `${collPath}/`;
    const out = new Set();
    for (const p of docs.keys()) {
      if (!p.startsWith(prefix)) continue;
      out.add(prefix + p.slice(prefix.length).split('/')[0]);
    }
    return [...out];
  }

  function snapshotOf(paths) {
    return {
      empty: paths.length === 0,
      size: paths.length,
      docs: paths.map((p) => ({ id: p.split('/').pop(), ref: docRef(p), data: () => docs.get(p) })),
    };
  }

  function collRef(collPath) {
    return {
      path: collPath,
      doc: (id) => docRef(`${collPath}/${id}`),
      async listDocuments() {
        return childDocPaths(collPath).map(docRef);
      },
      async get() {
        return snapshotOf(childDocPaths(collPath).filter((p) => docs.has(p)));
      },
      where(field, op, value) {
        queriedByField.push({ collection: collPath, field, op, value });
        return {
          async get() {
            return snapshotOf(
              childDocPaths(collPath).filter(
                (p) => docs.has(p) && op === '==' && docs.get(p) && field.split('.').reduce((o, k) => (o == null ? undefined : o[k]), docs.get(p)) === value
              )
            );
          },
        };
      },
    };
  }

  return { db: { collection: collRef }, docs, deleted, updated, queriedByField };
}

function makeBucket(names = []) {
  let live = [...names];
  const deleted = [];
  return {
    async getFiles({ prefix }) {
      return [
        live
          .filter((n) => n.startsWith(prefix))
          .map((name) => ({
            name,
            async delete() {
              deleted.push(name);
              live = live.filter((x) => x !== name);
            },
          })),
      ];
    },
    deleted,
    get live() {
      return live;
    },
  };
}

function makeAdmin(bucket, existingUsers = [], onDeleteUser = null) {
  const users = new Set(existingUsers);
  const authDeleted = [];
  return {
    authDeleted,
    auth: () => ({
      async deleteUser(uid) {
        if (onDeleteUser) onDeleteUser(uid);
        if (!users.has(uid)) {
          const e = new Error('There is no user record corresponding to the provided identifier.');
          e.code = 'auth/user-not-found';
          throw e;
        }
        users.delete(uid);
        authDeleted.push(uid);
      },
    }),
    storage: () => ({ bucket: () => bucket }),
  };
}

const UID = 'student-uid-1';
const OTHER = 'other-student-uid';

/** A seed that puts at least one document under every erasable real-map location. */
function realSeed(uid = UID) {
  return {
    [`users/${uid}`]: { email: 'x' },
    [`learnerProfiles/${uid}`]: { goal: 'x' },
    [`learnerProfiles/${uid}/sessions/s1`]: { t: 1 },
    [`learnerProfiles/${uid}/sessions/s1/messages/m1`]: { text: 'x' },
    [`learnerProfiles/${uid}/sessions/s1/messages/m2`]: { text: 'y' },
    [`learnerProfiles/${uid}/mistakeLogs/l1`]: {},
    [`learnerProfiles/${uid}/savedWorksheets/w1`]: {},
    [`learnerProfiles/${uid}/worksheetActivity/a1`]: {},
    [`sessionRecords/${uid}`]: {},
    [`sessionRecords/${uid}/records/r1`]: {},
    [`sessionRecords/${uid}/perQuestion/q1`]: {},
    [`sessionRecords/${uid}/fullMockPapers/p1`]: {},
    [`sessionRecords/${uid}/chapterTestPapers/c1`]: {},
    [`sessionRecords/${uid}/worksheetPapers/w1`]: {},
    [`sessionRecords/${uid}/iqChecks/iq1`]: {}, // IQ-RESULTS-1
    [`practiceInsights/${uid}`]: {},
    [`practiceInsights/${uid}/attempts/at1`]: {},
    [`practiceInsights/${uid}/feedbackNotes/n1`]: {},
    [`mockScoreHistory/${uid}`]: {},
    [`mockScoreHistory/${uid}/entries/e1`]: {},
    [`weakAreaSummary/${uid}`]: {},
    [`topicMastery/${uid}`]: {},
    [`learnerProgress/${uid}`]: {},
    [`srSchedules/${uid}`]: {},
    [`learningPaths/${uid}`]: {},
    [`dashboardPrefs/${uid}`]: {},
    [`tutorSessions/${uid}`]: {},
    [`tutorSessions/${uid}/topics/electricity`]: {},
    [`subscriptions/${uid}`]: {},
    // TRIAL-END-1 / EMAIL-NUDGE-1: the two email ledgers (server-only; the opt-out lives on trialEmails).
    [`trialEmails/${uid}`]: { status: 'sent', optedOut: true },
    [`nudgeEmails/${uid}`]: { d1: { status: 'sent' }, lastClaimMs: 1 },
    // RAZORPAY-1 · Z9: one record per applied pass payment — erased with the account.
    [`subscriptions/${uid}/payments/pay_A`]: { passType: 'month', pricePaidInr: 599 },
    // RAZORPAY-1 · Z7: FIELD-KEYED, and KEPT on erasure with uid -> "erased".
    'payOrders/order_A': { uid, passType: 'month', amountPaise: 59900, status: 'paid', paymentId: 'pay_A' },
    'payOrders/order_B': { uid, passType: 'till_boards', amountPaise: 239600, status: 'created' },
    // Another student's order — must survive untouched.
    'payOrders/order_Z': { uid: OTHER, passType: 'month', amountPaise: 59900, status: 'paid' },
    // TUTOR-KEY-TRUST-1: FIELD-KEYED dispute reports - DELETED with the account.
    'keyDisputeReports/u_2026-10-30_challenge_Q-1': { uid, questionId: 'Q-1', kind: 'challenge' },
    'keyDisputeReports/z_2026-10-30_opinion_Q-1': { uid: OTHER, questionId: 'Q-1', kind: 'opinion' },
    // ASK-PARENTS-PAY-1: FIELD-KEYED pay links — DELETED with the account (not an accounting record).
    'parentPayLinks/sha-link-a': { uid, firstName: 'Aarav', status: 'paid', orderIds: ['order_A'] },
    'parentPayLinks/sha-link-z': { uid: OTHER, firstName: 'Zoya', status: 'open', orderIds: [] },
    // PARENT-REPORT-1: FIELD-KEYED result snapshots a parent can open — DELETED with the account.
    'parentReports/sha-report-a': { uid, firstName: 'Aarav', subject: 'maths', awarded: 6, total: 10 },
    'parentReports/sha-report-b': { uid, firstName: 'Aarav', subject: 'science', awarded: 3, total: 5 },
    'parentReports/sha-report-z': { uid: OTHER, firstName: 'Zoya', subject: 'maths', awarded: 9, total: 10 },
    'parentFullReports/sha-full-a': { uid, report: { title: 'Maths · this month' }, revoked: false },
    'parentFullReports/sha-full-z': { uid: OTHER, report: { title: 'Science · this month' }, revoked: false },
    // METER-1: production writes ONLY the day documents; the parent stays missing.
    // LIMITS-1: the download-limits state document (Admin SDK only).
    [`usageLedger/${uid}/limits/state`]: { dl: [{ at: 1, id: 'abc', free: true }], firstFree: { download: true } },
    [`usageLedger/${uid}/days/2026-09-27`]: { calls: 1, costMicroInr: 246400 },
    // ★ FIELD-KEYED. The doc id is sha256(uploadToken); the student is a `uid` FIELD.
    'qrUploadSlots/sha-aaa': { uid, storagePath: `qr-uploads/${uid}/sha-aaa.jpg` },
    'qrUploadSlots/sha-bbb': { uid, storagePath: `qr-uploads/${uid}/sha-bbb.jpg` },
    // Another student's slot — must survive.
    'qrUploadSlots/sha-zzz': { uid: OTHER, storagePath: `qr-uploads/${OTHER}/sha-zzz.jpg` },
  };
}

function makeService(opts = {}) {
  const store = makeFirestore(opts.seed || realSeed(), opts.failOnDelete || null);
  const bucket = makeBucket(
    opts.files || [`qr-uploads/${UID}/sha-aaa.jpg`, `qr-uploads/${UID}/sha-bbb.jpg`, `qr-uploads/${OTHER}/sha-zzz.jpg`]
  );
  const admin = makeAdmin(bucket, opts.users === undefined ? [UID, OTHER] : opts.users, opts.onDeleteUser || null);
  const service = createAccountErasureService({
    firebaseAdmin: admin,
    adminFirestore: store.db,
    locations: opts.locations,
    resolveBucketName: () => 'test-bucket',
  });
  return { service, store, bucket, admin };
}

const byId = (result, id) => result.locations.find((r) => r.id === id);

/* ══════════════════════════════════════════════════════════════════════════════
   1 · THE MAP IMPORT SMOKE TEST  —  [FU-DPDP-MAP-SERVER-IMPORT-SMOKE]
   ★ EXECUTED, NOT INFERRED. SCOUT-1 could only reason that a server process can
   require studentDataMap.ts (a scout worktree has no node_modules). This runs it.
   ══════════════════════════════════════════════════════════════════════════════ */

test('SMOKE: a server process really can require studentDataMap.ts and read a non-empty map', () => {
  const locations = loadStudentDataMap();
  assert.ok(Array.isArray(locations), 'STUDENT_DATA_MAP must load as an array');
  assert.ok(locations.length > 0, 'the map must not be empty');
  // Structural, not a carried count: every entry must carry the four fields the
  // walker derives a strategy from, or the walk is guessing.
  for (const l of locations) {
    assert.equal(typeof l.id, 'string', `${l.id}: id`);
    assert.equal(typeof l.kind, 'string', `${l.id}: kind`);
    assert.equal(typeof l.path, 'string', `${l.id}: path`);
    assert.equal(typeof l.mechanism, 'string', `${l.id}: mechanism`);
  }
  // The partitions must account for every row — a count read from the run, never
  // carried from a brief.
  const kinds = new Map();
  for (const l of locations) kinds.set(l.kind, (kinds.get(l.kind) || 0) + 1);
  assert.equal(
    [...kinds.values()].reduce((a, b) => a + b, 0),
    locations.length,
    'kind partition must sum to the total'
  );
});

test('SMOKE: the .ts hook shim NEVER replaces a hook that is already installed', () => {
  const original = require.extensions['.ts'];
  const sentinel = () => {
    throw new Error('sentinel must not be called');
  };
  require.extensions['.ts'] = sentinel;
  try {
    const installed = ensureTsRequireHook();
    assert.equal(installed, false, 'must report that it installed nothing');
    assert.equal(require.extensions['.ts'], sentinel, "the gateway's own hook must stay authoritative");
  } finally {
    require.extensions['.ts'] = original;
  }
});

/* ══════════════════════════════════════════════════════════════════════════════
   2 · THE FULL AUDIT — every location classified, none spot-checked
   ══════════════════════════════════════════════════════════════════════════════ */

test('AUDIT: every location in the real map gets a supported strategy', () => {
  const plan = planErasure(loadStudentDataMap());
  const refused = plan.filter((p) => p.strategy === STRATEGY.UNSUPPORTED);
  assert.deepEqual(
    refused.map((p) => `${p.id}: ${p.reason}`),
    [],
    'a location the walker cannot classify would be silently un-erased'
  );
  assert.equal(plan.length, loadStudentDataMap().length, 'the plan must cover the whole map');
});

test('AUDIT: field-keyed is decided by the PATH, and matches every location with no {uid} segment', () => {
  const locations = loadStudentDataMap();
  const plan = planErasure(locations);

  // Independently re-derived from the map, NOT from the classifier under test.
  const expectedFieldKeyed = locations
    .filter(
      (l) =>
        (l.kind === 'firestore-collection' || l.kind === 'firestore-subcollection') &&
        !templateSegments(l.path).includes('{uid}') &&
        // GUEST-ABANDON-1: an address-keyed location is reached by emailKey, never as a uid field query.
        !templateSegments(l.path).includes('{emailKey}')
    )
    .map((l) => l.id)
    .sort();

  const actualFieldKeyed = plan
    .filter((p) => p.strategy === STRATEGY.FIRESTORE_FIELD_QUERY)
    .map((p) => p.id)
    .sort();

  assert.deepEqual(actualFieldKeyed, expectedFieldKeyed);
  assert.ok(actualFieldKeyed.length > 0, 'if this is ever empty the field-keyed guard has gone dark');
  for (const p of plan.filter((x) => x.strategy === STRATEGY.FIRESTORE_FIELD_QUERY)) {
    assert.equal(p.field, UID_FIELD, `${p.id} must name the field it queries`);
  }
});

test('AUDIT: every firestore-subcollection is walked, and ordered before its parent', () => {
  const locations = loadStudentDataMap();
  const plan = planErasure(locations);
  const subs = locations.filter((l) => l.kind === 'firestore-subcollection');
  assert.ok(subs.length > 0);

  const indexOf = new Map(plan.map((p, i) => [p.id, i]));
  for (const sub of subs) {
    const step = plan.find((p) => p.id === sub.id);
    assert.equal(step.strategy, STRATEGY.FIRESTORE_DOC_TREE, `${sub.id} must be walked as a document tree`);
    assert.ok(
      indexOf.get(sub.id) < indexOf.get(sub.parentId),
      `${sub.id} must be erased BEFORE ${sub.parentId} — Firestore does not cascade`
    );
  }
});

test('AUDIT: the auth account is erased LAST of everything that is actually erased', () => {
  const plan = planErasure(loadStudentDataMap());
  const erasable = plan.filter((p) =>
    [STRATEGY.FIRESTORE_DOC_TREE, STRATEGY.FIRESTORE_FIELD_QUERY, STRATEGY.STORAGE_PREFIX, STRATEGY.AUTH_ACCOUNT].includes(
      p.strategy
    )
  );
  assert.equal(
    erasable[erasable.length - 1].strategy,
    STRATEGY.AUTH_ACCOUNT,
    'deleting the identity first would leave any surviving data unattributable'
  );
});

test('AUDIT: an unscoped wildcard collection is REFUSED, never enumerated', () => {
  // The catastrophe these guards prevent: a future map entry of either shape would,
  // without them, delete EVERY student's documents in that collection.
  const shape = (path) =>
    classifyLocation({ id: 'hypothetical', kind: 'firestore-collection', path, mechanism: 'admin-sdk-required' });

  // (a) a wildcard document segment that no earlier {uid} scopes.
  const unscopedWildcard = shape('outer/{outerId}/inner/{uid}');
  assert.equal(unscopedWildcard.strategy, STRATEGY.UNSUPPORTED);
  assert.match(unscopedWildcard.reason, /not scoped by an earlier \{uid\}/);

  // (b) a NESTED path with no {uid} at all. A root `where()` cannot reach the
  //     student's documents here, so field-querying it would be a silent miss.
  const nestedNoUid = shape('someCollection/{docId}/inner/{innerId}');
  assert.equal(nestedNoUid.strategy, STRATEGY.UNSUPPORTED);
  assert.match(nestedNoUid.reason, /nested path with no \{uid\}/);

  // CONTROL: the same shapes, properly scoped, are accepted — so the two refusals
  // above are the guards firing and not the classifier rejecting everything.
  assert.equal(shape('someCollection/{uid}/inner/{innerId}').strategy, STRATEGY.FIRESTORE_DOC_TREE);
  assert.equal(shape('someCollection/{docId}').strategy, STRATEGY.FIRESTORE_FIELD_QUERY);
});

test('AUDIT: storagePrefixFor scopes to the student and nothing above them', () => {
  assert.equal(storagePrefixFor('qr-uploads/{uid}/{slotId}.{ext}', 'u1'), 'qr-uploads/u1/');
  assert.equal(storagePrefixFor('qr-uploads/{slotId}', 'u1'), null);
});

/* ══════════════════════════════════════════════════════════════════════════════
   3 · THE FIELD-KEYED DELETE — the failure this lane exists to prevent
   ══════════════════════════════════════════════════════════════════════════════ */

test('★★ FIXTURE INTEGRITY: a doc-id lookup on the field-keyed collection matches ZERO documents', async () => {
  // Without this, the fixture could quietly make a doc-id delete "work" and every
  // assertion below would be testing a hazard that is not present.
  const { store } = makeService();
  const docIdShape = await store.db.collection('qrUploadSlots').doc(UID).get();
  assert.equal(docIdShape.exists, false, 'the uid is a FIELD here — there is no document at that id');
  const fieldShape = await store.db.collection('qrUploadSlots').where('uid', '==', UID).get();
  assert.equal(fieldShape.size, 2, 'while the field query finds the student\'s slots');
});

test('★★ the field-keyed location is queried BY FIELD, not by document id', async () => {
  const { service, store } = makeService();
  await service.eraseAccount(UID);
  const query = store.queriedByField.find((q) => q.collection === 'qrUploadSlots');
  assert.ok(query, 'qrUploadSlots must be reached by a where() query');
  assert.deepEqual(
    { field: query.field, op: query.op, value: query.value },
    { field: 'uid', op: '==', value: UID }
  );
});

test('★★ the field-keyed location DELETES the student\'s documents — a doc-id delete finds none', async () => {
  // ★ Stated as an OUTCOME, with no query-shape assertion in front of it, so that
  // pointing this location back at a doc-id delete fails HERE and fails with the
  // real reason: zero documents matched, so the status is notFound, not deleted.
  const { service, store } = makeService();
  const result = await service.eraseAccount(UID);

  const row = byId(result, 'qrUploadSlots');
  assert.equal(row.status, STATUS.DELETED, 'zero matched would report notFound — that is the defect');
  assert.equal(row.deleted, 2);
  assert.ok(store.deleted.includes('qrUploadSlots/sha-aaa'));
  assert.ok(store.deleted.includes('qrUploadSlots/sha-bbb'));

  // ★ The doc-id path is a document that never existed. It must never be targeted.
  assert.ok(
    !store.deleted.includes(`qrUploadSlots/${UID}`),
    'a doc-id delete here matches nothing and is the whole defect'
  );
  // ★ Another student's slot must survive a per-student erasure.
  assert.ok(!store.deleted.includes('qrUploadSlots/sha-zzz'));
  assert.ok(store.docs.has('qrUploadSlots/sha-zzz'));
});

test('★★ a field-keyed delete that matches NOTHING reports notFound, not success', async () => {
  // Only the OTHER student has a slot, so the query is live and returns empty.
  const seed = realSeed();
  delete seed['qrUploadSlots/sha-aaa'];
  delete seed['qrUploadSlots/sha-bbb'];
  const { service } = makeService({ seed });

  const result = await service.eraseAccount(UID);
  const row = byId(result, 'qrUploadSlots');
  assert.equal(row.status, STATUS.NOT_FOUND, 'zero matched must NOT be reported as deleted');
  assert.equal(row.deleted, 0);
  assert.notEqual(row.status, STATUS.DELETED);
  // A zero-match is not a failure either — erasure stays idempotent.
  assert.equal(result.ok, true);
});

test('the caller can tell "erased N documents" from "matched nothing" for EVERY location', async () => {
  const { service } = makeService();
  const result = await service.eraseAccount(UID);
  for (const row of result.locations) {
    assert.ok(typeof row.status === 'string' && row.status.length > 0, `${row.id} must carry a status`);
    if (row.status === STATUS.DELETED) assert.ok(row.deleted > 0, `${row.id} deleted must be > 0`);
    if (row.status === STATUS.NOT_FOUND) assert.equal(row.deleted, 0, `${row.id} notFound must be 0`);
  }
});

/* ══════════════════════════════════════════════════════════════════════════════
   4 · SUBCOLLECTIONS — assert the CHILD path, never the parent
   ══════════════════════════════════════════════════════════════════════════════ */

test('★ subcollections are deleted EXPLICITLY, by their own child path', async () => {
  const { service, store } = makeService();
  await service.eraseAccount(UID);

  const mustBeDeleted = [
    `learnerProfiles/${UID}/sessions/s1/messages/m1`,
    `learnerProfiles/${UID}/sessions/s1/messages/m2`,
    `learnerProfiles/${UID}/sessions/s1`,
    `learnerProfiles/${UID}/mistakeLogs/l1`,
    `learnerProfiles/${UID}/savedWorksheets/w1`,
    `learnerProfiles/${UID}/worksheetActivity/a1`,
    `sessionRecords/${UID}/records/r1`,
    `sessionRecords/${UID}/perQuestion/q1`,
    `sessionRecords/${UID}/fullMockPapers/p1`,
    `sessionRecords/${UID}/chapterTestPapers/c1`,
    `sessionRecords/${UID}/worksheetPapers/w1`,
    `sessionRecords/${UID}/iqChecks/iq1`, // IQ-RESULTS-1
    `practiceInsights/${UID}/attempts/at1`,
    `practiceInsights/${UID}/feedbackNotes/n1`,
    `mockScoreHistory/${UID}/entries/e1`,
    `tutorSessions/${UID}/topics/electricity`,
  ];
  for (const p of mustBeDeleted) {
    assert.ok(store.deleted.includes(p), `child path never targeted: ${p}`);
    assert.equal(store.docs.has(p), false, `still readable after erasure: ${p}`);
  }
  // Nothing is left under the student anywhere.
  const survivors = [...store.docs.keys()].filter((p) => p.includes(UID));
  assert.deepEqual(survivors, [], 'an orphan under a deleted parent is still readable');
});

/* METER-1 (M4/M5) — the usage ledger is erased with the account.
   Seeded exactly as production writes it: day documents under a MISSING parent.
   Another student's ledger must survive.
   MUTATION: drop the `usageLedger.days` entry from studentDataMap.ts => RED. */
test('★ METER-1: erasure deletes the usage ledger — every day, under a parent that was never written', async () => {
  const seed = {
    [`usageLedger/${UID}/days/2026-09-26`]: { calls: 1, costMicroInr: 246400 },
    [`usageLedger/${UID}/days/2026-09-27`]: { calls: 2, costMicroInr: 4664 },
    [`usageLedger/${OTHER}/days/2026-09-27`]: { calls: 9, costMicroInr: 9 },
  };
  const { service, store } = makeService({ seed, files: [], users: [] });
  const result = await service.eraseAccount(UID);

  for (const p of [`usageLedger/${UID}/days/2026-09-26`, `usageLedger/${UID}/days/2026-09-27`]) {
    assert.ok(store.deleted.includes(p), `ledger day never targeted: ${p}`);
    assert.equal(store.docs.has(p), false, `ledger day still readable after erasure: ${p}`);
  }
  const days = byId(result, 'usageLedger.days');
  assert.equal(days.status, STATUS.DELETED);
  assert.equal(days.deleted, 2);
  // The never-written parent is honestly notFound — not a fake "deleted".
  assert.equal(byId(result, 'usageLedger').status, STATUS.NOT_FOUND);
  // Another student's ledger is untouched.
  assert.equal(store.docs.has(`usageLedger/${OTHER}/days/2026-09-27`), true);
});

/* LIMITS-1 — the download-limits state is erased with the account.
   MUTATION: drop the `usageLedger.limits` entry from studentDataMap.ts => RED. */
test('★ LIMITS-1: erasure deletes usageLedger/{uid}/limits/state; another student\'s survives', async () => {
  const seed = {
    [`usageLedger/${UID}/limits/state`]: { dl: [{ at: 1, id: 'abc', free: true }], firstFree: { download: true } },
    [`usageLedger/${OTHER}/limits/state`]: { dl: [] },
  };
  const { service, store } = makeService({ seed, files: [], users: [] });
  const result = await service.eraseAccount(UID);
  assert.ok(store.deleted.includes(`usageLedger/${UID}/limits/state`));
  assert.equal(store.docs.has(`usageLedger/${UID}/limits/state`), false);
  assert.equal(byId(result, 'usageLedger.limits').status, STATUS.DELETED);
  assert.equal(store.docs.has(`usageLedger/${OTHER}/limits/state`), true);
});

/* STUDENT-ACTIVITY-1 (R3, controller decision D5) — the activity log is erased with the
   account: EVERY day document (Firestore does not cascade, so deleting activityLog/{uid}
   alone would leave them readable), and the parent too when one exists. Another
   student's days must survive.
   MUTATION: drop the `activityLog.activityDays` entry from studentDataMap.ts => RED. */
test('★ STUDENT-ACTIVITY-1: erasure deletes EVERY activity day — under a missing parent', async () => {
  const seed = {
    [`activityLog/${UID}/activityDays/2026-09-25`]: { sections: { home: 1 } },
    [`activityLog/${UID}/activityDays/2026-09-26`]: { sections: { practice: 2 } },
    [`activityLog/${UID}/activityDays/2026-09-27`]: { events: { check_graded: 1 } },
    [`activityLog/${OTHER}/activityDays/2026-09-27`]: { sections: { notes: 9 } },
  };
  const { service, store } = makeService({ seed, files: [], users: [] });
  const result = await service.eraseAccount(UID);

  for (const d of ['2026-09-25', '2026-09-26', '2026-09-27']) {
    const p = `activityLog/${UID}/activityDays/${d}`;
    assert.ok(store.deleted.includes(p), `activity day never targeted: ${p}`);
    assert.equal(store.docs.has(p), false, `activity day still readable after erasure: ${p}`);
  }
  const days = byId(result, 'activityLog.activityDays');
  assert.equal(days.status, STATUS.DELETED);
  assert.equal(days.deleted, 3);
  assert.equal(byId(result, 'activityLog').status, STATUS.NOT_FOUND);
  assert.equal(store.docs.has(`activityLog/${OTHER}/activityDays/2026-09-27`), true);
  assert.deepEqual([...store.docs.keys()].filter((p) => p.startsWith(`activityLog/${UID}`)), []);
});

/* SOURCE-1 — signupSources/{uid} is a single server-only document keyed on the uid. The
   map entry is all erasure needs (it walks STUDENT_DATA_MAP); this proves it is deleted
   and that another student's document survives.
   MUTATION: drop the `signupSources` entry from studentDataMap.ts => RED. */
test('★ SOURCE-1: erasure deletes signupSources/{uid}, and only that one', async () => {
  const seed = {
    [`signupSources/${UID}`]: { ref: 'www.youtube.com', utm_source: 'youtube', landing: '/', gclid: false, fbclid: false },
    [`signupSources/${OTHER}`]: { ref: null, utm_source: 'google', landing: '/', gclid: true, fbclid: false },
  };
  const { service, store } = makeService({ seed, files: [], users: [] });
  const result = await service.eraseAccount(UID);

  assert.ok(store.deleted.includes(`signupSources/${UID}`), 'the source document was never targeted');
  assert.equal(store.docs.has(`signupSources/${UID}`), false, 'the source is still readable after erasure');
  assert.equal(byId(result, 'signupSources').status, STATUS.DELETED);
  assert.equal(store.docs.has(`signupSources/${OTHER}`), true, "another student's source was touched");
});

/* EMAIL-NUDGE-1 / TRIAL-END-1 — the email ledgers are server-only docs keyed on the uid.
   MUTATION: drop the `nudgeEmails` (or `trialEmails`) entry from studentDataMap.ts => RED. */
test('★ EMAIL-NUDGE-1: erasure deletes trialEmails/{uid} and nudgeEmails/{uid}, and only those', async () => {
  const seed = realSeed();
  seed[`nudgeEmails/${OTHER}`] = { d1: { status: 'sent' } };
  seed[`trialEmails/${OTHER}`] = { status: 'sent' };
  const { service, store } = makeService({ seed, files: [], users: [] });
  const result = await service.eraseAccount(UID);
  for (const c of ['trialEmails', 'nudgeEmails']) {
    assert.ok(store.deleted.includes(`${c}/${UID}`), `${c} was never targeted`);
    assert.equal(store.docs.has(`${c}/${UID}`), false, `${c} still readable after erasure`);
    assert.equal(byId(result, c).status, STATUS.DELETED);
    assert.equal(store.docs.has(`${c}/${OTHER}`), true, `another student's ${c} was touched`);
  }
});

test('SOURCE-1: an account with no source document (before the lane) erases cleanly as notFound', async () => {
  const { service } = makeService({ seed: {}, files: [], users: [] });
  const result = await service.eraseAccount(UID);
  assert.equal(byId(result, 'signupSources').status, STATUS.NOT_FOUND);
});

test('★ STUDENT-ACTIVITY-1: a WRITTEN activityLog parent is deleted too, AFTER its days', async () => {
  const seed = {
    [`activityLog/${UID}`]: { note: 'a parent some future writer created' },
    [`activityLog/${UID}/activityDays/2026-09-26`]: { sections: { practice: 2 } },
    [`activityLog/${UID}/activityDays/2026-09-27`]: { sections: { notes: 1 } },
  };
  const { service, store } = makeService({ seed, files: [], users: [] });
  const result = await service.eraseAccount(UID);
  assert.equal(byId(result, 'activityLog').status, STATUS.DELETED);
  assert.equal(byId(result, 'activityLog.activityDays').deleted, 2);
  const parentAt = store.deleted.indexOf(`activityLog/${UID}`);
  for (const d of ['2026-09-26', '2026-09-27']) {
    assert.ok(store.deleted.indexOf(`activityLog/${UID}/activityDays/${d}`) < parentAt, 'a day outlived its parent');
  }
  assert.deepEqual([...store.docs.keys()].filter((p) => p.startsWith('activityLog/')), []);
});

/* STUDENT-ACTIVITY-1 · controller decision D10 — the erasure race, erasure side.
   A batch verified just before this erasure commits AFTER the first sweep of
   activityDays but BEFORE the Auth account is deleted. Its route-side re-check then
   still finds the account, so the route keeps it. The second sweep, run after the
   Auth deletion, must remove it.
   MUTATION: delete the second-sweep block in accountErasure.cjs => RED. */
test('★★ D10 ERASURE RACE: an activity day written AFTER the first sweep, before Auth deletion, is removed by the second sweep', async () => {
  const late = `activityLog/${UID}/activityDays/2026-09-28`;
  const first = `activityLog/${UID}/activityDays/2026-09-27`;
  const ctx = {};
  const made = makeService({
    seed: { [first]: { sections: { home: 1 } } },
    files: [],
    users: [UID],
    onDeleteUser: () => {
      // The in-flight /api/activity write lands now: after the Firestore sweep, before
      // deleteUser. CONTROL: the first sweep had already removed the earlier day.
      assert.ok(ctx.store.deleted.includes(first), 'first sweep had not run yet');
      ctx.store.docs.set(late, { sections: { practice: 2 } });
    },
  });
  ctx.store = made.store;
  const result = await made.service.eraseAccount(UID);
  assert.equal(made.store.docs.has(late), false, 'a racing activity write survived the erasure');
  assert.deepEqual([...made.store.docs.keys()].filter((p) => p.startsWith(`activityLog/${UID}`)), []);
  const days = byId(result, 'activityLog.activityDays');
  assert.equal(days.status, STATUS.DELETED);
  assert.equal(days.resweptAfterAuth, 1);
  assert.equal(days.deleted, 2);
  assert.equal(result.ok, true);
});

test('D10: the second sweep touches only the activity path', async () => {
  const { service, store } = makeService({
    seed: {
      [`usageLedger/${UID}/days/2026-09-27`]: { calls: 1 },
      [`activityLog/${UID}/activityDays/2026-09-27`]: { sections: { home: 1 } },
    },
    files: [],
    users: [UID],
  });
  const result = await service.eraseAccount(UID);
  const swept = result.locations.filter((r) => 'resweptAfterAuth' in r).map((r) => r.id);
  assert.deepEqual(swept, ['activityLog.activityDays']);
  assert.equal(store.deleted.filter((p) => p.startsWith('usageLedger/')).length, 1);
});

test('★ a two-level-deep subcollection is reached, and reached BEFORE its parent', async () => {
  const { service, store } = makeService();
  await service.eraseAccount(UID);
  const msg = store.deleted.indexOf(`learnerProfiles/${UID}/sessions/s1/messages/m1`);
  const session = store.deleted.indexOf(`learnerProfiles/${UID}/sessions/s1`);
  const profile = store.deleted.indexOf(`learnerProfiles/${UID}`);
  assert.ok(msg >= 0 && session >= 0 && profile >= 0);
  assert.ok(msg < session, 'messages must go before their session');
  assert.ok(session < profile, 'sessions must go before the profile document');
});

/* ══════════════════════════════════════════════════════════════════════════════
   5 · THE MAP IS THE SPEC — coverage, and the fixture-map CONTROL
   ══════════════════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════════════════
   RAZORPAY-1 · Z7 / Z9 — payment records
   ══════════════════════════════════════════════════════════════════════════════ */

test('★★ Z7: payOrders are KEPT with uid -> "erased" — anonymised, never deleted, never another student’s', async () => {
  const { service, store } = makeService();
  const result = await service.eraseAccount(UID);
  const row = byId(result, 'payOrders');
  assert.equal(row.status, STATUS.ANONYMISED);
  assert.equal(row.anonymised, 2);
  assert.equal(row.deleted, 0, 'an anonymised location must not report a delete');
  // Kept, with every accounting field intact and only the uid replaced.
  assert.deepEqual(store.docs.get('payOrders/order_A'), {
    uid: 'erased', passType: 'month', amountPaise: 59900, status: 'paid', paymentId: 'pay_A',
  });
  assert.equal(store.docs.get('payOrders/order_B').uid, 'erased');
  assert.ok(!store.deleted.some((p) => p.startsWith('payOrders/')), 'a payment record was deleted');
  // Another student's order is untouched.
  assert.equal(store.docs.get('payOrders/order_Z').uid, OTHER);
  assert.ok(!store.updated.some((u) => u.path === 'payOrders/order_Z'));
  // Reached BY FIELD.
  const q = store.queriedByField.find((x) => x.collection === 'payOrders');
  assert.deepEqual({ field: q.field, value: q.value }, { field: 'uid', value: UID });
  // An anonymised location is handled — it is not "remaining" and does not fail the run.
  assert.ok(!result.remaining.some((r) => r.id === 'payOrders'));
  assert.equal(result.ok, true);
  assert.equal(result.summary.documentsAnonymised, 2);
});

test('★★ TUTOR-KEY-TRUST-1: a student\'s keyDisputeReports are DELETED by the uid FIELD, never another student\'s', async () => {
  const { service, store } = makeService();
  const result = await service.eraseAccount(UID);
  const row = byId(result, 'keyDisputeReports');
  assert.equal(row.status, STATUS.DELETED);
  assert.equal(row.deleted, 1);
  assert.ok(!store.docs.has('keyDisputeReports/u_2026-10-30_challenge_Q-1'));
  assert.ok(store.docs.has('keyDisputeReports/z_2026-10-30_opinion_Q-1'));
  const q = store.queriedByField.find((x) => x.collection === 'keyDisputeReports');
  assert.deepEqual({ field: q.field, value: q.value }, { field: 'uid', value: UID });
});

test('★★ ASK-PARENTS-PAY-1: parentPayLinks are DELETED by the uid FIELD — never another student’s, and the orders stay', async () => {
  const { service, store } = makeService();
  const result = await service.eraseAccount(UID);
  const row = byId(result, 'parentPayLinks');
  assert.ok(row, 'parentPayLinks is not in the erasure plan');
  assert.equal(store.docs.has('parentPayLinks/sha-link-a'), false, "the student's pay link survived erasure");
  assert.equal(store.docs.get('parentPayLinks/sha-link-z').uid, OTHER, "another student's link was touched");
  const q = store.queriedByField.find((x) => x.collection === 'parentPayLinks');
  assert.deepEqual({ field: q.field, value: q.value }, { field: 'uid', value: UID });
  // The order the link started is an accounting record: kept, anonymised (Z7), not deleted.
  assert.equal(store.docs.get('payOrders/order_A').uid, 'erased');
  assert.ok(!result.remaining.some((r) => r.id === 'parentPayLinks'));
});

test('★★ PARENT-REPORT-1: parentReports snapshots are DELETED by the uid FIELD — a parent link stops working, another student’s survives', async () => {
  const { service, store } = makeService();
  const result = await service.eraseAccount(UID);
  const row = byId(result, 'parentReports');
  assert.ok(row, 'parentReports is not in the erasure plan');
  assert.equal(store.docs.has('parentReports/sha-report-a'), false, "the student's result snapshot survived erasure");
  assert.equal(store.docs.has('parentReports/sha-report-b'), false, "the student's result snapshot survived erasure");
  assert.equal(store.docs.get('parentReports/sha-report-z').uid, OTHER, "another student's snapshot was touched");
  const q = store.queriedByField.find((x) => x.collection === 'parentReports');
  assert.deepEqual({ field: q.field, value: q.value }, { field: 'uid', value: UID });
  assert.ok(!result.remaining.some((r) => r.id === 'parentReports'));
});

test('★ Z7: a second erasure finds no payOrders under the uid -> notFound, and rewrites nothing', async () => {
  const { service, store } = makeService();
  await service.eraseAccount(UID);
  const updatesAfterFirst = store.updated.length;
  const second = await service.eraseAccount(UID);
  assert.equal(byId(second, 'payOrders').status, STATUS.NOT_FOUND);
  assert.equal(store.updated.length, updatesAfterFirst);
});

test('★★ Z9: subscriptions/{uid}/payments/* is deleted by its CHILD path, before the parent', async () => {
  const { service, store } = makeService();
  const result = await service.eraseAccount(UID);
  assert.equal(byId(result, 'subscriptions.payments').status, STATUS.DELETED);
  const child = store.deleted.indexOf(`subscriptions/${UID}/payments/pay_A`);
  const parent = store.deleted.indexOf(`subscriptions/${UID}`);
  assert.ok(child >= 0, 'the payment record survived the erasure');
  assert.ok(parent > child, 'the parent was deleted before its payments subcollection');
});

test('AUDIT: onErase "anonymise-uid" on a location whose doc id IS the uid is REFUSED, not guessed', () => {
  const docTree = classifyLocation({
    id: 'x', kind: 'firestore-collection', path: 'x/{uid}', mechanism: 'admin-sdk-required', exportable: true, onErase: 'anonymise-uid',
  });
  assert.equal(docTree.strategy, STRATEGY.UNSUPPORTED);
  const unknown = classifyLocation({
    id: 'y', kind: 'firestore-collection', path: 'y/{id}', mechanism: 'admin-sdk-required', exportable: true, onErase: 'shred',
  });
  assert.equal(unknown.strategy, STRATEGY.UNSUPPORTED);
  // CONTROL: the real map's payOrders is planned as an anonymising field query.
  const planned = planErasure(loadStudentDataMap()).find((p) => p.id === 'payOrders');
  assert.equal(planned.strategy, STRATEGY.FIRESTORE_FIELD_QUERY);
  assert.equal(planned.anonymise, true);
  // And nothing else in the real map anonymises.
  assert.deepEqual(planErasure(loadStudentDataMap()).filter((p) => p.anonymise).map((p) => p.id), ['payOrders']);
});

test('every entry in the map is visited', async () => {
  const locations = loadStudentDataMap();
  const { service } = makeService();
  const result = await service.eraseAccount(UID);
  assert.deepEqual(
    result.locations.map((r) => r.id).sort(),
    locations.map((l) => l.id).sort(),
    'a location present in the map but absent from the result was never attempted'
  );
});

test('★ CONTROL: an entry added to a FIXTURE map is visited too (the list is not hardcoded)', async () => {
  const fixture = [
    { id: 'fixture.alpha', kind: 'firestore-collection', path: 'alpha/{uid}', mechanism: 'browser-sdk', exportable: true },
    { id: 'fixture.gemini', kind: 'third-party', path: 'https://example', mechanism: 'third-party-unreachable', exportable: false },
  ];
  const baseline = await makeService({ locations: fixture, seed: { [`alpha/${UID}`]: {} } }).service.eraseAccount(UID);
  assert.deepEqual(baseline.locations.map((r) => r.id).sort(), ['fixture.alpha', 'fixture.gemini']);

  // ★ The control: the map grew by one. A walker that reads the map picks it up; a
  // walker with a hardcoded list does not, and this assertion goes red.
  const grown = fixture.concat([
    { id: 'fixture.brand-new', kind: 'firestore-collection', path: 'brandNew/{uid}', mechanism: 'browser-sdk', exportable: true },
  ]);
  const after = await makeService({
    locations: grown,
    seed: { [`alpha/${UID}`]: {}, [`brandNew/${UID}`]: {} },
  }).service.eraseAccount(UID);

  assert.deepEqual(
    after.locations.map((r) => r.id).sort(),
    ['fixture.alpha', 'fixture.brand-new', 'fixture.gemini'],
    'the new fixture entry was not walked — the location list is hardcoded somewhere'
  );
  assert.equal(byId(after, 'fixture.brand-new').status, STATUS.DELETED);
});

/* ══════════════════════════════════════════════════════════════════════════════
   6 · HONESTY — what the server cannot reach
   ══════════════════════════════════════════════════════════════════════════════ */

test('★ the third-party-unreachable location is reported as NOT deleted, never skipped silently', async () => {
  const { service } = makeService();
  const result = await service.eraseAccount(UID);
  const unreachable = result.locations.filter((r) => r.mechanism === 'third-party-unreachable');
  assert.ok(unreachable.length > 0, 'the map must still carry an unreachable location');
  for (const row of unreachable) {
    assert.equal(row.status, STATUS.NOT_DELETABLE);
    assert.equal(row.deleted, 0);
    assert.ok(result.remaining.some((r) => r.id === row.id), `${row.id} must appear in remaining`);
  }
});

test('★ the client-local location is reported as NOT server-erasable, and blocks "complete"', async () => {
  const { service } = makeService();
  const result = await service.eraseAccount(UID);
  const local = result.locations.filter((r) => r.mechanism === 'client-local');
  assert.ok(local.length > 0);
  for (const row of local) {
    assert.equal(row.status, STATUS.NOT_SERVER_ERASABLE);
    assert.ok(result.remaining.some((r) => r.id === row.id));
  }
  assert.equal(
    result.complete,
    false,
    'a server-only erasure is provably incomplete and must never claim otherwise'
  );
});

/* ══════════════════════════════════════════════════════════════════════════════
   7 · IDEMPOTENCE, STORAGE, AUTH, PARTIAL FAILURE
   ══════════════════════════════════════════════════════════════════════════════ */

test('a second erasure succeeds and deletes nothing', async () => {
  const { service, store, bucket } = makeService();
  const first = await service.eraseAccount(UID);
  assert.ok(first.summary.documentsDeleted > 0);
  const deletedAfterFirst = store.deleted.length;
  const bucketAfterFirst = bucket.deleted.length;

  const second = await service.eraseAccount(UID);
  assert.equal(second.ok, true);
  assert.equal(second.summary.documentsDeleted, 0, 'the second run must delete nothing');
  assert.equal(store.deleted.length, deletedAfterFirst);
  assert.equal(bucket.deleted.length, bucketAfterFirst);
  for (const row of second.locations) {
    assert.notEqual(row.status, STATUS.DELETED, `${row.id} reported a delete on an already-erased account`);
    assert.notEqual(row.status, STATUS.FAILED, `${row.id}: ${row.error}`);
  }
});

test('the handwriting images are deleted by storage prefix, and only this student\'s', async () => {
  const { service, bucket } = makeService();
  const result = await service.eraseAccount(UID);
  const row = result.locations.find((r) => r.kind === 'storage-prefix');
  assert.equal(row.status, STATUS.DELETED);
  assert.equal(row.deleted, 2);
  assert.deepEqual(bucket.deleted.sort(), [`qr-uploads/${UID}/sha-aaa.jpg`, `qr-uploads/${UID}/sha-bbb.jpg`]);
  assert.deepEqual(bucket.live, [`qr-uploads/${OTHER}/sha-zzz.jpg`]);
});

test('an empty storage prefix reports notFound, not a delete', async () => {
  const { service } = makeService({ files: [`qr-uploads/${OTHER}/sha-zzz.jpg`] });
  const result = await service.eraseAccount(UID);
  const row = result.locations.find((r) => r.kind === 'storage-prefix');
  assert.equal(row.status, STATUS.NOT_FOUND);
  assert.equal(row.deleted, 0);
});

test('the auth account is deleted, and an absent one is notFound rather than a failure', async () => {
  const present = makeService();
  const r1 = await present.service.eraseAccount(UID);
  assert.equal(byId(r1, 'auth-account').status, STATUS.DELETED);
  assert.deepEqual(present.admin.authDeleted, [UID]);

  const absent = makeService({ users: [] });
  const r2 = await absent.service.eraseAccount(UID);
  assert.equal(byId(r2, 'auth-account').status, STATUS.NOT_FOUND);
  assert.equal(r2.ok, true);
});

test('★ a mid-run failure is surfaced with the REMAINING locations, and the run continues', async () => {
  const { service, store } = makeService({ failOnDelete: `learnerProfiles/${UID}/sessions/s1/messages/m1` });
  const result = await service.eraseAccount(UID);

  assert.equal(result.ok, false, 'a partial run must never report ok');
  assert.equal(byId(result, 'learnerProfiles.sessions.messages').status, STATUS.FAILED);

  // ★ The parent is SKIPPED, not deleted: removing it would strand the message that
  // survived, leaving it orphaned and still readable — the map's own warning.
  assert.equal(byId(result, 'learnerProfiles.sessions').status, STATUS.SKIPPED);
  assert.equal(byId(result, 'learnerProfiles').status, STATUS.SKIPPED);
  assert.ok(store.docs.has(`learnerProfiles/${UID}`), 'the ancestor must survive with its stranded child');

  const remainingIds = result.remaining.map((r) => r.id);
  for (const id of ['learnerProfiles.sessions.messages', 'learnerProfiles.sessions', 'learnerProfiles']) {
    assert.ok(remainingIds.includes(id), `${id} must be named in remaining`);
  }

  // ...and everything unrelated was still erased. A failure must not abort the run.
  assert.equal(byId(result, 'topicMastery').status, STATUS.DELETED);
  assert.equal(byId(result, 'qrUploadSlots').status, STATUS.DELETED);
  assert.equal(byId(result, 'auth-account').status, STATUS.DELETED);
});

/* ══════════════════════════════════════════════════════════════════════════════
   8 · AVAILABILITY — honest 503 inputs, never a silent partial run
   ══════════════════════════════════════════════════════════════════════════════ */

test('isAvailable is false, with a reason, when a dependency is missing', () => {
  const noAdmin = createAccountErasureService({ adminFirestore: {}, resolveBucketName: () => 'b' });
  assert.equal(noAdmin.isAvailable(), false);
  assert.match(noAdmin.unavailableReason(), /firebase-admin/);

  const noBucket = createAccountErasureService({
    firebaseAdmin: {},
    adminFirestore: {},
    resolveBucketName: () => '',
  });
  assert.equal(noBucket.isAvailable(), false);
  assert.match(noBucket.unavailableReason(), /bucket/);
});

test('eraseAccount refuses an empty uid rather than walking the map against ""', async () => {
  const { service } = makeService();
  await assert.rejects(() => service.eraseAccount(''), /requires a uid/);
  await assert.rejects(() => service.eraseAccount('   '), /requires a uid/);
  await assert.rejects(() => service.eraseAccount(undefined), /requires a uid/);
});

test('PAY-PHONE-1: erasure clears guestPhone on the account\'s claimed orders AND its unclaimed phone payments; others untouched', async () => {
  const PHONE = '+919876543948';
  const seed = {
    ...realSeed(),
    'payOrders/order_G1': { uid: UID, payer: 'guest', guestPhone: PHONE, passType: 'pack_mock', amountPaise: 9900, status: 'paid', paymentId: 'pay_G1' },
    'payOrders/order_G2': { uid: null, payer: 'guest', guestPhone: PHONE, passType: 'till_boards', amountPaise: 191700, status: 'paid_unclaimed', paymentId: 'pay_G2' },
    'payOrders/order_G3': { uid: null, payer: 'guest', guestPhone: '+917012345678', passType: 'pack_cbq', amountPaise: 19900, status: 'paid_unclaimed', paymentId: 'pay_G3' },
  };
  const store = makeFirestore(seed);
  const bucket = makeBucket([]);
  const admin = makeAdmin(bucket, [UID, OTHER]);
  const baseAuth = admin.auth;
  admin.auth = () => ({ ...baseAuth(), getUser: async (uid) => ({ uid, phoneNumber: uid === UID ? PHONE : null }) });
  const service = createAccountErasureService({ firebaseAdmin: admin, adminFirestore: store.db, resolveBucketName: () => 'test-bucket' });
  const result = await service.eraseAccount(UID);
  assert.equal(result.ok, true);
  assert.deepEqual(store.docs.get('payOrders/order_G1'), { uid: 'erased', payer: 'guest', guestPhone: null, passType: 'pack_mock', amountPaise: 9900, status: 'paid', paymentId: 'pay_G1' });
  assert.equal(store.docs.get('payOrders/order_G2').guestPhone, null);
  assert.equal(store.docs.get('payOrders/order_G2').uid, null, 'an unclaimed order never becomes this account\'s');
  assert.equal(store.docs.get('payOrders/order_G2').paymentId, 'pay_G2', 'the accounting record is kept');
  assert.equal(store.docs.get('payOrders/order_G2').status, 'erased_unclaimed', 'review fix 10: an admin information label');
  assert.equal(store.docs.get('payOrders/order_G1').status, 'paid', 'a claimed order keeps its status');
  assert.equal(store.docs.get('payOrders/order_G3').guestPhone, '+917012345678', 'another number is untouched');
  // Orders without the field are rewritten exactly as before (no guestPhone key added).
  assert.equal(Object.prototype.hasOwnProperty.call(store.docs.get('payOrders/order_A'), 'guestPhone'), false);
  assert.ok(!store.deleted.some((p) => p.startsWith('payOrders/')));
});

test('WHATSAPP-OPTIN-1: erasure clears the order\'s waOptIn (the WhatsApp number + consent) on the account\'s orders; orders without one are rewritten as before', async () => {
  const seed = {
    ...realSeed(),
    'payOrders/order_WA': { uid: UID, passType: 'pack_mock', amountPaise: 9900, status: 'paid', paymentId: 'pay_WA', waOptIn: { phone: '+919876543948', consentText: 'Send me updates on WhatsApp', consentVersion: 'wa-optin-v1', consentAt: 1, source: 'checkout' } },
  };
  const store = makeFirestore(seed);
  const service = createAccountErasureService({ firebaseAdmin: makeAdmin(makeBucket([]), [UID, OTHER]), adminFirestore: store.db, resolveBucketName: () => 'test-bucket' });
  const result = await service.eraseAccount(UID);
  assert.equal(result.ok, true);
  assert.equal(store.docs.get('payOrders/order_WA').waOptIn, null);
  assert.equal(store.docs.get('payOrders/order_WA').uid, 'erased');
  assert.equal(store.docs.get('payOrders/order_WA').paymentId, 'pay_WA', 'the accounting record is kept');
  assert.equal(Object.prototype.hasOwnProperty.call(store.docs.get('payOrders/order_A'), 'waOptIn'), false);
});

const WA = (phone) => ({ phone, consentText: 'Send me updates on WhatsApp', consentVersion: 'wa-optin-v1', consentAt: 1, source: 'checkout' });
const waRow = (p) => `waOptIns/${require('node:crypto').createHash('sha256').update(p).digest('hex')}`;
function waErase(seed, { phone = '+919876543948', email = null } = {}) {
  const store = makeFirestore({ ...realSeed(), ...seed });
  const admin = makeAdmin(makeBucket([]), [UID, OTHER]);
  const baseAuth = admin.auth;
  admin.auth = () => ({ ...baseAuth(), getUser: async (uid) => ({ uid, phoneNumber: uid === UID ? phone : null, email: uid === UID ? email : null, emailVerified: true }) });
  const service = createAccountErasureService({ firebaseAdmin: admin, adminFirestore: store.db, resolveBucketName: () => 'test-bucket' });
  return { store, run: () => service.eraseAccount(UID) };
}

test('WHATSAPP-OPTIN-1 (review): guestPhone sweep - waOptIn is cleared ONLY when it is the account\'s own number (a payer\'s different number on a recipient order stays); the account\'s waOptIns row is deleted', async () => {
  const PHONE = '+919876543948';
  const { store, run } = waErase({
    'payOrders/order_P1': { uid: null, payer: 'guest', guestPhone: PHONE, passType: 'pack_mock', amountPaise: 9900, status: 'paid_unclaimed', paymentId: 'pay_P1', waOptIn: WA('+919123456780') },
    'payOrders/order_P2': { uid: null, payer: 'guest', guestPhone: PHONE, passType: 'pack_cbq', amountPaise: 9900, status: 'created', waOptIn: WA(PHONE) },
    [waRow(PHONE)]: { phone: PHONE, packIds: [], lastAt: 1, source: 'sample' },
    [waRow('+917012345678')]: { phone: '+917012345678', packIds: [], lastAt: 1, source: 'sample' },
  });
  assert.equal((await run()).ok, true);
  assert.equal(store.docs.get('payOrders/order_P1').guestPhone, null, 'the recipient phone is the erased account\'s');
  assert.deepEqual(store.docs.get('payOrders/order_P1').waOptIn, WA('+919123456780'), 'the PAYER\'s different number is kept');
  assert.equal(store.docs.get('payOrders/order_P2').waOptIn, null);
  assert.equal(store.docs.get('payOrders/order_P1').paymentId, 'pay_P1');
  assert.equal(store.docs.has(waRow(PHONE)), false);
  assert.equal(store.docs.has(waRow('+917012345678')), true);
});

test('WHATSAPP-OPTIN-1 (review): guestEmail sweep (both branches) - waOptIn cleared only when it is the account\'s own phone', async () => {
  const PHONE = '+919876543948';
  const { store, run } = waErase({
    'payOrders/order_E1': { uid: null, payer: 'guest', checkoutWho: true, guestEmail: 'child.k@gmail.com', passType: 'till_boards', amountPaise: 191700, status: 'paid_unclaimed', paymentId: 'pay_E1', waOptIn: WA('+919123456780') },
    'payOrders/order_E2': { uid: null, payer: 'guest', checkoutWho: true, guestEmail: 'child.k@gmail.com', passType: 'pack_cbq', amountPaise: 9900, status: 'created', waOptIn: WA(PHONE) },
    'payOrders/order_E3': { uid: OTHER, payer: 'guest', checkoutWho: true, guestEmail: 'child.k@gmail.com', passType: 'pack_cbq', amountPaise: 19900, status: 'paid', paymentId: 'pay_E3', waOptIn: WA('+919123456780') },
    'payOrders/order_E4': { uid: OTHER, payer: 'guest', checkoutWho: true, guestEmail: 'child.k@gmail.com', passType: 'pack_cbq', amountPaise: 19900, status: 'paid', paymentId: 'pay_E4', waOptIn: WA(PHONE) },
  }, { phone: PHONE, email: 'Child.K@Gmail.com' });
  assert.equal((await run()).ok, true);
  const d = (id) => store.docs.get(`payOrders/${id}`);
  assert.equal(d('order_E1').guestEmail, null);
  assert.deepEqual(d('order_E1').waOptIn, WA('+919123456780'), 'unclaimed branch: a different payer number stays');
  assert.equal(d('order_E2').waOptIn, null, 'unclaimed branch: the account\'s own number goes');
  assert.equal(d('order_E3').guestEmail, null);
  assert.deepEqual(d('order_E3').waOptIn, WA('+919123456780'), 'other-account branch: a different number stays');
  assert.equal(d('order_E4').waOptIn, null, 'other-account branch: the account\'s own number goes');
  assert.equal(d('order_E4').status, 'paid');
});

test('WHATSAPP-OPTIN-1 (review): an abandoned order with the account\'s opt-in number but no guestPhone / guestEmail / uid match is found by waOptIn.phone and only waOptIn is cleared', async () => {
  const PHONE = '+919876543948';
  const { store, run } = waErase({
    'payOrders/order_A1': { uid: null, payer: 'guest', selfPay: true, passType: 'pack_mock', amountPaise: 9900, status: 'created', waOptIn: WA(PHONE) },
    'payOrders/order_A2': { uid: null, payer: 'guest', selfPay: true, passType: 'pack_mock', amountPaise: 9900, status: 'created', waOptIn: WA('+919123456780') },
  });
  assert.equal((await run()).ok, true);
  assert.equal(store.docs.get('payOrders/order_A1').waOptIn, null);
  assert.equal(store.docs.get('payOrders/order_A1').status, 'created');
  assert.equal(store.docs.get('payOrders/order_A1').uid, null, 'never becomes this account\'s');
  assert.deepEqual(store.docs.get('payOrders/order_A2').waOptIn, WA('+919123456780'));
  assert.ok(store.queriedByField.some((q) => q.field === 'waOptIn.phone' && q.value === PHONE));
});

test('GUEST-ABANDON-1 review D3 + D2: erasure clears guestEmail on the account\'s guest orders, deletes its guest email ledger, KEEPS its stop record', async () => {
  const EMAIL = 'Child.K@Gmail.com';
  const { emailKey } = require('./emailSuppression.cjs');
  const key = emailKey(EMAIL);
  const otherKey = emailKey('someone.else@gmail.com');
  const seed = {
    ...realSeed(),
    'payOrders/order_W1': { uid: null, payer: 'guest', checkoutWho: true, guestEmail: 'child.k@gmail.com', guestPhone: '+919876543948', passType: 'till_boards', amountPaise: 191700, status: 'paid_unclaimed', paymentId: 'pay_W1' },
    'payOrders/order_W2': { uid: null, payer: 'guest', checkoutWho: true, guestEmail: 'child.k@gmail.com', passType: 'pack_mock', amountPaise: 9900, status: 'created' },
    'payOrders/order_W3': { uid: UID, payer: 'guest', checkoutWho: true, guestEmail: 'child.k@gmail.com', passType: 'pack_cbq', amountPaise: 19900, status: 'paid', paymentId: 'pay_W3' },
    'payOrders/order_W4': { uid: null, payer: 'guest', checkoutWho: true, guestEmail: 'someone.else@gmail.com', passType: 'pack_cbq', amountPaise: 19900, status: 'paid_unclaimed', paymentId: 'pay_W4' },
    [`guestNudgeEmails/${key}`]: { abandoned_board_pass: { status: 'sent' }, lastClaimMs: 1 },
    [`guestNudgeEmails/${otherKey}`]: { abandoned_board_pass: { status: 'sent' } },
    [`emailSuppression/${key}`]: { optedOut: true, source: 'guest-email' },
  };
  const store = makeFirestore(seed);
  const admin = makeAdmin(makeBucket([]), [UID, OTHER]);
  const baseAuth = admin.auth;
  admin.auth = () => ({ ...baseAuth(), getUser: async (uid) => ({ uid, email: uid === UID ? EMAIL : null, emailVerified: true }) });
  const service = createAccountErasureService({ firebaseAdmin: admin, adminFirestore: store.db, resolveBucketName: () => 'test-bucket' });
  const result = await service.eraseAccount(UID);
  assert.equal(result.ok, true);
  const w1 = store.docs.get('payOrders/order_W1');
  assert.equal(w1.guestEmail, null); assert.equal(w1.guestPhone, null);
  assert.equal(w1.status, 'erased_unclaimed'); assert.equal(w1.paymentId, 'pay_W1', 'the accounting record is kept');
  assert.equal(store.docs.get('payOrders/order_W2').guestEmail, null);
  assert.equal(store.docs.get('payOrders/order_W2').status, 'created');
  assert.equal(store.docs.get('payOrders/order_W3').guestEmail, null, 'a claimed order is anonymised by uid and loses guestEmail');
  assert.equal(store.docs.get('payOrders/order_W3').uid, 'erased');
  assert.equal(store.docs.get('payOrders/order_W4').guestEmail, 'someone.else@gmail.com', 'another address is untouched');
  // The ledger for THIS address is deleted; another address's is not.
  assert.equal(store.docs.has(`guestNudgeEmails/${key}`), false);
  assert.equal(store.docs.has(`guestNudgeEmails/${otherKey}`), true);
  assert.equal(byId(result, 'guestNudgeEmails').status, STATUS.DELETED);
  // The stop record is KEPT on purpose and reported as such - never as deleted, never as a failure.
  assert.deepEqual(store.docs.get(`emailSuppression/${key}`), { optedOut: true, source: 'guest-email' });
  const stop = byId(result, 'emailSuppression');
  assert.equal(stop.status, STATUS.RETAINED);
  assert.ok(!result.remaining.some((r) => r.id === 'emailSuppression'));
  assert.ok(!store.deleted.some((p) => p.startsWith('payOrders/') || p.startsWith('emailSuppression/')));
});

test('GUEST-ABANDON-1: an {emailKey} location without an email-key rule, or the rule on another shape, is REFUSED', () => {
  const base = { kind: 'firestore-collection', mechanism: 'admin-sdk-required', exportable: true };
  assert.equal(classifyLocation({ ...base, id: 'a', path: 'a/{emailKey}' }).strategy, STRATEGY.UNSUPPORTED);
  assert.equal(classifyLocation({ ...base, id: 'b', path: 'b/{uid}', onErase: 'delete-by-email-key' }).strategy, STRATEGY.UNSUPPORTED);
  assert.equal(classifyLocation({ ...base, id: 'c', path: 'c/{emailKey}', onErase: 'retain-email-key' }).strategy, STRATEGY.FIRESTORE_EMAIL_KEY);
});

// ── GUEST-ABANDON-1 review D7 / D8 / D9 ─────────────────────────────────────────────────────────

function erasureWith(seed, authRecord) {
  const store = makeFirestore(seed);
  const admin = makeAdmin(makeBucket([]), [UID, OTHER]);
  const baseAuth = admin.auth;
  admin.auth = () => ({ ...baseAuth(), getUser: async (uid) => (uid === UID ? { uid, ...authRecord } : { uid }) });
  return { store, service: createAccountErasureService({ firebaseAdmin: admin, adminFirestore: store.db, resolveBucketName: () => 'test-bucket' }) };
}

test('review D7: an account whose email is NOT verified never reaches orders or records keyed by that address', async () => {
  const { emailKey } = require('./emailSuppression.cjs');
  const victim = 'victim.k@gmail.com';
  const order = { uid: null, payer: 'guest', checkoutWho: true, guestEmail: victim, guestPhone: '+919876543948', passType: 'till_boards', amountPaise: 191700, status: 'paid_unclaimed', paymentId: 'pay_V' };
  const ledger = { abandoned_board_pass: { status: 'sent' } };
  for (const authRecord of [{ email: victim, emailVerified: false }, { email: victim }]) {
    const { store, service } = erasureWith({ ...realSeed(), 'payOrders/order_V': { ...order }, [`guestNudgeEmails/${emailKey(victim)}`]: { ...ledger } }, authRecord);
    const result = await service.eraseAccount(UID);
    assert.equal(result.ok, true);
    assert.deepEqual(store.docs.get('payOrders/order_V'), order, 'the victim\'s paid order is untouched and still claimable');
    assert.deepEqual(store.docs.get(`guestNudgeEmails/${emailKey(victim)}`), ledger);
  }
});

test('review D8: an order found by the email but owned by ANOTHER account loses only the erased address', async () => {
  const email = 'child.k@gmail.com';
  const other = { uid: OTHER, payer: 'guest', checkoutWho: true, guestEmail: email, guestPhone: '+917012345678', passType: 'pack_cbq', amountPaise: 19900, status: 'paid', paymentId: 'pay_O' };
  const { store, service } = erasureWith({ ...realSeed(), 'payOrders/order_O': { ...other } }, { email, emailVerified: true });
  await service.eraseAccount(UID);
  assert.deepEqual(store.docs.get('payOrders/order_O'), { ...other, guestEmail: null });
});

test('review D9: a guest order left `claimed` (grant never finished) on the erased account becomes erased_unclaimed', async () => {
  const claimed = { uid: UID, payer: 'guest', guestPhone: '+919876543948', passType: 'pack_mock', amountPaise: 9900, status: 'claimed', paymentId: 'pay_C', claimError: { code: 'grant_failed' } };
  const { store, service } = erasureWith({ ...realSeed(), 'payOrders/order_C': { ...claimed } }, {});
  await service.eraseAccount(UID);
  const after = store.docs.get('payOrders/order_C');
  assert.equal(after.uid, 'erased');
  assert.equal(after.status, 'erased_unclaimed');
  assert.equal(after.guestPhone, null);
  assert.equal(after.paymentId, 'pay_C', 'the accounting record is kept');
  // A non-guest order, or a guest order already granted, keeps its status.
  const { store: s2, service: e2 } = erasureWith({ ...realSeed(), 'payOrders/order_P': { uid: UID, payer: 'guest', status: 'paid', paymentId: 'p' } }, {});
  await e2.eraseAccount(UID);
  assert.equal(s2.docs.get('payOrders/order_P').status, 'paid');
});

/* VISITOR-GEO-1 — approxCities/{uid} is a single server-only document keyed on the uid; erasure removes it (and only it).
   MUTATION: drop the `approxCities` entry from studentDataMap.ts => RED. */
test('★ VISITOR-GEO-1: erasure deletes approxCities/{uid}, and only that one', async () => {
  const seed = {
    [`approxCities/${UID}`]: { first: { city: 'Pune', region: 'MH', country: 'IN', at: 1 } },
    [`approxCities/${OTHER}`]: { first: { city: 'Mumbai', region: 'MH', country: 'IN', at: 1 } },
  };
  const { service, store } = makeService({ seed, files: [], users: [] });
  const result = await service.eraseAccount(UID);
  assert.ok(store.deleted.includes(`approxCities/${UID}`), 'the city document was never targeted');
  assert.equal(store.docs.has(`approxCities/${UID}`), false, 'the city is still readable after erasure');
  assert.equal(byId(result, 'approxCities').status, STATUS.DELETED);
  assert.equal(store.docs.has(`approxCities/${OTHER}`), true, "another student's city was touched");
});

/* C12-SIGNUP-FLOW-1 — studentClasses/{uid} is a single server-only document keyed on the uid.
   MUTATION: drop the `studentClasses` entry from studentDataMap.ts => RED. */
test('★ C12-SIGNUP-FLOW-1: erasure deletes studentClasses/{uid}, and only that one', async () => {
  const seed = {
    [`studentClasses/${UID}`]: { studentClass: '12', setBy: 'signup' },
    [`studentClasses/${OTHER}`]: { studentClass: '10', setBy: 'signup' },
  };
  const { service, store } = makeService({ seed, files: [], users: [] });
  const result = await service.eraseAccount(UID);
  assert.ok(store.deleted.includes(`studentClasses/${UID}`), 'the class document was never targeted');
  assert.equal(store.docs.has(`studentClasses/${UID}`), false, 'the class is still readable after erasure');
  assert.equal(byId(result, 'studentClasses').status, STATUS.DELETED);
  assert.equal(store.docs.has(`studentClasses/${OTHER}`), true, "another student's class was touched");
});
