'use strict';
// PAPER-UPLOAD-24-1 - the QR slot carries the desktop tray's page cap (incident 20 Dec 2026: a Class 12 Full Mock sent from a phone
// stopped at 8 pages). Server-validated: only 8, or 24 on a 'document' (paper) slot. Run: node --test server/services/qrUploadChannel.pages.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const { createQrUploadChannel, DEFAULT_SLOT_PAGES, PAPER_SLOT_PAGES, __internals } = require('./qrUploadChannel.cjs');

function fakeStore() {
  const docs = new Map();
  const doc = (id) => ({
    id,
    async get() { const d = docs.get(id); return { exists: !!d, id, data: () => (d ? { ...d } : undefined) }; },
    async set(v) { docs.set(id, { ...v }); },
    async update(v) { docs.set(id, { ...docs.get(id), ...v }); },
    async delete() { docs.delete(id); },
  });
  const collection = () => ({
    doc,
    where: () => ({ async get() { return { docs: [], empty: true }; }, limit: () => ({ async get() { return { docs: [], empty: true }; } }) }),
  });
  return { docs, adminFirestore: { collection } };
}

function channel() {
  process.env.VITE_FIREBASE_PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'test-project';
  const store = fakeStore();
  const ch = createQrUploadChannel({ firebaseAdmin: { storage: () => ({ bucket: () => ({}) }) }, adminFirestore: store.adminFirestore });
  return { ch, store };
}

test('a paper slot (document, 24) carries 24 to the phone; the default and every other surface stay 8', async () => {
  assert.equal(DEFAULT_SLOT_PAGES, 8);
  assert.equal(PAPER_SLOT_PAGES, 24);
  const { ch } = channel();
  const paper = await ch.mintSlot('u1', 'document', 24);
  assert.equal(paper.maxPages, 24);
  assert.equal((await ch.peekSlot(paper.uploadToken)).maxPages, 24);
  const legacy = await ch.mintSlot('u1', 'document');
  assert.equal(legacy.maxPages, 8, 'a desktop that sends no cap gets the old 8');
  assert.equal((await ch.peekSlot(legacy.uploadToken)).maxPages, 8);
});

test('not trusted from the client: any cap but 8/24, or 24 on a non-paper slot, is 8', async () => {
  const { ch } = channel();
  for (const [variant, cap] of [['document', 100], ['document', 25], ['document', '24'], ['document', [24]], ['document', -1], ['photo', 24], ['question', 24]]) {
    const slot = await ch.mintSlot('u1', variant, cap);
    assert.equal(slot.maxPages, 8, `${variant} / ${JSON.stringify(cap)}`);
  }
  assert.equal(__internals.slotPagesFor('document', 24), 24);
});

test('a slot stored before this field, or one whose stored cap was tampered with, reads back as 8', async () => {
  const { ch, store } = channel();
  const slot = await ch.mintSlot('u1', 'document', 24);
  const id = __internals.sha256(slot.uploadToken);
  store.docs.set(id, { ...store.docs.get(id), maxPages: 500 });
  assert.equal((await ch.peekSlot(slot.uploadToken)).maxPages, 8);
  const old = { ...store.docs.get(id) };
  delete old.maxPages;
  store.docs.set(id, old);
  assert.equal((await ch.peekSlot(slot.uploadToken)).maxPages, 8);
});
