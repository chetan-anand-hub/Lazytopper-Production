'use strict';
// server/grading/c12Bio.cjs - BIO-GRADER-1 (26 Dec 2026): the server rules of a CLASS 12 BIOLOGY question, called by postprocess.cjs ONLY under
// R.isC12Bio(q) (examClass 12 + examSubject 'biology', both stamped server-side, and the Biology rules on). Evidence: c12BioConventions.md.
// A Biology answer is a list of independent value points, so a line-to-line rule may act only where one line USES another's value.
// When unsure, every function here leaves the marker's own mark. No model call.
const { evaluate, normaliseExpr } = require('./verify.cjs');
const R = require('./rules.cjs');

const NUM = '\\d+(?:,\\d{2,3})*(?:\\.\\d+)?';
const DASH = /[−–]/g;
const lines = (work) => String(work || '').split(/\n|;/).map((l) => l.trim()).filter(Boolean);

/* ── calculations ── */
const KARYOTYPE = /\b\d{2}\s*A{0,2}\s*\+\s*[XYO]{1,4}\b/g; // 44 + XXY is a chromosome formula, not a sum
const SUM = /\d\s*\)?\s*(?:[+*×÷/^²·]|-)\s*\(?\s*\d/;
const TERM = '\\d{0,2}[A-Za-z]{1,3}[²₀-₉]?';
const RELATION = new RegExp('(?:^|[\\s=(])' + TERM + '\\s*[-+]\\s*(?:' + TERM + '|' + NUM + ')(?=$|[\\s=)+-])');
const PRODUCT = /(?:^|=)\s*(?:\d?[a-z]{1,2}²?|[A-Z]{1,3})\s*(?:$|=)/; // "Heterozygous = pq = ..."
const flat = (l) => l.replace(DASH, '-').replace(KARYOTYPE, ' ');
/** "=" with two numbers joined by an operator, or a relation of short symbols (NPP = GPP + R, Aa = pq). PURE. */
const isCalculation = (work) => lines(work).some((l) => { const f = flat(l); return /[=≈]/.test(f) && (SUM.test(f) || RELATION.test(f) || PRODUCT.test(f)); });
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
    const left = sides[0].replace(/^.*[,:]\s*/, '');
    const named = (left.match(/[^\s]+$/) || [''])[0];
    const last = sides[sides.length - 1];
    const plain = last.match(new RegExp('^(-?' + NUM + ')\\s*(%?)(?:\\s*[^\\d+*×÷/^-].*)?$'));
    const v = plain ? Number(plain[1].replace(/,/g, '')) : evaluate(normaliseExpr(last));
    return { named, sides, read: plain ? sides.slice(1, -1) : sides.slice(1), value: Number.isFinite(v) && v !== null ? v : null };
  }).filter(Boolean);
}
/** What a line hands on: the symbols it assigns and the values it ends in. PURE. */
function produces(work) {
  const made = { symbols: new Map(), values: [] };
  for (const p of parse(work)) {
    if (p.named) made.symbols.set(p.named, p.value);
    if (p.value !== null) made.values.push(p.value);
  }
  return made;
}
/** Does this line use what an earlier one handed on? Its own RESULT is never evidence. sameSymbol: a line that only evaluates the relation above it
 *  ("R = GPP + NPP", then "R = 4000 + 2000") counts as using it. PURE. */
function uses(work, made, q, { sameSymbol = false } = {}) {
  const given = numbersOf((q && q.questionText) || '');
  return parse(work).some((p) => {
    const read = new Set(p.read.flatMap((e) => [...symbolsIn(e)]));
    if (COMPOSITE.test(p.named)) for (const x of symbolsIn(p.named)) read.add(x);
    for (const [name, value] of made.symbols) {
      if (read.has(name)) return true;
      if (sameSymbol && value === null && name === p.named && name.length > 0) return true;
    }
    return p.read.flatMap(numbersOf).some((n) => telling(n) && !given.some((g) => near(g, n)) && made.values.some((v) => near(v, n)));
  });
}
const DONE = ['withdrawn', 'unattempted', 'missing'];
/** Error carried forward (G.I. 10): a line the marker charged with no mistake of its own, which uses a slipped value and is itself worked right. */
function carriedForward(steps, q, { zeroedBy, isSlip, falseEqualities }) {
  const slips = [];
  steps.forEach((s, i) => {
    if (zeroedBy.has(i) || DONE.includes(s.status) || !isValueLine(s.studentWork)) return;
    const lost = s.marksDeducted > 0 || s.marksAwarded < s._available;
    if (s.mistakeType) { if (isSlip(s, i) && lost) slips.push(produces(s.studentWork)); return; }
    if (s._statusContradiction === 'downgraded' || !slips.some((m) => uses(s.studentWork, m, q))) return;
    if (lost && !falseEqualities(s.studentWork, { quoted: true, source: q.textAnswer }).length) s._ecf = true;
    slips.push(produces(s.studentWork));
  });
}
const usedLater = (steps, i, q) => isValueLine(steps[i].studentWork) && steps.some((t, j) => j > i && !DONE.includes(t.status) && uses(t.studentWork, produces(steps[i].studentWork), q));
/** The key is ONE number ("N = 650", "R = 2000 g C/m²/year"), so a different final number is a wrong answer. PURE. */
const oneNumberKey = (q) => new RegExp('^\\s*(?:[A-Za-z][\\w²₀-₉ₜ]{0,5}\\s*[=≈]\\s*)?(?:about\\s+)?-?' + NUM + '(?:\\s*(?:%|[A-Za-zµ°Å][^\\s,;:]*(?:\\s+[A-Z]\\/[^\\s,;:]+)?))?\\s*\\.?\\s*$').test(String((q && q.finalAnswer) || ''));

/* ── units (B14, CLAUDE.md §13) ── */
// "transcription unit", "the repeating unit of chromatin", "map unit": biology, never a unit of measurement
const UNIT_PHRASE = /\b(?:transcription(?:al)?|translation(?:al)?|structural|functional|repeating|repeat|basic|hereditary|fundamental|monomer(?:ic)?|taxonomic)(?:\s+and\s+\w+)?\s+units?\b|\bunits?\s+of\s+(?:heredity|inheritance|chromatin|transcription|evolution|selection|life|classification|(?:the\s+)?(?:DNA|RNA|nucleic|protein|lung|kidney|testis|ovary|placenta))\b/gi;
const noPhrase = (t) => String(t || '').replace(UNIT_PHRASE, ' ').replace(/\b(?:per|as an?|different) units?\b/gi, ' ');
const ASKS_UNIT = /\b(?:with|state|write|give|mention|name|include|including|appropriate|correct|proper|its|their|SI)\b[^.?;]{0,30}\bunits?\b|\bwhat\s+(?:is|are|will be)\b[^.?;]{0,40}\bunits?\b|\bunits?\s+(?:of|in which|used)\b/i;
const asksUnit = (q) => ASKS_UNIT.test(noPhrase(q && q.questionText));
// units a 044 key prints. Counts (15 chromosomes, 1500 beetles), % and pure numbers have none.
const KEY_UNIT = new RegExp('(' + NUM + ')(?:\\s*×\\s*10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)?\\s*((?:k?g|mg|µg)\\s*C?(?:\\s*[/·]?\\s*(?:m|L|l|ml|mL|yr|y|year|day)[²³⁻¹\\d-]*)*|[kK]?J\\s*(?:[/·]?\\s*(?:m|yr|y|year|day)[²³⁻¹\\d-]*)*|k?cal\\b(?:\\/\\S+)?|bp(?:\\/s(?:ec)?)?|nm|µm|mm|cm|km²?|m²?|Å|A°|°\\s?C|mg\\/(?:L|l)|m[lL]|L|kb|mya|moles?|hours?|minutes?|days?|weeks?|months?|years?)(?![A-Za-z])', 'g');
function keyUnits(q) {
  const out = [];
  for (const line of [...(Array.isArray(q && q.solutionSteps) ? q.solutionSteps : []), (q && q.finalAnswer) || '']) {
    // the value a key line ENDS in is an answer; a unit inside a sentence ("within 24 hours of birth") is not
    for (const m of String(line).replace(/^\s*\[[^\]]*\]\s*/, '').matchAll(new RegExp('(?:[=≈]|^(?:\\([^)]*\\)\\s*)?|\\bis\\b|:)\\s*(?:about\\s+)?' + KEY_UNIT.source, 'g'))) out.push({ value: Number(m[1].replace(/,/g, '')), unit: m[2].trim() });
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
/** The unit costs ½ ONCE per question: on the point the scheme pays for it, else on the first number that owes it. Anything else said about a unit is given back. */
function unitRuling(steps, q, { UNIT_LOSS, giveBack, half }) {
  const out = { charged: 0, restored: 0 };
  const lostOf = (s) => half(Math.max(0, (s._available || 0) - s.marksAwarded));
  const live = steps.filter((s) => s.status !== 'withdrawn' && lostOf(s) > 0);
  const own = live.filter((s) => OWN_UNIT_POINT.test(noPhrase(s.description)));
  const told = live.filter((s) => !own.includes(s) && s.status !== 'unattempted' && (!s.mistakeType || s.mistakeType === 'presentation')
    && UNIT_LOSS.test(unitText(s)) && /\d/.test(String(s.studentWork || '')));
  const asked = asksUnit(q);
  const back = (s, amount, why) => {
    giveBack(s, amount);
    if (lostOf(s) === 0) { s.mistakeType = null; s.correctedWorking = null; }
    s.teacherAnnotation = (s.status === 'correct' ? '✓ ' : '') + why;
    out.restored += 1;
  };
  for (const s of [...own, ...told]) {
    const mine = own.includes(s);
    const unit = mine ? 'own' : unitOwed(s, q) || (asked ? 'asked' : '');
    // only the unit's ½ is touched where the comment names another loss beside it
    const share = Math.min(0.5, lostOf(s));
    if (out.charged > 0) { back(s, mine ? lostOf(s) : share, R.UNIT_ALREADY_CHARGED_ANNOTATION); continue; }
    if (!unit) { back(s, share, R.UNIT_NOT_OWED_ANNOTATION); continue; }
    out.charged += 1;
    if (mine) continue; // its own value point: the marker's comment and type stand
    s.mistakeType = 'presentation';
    if (s.status === 'correct') s.status = s.marksAwarded > 0 ? 'partial' : 'incorrect';
    const named = unit !== 'asked' ? unit : ((keyUnits(q)[0] || {}).unit || '');
    if (named && lostOf(s) <= 0.5) s.teacherAnnotation = R.unitComment(named);
    s._unitCharged = true;
  }
  return out;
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
const labelOf = (t) => { const m = /^\s*\(?([a-z]|[ivx]+|\d)\)/i.exec(String(t || '')); return m ? m[1].toLowerCase() : null; };
const partOf = (s) => { const m = /^\s*\(?([a-z]|[ivx]+|\d)\b/i.exec(String(s.part == null ? '' : s.part)); return m ? m[1].toLowerCase() : labelOf(s.description); };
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
/**
 * Two caps the key itself prints, applied only where the mapping is certain (else the marker's marks stand):
 *  - a PART: every scheme step has its marks in brackets and a part label (its own, or the one above it), they add up to the question, and every
 *    marked step names one of those parts;
 *  - LABELS: the scheme has "Labels:" steps, and the step says it is a label.
 * An "any two" beside other points of the SAME part, or in a question without parts, cannot be told from the reply, so it is left to the prompt (B3).
 */
function capPrinted(steps, q, { half, totalMarks }) {
  const key = (Array.isArray(q.solutionSteps) ? q.solutionSteps : []).map((l) => ({ marks: printedMarks(l), text: String(l).replace(/^\s*\[[^\]]*\]\s*/, '') }));
  if (!key.length || key.some((k) => k.marks === null) || half(key.reduce((a, k) => a + k.marks, 0)) !== totalMarks) return 0;
  let n = 0;
  const labels = key.filter((k) => /^(?:\([^)]*\)\s*)?labels?\s*:/i.test(k.text));
  if (labels.length) {
    const isLabel = (s) => /\blabel/i.test(String(s.description || '')) && !/\b(?:diagram|drawing|figure|drawn|sketch)\b/i.test(String(s.description || ''));
    n += hold(steps.filter(isLabel), labels.reduce((a, k) => a + k.marks, 0), half);
  }
  const caps = new Map();
  let at = null;
  for (const k of key) { at = labelOf(k.text) || at; if (!at) return n; caps.set(at, (caps.get(at) || 0) + k.marks); }
  const marked = steps.filter((s) => s.status !== 'withdrawn');
  if (caps.size < 2 || marked.some((s) => !caps.has(partOf(s)))) return n;
  for (const [p, cap] of caps) n += hold(marked.filter((s) => partOf(s) === p), cap, half);
  return n;
}

module.exports = { isCalculation, isValueLine, produces, uses, carriedForward, usedLater, oneNumberKey, asksUnit, keyUnits, unitOwed, unitRuling, formatLoss, languageText, capPrinted };
