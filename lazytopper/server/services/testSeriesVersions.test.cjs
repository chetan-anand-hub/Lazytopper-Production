'use strict';
// TS-VERSION-1 - Test Series paper VERSIONS on the server (owner rulings 8 Dec 2026 23:07 IST / 9 Dec 2026 03:12 IST).
// Run: node --test lazytopper/server/services/testSeriesVersions.test.cjs
// Proves: a version is attached to its paper (never a new paper; the count is unchanged); a sitting with no marker is checked
// against version 1 EXACTLY as before; a `tsv<n>-` sitting against version n only; an unknown or malformed version fails closed
// for that version's sittings alone; and the committed files load 210 papers (180 + 30) with every version attached.

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  canonicalQuestionTextHash,
  indexManifest,
  loadManifest,
  seriesPaperOf,
  verifySubmission,
  paperVersionOfWorksheetId,
  MANIFEST_FILES,
  VERSIONS_MANIFEST_PATH,
} = require('./testSeriesChecks.cjs');

const H = (t) => canonicalQuestionTextHash(t);
const base = {
  key: 'TS-CT-S07-4', paperCode: 'CT-S07-4', worksheetIdPrefix: 'ct-ts1p4-how-do-organisms-reproduce--',
  questionIds: ['A1', 'OLD', 'B2'], sectionBEQuestionIds: ['OLD', 'B2'], textHashes: { OLD: H('old text'), B2: H('kept text') },
};
const v2 = {
  ...base, version: 2,
  questionIds: ['A1', 'NEW', 'B2'], sectionBEQuestionIds: ['NEW', 'B2'], textHashes: { NEW: H('new text'), B2: H('kept text') },
};
const sitting = (marker, qs) => ({
  worksheetId: `ct-ts1p4-how-do-organisms-reproduce--${marker}mabc1234-xyz123`,
  questions: qs.map(([questionId, questionText]) => ({ questionId, questionText })),
});
const check = (m, body) => verifySubmission(body, seriesPaperOf(body, m));

test('a version is attached to its paper: the paper count is unchanged and nothing is dropped', () => {
  const m = indexManifest([base, v2]);
  assert.equal(m.count, 1);
  assert.equal(m.dropped, 0);
  assert.deepEqual([...m.byKey.get('TS-CT-S07-4').versions.keys()], [2]);
  // order does not matter (the versions file loads after the papers, but a version listed first still attaches)
  assert.equal(indexManifest([v2, base]).byKey.get('TS-CT-S07-4').versions.size, 1);
});

test('a sitting with NO marker is checked against version 1 exactly as before; the new row is refused on it', () => {
  const m = indexManifest([base, v2]);
  assert.deepEqual(check(m, sitting('', [['OLD', 'old text'], ['B2', 'kept text']])), { ok: true });
  assert.deepEqual(check(m, sitting('', [['NEW', 'new text']])), { ok: false, reason: 'not_a_written_question' });
  // without the versions entry at all, version 1 behaves identically (byte-for-byte the pre-lane rule)
  assert.deepEqual(check(indexManifest([base]), sitting('', [['OLD', 'old text'], ['B2', 'kept text']])), { ok: true });
});

test('a tsv2- sitting is checked against version 2 only: new text admitted; the old row or the old text refused', () => {
  const m = indexManifest([base, v2]);
  assert.deepEqual(check(m, sitting('tsv2-', [['NEW', 'new text'], ['B2', 'kept text']])), { ok: true });
  assert.deepEqual(check(m, sitting('tsv2-', [['OLD', 'old text']])), { ok: false, reason: 'not_a_written_question' });
  assert.deepEqual(check(m, sitting('tsv2-', [['NEW', 'old text']])), { ok: false, reason: 'question_text_mismatch' });
  // the same paper (key) is matched either way, so the check count / holds / free-test pin are the paper's
  assert.equal(seriesPaperOf(sitting('tsv2-', []), m).key, 'TS-CT-S07-4');
  assert.equal(seriesPaperOf(sitting('', []), m).key, 'TS-CT-S07-4');
});

test('an unknown version fails closed for that sitting; a malformed version entry is dropped without touching the paper', () => {
  const m = indexManifest([base, v2]);
  assert.deepEqual(check(m, sitting('tsv3-', [['NEW', 'new text']])), { ok: false, reason: 'unknown_paper_version' });
  for (const bad of [
    { ...v2, version: 1 },
    { ...v2, version: '2' },
    { ...v2, key: 'TS-NOPE' },
    { ...v2, worksheetIdPrefix: 'ct-ts1p4-other--' },
    { ...v2, textHashes: { NEW: 'x', B2: H('kept text') } },
    { ...v2, sectionBEQuestionIds: ['NEW', 'ZZZ'] },
  ]) {
    const mm = indexManifest([base, bad]);
    assert.equal(mm.count, 1);
    assert.equal(mm.dropped, 1, JSON.stringify(bad).slice(0, 80));
    assert.deepEqual(check(mm, sitting('', [['OLD', 'old text']])), { ok: true });
    assert.deepEqual(check(mm, sitting('tsv2-', [['NEW', 'new text']])), { ok: false, reason: 'unknown_paper_version' });
  }
  // a duplicate version: the first wins, the second is dropped
  const dup = indexManifest([base, v2, { ...v2, textHashes: { NEW: H('other'), B2: H('kept text') } }]);
  assert.equal(dup.dropped, 1);
  assert.deepEqual(check(dup, sitting('tsv2-', [['NEW', 'new text'], ['B2', 'kept text']])), { ok: true });
});

test('the marker: only right after the prefix; ids minted before this lane read as version 1', () => {
  const p = base.worksheetIdPrefix;
  assert.equal(paperVersionOfWorksheetId(`${p}mabc1234-xyz123`, p), 1);
  assert.equal(paperVersionOfWorksheetId(`${p}tsv2-mabc1234-xyz123`, p), 2);
  assert.equal(paperVersionOfWorksheetId(`${p}mabc1234-tsv2-xyz`, p), 1);
  assert.equal(paperVersionOfWorksheetId(`${p}tsv1-x`, p), 1);
  assert.equal(paperVersionOfWorksheetId('fm-ts1-s5--tsv2-x'), 2);
  assert.equal(paperVersionOfWorksheetId(''), 1);
  assert.equal(paperVersionOfWorksheetId(undefined), 1);
});

test('the committed files: 210 papers (180 + 30 focus sets), none dropped, 6 papers carry a version 2', () => {
  const errors = [];
  const m = loadManifest(MANIFEST_FILES, { error: (e) => errors.push(e) });
  assert.deepEqual(errors, []);
  assert.equal(m.count, 210);
  assert.equal(m.dropped, 0);
  assert.ok(MANIFEST_FILES.includes(VERSIONS_MANIFEST_PATH));
  const versioned = m.papers.filter((p) => p.versions.size > 0).map((p) => p.key).sort();
  assert.deepEqual(versioned, ['TS-CT-S07-4', 'TS-FM-M13', 'TS-FM-S16', 'TS-FM-S18', 'TS-FM-S5', 'TS-FS-M-LA-4']);
  for (const key of versioned) assert.deepEqual([...m.byKey.get(key).versions.keys()], [2]);
});
