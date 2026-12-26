'use strict';
// server/grading/c12Bio.cjs - BIO-GRADER-1 (26 Dec 2026): the server rules of a CLASS 12 BIOLOGY question, called by postprocess.cjs ONLY under
// R.isC12Bio(q) (examClass 12 + examSubject 'biology', both stamped server-side, and the Biology rules on). Evidence: c12BioConventions.md.
// A Biology answer is a list of independent value points, so a line-to-line rule may act only where one line USES another's value.
// When unsure, every function here leaves the marker's own mark. No model call.
const { evaluate, normaliseExpr } = require('./verify.cjs');

const NUM = '\\d+(?:,\\d{2,3})*(?:\\.\\d+)?';
const DASH = /[−–]/g;
const HAS_LETTERS = /[A-Za-z]/;
const lines = (work) => String(work || '').split(/\n|;/).map((l) => l.trim()).filter(Boolean);

/* ── calculations ── */
const KARYOTYPE = /\b\d{2}\s*A{0,2}\s*\+\s*[XYO]{1,4}\b/g; // 44 + XXY is a chromosome formula, not a sum
const SUM = /\d\s*\)?\s*(?:[+*×÷/^²·]|-)\s*\(?\s*\d/;
const TERM = '\\d{0,2}[A-Za-z]{1,3}[²₀-₉]?';
const RELATION = new RegExp('(?:^|[\\s=(])' + TERM + '\\s*[-+]\\s*(?:' + TERM + '|' + NUM + ')(?=$|[\\s=)+-])|=\\s*' + NUM + '\\s*[-+]\\s*' + TERM + '(?=$|[\\s=)])');
// "R = GPP / NPP", "R = GPP × NPP", "p = 1 / q", "p = 1 + q"; never a unit (mg/L) nor a cross of genotypes (TT × tt)
const GENOTYPE = /^(?:([A-Za-z])\1)+$/i;
const RATIO = new RegExp('=\\s*(' + TERM + '|' + NUM + ')\\s*([×*÷/])\\s*(' + TERM + ')(?=$|[\\s=)])');
const isRatio = (l) => { const m = RATIO.exec(l); return Boolean(m) && !GENOTYPE.test(m[1]) && !GENOTYPE.test(m[3]) && !/^(?:[mµkn]?g|k?J|[km]?m|bp|k?cal)$/.test(m[1]); };
const PRODUCT = /=\s*(?:\d?[a-z]{1,2}²?|[A-Z]{1,3})\s*(?:$|=)/; // "Heterozygous = pq = ..."
const flat = (l) => l.replace(DASH, '-').replace(KARYOTYPE, ' ');
/** "=" with two numbers joined by an operator, or a relation of short symbols (NPP = GPP + R, Aa = pq). PURE. */
const isCalculation = (work) => lines(work).some((l) => { const f = flat(l); return /[=≈]/.test(f) && (SUM.test(f) || RELATION.test(f) || isRatio(f) || PRODUCT.test(f)); });
/** A calculation, or a value assigned plainly ("p = 0.47", "2pq = 0.59"). PURE. */
const isValueLine = (work) => isCalculation(work) || lines(work).some((l) => new RegExp('[=≈]\\s*-?' + NUM).test(flat(l)));

const numbersOf = (t) => (String(t).replace(DASH, '-').match(new RegExp(NUM, 'g')) || []).map((x) => Number(x.replace(/,/g, '')));
const near = (a, b) => Math.abs(a - b) <= 0.005 * Math.max(Math.abs(a), Math.abs(b));
/** Small whole numbers and 100 sit in every formula (2pq, 100 %): finding one again proves nothing. */
const telling = (v) => !(Number.isInteger(v) && (v <= 12 || v === 100 || v === 1000));
const COMPOSITE = /[²³^]|\d\s*[A-Za-z]|^[a-z]{2}$/;
/** The symbols read in an expression: p and q in "2pq", GPP and R in "GPP − R". A long word is itself. */
function symbolsIn(expr) {
  const out = new Set();
  for (const w of String(expr).match(/[A-Za-zΔ][A-Za-zΔ₀-₉ₜ₊]*/g) || []) { out.add(w); if (/^[a-z]{2}$/.test(w)) for (const c of w) out.add(c); }
  return out;
}
/** Per line: what is named on the left, the sides between, and the value it ends in. */
function parse(work) {
  return lines(work).map((l) => {
    const sides = l.replace(DASH, '-').split(/[=≈]/).map((x) => x.trim());
    if (sides.length < 2) return null;
    // "GPP + NPP = R" is "R = GPP + NPP"
    if (sides.length === 2 && /^[A-Za-z][A-Za-z²₀-₉]{0,4}$/.test(sides[1]) && shape(sides[0])) sides.reverse();
    const left = sides[0].replace(/^.*[,:]\s*/, '');
    const named = (left.match(/[^\s]+$/) || [''])[0];
    const last = sides[sides.length - 1];
    const plain = last.match(new RegExp('^(-?' + NUM + ')\\s*(%?)(?:\\s*[^\\s\\d+*×÷/^-].*)?$'));
    const v = plain ? Number(plain[1].replace(/,/g, '')) : evaluate(normaliseExpr(last));
    return { named, sides, read: plain ? sides.slice(1, -1) : sides.slice(1), value: Number.isFinite(v) && v !== null ? v : null };
  }).filter(Boolean);
}
/** The value as printed: equal within 1 %, or within half a unit of its last decimal place. */
const agrees = (said, real) => Math.abs(said - real) <= Math.max(0.01 * Math.abs(real), 0.5 * Math.pow(10, -((String(said).split('.')[1] || '').length))) + 1e-9;
/** A product of known single symbols: "2pq", "p²", "2n". Its value from `env` (symbol → number), or null when a symbol is unknown. PURE. */
function composite(term, env) {
  const m = /^(\d*)((?:[A-Za-z][²³]?)+)$/.exec(String(term).replace(/\s+/g, ''));
  if (!m || !(m[1] || /[²³]/.test(m[2]) || m[2].length === 2)) return null;
  let v = m[1] ? Number(m[1]) : 1;
  for (const x of m[2].matchAll(/([A-Za-z])([²³]?)/g)) {
    if (!env.has(x[1]) || env.get(x[1]) === null) return null;
    v *= Math.pow(env.get(x[1]), x[2] === '²' ? 2 : x[2] === '³' ? 3 : 1);
  }
  return v;
}
/** The operators and operands of one side: "GPP + NPP" → + of two; "pq" → × of two; "1 + q" keeps its 1. Null when there is no operator. PURE. */
function shape(expr) {
  const e = String(expr).replace(DASH, '-').replace(/[()[\]]/g, ' ').replace(/\b(\d+)([a-z])/g, '$1 × $2').replace(/\b([a-z])([a-z])\b/g, '$1 × $2').trim();
  const parts = e.split(/\s*([-+×*·÷/])\s*/);
  if (parts.length < 3 || parts.length % 2 === 0) return null;
  const operands = parts.filter((x, i) => i % 2 === 0);
  if (operands.some((x) => !x || /\s/.test(x.trim()))) return null;
  return { ops: parts.filter((x, i) => i % 2 === 1).map((o) => (/[×*·]/.test(o) ? '×' : /[÷/]/.test(o) ? '÷' : o)).join(''), operands };
}
const isNumber = (x) => new RegExp('^' + NUM + '%?$').test(x);
/** Do these numbers put values into that relation? Same operators, same count, and a number the relation itself holds stays. PURE. */
function fills(numeric, relation) {
  if (!numeric || !relation || numeric.ops !== relation.ops || numeric.operands.length !== relation.operands.length || !numeric.operands.every(isNumber)) return false;
  return relation.operands.every((x, i) => !isNumber(x) || near(numbersOf(x)[0], numbersOf(numeric.operands[i])[0]));
}
/** "Respiration" and "respiration losses" are R; "net primary productivity" is NPP. */
function namesSymbol(left, symbol) {
  const words = String(left).match(/[A-Za-z]+/g) || [];
  const s = String(symbol).toLowerCase();
  if (!/^[a-z]{1,4}$/.test(s)) return false;
  return words.some((w) => w.toLowerCase() === s || (s.length === 1 && w.length > 4 && w[0].toLowerCase() === s)) || (s.length > 1 && words.map((w) => w[0]).join('').toLowerCase().includes(s));
}
const partName = (s) => String(s.part == null ? '' : s.part).toLowerCase().replace(/[^a-z0-9]/g, '');
/** What a line hands on: the symbols it assigns, the values it ends in, and a relation stated without numbers. PURE. */
function produces(work, part = '') {
  const made = { symbols: new Map(), values: [], relations: [], part };
  for (const p of parse(work)) {
    const rel = p.read.concat(p.value === null ? [p.sides[p.sides.length - 1]] : []).map(shape).find((x) => x && x.operands.some((o) => !isNumber(o)));
    if (p.named) made.symbols.set(p.named, p.value);
    if (rel) made.relations.push({ symbol: p.named, shape: rel });
    if (p.value !== null) made.values.push(p.value);
  }
  return made;
}
/** Does the key give THIS quantity this value? Then it is right and is never taken away. The same number printed for another quantity (0.4 for q², not p²)
 *  proves nothing. `names`: how the line calls the quantity, or the wrong relation's symbol when it names none. PURE. */
function inKey(q, names, v) {
  if (v === null) return false;
  const same = (key) => names.some((n) => n && (n === key || namesSymbol(n, key) || namesSymbol(key, n) || (n.length > 3 && n.toLowerCase() === key.toLowerCase())));
  for (const line of [...(Array.isArray(q && q.solutionSteps) ? q.solutionSteps : []), (q && q.finalAnswer) || '']) {
    for (const clause of String(line).replace(/^\s*\[[^\]]*\]\s*(?:\([^)]*\)\s*)*/, '').split(/[,;:]\s|\.\s|\b(?:so|and|or|OR|i\.e\.)\b/)) {
      for (const p of parse(clause)) if (p.value !== null && near(p.value, v) && same(p.named)) return true;
      const said = new RegExp('([A-Za-z]{4,})\\s*\\(?(' + NUM + ')').exec(clause); // "zygote 10"
      if (said && !/=/.test(clause) && near(numbersOf(said[2])[0], v) && same(said[1])) return true;
    }
  }
  return false;
}
/** Does the key print this number at all? For an answer that names no quantity ("10" for the zygote). PURE. */
const printedInKey = (q, v) => [...(Array.isArray(q && q.solutionSteps) ? q.solutionSteps : []), (q && q.finalAnswer) || ''].some((l) => numbersOf(String(l).replace(/^\s*\[[^\]]*\]/, '')).some((n) => near(n, v)));
/** "Ans: 6000", "So 6000 g": a value given as the answer without naming it. Null for anything else. PURE. */
function bareAnswer(work) {
  const m = new RegExp('^\\s*(?:(?:final\\s+)?ans(?:wer)?|result|so|hence|therefore|thus|∴)?[\\s:.=≈-]*(' + NUM + ')(?:\\s*[A-Za-zµ°][^=+*×÷;,]{0,25})?\\s*\\.?\\s*$', 'i').exec(String(work || '').replace(DASH, '-'));
  return m ? numbersOf(m[1])[0] : null;
}
/** Is v what the relation gives for two of the question's own numbers? PURE. */
function givesFrom(shapeOf, given, v) {
  if (shapeOf.operands.length !== 2) return false;
  const pool = shapeOf.operands.map((o) => (isNumber(o) ? numbersOf(o) : given));
  const f = { '+': (x, y) => x + y, '-': (x, y) => x - y, '×': (x, y) => x * y, '÷': (x, y) => x / y }[shapeOf.ops];
  return pool[0].some((x, i) => pool[1].some((y, j) => (pool[0] !== pool[1] || i !== j) && agrees(v, f(x, y))));
}
/** The last value of a line, with a bare sum read too ("4000 + 2000 = 6000"). */
const lastValue = (work) => { const v = parse(work).map((p) => p.value).filter((x) => x !== null); return v.length ? v[v.length - 1] : null; };
/**
 * Does this line use what an earlier one handed on? 'yes' / 'no' / 'unsure'. Its own RESULT is never evidence. `env`: the student's values so far.
 *  - it reads the symbol or a telling value of the earlier line;
 *  - "2pq = 0.59", "p² = 0.22": it does if its value is what the student's own values give, it does not if they give another, else unsure;
 *  - it puts numbers into the relation the earlier line stated, for the same quantity or without naming one. PURE.
 */
function uses(work, made, q, { env = new Map(), part = '' } = {}) {
  const given = numbersOf((q && q.questionText) || '');
  let unsure = false;
  for (const p of parse(work)) {
    const read = new Set(p.read.flatMap((e) => [...symbolsIn(e)]));
    for (const name of made.symbols.keys()) if (read.has(name)) return 'yes';
    const inside = COMPOSITE.test(p.named) ? symbolsIn(p.named) : new Set();
    if ([...made.symbols.keys()].some((name) => inside.has(name))) {
      const v = composite(p.named, env);
      if (v === null || p.value === null) unsure = true;
      else if (agrees(p.value, v)) return 'yes';
    }
    if (p.read.flatMap(numbersOf).some((n) => telling(n) && !given.some((g) => near(g, n)) && made.values.some((v) => near(v, n)))) return 'yes';
    const left = p.sides[0];
    const bare = !HAS_LETTERS.test(left);
    for (const rel of made.relations) {
      const same = bare ? part === made.part : p.named === rel.symbol || namesSymbol(left, rel.symbol);
      if (same && [...p.read, ...(bare ? [left] : [])].some((e) => fills(shape(e), rel.shape))) return 'yes';
      if (same && p.read.some((e) => JSON.stringify(shape(e)) === JSON.stringify(rel.shape))) return 'yes'; // the wrong relation written again
      // "R = 6000" straight after "R = GPP + NPP": the relation's value, unless the key prints it (the caller asks)
      if (same && !bare && !p.read.length && p.value !== null) return 'yes';
    }
  }
  return unsure ? 'unsure' : 'no';
}
/** The student's own values, line by line. */
function learn(env, work) { for (const p of parse(work)) if (p.named && p.value !== null && /^[A-Za-z]$/.test(p.named)) env.set(p.named, p.value); return env; }
const DONE = ['withdrawn', 'unattempted', 'missing'];
/** The marker names a fault of this line itself ("p² is p × p, not 2p"), so what it lost was not carried. */
const OWN_FAULT = /\bnot\b|\bshould\b|\b(?:formula|relation|equation|method|rule|definition|concept)\b|\binstead\b|\bmeans\b/i;
/** The marker blames a value from ABOVE: "because p is wrong above", "from the wrong p", "uses your earlier value". */
const BLAMES_EARLIER = /\b(?:because|since|as|due to|from|uses?|used|using|with|on)\b[^.;]*\b(?:wrong|incorrect|earlier|above|previous|slip|carried)\b[^.;,]*/i;
function ownFault(comment) {
  const c = String(comment || '');
  const m = BLAMES_EARLIER.exec(c);
  if (!m) return OWN_FAULT.test(c);
  if (OWN_FAULT.test(m[0])) return true; // "because the formula is wrong"
  return OWN_FAULT.test(c.replace(m[0], ' ').replace(/\bnot (?:quite |fully )?(?:correct|right)\b/gi, ' '));
}
/** Error carried forward (G.I. 10): a line the marker charged with no mistake of its own, which uses a slipped value and is itself worked right. */
function carriedForward(steps, q, { zeroedBy, isSlip, falseEqualities }) {
  const slips = [];
  const env = new Map();
  steps.forEach((s, i) => {
    if (zeroedBy.has(i) || DONE.includes(s.status) || !isValueLine(s.studentWork)) return;
    const lost = s.marksDeducted > 0 || s.marksAwarded < s._available;
    const from = () => slips.some((m) => uses(s.studentWork, m, q, { env, part: partName(s) }) === 'yes');
    if (s.mistakeType) { if (isSlip(s, i) && lost) slips.push(produces(s.studentWork, partName(s))); learn(env, s.studentWork); return; }
    const carried = s._statusContradiction !== 'downgraded' && from();
    // "p² = 2 × 0.47" reads the slipped value but is not p²: where the line can be checked against the student's own values, it must agree
    const wrongAlone = parse(s.studentWork).some((p) => { const v = COMPOSITE.test(p.named) ? composite(p.named, env) : null; const said = p.value; return v !== null && said !== null && !agrees(said, v); });
    if (carried && lost && !wrongAlone && !ownFault(s.teacherAnnotation) && !falseEqualities(s.studentWork, { quoted: true, source: q.textAnswer }).length) s._ecf = true;
    if (carried) slips.push(produces(s.studentWork, partName(s)));
    learn(env, s.studentWork);
  });
}
/** The calculated steps that rest on a WRONG relation: Map(step index → index of the wrong one). `isWrong(s)`: the marker found the relation wrong. */
function builtOnWrong(steps, q, { skip, isWrong }) {
  const out = new Map();
  const sources = [];
  const env = new Map();
  steps.forEach((s, i) => {
    const bareSum = lines(s.studentWork).some((l) => /=/.test(l) && SUM.test(flat(l)));
    const part = partName(s);
    const answer = bareAnswer(String(s.studentWork || '').replace(/^\s*(?:final\s+)?ans(?:wer)?\s*=/i, 'Ans:'));
    if (skip(s, i)) return;
    if (answer !== null) {
      // an unnamed answer in the same part: the wrong relation's own value, unless the key prints that number anywhere (it names no quantity to compare)
      const src = sources.find((x) => x.made.part === part && (x.made.values.some((v) => near(v, answer)) || x.made.relations.some((rel) => givesFrom(rel.shape, numbersOf((q && q.questionText) || ''), answer))));
      if (src && !printedInKey(q, answer)) out.set(i, src.index);
      return;
    }
    if (!(isValueLine(s.studentWork) || bareSum)) return;
    const left = parse(s.studentWork).map((p) => p.sides[0]).filter((x) => HAS_LETTERS.test(x));
    const names = left.flatMap((x) => [x.trim(), (x.match(/[^\s]+$/) || [''])[0]]);
    const src = sources.find((x) => uses(s.studentWork, x.made, q, { env, part }) === 'yes');
    const wrongHere = isWrong(s) && isCalculation(s.studentWork);
    if (src && !inKey(q, names.length ? names : src.names, lastValue(s.studentWork))) { out.set(i, src.index); sources.push({ index: src.index, names: names.length ? names : src.names, made: produces(s.studentWork, part) }); }
    else if (wrongHere) sources.push({ index: i, names, made: produces(s.studentWork, part) });
    learn(env, s.studentWork);
  });
  return out;
}
const usedLater = (steps, i, q) => isValueLine(steps[i].studentWork) && steps.some((t, j) => j > i && !DONE.includes(t.status) && uses(t.studentWork, produces(steps[i].studentWork, partName(steps[i])), q, { part: partName(t) }) === 'yes');
/** The key is ONE number ("N = 650", "R = 2000 g C/m²/year"), so a different final number is a wrong answer. PURE. */
const oneNumberKey = (q) => new RegExp('^\\s*(?:[A-Za-z][\\w²₀-₉ₜ]{0,5}\\s*[=≈]\\s*)?(?:about\\s+)?-?' + NUM + '(?:\\s*(?:%|[A-Za-zµ°Å][^\\s,;:]*(?:\\s+[A-Z]\\/[^\\s,;:]+)?))?\\s*\\.?\\s*$').test(String((q && q.finalAnswer) || ''));

/* ── units (B14, CLAUDE.md §13) ── */
// "transcription unit", "the repeating unit of chromatin", "map unit": biology, never a unit of measurement
const UNIT_PHRASE = /\b(?:transcription(?:al)?|translation(?:al)?|structural|functional|repeating|repeat|basic|hereditary|fundamental|monomer(?:ic)?|taxonomic)(?:\s+and\s+\w+)?\s+units?\b|\bunits?\s+of\s+(?:heredity|inheritance|chromatin|transcription|evolution|selection|life|classification|(?:the\s+)?(?:DNA|RNA|nucleic|protein|lung|kidney|testis|ovary|placenta))\b/gi;
const noPhrase = (t) => String(t || '').replace(UNIT_PHRASE, ' ').replace(/\b(?:per|as an?|different) units?\b/gi, ' ');
const ASKS_UNIT = /\b(?:with|state|write|give|mention|name|include|including|appropriate|correct|proper|its|their|SI)\b[^.?;]{0,30}\bunits?\b|\bwhat\s+(?:is|are|will be)\b[^.?;]{0,40}\bunits?\b|\bunits?\s+(?:of|in which|used)\b/i;
const asksUnit = (q) => ASKS_UNIT.test(noPhrase(q && q.questionText));
// The unit is READ FROM THE KEY: what follows the value its line ends in, when it reads as a unit: a known one, or a "per" / "/" / "⁻¹" quantity
// (plants per m², births per 1000 people). A bare noun is a count (15 chromosomes, 900 beetles); %, a fraction and a ratio have none.
const KNOWN_UNIT = /^(?:[kmµ]?g|[kK]?J|k?cal|kilocalories|bp|kbp?|kb|[nµmck]?m[²³]?|Å|A°|°\s?C|K|[mµ]?[lL]|lit(?:re|er)s?|ppm|ppb|ppt|atm|ha|hectares?|DU|Hz|mya|mol(?:e|es)?|seconds?|minutes?|hours?|days?|weeks?|months?|years?|yrs?|metres?)(?![A-Za-z])/;
const KEY_VALUE = new RegExp('(?:[=≈]|^(?:\\([^)]*\\)\\s*)*|\\bis\\b|:)\\s*(?:about\\s+)?(' + NUM + ')((?:\\s*×\\s*10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)?)\\s*([^\\d\\s,;:()=×+*÷%/.−–-][^,;()=≈]{0,40})?', 'g');
function readUnit(after) {
  const u = String(after || '').replace(/\s+(?:so|and|or|which|is|are|was|were|i\.e|in|of|for|at|by|to|from|with|because|as)\b.*$/i, '').replace(/\.(?:\s.*)?$/, '').trim();
  if (!u) return '';
  const rate = /^[A-Za-zµ°][A-Za-zµ° ]{0,20}(?:\/\s?(?:[A-Za-zµ]{1,5}|hectare|person|second|minute|litre)[²³]?(?![A-Za-z]))+/.exec(u) // g C/m²/year, plants/m²
    || /^(?:[A-Za-z]{1,15}(?: [A-Za-z]{2,12})? )?per (?:[kcm]?m[²³]?|sq(?:uare)? (?:k?m|metre)|hectare|acre|year|month|week|day|hour|minute|second|lit(?:re|er)|[kKmM]?[lLgG]|gram|cm[²³])(?![A-Za-z])/.exec(u) // plants per m²; "per cent", "per cell", "per 1000 people" are none
    || /^[A-Za-zµ ]{1,12}⁻[¹²³](?:\s*[A-Za-z]{1,5}⁻[¹²³])*/.exec(u); // KJ m⁻² y⁻¹
  if (rate) return rate[0].trim();
  const many = /^(?:thousand|million|billion|lakh|crore)\s+/.exec(u); // 3.2 million bp
  const known = KNOWN_UNIT.exec(many ? u.slice(many[0].length) : u);
  return known ? (many ? many[0] : '') + known[0] : '';
}
function keyUnits(q) {
  const out = [];
  for (const line of [...(Array.isArray(q && q.solutionSteps) ? q.solutionSteps : []), (q && q.finalAnswer) || '']) {
    for (const m of String(line).replace(/^\s*\[[^\]]*\]\s*/, '').matchAll(KEY_VALUE)) { const unit = readUnit(m[3]); if (unit) out.push({ value: Number(m[1].replace(/,/g, '')), unit }); }
  }
  return out;
}
/** The unit this step's number owes, by the key; '' when it owes none. */
function unitOwed(s, q) {
  const said = numbersOf(String(s.studentWork || ''));
  if (!said.length) return '';
  const keyed = keyUnits(q);
  const mine = keyed.find((k) => near(k.value, said[said.length - 1]));
  if (mine) return mine.unit;
  const bare = numbersOf([...(q.solutionSteps || []), q.finalAnswer || ''].join(' ')).some((n) => near(n, said[said.length - 1]));
  return bare || !keyed.length ? '' : keyed[keyed.length - 1].unit; // a number the key does not print (a carried value) owes the unit of the keyed quantity
}
const unitText = (s) => noPhrase([s.teacherAnnotation, s.correctedWorking, s.description].join(' . '));
const OWN_UNIT_POINT = /^\s*(?:\([a-z0-9]+\)\s*)?(?:(?:state|stating|write|writing|give|giving|name|naming|mention|correct|the|its|si|s\.i\.)\s+)*units?\b/i;
/** What the SHARED unit ruling (postprocess.cjs applyUnitRuling: ½ once, its fixed comment) must know about a Biology question. A number owes a unit only
 *  if its key value has one, or the question asks for the unit: never a frequency, a ratio, a percentage, a count or p and q. A lost scheme point for
 *  the unit itself IS the one charge. "Transcription unit" and a worded point are not about a unit of measurement. */
function unitContext(steps, q) {
  const asked = asksUnit(q);
  const own = (s) => OWN_UNIT_POINT.test(noPhrase(s.description));
  return {
    asked,
    ownCharged: steps.some((s) => s.status !== 'withdrawn' && own(s) && (s._available || 0) > s.marksAwarded),
    measured: (s, UNIT_LOSS) => !own(s) && /\d/.test(String(s.studentWork || '')) && UNIT_LOSS.test(unitText(s)),
    owed: (s) => asked || unitOwed(s, q) !== '',
    named: (s) => unitOwed(s, q),
  };
}

/* ── the relation of a numerical (B13) ── */
/** A line that only states a relation: "GPP − R = NPP", "p + q = 1", "p² + 2pq + q² = 1", "S = CAᶻ", "dN/dt = rN". PURE. */
function isRelation(text) {
  const [head, ...rest] = String(text || '').replace(DASH, '-').replace(/^\s*\([^)]*\)\s*/, '').replace(/^\s*(?:formula|relation|equation)\s*:?\s*/i, '').split(/,|;|\bwhere\b/);
  if (new RegExp('[=≈]\\s*-?' + NUM).test(rest.join(' '))) return false; // "p + q = 1, so p = 0.4" pays the value, not the relation
  const l = head.trim().replace(/[.:]$/, '');
  const sides = l.split('=');
  if (sides.length !== 2 || !HAS_LETTERS.test(sides[0]) || SUM.test(l) || /[A-Za-z]{5,}/.test(l) || KARYOTYPE.test(l)) { KARYOTYPE.lastIndex = 0; return false; }
  return /^\s*1\s*$/.test(sides[1]) || (HAS_LETTERS.test(sides[1]) && !new RegExp('^\\s*-?' + NUM + '(?:\\s|%|$)').test(sides[1]));
}
const RELATION_WORD = /\b(?:formula|relation(?:ship)?|equation)\b/i;
const ASKS_RELATION = /\b(?:equations?|formulae?|formulas|expressions?|mathematical(?:ly)?)\b/i;
const RELATION_MISSING = /\b(?:formula|relation(?:ship)?|equation)\b[^.;]*\b(?:not (?:written|stated|given|shown|mentioned)|missing|omitted|absent)\b|\b(?:missing|omitted|no|without|did not (?:write|state|give)|write|state)\s+(?:the\s+|a\s+)?(?:formula|relation(?:ship)?|equation)\b/i;
const RELATION_OTHER_FAULT = /\b(?:wrong|incorrect|error|slip|unit|also|but|however)\b/i;
const RELATION_APPLIED_ANNOTATION = '✓ The relation is applied in your substitution, so it earns its mark.';
const RELATION_NOT_PAID_ANNOTATION = '✓ No mark is lost here: the scheme pays no separate mark for writing the relation.';
/**
 * A relation the student did not write (owner, 26 Dec 2026: ½ marks as in the other subjects). Where the key pays the relation its own point, the point is
 * lost only if the relation is neither written nor visibly applied in a right substitution; it is then exam technique if the rest of the part is right.
 * Where the key pays no separate point, nothing is lost. A question that ASKS for the equation is not this rule: the equation is then the answer. A WRONG relation is not this rule (bioSetUpDependents). Numericals only.
 */
function relationPoints(steps, q, { giveBack, half }) {
  const keyed = (Array.isArray(q.solutionSteps) ? q.solutionSteps : []).map((l) => String(l).replace(/^\s*\[[^\]]*\]\s*/, ''));
  if (!keyed.length || ASKS_RELATION.test(String(q.questionText || ''))) return 0;
  const paid = keyed.some((l) => isRelation(l) || /^(?:\([^)]*\)\s*)?(?:formula|relation|equation)\b/i.test(l));
  let n = 0;
  steps.forEach((s, i) => {
    const lost = half(Math.max(0, (s._available || 0) - s.marksAwarded));
    if (!(lost > 0) || s.status === 'withdrawn') return;
    const blank = !String(s.studentWork || '').trim();
    const desc = String(s.description || '');
    const point = blank && (isRelation(desc) || (RELATION_WORD.test(desc) && desc.length < 80));
    const ann = String(s.teacherAnnotation || '');
    const folded = !blank && isValueLine(s.studentWork) && lost <= 0.5 && (!s.mistakeType || s.mistakeType === 'presentation') && RELATION_MISSING.test(ann) && !RELATION_OTHER_FAULT.test(ann);
    if (!point && !folded) return;
    const here = steps.filter((t, j) => (point ? j !== i : j === i) && partName(t) === partName(s) && isValueLine(t.studentWork)
      && (point ? (t.status === 'correct' || t._unitCharged) && !(t.mistakeType && t.mistakeType !== 'presentation') : true));
    if (!here.length) return;
    const applied = here.some((t) => isCalculation(t.studentWork) || lines(t.studentWork).some(isRelation));
    if (!paid || applied) {
      giveBack(s, lost);
      s.teacherAnnotation = paid ? RELATION_APPLIED_ANNOTATION : RELATION_NOT_PAID_ANNOTATION;
      n += 1;
      return;
    }
    s.mistakeType = 'presentation';
    if (point) { s.status = 'missing'; Object.defineProperty(s, '_relationPoint', { value: true, enumerable: false, configurable: true, writable: true }); }
  });
  return n;
}

/* ── the exam-technique cap, the medium ── */
/** Only the unit, the medium and a lay term beside a right idea are format in Biology. */
const formatLoss = (s, TERMINOLOGY_LOSS) => Boolean(s._unitCharged || s._mediumCharged) || (s.marksAwarded > 0 && TERMINOLOGY_LOSS.test(String(s.teacherAnnotation || '')));
const languageText = (why) => (/\b(?:hinglish|hindi|english|devanagari|roman|language)\b/i.test(why) ? why : why.replace(/\bmedium\b/gi, ' '));

/* ── printed caps (B3, B6) ── */
const EXTRA_ANNOTATION = '✓ Right, but the marks for this part are already earned, so it adds none.';
const printedMarks = (line) => {
  const m = /^\s*\[\s*(\d+)?\s*(½)?(?:\.(\d+))?\s*marks?\s*\]/i.exec(String(line));
  return m ? Number((m[1] || '0') + (m[3] ? '.' + m[3] : '')) + (m[2] ? 0.5 : 0) : null;
};
const LABEL = /^\s*(?:\(([a-z]|[ivx]+|\d)\)|([a-z]|[ivx]+|\d)\)|([A-Z])\.(?=\s))\s*/;
const partOf = (s) => { const m = /^\s*\(?([a-z]|[ivx]+|\d)\)?(?=$|[\s.):(])/i.exec(String(s.part == null ? '' : s.part)); return m ? m[1].toLowerCase() : null; };
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
/** The key's parts and their marks, ONLY when it is one plain run ((a), (b), (c) or (i), (ii), (iii)) with nothing nested and nothing repeated; else null. */
function plainParts(key) {
  const caps = new Map();
  let at = null;
  for (const k of key) {
    const m = LABEL.exec(k.text);
    if (m) {
      const l = (m[1] || m[2] || m[3]).toLowerCase();
      if (/^\(?(?:[a-z]|[ivx]+|\d+|[A-Z])[).]/.test(k.text.slice(m[0].length))) return null; // (a)(i)
      if (l !== at && caps.has(l)) return null;
      at = l;
    }
    if (!at || /\bOR\s*\(/.test(k.text)) return null;
    caps.set(at, (caps.get(at) || 0) + k.marks);
  }
  const names = [...caps.keys()];
  const run = names.every((x, i) => x === ROMAN[i]) || names.every((x, i) => x === String.fromCharCode(97 + i)) || names.every((x, i) => x === String(i + 1));
  return run && names.length > 1 ? caps : null;
}
/** Hold a group of steps to the marks printed for it: the LAST paid ones add nothing. */
function hold(group, cap, half) {
  let excess = half(group.reduce((a, s) => a + (Number(s.marksAwarded) || 0), 0) - cap);
  let n = 0;
  for (let i = group.length - 1; i >= 0 && excess > 0; i -= 1) {
    const s = group[i];
    if (!(s.marksAwarded > 0) || s.status === 'withdrawn') continue;
    const cut = Math.min(excess, s.marksAwarded);
    const missed = half(Math.max(0, s._available - s.marksAwarded));
    s.marksAwarded = half(s.marksAwarded - cut);
    s._available = half(s.marksAwarded + missed);
    if (s.marksAvailable != null) s.marksAvailable = s._available;
    if (s.marksAwarded === 0 && missed === 0) s.teacherAnnotation = EXTRA_ANNOTATION;
    excess = half(excess - cut);
    n += 1;
  }
  return n;
}
const ANY_N = /^(?:any\s+(one|two|three|four|five|six)\b|[^:;/]{0,60}\bany\s+(one|two|three|four|five|six)\b)/i;
const COUNT = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
/**
 * The caps the key itself prints. PRINCIPLE: a cap that is not certain does nothing; no right answer may lose a mark here.
 * A reply whose steps are worth no more than the question together has put every mark somewhere, so it is never touched. Beyond that a cap acts only when the
 * extra marks can sit nowhere else: every OTHER point of the key is already matched in full by other steps, and no single step is worth more than its cap.
 *  - PARTS: the key is one plain run of parts, nothing nested (plainParts), and every step names one of them;
 *  - LABELS: the key has "Labels:" steps, and the step's description STARTS with "Label";
 *  - "ANY N" in a question without parts: the only point of its size in the key, and the steps of that size are the only ones that can answer it.
 */
function capPrinted(steps, q, { half, totalMarks }) {
  const key = (Array.isArray(q.solutionSteps) ? q.solutionSteps : []).map((l) => ({ marks: printedMarks(l), text: String(l).replace(/^\s*\[[^\]]*\]\s*/, '') }));
  if (!key.length || key.some((k) => k.marks === null) || half(key.reduce((a, k) => a + k.marks, 0)) !== totalMarks) return 0;
  const marked = steps.filter((s) => s.status !== 'withdrawn');
  const worth = (g) => half(g.reduce((a, s) => a + (Number(s._available) || 0), 0));
  const certain = (group, cap) => worth(marked) > totalMarks && worth(group) > cap && group.every((s) => s._available <= cap)
    && worth(marked.filter((s) => !group.includes(s))) >= half(totalMarks - cap);
  let n = 0;
  const parts = plainParts(key);
  if (parts && marked.every((s) => parts.has(partOf(s)))) {
    const groups = [...parts].map(([p, cap]) => [marked.filter((s) => partOf(s) === p), cap]);
    if (groups.every(([g, cap]) => worth(g) >= cap)) for (const [g, cap] of groups) if (certain(g, cap)) n += hold(g, cap, half);
  }
  const labels = key.filter((k) => /^(?:\([^)]*\)\s*)?labels?\s*:/i.test(k.text));
  const named = marked.filter((s) => /^\s*(?:\([^)]*\)\s*)*labels?\b/i.test(String(s.description || '')));
  const labelCap = labels.reduce((a, k) => a + k.marks, 0);
  if (labels.length && certain(named, labelCap)) n += hold(named, labelCap, half);
  const anyN = key.filter((k) => ANY_N.test(k.text));
  if (!parts && anyN.length === 1 && key.length > 1 && !key.some((k) => LABEL.test(k.text))) {
    const m = ANY_N.exec(anyN[0].text);
    const share = anyN[0].marks / COUNT[(m[1] || m[2]).toLowerCase()];
    const others = key.filter((k) => k !== anyN[0]);
    const group = marked.filter((s) => s._available === share);
    if (others.every((k) => k.marks > share && !/½|\beach\b/.test(k.text)) && worth(marked.filter((s) => !group.includes(s))) === half(totalMarks - anyN[0].marks) && certain(group, anyN[0].marks)) n += hold(group, anyN[0].marks, half);
  }
  return n;
}

module.exports = { isCalculation, isValueLine, produces, uses, carriedForward, builtOnWrong, usedLater, oneNumberKey, asksUnit, keyUnits, unitOwed, unitContext, isRelation, relationPoints, formatLoss, languageText, capPrinted };
