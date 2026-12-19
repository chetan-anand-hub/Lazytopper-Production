/**
 * TUTOR-VISUAL-1 V6 — "draw on demand", ACCURATE DRAWINGS ONLY (owner ruling 13 Dec 2026: no AI pictures).
 *
 * The model never draws. It emits ONE structured spec between `[[draw]]` and `[[/draw]]` (JSON); this module
 * extracts it, validates it (kind allowed for THIS chapter, every field typed and bounded, the mathematics
 * possible, the given values taken from the student's own numbers), and the app renders the SVG
 * deterministically from it (src/components/tutorDraw). Anything invalid -> no drawing and an honest line.
 *
 * Kinds (Maths): graph (linear / quadratic), coords (points, segments, section point), triangle (SSS / SAS /
 * ASA), circle (+ tangents from an external point), heights (heights-and-distances right triangle),
 * factorTree, apLine, histogram, ogive. (Science, physics chapters only): circuit (series / parallel,
 * ammeter / voltmeter), ray (mirrors / lenses with the real formulas), prism (dispersion).
 * Biology and other labelled anatomy: NEVER drawn (the NCERT page is the only figure).
 */
'use strict';

const MATHS_KINDS = ['graph', 'coords', 'triangle', 'circle', 'heights', 'factorTree', 'apLine', 'histogram', 'ogive'];
const PHYSICS_KINDS = ['circuit', 'ray', 'prism'];
const PHYSICS_CHAPTERS = new Set([
  'light-reflection-and-refraction',
  'human-eye-and-colourful-world',
  'electricity',
]);
const KINDS_BY_CHAPTER = Object.freeze({
  'light-reflection-and-refraction': ['ray'],
  'human-eye-and-colourful-world': ['prism', 'ray'],
  electricity: ['circuit'],
});

/** The kinds the tutor may draw in this chapter: Maths -> the maths kinds; three physics chapters -> theirs;
 *  every other chapter (chemistry, biology, magnetism) -> none. */
function drawKindsFor(subject, topicKey) {
  const key = String(topicKey || '').trim().toLowerCase();
  if (subject === 'maths') return MATHS_KINDS.slice();
  if (subject === 'science' && PHYSICS_CHAPTERS.has(key)) return KINDS_BY_CHAPTER[key].slice();
  return [];
}

const DRAW_RE = /(?:`{1,3}[a-z]*\s*)?\[\[\s*draw\s*\]\]([\s\S]*?)\[\[\s*\/\s*draw\s*\]\](?:\s*`{1,3})?/gi;

// review #4: an UNCLOSED block (a truncated reply) runs to the end of the text; a stray closer is dropped.
const DRAW_OPEN_TO_END_RE = /(?:`{1,3}[a-z]*\s*)?\[\[\s*draw\s*\]\]([\s\S]*)$/i;
const DRAW_STRAY_CLOSE_RE = /(?:`{1,3}\s*)?\[\[\s*\/\s*draw\s*\]\](?:\s*`{1,3})?/gi;
const cleanBody = (body) => String(body).replace(/^\s*```[a-z]*\s*/i, '').replace(/\s*```\s*$/i, '').trim();

/** Strip every draw block from the prose (closed, unclosed-to-the-end, and stray closers); return the LAST
 *  block's raw JSON text (or null). No raw JSON ever stays in the prose. */
function extractDrawBlock(raw) {
  let block = null;
  let text = String(raw).replace(DRAW_RE, (_m, body) => {
    block = cleanBody(body);
    return '';
  });
  text = text.replace(DRAW_OPEN_TO_END_RE, (_m, body) => {
    block = cleanBody(body);
    return '';
  });
  text = text.replace(DRAW_STRAY_CLOSE_RE, '');
  return { text: text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(), block };
}

// review #3: when the spec is rejected, a sentence that points at the drawing ("here's the graph — it cuts the
// x-axis at 2 and 3") is false - nothing is drawn. Those sentences are removed before the honest line is added.
const DRAW_WORD = '(?:graph|drawing|diagram|figure|sketch|plot|picture|ray diagram|circuit diagram|factor tree|number line|histogram|ogive)';
const DRAW_POINTER_RE = new RegExp(
  `\\b(?:here'?s|here\\s+is|i'?ve\\s+drawn|i\\s+have\\s+drawn|see|look\\s+at|check)\\b[^.!?\\n]*\\b${DRAW_WORD}\\b` +
    `|\\b${DRAW_WORD}\\b[^.!?\\n]*\\b(?:below|above|shown|here|beside|on\\s+screen)\\b` +
    `|\\b(?:the|this|my)\\s+${DRAW_WORD}\\s+(?:shows|cuts|meets|has|is)\\b`,
  'i',
);
function stripDrawPointers(text) {
  return String(text)
    .split(/(?<=[.!?])\s+|\n/)
    .filter((sentence) => !DRAW_POINTER_RE.test(sentence))
    .join(' ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const inRange = (v, lo, hi) => isNum(v) && v >= lo && v <= hi;
const label = (v, fallback) => (typeof v === 'string' && /^[A-Za-z][A-Za-z0-9']{0,3}$/.test(v.trim()) ? v.trim() : fallback);
const r4 = (n) => Math.round(n * 10000) / 10000;

function fail(reason) {
  return { ok: false, reason };
}

function validateGraph(s) {
  const fns = Array.isArray(s.fns) ? s.fns.slice(0, 3) : [];
  if (!fns.length) return fail('no function');
  const out = [];
  for (const f of fns) {
    if (f && f.type === 'linear' && inRange(f.m, -1000, 1000) && inRange(f.c, -1000, 1000)) out.push({ type: 'linear', m: f.m, c: f.c });
    else if (f && f.type === 'quadratic' && inRange(f.a, -1000, 1000) && f.a !== 0 && inRange(f.b, -1000, 1000) && inRange(f.c, -1000, 1000)) {
      out.push({ type: 'quadratic', a: f.a, b: f.b, c: f.c });
    } else return fail('bad function');
  }
  const spec = { kind: 'graph', fns: out };
  if (Array.isArray(s.xRange) && s.xRange.length === 2 && inRange(s.xRange[0], -1000, 1000) && inRange(s.xRange[1], -1000, 1000) && s.xRange[0] < s.xRange[1]) {
    spec.xRange = [s.xRange[0], s.xRange[1]];
  }
  return { ok: true, spec, given: out.flatMap((f) => (f.type === 'linear' ? [f.m, f.c] : [f.a, f.b, f.c])) };
}

function pointList(list, max) {
  if (!Array.isArray(list) || list.length === 0 || list.length > max) return null;
  const out = [];
  const seen = new Set();
  for (const [i, p] of list.entries()) {
    if (!p || !inRange(p.x, -1000, 1000) || !inRange(p.y, -1000, 1000)) return null;
    const l = label(p.label, String.fromCharCode(65 + i));
    if (seen.has(l)) return null;
    seen.add(l);
    out.push({ label: l, x: p.x, y: p.y });
  }
  return out;
}

function validateCoords(s) {
  const points = pointList(s.points, 8);
  if (!points) return fail('bad points');
  const names = new Set(points.map((p) => p.label));
  const segments = [];
  for (const seg of Array.isArray(s.segments) ? s.segments.slice(0, 8) : []) {
    if (!Array.isArray(seg) || seg.length !== 2 || !names.has(seg[0]) || !names.has(seg[1]) || seg[0] === seg[1]) return fail('bad segment');
    segments.push([seg[0], seg[1]]);
  }
  const spec = { kind: 'coords', points, segments };
  const given = points.flatMap((p) => [p.x, p.y]);
  if (s.section && typeof s.section === 'object') {
    const { from, to, m, n } = s.section;
    if (!names.has(from) || !names.has(to) || from === to || !inRange(m, 0.0001, 1000) || !inRange(n, 0.0001, 1000)) return fail('bad section');
    const A = points.find((p) => p.label === from);
    const B = points.find((p) => p.label === to);
    // Section formula (internal division m:n): ((m x2 + n x1)/(m+n), (m y2 + n y1)/(m+n)).
    spec.section = {
      from, to, m, n, label: label(s.section.label, 'P'),
      x: r4((m * B.x + n * A.x) / (m + n)),
      y: r4((m * B.y + n * A.y) / (m + n)),
    };
    given.push(m, n);
  }
  return { ok: true, spec, given };
}

const DEG = Math.PI / 180;
function validateTriangle(s) {
  const L = Array.isArray(s.labels) && s.labels.length === 3 ? s.labels.map((x, i) => label(x, 'ABC'[i])) : ['A', 'B', 'C'];
  const [A, B, C] = L;
  const sd = s.sides && typeof s.sides === 'object' ? s.sides : {};
  const an = s.angles && typeof s.angles === 'object' ? s.angles : {};
  const side = (p, q) => (isNum(sd[`${p}${q}`]) ? sd[`${p}${q}`] : isNum(sd[`${q}${p}`]) ? sd[`${q}${p}`] : null);
  const ab = side(A, B);
  const bc = side(B, C);
  const ca = side(C, A);
  const angA = isNum(an[A]) ? an[A] : null;
  const angB = isNum(an[B]) ? an[B] : null;
  const angC = isNum(an[C]) ? an[C] : null;
  for (const v of [ab, bc, ca]) if (v !== null && !inRange(v, 0.01, 1000)) return fail('bad side');
  for (const v of [angA, angB, angC]) if (v !== null && !inRange(v, 0.5, 179.5)) return fail('bad angle');
  let a; let b; let c; // a = BC, b = CA, c = AB
  const given = [];
  if (ab !== null && bc !== null && ca !== null) {
    [a, b, c] = [bc, ca, ab];
    if (a + b <= c || b + c <= a || a + c <= b) return fail('triangle inequality');
    given.push(ab, bc, ca);
  } else if (ab !== null && bc !== null && angB !== null) {
    c = ab; a = bc; b = Math.sqrt(a * a + c * c - 2 * a * c * Math.cos(angB * DEG));
    given.push(ab, bc, angB);
  } else if (bc !== null && ca !== null && angC !== null) {
    a = bc; b = ca; c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(angC * DEG));
    given.push(bc, ca, angC);
  } else if (ca !== null && ab !== null && angA !== null) {
    b = ca; c = ab; a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(angA * DEG));
    given.push(ca, ab, angA);
  } else if (bc !== null && angB !== null && angC !== null) {
    if (angB + angC >= 180) return fail('angle sum');
    const aA = 180 - angB - angC;
    a = bc; b = (a * Math.sin(angB * DEG)) / Math.sin(aA * DEG); c = (a * Math.sin(angC * DEG)) / Math.sin(aA * DEG);
    given.push(bc, angB, angC);
  } else if (ab !== null && angA !== null && angB !== null) {
    if (angA + angB >= 180) return fail('angle sum');
    const aC = 180 - angA - angB;
    c = ab; a = (c * Math.sin(angA * DEG)) / Math.sin(aC * DEG); b = (c * Math.sin(angB * DEG)) / Math.sin(aC * DEG);
    given.push(ab, angA, angB);
  } else if (ca !== null && angC !== null && angA !== null) {
    if (angC + angA >= 180) return fail('angle sum');
    const aB = 180 - angC - angA;
    b = ca; a = (b * Math.sin(angA * DEG)) / Math.sin(aB * DEG); c = (b * Math.sin(angC * DEG)) / Math.sin(aB * DEG);
    given.push(ca, angC, angA);
  } else return fail('not enough to fix the triangle (SSS, SAS or ASA)');
  if (![a, b, c].every((v) => isNum(v) && v > 0)) return fail('impossible triangle');
  return { ok: true, spec: { kind: 'triangle', labels: L, a: r4(a), b: r4(b), c: r4(c), shown: { sides: { [`${A}${B}`]: ab, [`${B}${C}`]: bc, [`${C}${A}`]: ca }, angles: { [A]: angA, [B]: angB, [C]: angC } } }, given };
}

function validateCircle(s) {
  if (!inRange(s.r, 0.01, 1000)) return fail('bad radius');
  const spec = { kind: 'circle', r: s.r, center: label(s.center, 'O') };
  const given = [s.r];
  if (s.tangentFrom && typeof s.tangentFrom === 'object') {
    const d = s.tangentFrom.d;
    if (!inRange(d, 0.01, 1000) || d <= s.r) return fail('external point must be outside the circle');
    spec.tangentFrom = { d, label: label(s.tangentFrom.label, 'P'), length: r4(Math.sqrt(d * d - s.r * s.r)) };
    given.push(d);
  }
  return { ok: true, spec, given };
}

function validateHeights(s) {
  const h = isNum(s.height) ? s.height : null;
  const d = isNum(s.distance) ? s.distance : null;
  const ang = isNum(s.angle) ? s.angle : null;
  // TUTOR-FIX-1219b: a slant length (a ladder, a kite string, a wire) with the angle it makes with the ground.
  const sl = isNum(s.slant) ? s.slant : null;
  if (ang !== null && !inRange(ang, 1, 89)) return fail('bad angle');
  if (sl !== null && !inRange(sl, 0.01, 100000)) return fail('bad slant');
  if (h !== null && !inRange(h, 0.01, 100000)) return fail('bad height');
  if (d !== null && !inRange(d, 0.01, 100000)) return fail('bad distance');
  const type = s.view === 'depression' ? 'depression' : 'elevation';
  let H; let D; let A; const given = [];
  let S = null;
  if (ang !== null && sl !== null && h === null && d === null) { A = ang; S = sl; H = sl * Math.sin(ang * DEG); D = sl * Math.cos(ang * DEG); given.push(ang, sl); }
  else if (ang !== null && h !== null) { A = ang; H = h; D = h / Math.tan(ang * DEG); given.push(ang, h); }
  else if (ang !== null && d !== null) { A = ang; D = d; H = d * Math.tan(ang * DEG); given.push(ang, d); }
  else if (h !== null && d !== null) { H = h; D = d; A = Math.atan(h / d) / DEG; given.push(h, d); }
  else return fail('need two of height, distance, angle');
  return { ok: true, spec: { kind: 'heights', view: type, height: r4(H), distance: r4(D), angle: r4(A), ...(S !== null ? { slant: r4(S) } : {}), unit: typeof s.unit === 'string' && /^[a-z]{1,3}$/.test(s.unit) ? s.unit : 'm', given: { height: h, distance: d, angle: ang, ...(sl !== null ? { slant: sl } : {}) } }, given };
}

function validateFactorTree(s) {
  if (!Number.isInteger(s.n) || s.n < 4 || s.n > 1000000) return fail('n must be a whole number 4..1000000');
  let n = s.n;
  const steps = [];
  for (let p = 2; p * p <= n; p += 1) {
    while (n % p === 0) { steps.push({ prime: p, rest: n / p }); n /= p; }
  }
  if (steps.length === 0) return fail('n is prime');
  if (n > 1) steps[steps.length - 1].rest = n;
  return { ok: true, spec: { kind: 'factorTree', n: s.n, steps }, given: [s.n] };
}

function validateApLine(s) {
  if (!inRange(s.a, -10000, 10000) || !inRange(s.d, -10000, 10000) || s.d === 0) return fail('bad a or d');
  const n = Number.isInteger(s.n) && s.n >= 2 && s.n <= 12 ? s.n : 6;
  const terms = Array.from({ length: n }, (_, i) => r4(s.a + i * s.d));
  return { ok: true, spec: { kind: 'apLine', a: s.a, d: s.d, n, terms }, given: [s.a, s.d] };
}

function validateFrequency(s, kind) {
  const classes = Array.isArray(s.classes) ? s.classes : [];
  const freq = Array.isArray(s.freq) ? s.freq : [];
  if (classes.length < 2 || classes.length > 12 || freq.length !== classes.length) return fail('classes and frequencies must match');
  const cls = [];
  for (const [i, c] of classes.entries()) {
    if (!Array.isArray(c) || c.length !== 2 || !inRange(c[0], -100000, 100000) || !inRange(c[1], -100000, 100000) || c[0] >= c[1]) return fail('bad class');
    if (i > 0 && c[0] !== cls[i - 1][1]) return fail('classes must be continuous (make them continuous first)');
    cls.push([c[0], c[1]]);
  }
  if (!freq.every((f) => Number.isInteger(f) && f >= 0 && f <= 100000)) return fail('bad frequency');
  const spec = { kind, classes: cls, freq: freq.slice() };
  if (kind === 'ogive') {
    spec.type = s.type === 'more' ? 'more' : 'less';
    let run = 0;
    if (spec.type === 'less') spec.cumulative = freq.map((f) => (run += f));
    else { const total = freq.reduce((x, y) => x + y, 0); run = total; spec.cumulative = freq.map((f) => { const v = run; run -= f; return v; }); }
  }
  return { ok: true, spec, given: [...cls.flat(), ...freq] };
}

function validateCircuit(s) {
  const arrangement = s.arrangement === 'parallel' ? 'parallel' : s.arrangement === 'series' ? 'series' : null;
  if (!arrangement) return fail('series or parallel');
  const R = Array.isArray(s.resistors) ? s.resistors : [];
  if (R.length < 1 || R.length > 4 || !R.every((r) => inRange(r, 0.001, 1000000))) return fail('1..4 resistors in ohm');
  const V = isNum(s.voltage) ? s.voltage : null;
  if (V !== null && !inRange(V, 0.001, 100000)) return fail('bad voltage');
  const Req = arrangement === 'series' ? R.reduce((x, y) => x + y, 0) : 1 / R.reduce((x, y) => x + 1 / y, 0);
  const spec = { kind: 'circuit', arrangement, resistors: R.slice(), req: r4(Req), ammeter: s.ammeter !== false, voltmeter: s.voltmeter === true };
  const given = R.slice();
  if (V !== null) {
    spec.voltage = V;
    spec.current = r4(V / Req);
    given.push(V);
  }
  return { ok: true, spec, given };
}

const OPTICS = new Set(['concave-mirror', 'convex-mirror', 'convex-lens', 'concave-lens']);
function validateRay(s) {
  if (!OPTICS.has(s.element)) return fail('element');
  if (!inRange(s.f, 0.1, 1000) || !inRange(s.u, 0.1, 10000)) return fail('f and u are distances in cm (positive)');
  const h = inRange(s.h, 0.01, 1000) ? s.h : null;
  // New Cartesian sign convention: object on the left, u < 0. Mirror: 1/v + 1/u = 1/f, m = -v/u.
  // Lens: 1/v - 1/u = 1/f, m = v/u. Concave mirror and concave lens: f < 0; convex mirror and convex lens: f > 0.
  const mirror = s.element.endsWith('mirror');
  const f = s.element === 'concave-mirror' || s.element === 'concave-lens' ? -s.f : s.f;
  const u = -s.u;
  let v = null; let m = null; let atInfinity = false;
  const inv = mirror ? 1 / f - 1 / u : 1 / f + 1 / u;
  if (Math.abs(inv) < 1e-9) atInfinity = true;
  else { v = 1 / inv; m = mirror ? -v / u : v / u; }
  const spec = { kind: 'ray', element: s.element, f: s.f, u: s.u, h: h ?? 2, hGiven: h !== null, atInfinity };
  if (!atInfinity) {
    spec.v = r4(v);
    spec.m = r4(m);
    spec.real = mirror ? v < 0 : v > 0;
    spec.erect = m > 0;
  }
  return { ok: true, spec, given: [s.f, s.u, ...(h !== null ? [h] : [])] };
}

// Prism dispersion with real indices of crown glass (red 1.513, violet 1.532), apex 60°, incidence 48°.
// Both faces by Snell's law; deviation = i + e - A. Violet deviates most. Values are physics constants,
// not the student's numbers, and the diagram says so.
function validatePrism() {
  const A = 60; const i = 48;
  const bands = [['red', 1.513], ['orange', 1.517], ['yellow', 1.519], ['green', 1.524], ['blue', 1.528], ['indigo', 1.530], ['violet', 1.532]];
  const out = bands.map(([name, n]) => {
    const r1 = Math.asin(Math.sin(i * DEG) / n) / DEG;
    const r2 = A - r1;
    const e = Math.asin(Math.min(1, n * Math.sin(r2 * DEG))) / DEG;
    return { name, n, r1: r4(r1), e: r4(e), deviation: r4(i + e - A) };
  });
  return { ok: true, spec: { kind: 'prism', apex: A, incidence: i, bands: out }, given: [] };
}

const VALIDATORS = {
  graph: validateGraph, coords: validateCoords, triangle: validateTriangle, circle: validateCircle, heights: validateHeights,
  factorTree: validateFactorTree, apLine: validateApLine, histogram: (s) => validateFrequency(s, 'histogram'),
  ogive: (s) => validateFrequency(s, 'ogive'), circuit: validateCircuit, ray: validateRay, prism: validatePrism,
};

/** Numbers that may appear in a spec without being in the student's text. */
const FREE = new Set([0, 1, -1]);
function numbersIn(text) {
  const out = new Set();
  for (const m of String(text || '').replace(/[−–]/g, '-').matchAll(/\d+(?:\.\d+)?/g)) out.add(Number(m[0]));
  return out;
}

/**
 * Validate a raw draw block for a chapter. `sourceText` = the student's recent words + the anchor / marked
 * question: every GIVEN value of the drawing must be one of its numbers (sign ignored) — values in a drawing
 * come from the student's numbers, never invented. Returns { ok, spec } or { ok: false, reason }.
 */
function normalizeDrawSpec(blockText, { subject, topicKey, sourceText } = {}) {
  let s;
  try {
    s = JSON.parse(String(blockText || ''));
  } catch {
    return fail('not JSON');
  }
  if (!s || typeof s !== 'object' || Array.isArray(s)) return fail('not an object');
  const allowed = drawKindsFor(subject, topicKey);
  if (!allowed.includes(s.kind)) return fail(`kind ${String(s.kind)} not drawable in this chapter`);
  const res = VALIDATORS[s.kind](s);
  if (!res.ok) return res;
  const have = numbersIn(sourceText);
  const missing = res.given.filter((g) => !FREE.has(g) && !have.has(Math.abs(g)));
  if (missing.length) return fail(`values not from the student's numbers: ${missing.join(', ')}`);
  return { ok: true, spec: res.spec };
}

/**
 * TUTOR-FIX-1219b (owner rule, live 19 Dec: "A 10 m ladder leans against a wall and makes 60 degrees with the ground"
 * got a full solution and NO drawing; it drew only after "Show the diagram"). Maths draws its own figure whenever the
 * setup needs one, asked or not. This reads a heights-and-distances setup straight from the student's words — ONE
 * angle (1..89 degrees) and ONE length whose role is unambiguous (a ladder / string / wire -> slant; a tower / pole /
 * building / tree -> height; a shadow / "away" / "from the foot" -> distance) — and returns a raw spec, or null.
 * The spec still goes through normalizeDrawSpec: every value must be in the source text. Never guesses a role.
 */
// Review of #2169: every length is BOUND to the noun it measures, and only a setup where that binding is the side the
// angle relates to draws. An observer's height ("a boy 1.5 m tall"), a second object, or a wall height while the ladder
// is the unknown -> nothing. A wrong unasked drawing is worse than none.
const NOUN_ROLES = [
  [/\b(ladder|string|rope|wire|cable)\b/i, 'slant'],
  [/\b(tower|pole|building|tree|cliff|lighthouse|chimney|tank|statue|flag\s*staff|flagstaff|minar|temple|hill)\b/i, 'height'],
  [/\b(shadow)\b/i, 'distance'],
  [/\b(away|distance|from\s+the\s+(?:foot|base|bottom))\b/i, 'distance'],
  [/\b(wall)\b/i, 'wall'],
  [/\b(boy|girl|man|woman|person|observer|student|child|friend|he|she|his|her|eye|eyes|eye-level|height\s+of\s+the\s+(?:boy|girl|man|observer))\b/i, 'observer'],
];
const SETUP_WORDS = /\b(elevation|depression|ladder|leans|inclined|kite|shadow|tower|pole|lighthouse|angle\s+with\s+the\s+ground|makes\s+an?\s+angle)\b/i;
function nounsIn(clause) {
  const out = [];
  for (const [re, role] of NOUN_ROLES) {
    const g = new RegExp(re.source, 'gi');
    for (const m of clause.matchAll(g)) out.push({ role, at: m.index || 0, end: (m.index || 0) + m[0].length });
  }
  return out;
}
// Review of ab3c75a: the unasked path is a WHITELIST of closed templates, not a blacklist of traps.
//   T1  ONE structure (tower / pole / tree / building / lighthouse / chimney / cliff / hill) + its height or the ground
//       distance from its foot; observer on the ground (elevation) or at the top of THAT structure (depression).
//   T2  a kite / aeroplane / balloon (no structure): its height ("at a height of") or its string.
//   T3  a ladder (a wall is allowed): the ladder or its foot's distance from the wall.
//   T4  a rope / string / wire tied to ONE structure that has no number: the rope.
// Anything else draws nothing: two structures, "top of" naming two things, something standing ON something (a statue
// on a pedestal, a flagstaff on a building), a second length or angle, a person with a height, a broken tree. The
// student can still ask "show the diagram" (the model's own spec, checked as before).
const STRUCT_ALT = 'tower|pole|tree|building|lighthouse|chimney|cliff|hill|statue|flag\\s*staff|flagstaff|pedestal|platform|house|temple|minar|tank|wall|pillar|post|mast';
const STRUCTURES = new RegExp(`\\b(${STRUCT_ALT})\\b`, 'gi');
const STRUCT_WORD = new RegExp(`^(?:${STRUCT_ALT})$`, 'i');
const FLYERS = /\b(kite|aeroplane|airplane|plane|balloon|helicopter|bird)\b/i;
const LADDER = /\bladder\b/i;
const ROPE = /\b(rope|string|wire|cable)\b/i;
const STANDS_ON = /\b(?:stands?|standing|fixed|mounted|placed|kept|erected)\s+(?:on|at\s+the\s+top\s+of|on\s+top\s+of)\b|\bon\s+(?:the\s+)?top\s+of\b|\bon\s+(?:a|the)\s+(?:pedestal|building|platform|roof|hill|tower|cliff|house)\b/i;
const NOT_A_TEMPLATE = /\b(breaks?|broken|bent|bends|moves?|moving|approach\w*|walks?|towards?|later|after\s+some\s+time|seconds?|minutes?|speed|both\s+sides|opposite\s+sides|two\s+(?:points|towers|poles|buildings|ships|boats|men|boys|girls|persons|people|observers|positions))\b/i;
function autoHeightsSpec(text) {
  const t = String(text || '');
  if (!SETUP_WORDS.test(t)) return null;
  if (NOT_A_TEMPLATE.test(t) || STANDS_ON.test(t)) return null;
  const angles = [...t.matchAll(/(\d+(?:\.\d+)?)\s*(?:°|\u00b0|degrees?|deg\b|\^\\circ|\^\{\\circ\})/gi)].map((m) => Number(m[1]));
  if (angles.length !== 1 || !(angles[0] >= 1 && angles[0] <= 89)) return null;
  const lengths = [...t.matchAll(/(\d+(?:\.\d+)?)\s*(m|cm|km|metres?|meters?)\b/gi)];
  if (lengths.length !== 1) return null;
  if ((t.match(/\b(?:angles?\s+of\s+(?:elevation|depression))\b/gi) || []).length > 1) return null;

  // Exactly one structure (a wall only with a ladder), or none for a flyer / ladder.
  const structs = new Set([...t.matchAll(STRUCTURES)].map((m) => m[1].toLowerCase().replace(/\s+/g, '')));
  const ladder = LADDER.test(t);
  if (ladder) structs.delete('wall');
  if (structs.size > 1) return null;
  const struct = [...structs][0] || null;
  const flyer = FLYERS.test(t);
  if (flyer && struct) return null;
  if (!struct && !flyer && !ladder) return null;
  if (ladder && (struct || flyer)) return null;
  // "top of" may name only that one structure.
  // The thing each "top of" names: the first known noun in the next few words ("the top of a vertical pole" -> pole).
  const tops = new Set();
  for (const m of t.matchAll(/\btop\s+of\s+((?:\S+\s+){0,4}\S+)/gi)) {
    const named = m[1].toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z]/g, '')).find((w) => STRUCT_WORD.test(w) || FLYERS.test(w) || w === 'its');
    if (named) tops.add(named);
  }
  for (const x of tops) if (x !== 'its' && x !== struct && !(flyer && FLYERS.test(x))) return null;
  // Depression: the observer is at the top of THAT structure.
  const depression = /\bdepression\b/i.test(t);
  if (depression && !(struct && tops.has(struct))) return null;

  // Persons: at most one, never with a height of their own.
  const PERSON = /\b(boy|girl|man|woman|person|observer|student|child|friend)\b/gi;
  const persons = new Set([...t.matchAll(PERSON)].map((p) => p[1].toLowerCase()));
  if (persons.size > 1) return null;
  if (persons.size === 1 && /\b(tall|height\s+of\s+(?:the\s+)?(?:boy|girl|man|woman|person|observer|his|her)|eyes?\s+(?:are|is)\s+at\s+a\s+height|eye[-\s]level)\b/i.test(t)) return null;
  if (/\b(window|platform|roof|balcony|terrace)\b/i.test(t)) return null;

  // Bind the one length to its noun.
  const m = lengths[0];
  const at = m.index || 0;
  const before = t.slice(Math.max(0, at - 40), at);
  const after = t.slice(at + m[0].length, at + m[0].length + 24);
  let role = null;
  // A length on a second thing ("a 6 m wall") is never the ladder's.
  if (/^\s*(?:high\s+|tall\s+|long\s+)?wall\b/i.test(after)) return null;
  // A length that directly modifies the structure ("a 12 m tower", "a tower 12 m high") is its HEIGHT, before any
  // shadow / distance binding ("the shadow of a 12 m tower").
  // A length directly followed by "shadow" ("a 12 m shadow", "a 30 m long shadow") is the ground distance, first of all;
  // so is "a point 30 m from a tower".
  if (/^\s*(?:long\s+)?shadow\b/i.test(after) || /^\s*(?:away\s+)?from\s+(?:a|the)\s+\S+/i.test(after) && /\bpoint\s+$/i.test(before)) role = 'distance';
  else if (struct && (new RegExp(`^\\s*(?:high\\s+|tall\\s+)?${struct}\\b`, 'i').test(after) || (new RegExp(`\\b${struct}\\s+(?:is\\s+|of\\s+height\\s+)?$`, 'i').test(before) && /^\s*(high|tall)\b/i.test(after)))) role = 'height';
  else if (/\bat\s+a\s+height\s+of\s*$/i.test(before)) role = flyer ? 'height' : null;
  else if (/^\s*(away|from\s+the\s+(?:foot|base|bottom|wall))\b/i.test(after) || /\b(?:shadow|distance)\b[^.,;]{0,20}$/i.test(before) || (/\bshadow\b/i.test(before) && /^\s*long\b/i.test(after))) role = 'distance';
  else if (/^\s*(high|tall|in\s+height)\b/i.test(after) || (struct && new RegExp(`\\b${struct}\\b[^.,;]{0,25}$`, 'i').test(before)) || (struct && new RegExp(`^\\s*(?:high\\s+|tall\\s+)?${struct}\\b`, 'i').test(after))) role = struct ? 'height' : null;
  else if (ROPE.test(after.slice(0, 18)) || ROPE.test(before.slice(-25)) || LADDER.test(after.slice(0, 12)) || /\bladder\s+(?:is|of\s+length|of)\s*$/i.test(before)) role = 'slant';
  if (!role) return null;
  if (role === 'slant' && !(ladder || ROPE.test(t))) return null;
  if (role === 'height' && ladder) return null;
  const unitWord = m[2].toLowerCase();
  const unit = unitWord === 'cm' ? 'cm' : unitWord === 'km' ? 'km' : 'm';
  return { kind: 'heights', view: depression ? 'depression' : 'elevation', angle: angles[0], [role]: Number(m[1]), unit };
}

const DRAW_FAILED_LINE = "I couldn't draw that accurately from these numbers, so I've kept it to words. Check the values, or tell me the exact question.";

module.exports = { autoHeightsSpec, drawKindsFor, extractDrawBlock, stripDrawPointers, normalizeDrawSpec, DRAW_FAILED_LINE, MATHS_KINDS, PHYSICS_KINDS };
