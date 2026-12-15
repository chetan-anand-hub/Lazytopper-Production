'use strict';
// TUTOR-INLINE-FIG-1 - the reply wording when the figure is rendered inline.
const test = require('node:test');
const assert = require('node:assert');
const {
  inlineFigureText, pageFigureText, honestPanelText, resolveAutoFigure, isReasoningLeak, normalizeFigures, normalizeShownFigures,
  createTutorRoute,
} = require('./tutor.cjs');

test('panel pointers become "Here\'s the NCERT diagram:" and the teaching stays', () => {
  const r = inlineFigureText('Look at the diagram beside us: the heart has four chambers. The real NCERT page is right there in the panel.');
  assert.equal(r.changed, true);
  // TUTOR-AUTO-FIG-1: the lead now closes the text (right above the image), never stranded mid-reply.
  assert.ok(r.text.endsWith("Here's the NCERT diagram:"));
  assert.ok(r.text.includes('The heart has four chambers.'));
  assert.ok(!/beside us|in the panel/i.test(r.text));
});

test('text with no panel claim is untouched', () => {
  const r = inlineFigureText('The heart pumps blood.');
  assert.equal(r.changed, false);
  assert.equal(r.text, 'The heart pumps blood.');
});

/* ── TUTOR-AUTO-FIG-1 ───────────────────────────────────────────────────────────────────────── */

test('eval ST01-03: the rewrite keeps line breaks, lists and paragraphs (was one flattened paragraph)', () => {
  const src = 'Stomata are tiny pores.\n\nLook at the diagram beside us: guard cells swell and the pore opens.\nLabels:\n- Guard cell\n- Stomatal pore\n- Chloroplast';
  const r = inlineFigureText(src);
  assert.equal(r.changed, true);
  assert.equal(r.text, "Stomata are tiny pores.\n\nGuard cells swell and the pore opens.\nLabels:\n- Guard cell\n- Stomatal pore\n- Chloroplast\n\nHere's the NCERT diagram:");
  const h = honestPanelText('Line one.\nIt is right there in the panel.\n- a\n- b', false);
  assert.equal(h.text, 'Line one.\nYou can open this chapter in your NCERT book with the "NCERT Ch" button below the chat.\n- a\n- b');
});

test('eval HM04 / ST02: Hinglish and Devanagari panel claims are caught too', () => {
  for (const claim of [
    'NCERT page बगल वाले panel में है।',
    'Diagram side panel check kar sakte ho.',
    'Diagram side mein dekho.',
    'चित्र पैनल में देखो।',
  ]) {
    const r = inlineFigureText(`Guard cells swell. ${claim}`);
    assert.equal(r.changed, true, claim);
    assert.ok(!/panel|बगल|पैनल|side mein/i.test(r.text), r.text);
    assert.ok(r.text.startsWith('Guard cells swell.'));
  }
  assert.equal(inlineFigureText('A solar panel turns light into electricity.').changed, false);
  assert.equal(honestPanelText('Diagram side panel mein hai.', false).text.startsWith('You can open this chapter'), true);
});

test('a page-only figure: a panel pointer becomes a pointer at the "See Fig. on NCERT" button', () => {
  const r = pageFigureText('The real NCERT page for this is right there in the panel. P = VI.');
  assert.equal(r.text, 'P = VI.\n\nTap the "See Fig. on NCERT" button below to open the exact NCERT page.');
});

test('eval HS05: an opening chain-of-thought preamble is a leak; normal replies are not', () => {
  for (const t of ['Thinking process:\n1. **Analyze the User\'s Query**', '**Thinking Process:**\n1.', '## Thought process: the student', '1. **Analyze the user\'s query:** Hinglish']) {
    assert.equal(isReasoningLeak(t), true, t);
  }
  for (const t of ['Reflex arc mein sensory neuron signal le jaata hai.', 'Let us think about this step by step: first, find D.', 'The thinking process behind Mendel\'s cross is simple.', '1. **Sensory neuron** carries the signal.']) {
    assert.equal(isReasoningLeak(t), false, t);
  }
});

const LP = [
  { key: 'nutrition-in-humans', label: 'Nutrition in humans (digestion + enzymes) — diagrams: Human alimentary canal', hasImage: true, hasNcertPage: true, cues: ['alimentary', 'canal', 'digestive', 'digestion', 'stomach', 'intestine'] },
  { key: 'respiration', label: 'Respiration (aerobic vs anaerobic + alveoli exchange)', hasImage: true, hasNcertPage: true },
  { key: 'transportation-heart-and-double-circulation', label: 'Transportation (heart chambers + double circulation) — diagrams: Human heart; Double circulation', hasImage: true, hasNcertPage: true, cues: ['heart', 'chamber', 'atrium', 'ventricle', 'double', 'circulation', 'circulatory'] },
  { key: 'transport-in-plants-xylem-phloem', label: 'Transport in plants (xylem vs phloem) — diagrams: Open stomatal pore; Experiment: CO₂ is needed for photosynthesis (KOH)', hasImage: true, hasNcertPage: true, cues: ['stomata', 'stoma', 'stomatal', 'guard', 'pore', 'transpiration'] },
  { key: 'excretion-nephron', label: 'Excretion (nephron + filtration → reabsorption → urine) — diagrams: Structure of a nephron; Human excretory system', hasImage: true, hasNcertPage: true, cues: ['nephron', 'kidney', 'filtration', 'urine', 'excretory', 'excretion', 'ureter', 'bladder'] },
];
const auto = (studentText, extra = {}) => resolveAutoFigure({ studentText, replyText: '', figures: LP, shownKeys: [], conceptLabel: '', ...extra });

test('resolveAutoFigure: the ask names the concept with NO diagram word -> that concept', () => {
  assert.equal(auto('how does the kidney make urine?'), 'excretion-nephron');
  assert.equal(auto('explain double circulation'), 'transportation-heart-and-double-circulation');
  assert.equal(auto('stomata open close kaise hota hai'), 'transport-in-plants-xylem-phloem');
  assert.equal(auto('what happens to food in the stomach'), 'nutrition-in-humans');
});

test('resolveAutoFigure: first explanation only; a visual ask repeats; a follow-up uses the reply; ties and no-match give nothing', () => {
  assert.equal(auto('tell me more about the heart', { shownKeys: ['transportation-heart-and-double-circulation'] }), null);
  assert.equal(auto('heart ka diagram dikhao', { shownKeys: ['transportation-heart-and-double-circulation'] }), 'transportation-heart-and-double-circulation');
  // "iska diagram dikhao" / Devanagari ask with nothing named -> the thread's current concept
  assert.equal(auto('iska diagram dikhao', { shownKeys: ['excretion-nephron'] }), 'excretion-nephron');
  assert.equal(auto('चित्र दिखाओ', { conceptLabel: 'Respiration (aerobic vs anaerobic + alveoli exchange)' }), 'respiration');
  // a bare follow-up: the reply is plainly about ONE listed concept
  assert.equal(auto('why?', { replyText: 'The nephron filters blood; urine forms after reabsorption in the kidney.' }), 'excretion-nephron');
  assert.equal(auto('ok', { replyText: 'Good. Shall we try a question?' }), null);
  // arrival concept, nothing shown yet
  assert.equal(auto('explain this', { conceptLabel: 'Respiration (aerobic vs anaerobic + alveoli exchange)' }), 'respiration');
  assert.equal(auto('hello'), null);
});

test('resolveAutoFigure: never when the student said they do not want a diagram (any turn of the last four)', () => {
  assert.equal(auto('explain the heart without a diagram'), null);
  assert.equal(auto('heart samjhao, diagram nahi chahiye'), null);
  assert.equal(auto('heart samjhao', { studentTexts: ['no diagrams please', 'heart samjhao'] }), null);
  assert.equal(auto('हृदय heart समझाओ, चित्र नहीं चाहिए'), null);
  assert.equal(auto('heart samjhao, diagram mat dikhao'), null);
  assert.equal(auto('explain the heart, skip the diagram'), null);
  assert.equal(auto('बिना चित्र heart समझाओ'), null);
});

test('cues and shownFigures are whitelisted at the trust boundary; cues never reach the label', () => {
  const [f] = normalizeFigures([{ key: 'excretion-nephron', label: 'Excretion', cues: ['kidney', 'BAD CUE', 7, 'x'.repeat(40)], hasImage: true }]);
  assert.deepEqual(f.cues, ['kidney']);
  assert.equal(f.label, 'Excretion');
  assert.deepEqual(normalizeShownFigures(['excretion-nephron', 'made-up', 'excretion-nephron', 3], new Set(['excretion-nephron'])), ['excretion-nephron']);
});

function route(text, events = []) {
  const prompts = [];
  const r = createTutorRoute({
    sendJson: (res, status, body) => { res.status = status; res.body = body; },
    readJson: async (req) => req.body,
    callGemini: async (model, contents) => { prompts.push(contents.map((c) => c.parts[0].text).join('\n')); return { text, finishReason: 'STOP' }; },
    GEMINI_TUTOR_MODEL: 'gemini-2.5-flash', GEMINI_MODEL: 'gemini-2.5-flash', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false,
    telemetry: { increment: (k) => events.push(k) },
  });
  return {
    prompts,
    send: async (body) => {
      const res = {};
      await r.handleTutorRequest({ body: { subject: 'science', topicKey: 'life-processes', topicLabel: 'Life Processes', figures: LP, ...body } }, res);
      return res;
    },
  };
}

test('route: a figure-bearing concept explained with no diagram word in the ask -> the figure is attached', async () => {
  const events = [];
  const res = await route('The kidney has about a million nephrons. Each one filters blood and makes urine.', events)
    .send({ messages: [{ role: 'student', content: 'how does the kidney work?' }] });
  assert.equal(res.status, 200);
  assert.equal(res.body.figure, 'excretion-nephron');
  assert.ok(events.includes('tutor.figure_auto'));
});

test('route: the same concept already shown in the thread is not repeated; the model\'s own valid tag still wins', async () => {
  const again = await route('Each nephron has a Bowman\'s capsule.').send({
    shownFigures: ['excretion-nephron'],
    messages: [{ role: 'student', content: 'how does the kidney work?' }, { role: 'tutor', content: 'Nephrons filter blood.' }, { role: 'student', content: 'tell me more about the nephron' }],
  });
  assert.equal(again.body.figure, null);
  const tagged = await route('Blood enters the heart.\n[[figure:transportation-heart-and-double-circulation]]').send({
    messages: [{ role: 'student', content: 'how does the kidney work?' }],
  });
  assert.equal(tagged.body.figure, 'transportation-heart-and-double-circulation');
});

test('route: the student said no diagram -> no figure', async () => {
  const res = await route('The kidney filters blood.').send({ messages: [{ role: 'student', content: 'kidney samjhao bina diagram ke' }] });
  assert.equal(res.body.figure, null);
});

test('route: the prompt marks inline keys [shown inline] and forbids panel wording for them in any language', async () => {
  const h = route('ok');
  await h.send({ messages: [{ role: 'student', content: 'hi' }] });
  assert.match(h.prompts[0], /- excretion-nephron: Excretion[^\n]*\[real NCERT page available\] \[shown inline\]/);
  assert.match(h.prompts[0], /A key marked \[shown inline\] appears as a picture right under your text, not in a panel/);
  assert.ok(!h.prompts[0].includes('kidney'), 'cues never reach the prompt');
});

test('route (eval HS05): a leaked reasoning preamble is never sent; the honest empty-reply fallback answers', async () => {
  const events = [];
  const res = await route('Thinking process:\n1. **Analyze the User\'s Query**: The user asks in Hinglish about the reflex arc...\n2. **Rules**: ...', events)
    .send({ messages: [{ role: 'student', content: 'reflex arc phir se samjhao' }] });
  assert.equal(res.status, 502);
  assert.match(res.body.error, /empty reply/);
  assert.ok(!('reply' in res.body));
  assert.deepEqual(events, ['tutor.reasoning_leak']);
});

test('resolveAutoFigure: a key phrase in the ask outweighs a shared word; an ask tie is broken by the reply among the TIED only', () => {
  const LIGHT = [
    { key: 'ray-diagrams-mirror-and-lens', label: 'Ray diagrams (concave/convex mirror & lens)', cues: ['slab', 'glass'] },
    { key: 'lens-formula-and-magnification', label: 'Lens formula 1/v − 1/u = 1/f and m = v/u', cues: ['magnification', 'focal'] },
    { key: 'sign-convention-new-cartesian', label: 'Sign convention (New Cartesian)' },
  ];
  assert.equal(resolveAutoFigure({ studentText: 'lens formula kaise use karte hain?', replyText: 'For a convex lens f is positive; for a concave lens negative. Use the sign convention.', figures: LIGHT, shownKeys: [] }), 'lens-formula-and-magnification');
  const CIRCLES = [
    { key: 'number-of-tangents-from-a-point', label: 'Number of tangents from a point (0 inside, 1 on, 2 outside the circle)' },
    { key: 'two-tangents-from-external-point-equal', label: 'Two tangents from an external point are equal (PA = PB)' },
    { key: 'tangent-perp-radius-at-point-of-contact', label: 'Tangent ⟂ radius at the point of contact', cues: ['perpendicular', 'radius', 'contact'] },
  ];
  // The reply leans on "radius perpendicular to tangent" - but the ask named a two-tangents question: never a third concept.
  assert.equal(resolveAutoFigure({ studentText: 'Why are the tangents from an outside point equal?', replyText: 'OA = OB (radii) and the radius is perpendicular to the tangent at the point of contact, so PA = PB: the two tangents from an external point are equal.', figures: CIRCLES, shownKeys: [] }), 'two-tangents-from-external-point-equal');
});

/* ── independent review of #2143 (HOLD) ─────────────────────────────────────────────────────── */

test('review 1: ordinary "side mein / side pe / control panel" sentences are never rewritten as panel claims', () => {
  for (const ok of ['Equation ke left side mein 2x hai, right side par 8.', 'dono side pe 3 add karo', 'The control panel shows voltage.']) {
    assert.deepEqual(honestPanelText(ok, false), { text: ok, changed: false }, ok);
    assert.equal(inlineFigureText(ok).changed, false, ok);
  }
  // true claims (a diagram / page word with the panel / side wording) are still caught
  for (const claim of ['Diagram side panel check kar sakte ho.', 'NCERT page बगल वाले panel में है।', 'Diagram side mein dekho.', 'चित्र पैनल में देखो।', 'Look at the diagram beside us.']) {
    assert.equal(honestPanelText(claim, false).changed, true, claim);
  }
});

test('review 2: confusion about a diagram is not a refusal - it shows the diagram', () => {
  assert.equal(auto("I don't understand the diagram of the heart"), 'transportation-heart-and-double-circulation');
  assert.equal(auto('heart ka diagram nahi samjha'), 'transportation-heart-and-double-circulation');
  // and it does not switch auto-attach off for the turns after it
  assert.equal(auto('how does the kidney work?', { studentTexts: ['heart ka diagram nahi samjha', 'how does the kidney work?'] }), 'excretion-nephron');
  assert.equal(auto('how does the kidney work?', { studentTexts: ["I don't understand the diagram of the heart", 'how does the kidney work?'] }), 'excretion-nephron');
});

test('review 3: light stems - "digested" finds digestion, "breathe" finds respiration; "stomach" never meets "stomata"', () => {
  const RESP = { key: 'respiration', label: 'Respiration (aerobic vs anaerobic + alveoli exchange)', cues: ['breathing', 'breathe', 'breath', 'lungs', 'alveoli', 'respire'] };
  const F = LP.map((f) => (f.key === 'respiration' ? RESP : f));
  const a = (t) => resolveAutoFigure({ studentText: t, replyText: '', figures: F, shownKeys: [] });
  assert.equal(a('what happens to food after it is digested?'), 'nutrition-in-humans');
  assert.equal(a('why do we breathe faster after running?'), 'respiration');
  assert.equal(a('what happens to food in the stomach'), 'nutrition-in-humans');
  assert.equal(a('how do stomata open?'), 'transport-in-plants-xylem-phloem');
});

test('review 4: an off-topic first ask never attaches the arrival concept; a generic explain ask does', () => {
  const R = 'Respiration (aerobic vs anaerobic + alveoli exchange)';
  assert.equal(auto('syllabus for boards?', { conceptLabel: R }), null);
  assert.equal(auto('how many marks is this chapter?', { conceptLabel: R }), null);
  assert.equal(auto('explain this please', { conceptLabel: R }), 'respiration');
  assert.equal(auto('ye samjhao', { conceptLabel: R }), 'respiration');
});

/* ── re-review of #2143 (PASS-WITH-FOLLOW-UP) ───────────────────────────────────────────────── */

test('re-review 1: a visual word plus "side" is teaching, not a claim; pointing verbs and "side panel" still are', () => {
  for (const ok of ['Figure ke left side mein P hai, right side pe Q.', 'Triangle ke dono side pe figure mein angle mark karo.', 'Is page ke left side mein formula likha hai.']) {
    assert.deepEqual(honestPanelText(ok, false), { text: ok, changed: false }, ok);
    assert.equal(inlineFigureText(ok).changed, false, ok);
  }
  for (const claim of ['Side panel mein dekho.', 'Right side panel mein dekho.', 'Diagram side mein dekho.', 'NCERT page बगल वाले panel में है।', 'चित्र पैनल में देखो।', 'Diagram side panel check kar sakte ho.']) {
    assert.equal(honestPanelText(claim, false).changed, true, claim);
  }
});

test('re-review 2: a request that mentions "no image" is not a refusal; "diagram ki zarurat nahi" is', () => {
  assert.equal(auto('why is there no image of the heart?'), 'transportation-heart-and-double-circulation');
  assert.equal(auto('heart samjhao, diagram ki zarurat nahi'), null);
  assert.equal(auto('no diagram'), null);
  assert.equal(auto('explain the heart, no diagrams please'), null);
  assert.equal(auto('explain the heart, no need for a diagram'), null);
});

test('re-review 3: "digestive system" names digestion (a generic "system" never ties it); help + another subject is not the arrival concept', () => {
  assert.equal(auto('what is digestive system'), 'nutrition-in-humans');
  const R = 'Respiration (aerobic vs anaerobic + alveoli exchange)';
  assert.equal(auto('help me with homework on chemistry', { conceptLabel: R }), null);
  assert.equal(auto('please help', { conceptLabel: R }), 'respiration');
  assert.equal(auto("I don't understand this concept", { conceptLabel: R }), 'respiration');
});
