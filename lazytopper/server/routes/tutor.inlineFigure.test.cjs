'use strict';
// TUTOR-INLINE-FIG-1 - the reply wording when the figure is rendered inline.
const test = require('node:test');
const assert = require('node:assert');
const { inlineFigureText } = require('./tutor.cjs');

test('panel pointers become "Here\'s the NCERT diagram:" and the teaching stays', () => {
  const r = inlineFigureText('Look at the diagram beside us: the heart has four chambers. The real NCERT page is right there in the panel.');
  assert.equal(r.changed, true);
  assert.ok(r.text.startsWith("Here's the NCERT diagram:"));
  assert.ok(r.text.includes('The heart has four chambers.'));
  assert.ok(!/beside us|in the panel/i.test(r.text));
});

test('text with no panel claim is untouched', () => {
  const r = inlineFigureText('The heart pumps blood.');
  assert.equal(r.changed, false);
  assert.equal(r.text, 'The heart pumps blood.');
});
