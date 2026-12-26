'use strict';
// server/grading/verify.cjs — C4 · VERIFICATION AFTER THE MODEL.
//
// WHY: the only answer-based cap used to key on the MODEL'S OWN verdict
// (`finalAnswerCapApplied = finalAnswerCorrect !== true`, P1), so a model that called a
// wrong line right handed out full marks: "1232/308 = 8 ✓" scored 3/3 on every run
// (GA-01, 15% of graded outputs). Two deterministic checks now run after the model:
//   1. ARITHMETIC — every PLAIN numeric equality in a step the model marked correct is
//      re-computed ("1232/308 = 8", "10 × 78 = 780", "1/60 + 1/40 = 2/100"). A false one
//      flags the step and the question can no longer reach full marks.
//   2. FINAL ANSWER — where a stored final answer exists, the student's final value is
//      compared with it before full marks are allowed.
// ★ CONSERVATIVE BY CONSTRUCTION: only expressions made of numbers and + − × ÷ / ^ √ ( )
// are evaluated. Anything with a letter, a unit, a comma, ±, ':' or '%' is skipped — a
// skipped check can never cost a student a mark. No `eval`, no Function: a small
// recursive-descent parser over a fixed grammar.

const SUPERSCRIPT = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

/** Normalise the typographic variants students and models use into the parser's ASCII grammar. */
function normaliseExpr(s) {
  let t = String(s == null ? '' : s);
  t = t.replace(/[−–—]/g, '-').replace(/[×·⋅∙]/g, '*').replace(/÷/g, '/');
  t = t.replace(/[[{]/g, '(').replace(/[\]}]/g, ')');
  // superscript runs -> ^(…)
  t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '^(' + m.split('').map((c) => SUPERSCRIPT[c]).join('') + ')');
  t = t.replace(/√/g, 'r');
  // "3 x 4" / "3x4" as multiplication only BETWEEN two numbers.
  t = t.replace(/(\d)\s*[xX]\s*(?=\d)/g, '$1*');
  return t.trim();
}

const PLAIN = /^[0-9.\s+\-*/^()r]+$/;

/** Parse + evaluate a normalised plain expression. Returns a finite number or null. */
function evaluate(expr) {
  const src = String(expr).replace(/\s+/g, '');
  if (!src || !PLAIN.test(src) || !/\d/.test(src)) return null;
  let i = 0;
  const peek = () => src[i];
  function number() {
    const m = /^(\d+(\.\d+)?|\.\d+)/.exec(src.slice(i));
    if (!m) return null;
    i += m[0].length;
    return Number(m[0]);
  }
  function primary() {
    const c = peek();
    if (c === '(') {
      i += 1;
      const v = additive();
      if (v === null || peek() !== ')') return null;
      i += 1;
      return v;
    }
    if (c === 'r') {
      i += 1;
      const v = power();
      return v === null || v < 0 ? null : Math.sqrt(v);
    }
    return number();
  }
  function power() {
    let base = primary();
    if (base === null) return null;
    if (peek() === '^') {
      i += 1;
      const exp = unary();
      if (exp === null) return null;
      base = Math.pow(base, exp);
    }
    return base;
  }
  function unary() {
    if (peek() === '-') { i += 1; const v = unary(); return v === null ? null : -v; }
    if (peek() === '+') { i += 1; return unary(); }
    return power();
  }
  // Implicit multiplication — 2(3), (19)4, )(, 3√3 — has the SAME precedence as × and ÷ and
  // associates left to right, exactly as students write it: "n/2 [2a + (n − 1)d]" is
  // (n/2)·[…], never n/(2·[…]).
  function multiplicative() {
    let v = unary();
    while (v !== null) {
      const c = peek();
      if (c === '*' || c === '/') {
        i += 1;
        const r = unary();
        if (r === null) return null;
        if (c === '/') { if (r === 0) return null; v /= r; } else v *= r;
        continue;
      }
      if (c === '(' || c === 'r' || (/\d/.test(c || '') && src[i - 1] === ')')) {
        const r = power();
        if (r === null) return null;
        v *= r;
        continue;
      }
      break;
    }
    return v;
  }
  function additive() {
    let v = multiplicative();
    while (v !== null && (peek() === '+' || peek() === '-')) {
      const op = peek();
      i += 1;
      const r = multiplicative();
      if (r === null) return null;
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  const out = additive();
  if (out === null || i !== src.length || !Number.isFinite(out)) return null;
  return out;
}

function decimalsOf(text) {
  let max = 0;
  for (const m of String(text).matchAll(/\d+\.(\d+)/g)) max = Math.max(max, m[1].length);
  return max;
}
const hasOperator = (norm) => /[+\-*/^r()]/.test(norm.replace(/^[-+]/, ''));
const ambiguousRadical = (norm) => /r(?!\s*\()/.test(norm) && /[+\-]/.test(norm.replace(/^\s*[-+]/, ''));
// No brackets at all, and either a division beside a + or − ("a - b / c + d") or two divisions
// in a row ("a/b / c/d"): the line is a stacked fraction flattened by the transcription.
const flattenedFraction = (norm) => {
  const s = norm.replace(/\s+/g, '');
  if (/[()]/.test(s) || !s.includes('/')) return false;
  return /[+\-]/.test(s.replace(/^[-+]/, '')) || (s.match(/\//g) || []).length >= 2;
};

/* GRADER-CORE-1 PR-2b (targeted round) · A FINAL VALUE WITH ITS UNIT IS STILL ARITHMETIC.
   Live, 2026-10-05 (CP02-Q08, a planted slip): "Length of pool = 50 − 16 = 36 m" (50 − 16 = 34)
   was marked correct and scored 5/5 with "executed flawlessly" — the check skipped the line
   because "36 m" carries a letter. A unit written AFTER the last number of the LAST side of an
   equality is set aside before that side is evaluated — only the last side, because a letter
   with more equation after it is a VARIABLE (a quote that joined two lines, "… = −2/45 v =
   −45/2", must never read "v" as volts). Single-letter units only as written (m, g, s, V, A, W,
   J, N — case-sensitive) and only after a SPACE, so "2l" / "3m" (a coefficient on a variable)
   is never read as a number with a unit. */
const MULTI_LETTER_UNIT = new RegExp('(?<=[\\d)])\\s*(?:km\\/h|m\\/s|cm\\/s|kmph|km|cm|mm|kg|mg|ml|kj|kw|hz|ohms?|Ω|hrs?|min|sec)(?:\\s*(?:\\^\\s*\\(?[23]\\)?|[²³]))?\\s*\\.?\\s*$', 'i');
const SINGLE_LETTER_UNIT = /(?<=[\d)])\s+(?:m|g|s|V|A|W|J|N)(?:\s*(?:\^\s*\(?[23]\)?|[²³]))?\s*\.?\s*$/;
function withoutTrailingUnit(side) {
  const s = String(side == null ? '' : side);
  if (MULTI_LETTER_UNIT.test(s)) return s.replace(MULTI_LETTER_UNIT, '');
  if (SINGLE_LETTER_UNIT.test(s)) return s.replace(SINGLE_LETTER_UNIT, '');
  return s;
}

/* GRADER-CORE-1 PR-2b (targeted round) · A QUOTE THAT LOST A SIGN NEVER TURNS A CORRECT STEP WRONG.
   Live, 2026-10-05 (CP01-Q05, 3 of 9 gradings): the student wrote "(−36/7)/(15/7) = −36/15 =
   −12/5"; the model marked the step correct but QUOTED it "(-36/7)/(15/7) = 36/15 = 12/5", and
   this check then charged the correct step "(-36/7)/(15/7) is not 36/15" — a false comment and
   a lost mark. In a line the model QUOTED from the student, two sides that differ ONLY BY SIGN
   (equal size, opposite sign) are not charged: the model judged the step right, so the likelier
   story is a sign dropped while quoting. Where the student's own words are known verbatim (a
   TYPED answer), a quote found in them is the student's real sign slip and is still charged.
   `correctedWorking` (the model's own text) is checked without this exemption. */
const compactExpr = (s) => normaliseExpr(withoutTrailingUnit(s)).replace(/\s+/g, '');
function quotedInSource(leftRaw, rightRaw, source) {
  const src = String(source == null ? '' : source);
  if (!src.trim()) return false;
  const hay = src.split(/\n/).map((l) => normaliseExpr(l).replace(/\s+/g, '')).join('\n');
  return hay.includes(compactExpr(leftRaw) + '=' + compactExpr(rightRaw));
}

/* GRADER-FIX (typed lines), live 16 Oct 2026 (C&I, HCF/LCM of 96 and 404, typed, every line right):
   the model QUOTED two typed lines "96 = 2^5 x 3" / "404 = 2^2 x 101" as ONE step, "96 = 2^5 x 3
   404 = 2^2 x 101"; the clause split (newlines only) read "2^5 x 3 404" as 2^5 × 3404 and charged
   "96 is not 2^5 x 3 404" — ½ off a correct step. Three conservative guards, each can only REMOVE
   a charge, never add one:
   (1) a space between two numbers where the second is followed at once by "=" ("… 3 404 = …") is a
       line boundary: the clause is split there, and each half is checked on its own;
   (2) a side that still holds two numbers separated only by a space is not plain arithmetic (a
       joined line, "1 000"): skipped — except a MIXED NUMBER "3 1/2", which is read as 3½;
   (3) where the student's verbatim TYPED words are known, an equality the quote makes by running
       two typed lines together ("96 = 2^5 x 3404" from "…x 3" + "404 = …") and that no single
       typed line holds is not the student's — it is not charged. */
const LINE_JOIN = /(?<=\d)\s+(?=\d+(?:\.\d+)?\s*[=≈])/;
const MIXED_NUMBER = /^\s*(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)\s*$/;
const SPACED_NUMBERS = /\d\s+(?=[\d.])/;
/* GRADER-QUALITY-1 (D3), live 4 Nov 2026 (Answer Checker multi, WS-M-MIX-02 Q21, owner's student, 3 Nov):
   the student verified the zeroes in TWO COLUMNS — "−4 + 6 = 2 / 2 = 2" beside "6 × −4 = −24 / −24 = −24"
   — and the model quoted the second rows as ONE line, "2 = 2 −24 = −24". Guard (1) above splits a join
   only where the next column starts with a DIGIT; here it starts with a SIGN, so "2 −24" was evaluated as
   2 − 24 and a correct step lost ½ with "2 is not 2 −24". (1b) In the MODEL'S QUOTE of a photographed /
   uploaded answer (opts.quoted, no typed source) the line is ALSO read split before a number with a sign
   GLUED to it (-, −, –) that is followed at once by "=", and it is charged only when BOTH readings find it
   false (falseEqualities) — never on the student's TYPED words, never on the model's own corrected working.
   Accepted cost (core.test.cjs §GQ.2): a real slip quoted with a glued sign ("5 -3 = 3") is true when
   split, so it is not charged; spaced ("5 − 3 = 3") or typed, it is. */
const SIGNED_LINE_JOIN = /(?<=\d)\s+(?=[-−–]?\d+(?:\.\d+)?\s*[=≈])/;
function mixedValue(side) {
  const m = MIXED_NUMBER.exec(String(side == null ? '' : side));
  if (!m || Number(m[4]) === 0 || Number(m[3]) >= Number(m[4])) return null;
  const v = Number(m[2]) + Number(m[3]) / Number(m[4]);
  return m[1] ? -v : v;
}
// A typed line that begins a NEW statement ("404 = …", "LCM = …"); a line that begins with "="
// CONTINUES the one above ("x = 2 × 3" / "= 7" is one statement, and its slip is the student's).
const NEW_STATEMENT = /^(?:[A-Za-z][A-Za-z0-9]*|\d+(?:\.\d+)?)=/;
/** null, or the student's own TYPED lines a quoted equality was made from by joining new-statement lines. */
function spansSourceLines(leftRaw, rightRaw, source) {
  const src = String(source == null ? '' : source);
  if (!src.trim()) return null;
  const raw = src.split(/\n/).filter((l) => normaliseExpr(l).replace(/\s+/g, '').length > 0);
  const lines = raw.map((l) => normaliseExpr(l).replace(/\s+/g, ''));
  const target = compactExpr(leftRaw) + '=' + compactExpr(rightRaw);
  if (lines.some((l) => l.includes(target))) return null;
  const joined = lines.join('');
  const starts = [];
  let p = 0;
  for (const l of lines) { starts.push(p); p += l.length; }
  for (let at = joined.indexOf(target); at !== -1; at = joined.indexOf(target, at + 1)) {
    const end = at + target.length;
    const crossed = starts.map((s, i) => ({ s, i })).filter(({ s, i }) => i > 0 && s > at && s < end);
    // only a join across lines that each START A NEW STATEMENT is the quote's doing, not the student's
    if (crossed.length && crossed.every(({ i }) => NEW_STATEMENT.test(lines[i]))) {
      const first = starts.reduce((acc, s, i) => (s <= at ? i : acc), 0);
      const last = starts.reduce((acc, s, i) => (s < end ? i : acc), 0);
      return raw.slice(first, last + 1);
    }
  }
  return null;
}

/**
 * Every FALSE plain numeric equality in a line of student work.
 * @param {string} text
 * @param {{ quoted?: boolean, source?: string }} [opts]  quoted: the text is the MODEL'S QUOTE of the
 *   student's work (a sign-only difference is not charged unless `source`, the student's verbatim
 *   typed answer, contains the same equality).
 * @returns {Array<{ left: string, right: string, leftValue: number, rightValue: number }>}
 */
function falseEqualities(text, opts = {}) {
  // Review 2 (#1207): with the student's TYPED words known, spaced numbers are the student's own
  // writing ("1 000 + 500 = 1600" is charged) — only the line check (guard 3) applies there; the
  // line-boundary split and the spaced-number skip (guards 1–2) are for photo/OCR quotes only.
  const typedSource = String(opts.source == null ? '' : opts.source).trim().length > 0;
  const lines = String(text == null ? '' : text).split(/\n|;|⇒|=>|→|∴|\bso\b|\btherefore\b|\bhence\b|\band\b/i);
  if (typedSource) return falseEqualitiesIn(lines, opts, typedSource);
  if (opts.quoted !== true) return falseEqualitiesIn(lines.flatMap((c) => c.split(LINE_JOIN)), opts, typedSource);
  // (1b) GRADER-QUALITY-1, delta review: a photo quote is read BOTH ways — as trunk reads it (guard (1)) and
  // split before a glued sign — and a line is charged ONLY when BOTH readings find it false (the split
  // reading's text is reported). So the split can only REMOVE a charge: "2 = 2 −24 = −24" (Q21) is true
  // when split; "D = 7² − 4 × 3 × 2 = 49 −24 = 25" and "x = (12 + 4)/2 = 16 −8 = 8" are true unsplit;
  // "3 + 4 = 8 −2 = −2" is false both ways and is charged "3 + 4 is not 8".
  const out = [];
  for (const line of lines) {
    const trunkReading = falseEqualitiesIn(line.split(LINE_JOIN), opts, typedSource);
    if (!trunkReading.length) continue;
    const splitReading = falseEqualitiesIn(line.split(SIGNED_LINE_JOIN), opts, typedSource);
    for (const e of splitReading) if (!out.some((o) => o.left === e.left && o.right === e.right)) out.push(e);
  }
  return out;
}

/**
 * C12-SLIP-HALF-1 · ONE arithmetic slip inside a step whose every later line is shown right from the wrong value. Reads the model's QUOTE of
 * the step. Returns { bad, symbol } or null. This PROVES a line right (it gives marks), so it is stricter than falseEqualities, which must
 * never charge a student wrongly: from the slip on, every line has to be "symbol = sum = result unit" (or "1/symbol = …"), true to the result's own last
 * decimal place, or a value already shown for that same symbol. Anything else, words included, returns null. PURE.
 *   "v₀ = 15 − 6.25 = 9.75; 1/u₀ = 1/9.75 − 1/2 = −0.397, u₀ = −2.52" -> the slip is 9.75; line 2 holds; u₀ is the reciprocal of 1/u₀.
 */
const SLIP_LINE = /\n|;|,(?!\d{3}\b)|⇒|=>|→|∴|\s\/\s|\bso\b|\btherefore\b|\bhence\b|\band\b/i;
const slipSymbol = (raw) => {
  const s = String(raw).replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080)).replace(/[\s_{}]/g, '');
  const m = /^(1\/)?([A-Za-zα-ωΑ-Ω][A-Za-z0-9]{0,3}'?)$/.exec(s);
  return m ? { reciprocal: Boolean(m[1]), name: m[2] } : null;
};
/** y, as printed in `raw`, is x rounded to its own last place (and never more than 1% away). */
const roundsTo = (x, y, raw) => {
  const d = /\.(\d+)/.exec(raw);
  const gap = Math.abs(x - y);
  return gap <= 1e-9 * Math.max(1, Math.abs(x)) || (gap <= 0.501 * Math.pow(10, d ? -d[1].length : 0) && gap <= 0.01 * Math.abs(x));
};
function slipThenCorrect(text, opts = {}) {
  const lines = String(text == null ? '' : text).split(SLIP_LINE).map((l) => l.trim()).filter(Boolean);
  const falseIn = lines.map((l) => falseEqualities(l, { quoted: true, source: opts.source }));
  const all = falseIn.flat();
  if (all.length !== 1) return null;
  const bad = all[0];
  const wrong = bad.rightValue;
  const same = (n) => Math.abs(n - wrong) <= 1e-9 * Math.max(1, Math.abs(wrong));
  // 1 and 2 turn up in any formula (no evidence of use); a negative value could be reused with its sign lost; nor is a value the question or
  // the slip's own sum prints evidence
  if (!(wrong > 0) || (Number.isInteger(wrong) && wrong < 3)) return null;
  if ([...(String(opts.question || '') + ' ' + bad.left).matchAll(/\d+(?:\.\d+)?/g)].some((m) => same(Number(m[0])))) return null;
  /** "symbol = sum = result unit" or "symbol = value unit" -> its parts; null for anything else. */
  const read = (line) => {
    const sides = line.split(/[=≈]/).map((x) => x.trim());
    const symbol = slipSymbol(sides[0]);
    if (!symbol || sides.length < 2 || sides.length > 3) return null;
    const norm = sides.slice(1).map((x, k) => normaliseExpr(k === sides.length - 2 ? withoutTrailingUnit(x) : x));
    if (norm.some((x) => !x || !PLAIN.test(x) || ambiguousRadical(x))) return null;
    const values = norm.map(evaluate);
    if (values.some((v) => v === null || !Number.isFinite(v)) || hasOperator(norm[norm.length - 1].replace(/^-/, ''))) return null;
    return { symbol, sum: norm.length === 2 ? sides[1] : null, values, result: values[values.length - 1], raw: sides[sides.length - 1] };
  };
  const at = falseIn.findIndex((f) => f.length > 0);
  const slip = read(lines[at]);
  if (!slip || !slip.sum || slip.symbol.reciprocal) return null;
  const known = [slip];
  let used = false;
  for (const line of lines.slice(at + 1)) {
    const r = read(line);
    if (!r) return null;
    if (r.sum) {
      if (!roundsTo(r.values[0], r.result, r.raw)) return null;
      const sum = r.sum.replace(/[−–]/g, '-');
      if (/(?:^|[(*/x×·+-])\s*-\s*(?:1\s*\/\s*)?\d/.test(sum) && [...sum.matchAll(/(?:^|[(*/x×·+-])\s*-\s*(?:1\s*\/\s*)?(\d+(?:\.\d+)?)/g)].some((m) => same(Number(m[1])))) return null; // the wrong value with its sign turned
      const nums = [...sum.matchAll(/(?<![\d.\w^])\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
      const others = nums.filter((n) => !same(n) && n !== 0 && !Number.isInteger(Math.log10(n))); // +0, ×1, /100 prove nothing
      if (nums.some(same) && others.length > 0 && !same(Math.abs(r.result))) used = true;
    } else if (!known.some((e) => e.symbol.name === r.symbol.name && (e.symbol.reciprocal === r.symbol.reciprocal
      ? roundsTo(e.result, r.result, r.raw) : e.symbol.reciprocal && e.result !== 0 && roundsTo(1 / e.result, r.result, r.raw)))) return null;
    known.push(r);
  }
  return used ? { bad, symbol: slip.symbol.name } : null;
}
/** The one symbol a label or a comment names, normalised ("v₀", "v_o" -> "v0", "vo"); null when it is not a plain symbol. */
const plainSymbol = (raw) => { const s = slipSymbol(raw); return s && !s.reciprocal ? s.name : null; };

/** Every FALSE plain numeric equality among already-split clauses (the body of falseEqualities). */
function falseEqualitiesIn(clauses, opts, typedSource) {
  const out = [];
  for (const clause of clauses) {
    if (!/[=≈]/.test(clause)) continue;
    if (/[,:%±∓°<>≤≥≠]/.test(clause)) continue; // lists, ratios, percentages, inequalities: not plain
    const sides = clause.split(/(=|≈)/);
    const parts = [];
    for (let k = 0; k < sides.length; k += 2) parts.push({ raw: sides[k], approxBefore: k > 0 && sides[k - 1] === '≈' });
    for (let k = 0; k + 1 < parts.length; k += 1) {
      const a = parts[k];
      const b = parts[k + 1];
      const lastSide = k + 1 === parts.length - 1;
      const na = normaliseExpr(a.raw);
      const nb = normaliseExpr(lastSide ? withoutTrailingUnit(b.raw) : b.raw);
      if (!na || !nb || !PLAIN.test(na) || !PLAIN.test(nb)) continue;
      const ma = mixedValue(na);
      const mb = mixedValue(nb);
      if (!typedSource && ((ma === null && SPACED_NUMBERS.test(na)) || (mb === null && SPACED_NUMBERS.test(nb)))) continue;
      if (!hasOperator(na) && !hasOperator(nb)) continue; // "8 = 8" — nothing computed
      // A RADICAL WITHOUT BRACKETS beside a + or − has an unknowable scope: the student's
      // vinculum over "196 + 110.25" is quoted as "√196 + 110.25" (live, 2026-10-05, CP03-Q08).
      // It is skipped, never read as (√196) + 110.25 and charged.
      if (ambiguousRadical(na) || ambiguousRadical(nb)) continue;
      // A STACKED FRACTION FLATTENED onto one line has an unknowable grouping too: the
      // student's (−8/7 − 4) over (8/7 + 1) is quoted "-8/7 - 4 / 8/7 + 1" (live, CP01-Q05,
      // 5 of 6 acceptance gradings charged a correct ECF step). Skipped, never charged.
      if (flattenedFraction(na) || flattenedFraction(nb)) continue;
      const va = ma !== null ? ma : evaluate(na);
      const vb = mb !== null ? mb : evaluate(nb);
      if (va === null || vb === null) continue;
      // ROUNDING IS NOT A MISTAKE. Every decimal literal on either side may itself be a
      // rounded value ("3 × 2.73" for 3(√3 + 1)), and its rounding error is carried through
      // the arithmetic. The allowed error is the sum of each literal's RELATIVE rounding
      // error (½ unit in its last place over its size), applied to the result's size. Two
      // sides made only of integers and fractions are exact and must agree exactly.
      let rel = 0;
      for (const m of (a.raw + ' ' + b.raw).matchAll(/\d*\.(\d+)|\d+/g)) {
        if (!m[1]) continue;
        const v = Math.abs(Number(m[0]));
        if (v > 0) rel += (0.5 * Math.pow(10, -m[1].length)) / v;
      }
      const scale = Math.max(Math.abs(va), Math.abs(vb));
      let tol = rel * scale + 1e-9 * Math.max(1, scale);
      if (b.approxBefore) tol = Math.max(tol, scale * 0.01);
      if (Math.abs(va - vb) > tol) {
        const signOnly = scale > 1e-12 && Math.abs(va + vb) <= tol;
        if (signOnly && opts.quoted === true && !quotedInSource(a.raw, b.raw, opts.source)) continue;
        const covered = opts.quoted === true ? spansSourceLines(a.raw, b.raw, opts.source) : null;
        if (covered) {
          // the joined equality is not the student's — but each typed line it was made from is, and
          // a slip on one of them ("96 = 2^4 x 3") is still charged, as written
          for (const line of covered) {
            for (const e of falseEqualities(line, { source: line })) {
              if (!out.some((o) => o.left === e.left && o.right === e.right)) out.push(e);
            }
          }
          continue;
        }
        out.push({ left: a.raw.trim(), right: b.raw.trim(), leftValue: va, rightValue: vb });
      }
    }
  }
  return out;
}

/* ── GRADER-CORE-1 PR-2b (targeted round) · NO ECF THROUGH A FUDGED STEP ─────────────────
   Owner ruling (5 Oct): error carried forward rewards the CORRECT method applied to a carried
   value — never work reached THROUGH an invented step. Golden GS-M15-a (4 of 6 gradings 3/5 or
   2.5/5 against the key's 2): the student's own quadratic x² − 8x + 1280 = 0 has NO REAL ROOTS,
   yet the next line "factorises" it as (x − 40)(x + 32) = 0 — which multiplies out to
   x² − 8x − 1280 — and lands on the expected 40 km/h. The model flagged the factorisation
   every time and then credited the roots and the answer by ECF anyway.
   ★ NARROW BY CONSTRUCTION: a factorisation is FUDGED only when (1) the line is a product of
   two linear factors set to 0, (2) the nearest earlier quadratic "… = 0" of the same part in
   the student's own work does NOT expand to it (coefficients not proportional), AND (3) that
   quadratic has NO REAL ROOTS (b² − 4ac < 0) — so no honest factorisation of it into real
   factors exists. A wrong factorisation of a quadratic that HAS real roots is an ordinary slip
   (calculation) and the roots read off it keep their ECF; anything not parsed is skipped. */
function polyNorm(s) {
  return String(s == null ? '' : s)
    .replace(/[−–—]/g, '-').replace(/[×·⋅∙]/g, '*').replace(/²/g, '^2').replace(/\s+/g, '').toLowerCase();
}
/** Parse "ax^2 + bx + c" (one variable, no brackets) → { v, a, b, c } or null. */
function parseQuadratic(expr) {
  const s = polyNorm(expr);
  if (!s || /[()]/.test(s) || !/\^2/.test(s)) return null;
  const terms = s.replace(/-/g, '+-').split('+').filter((t) => t !== '');
  let v = null; const co = { a: 0, b: 0, c: 0 };
  for (const t of terms) {
    const m = t.match(/^(-?)(\d*\.?\d*)\*?(?:([a-z])(\^2)?)?$/);
    if (!m || (m[2] === '' && !m[3])) return null;
    const k = (m[1] ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2]));
    if (!Number.isFinite(k)) return null;
    if (m[3]) {
      if (v && v !== m[3]) return null;
      v = m[3];
      co[m[4] ? 'a' : 'b'] += k;
    } else co.c += k;
  }
  if (!v || co.a === 0) return null;
  return { v, ...co };
}
/** Parse "k(px + q)(rx + s)" → { v, a, b, c } (expanded) or null. */
function parseFactorised(expr) {
  const s = polyNorm(expr);
  const m = s.match(/^(-?\d*\.?\d*)\*?\(([^()]+)\)\*?\(([^()]+)\)$/);
  if (!m) return null;
  const k = m[1] === '' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
  const lin = (t) => {
    const terms = t.replace(/-/g, '+-').split('+').filter((x) => x !== '');
    let v = null; let p = 0; let q = 0;
    for (const x of terms) {
      const mm = x.match(/^(-?)(\d*\.?\d*)\*?([a-z])?$/);
      if (!mm || (mm[2] === '' && !mm[3])) return null;
      const c = (mm[1] ? -1 : 1) * (mm[2] === '' ? 1 : Number(mm[2]));
      if (mm[3]) { if (v && v !== mm[3]) return null; v = mm[3]; p += c; } else q += c;
    }
    return v && p !== 0 ? { v, p, q } : null;
  };
  const f = lin(m[2]); const g = lin(m[3]);
  if (!Number.isFinite(k) || k === 0 || !f || !g || f.v !== g.v) return null;
  return { v: f.v, a: k * f.p * g.p, b: k * (f.p * g.q + f.q * g.p), c: k * f.q * g.q };
}
/** One side of "LHS = RHS" equal to 0 → the other side; else null. */
function zeroEquated(clause) {
  const sides = String(clause).split('=');
  if (sides.length !== 2) return null;
  const z = (x) => /^\s*0\s*$/.test(x);
  if (z(sides[1]) && !z(sides[0])) return sides[0];
  if (z(sides[0]) && !z(sides[1])) return sides[1];
  return null;
}
const proportional = (P, Q) => {
  const eps = 1e-9 * Math.max(1, Math.abs(P.a), Math.abs(P.b), Math.abs(P.c), Math.abs(Q.a), Math.abs(Q.b), Math.abs(Q.c)) ** 2;
  return Math.abs(P.a * Q.b - P.b * Q.a) <= eps && Math.abs(P.a * Q.c - P.c * Q.a) <= eps && Math.abs(P.b * Q.c - P.c * Q.b) <= eps;
};
/**
 * The first FUDGED factorisation in a question's steps (see above), or null.
 * @param {Array<{ studentWork?: string, part?: string|null, status?: string }>} steps
 * @returns {{ index: number, quadratic: string, factorised: string }|null}
 */
function fudgedFactorisation(steps) {
  if (!Array.isArray(steps)) return null;
  const partOf = (p) => (p == null ? '' : String(p).toLowerCase().replace(/[^a-z0-9]/g, ''));
  const lastQuad = new Map(); // part -> { q, text }
  for (let i = 0; i < steps.length; i += 1) {
    const st = steps[i];
    if (!st || st.status === 'withdrawn') continue;
    const part = partOf(st.part);
    const clauses = String(st.studentWork || '').split(/\n|;|⇒|=>|→|∴|\bor\b|,/i);
    for (const cl of clauses) {
      const side = zeroEquated(cl);
      if (side === null) continue;
      const fac = parseFactorised(side);
      if (fac) {
        const prev = lastQuad.get(part);
        if (prev && prev.q.v === fac.v && !proportional(prev.q, fac)) {
          const disc = prev.q.b * prev.q.b - 4 * prev.q.a * prev.q.c;
          if (disc < 0) return { index: i, quadratic: prev.text.trim(), factorised: cl.trim() };
        }
        continue;
      }
      const q = parseQuadratic(side);
      if (q) lastQuad.set(part, { q, text: cl });
    }
  }
  return null;
}

/* ── final-answer comparison against a stored key ───────────────────────────── */

const UNIT_RE = /\b(cm|mm|km|m|s|kg|g|a|v|w|j|n|hz|ohm|ohms|l|ml)\b|Ω|°|%/gi;
function numbersIn(text) {
  const t = String(text == null ? '' : text).replace(/[−–—]/g, '-');
  const out = [];
  // a signed fraction or decimal, not glued to a letter on its left (x2, a1 are names)
  for (const m of t.matchAll(/(^|[^a-zA-Z0-9.])(-?\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?/g)) {
    const n = Number(m[2]);
    const den = m[3] ? Number(m[3]) : null;
    if (den === 0) continue;
    out.push({ value: den ? n / den : n, decimals: Math.max(decimalsOf(m[2]), den ? 6 : 0) });
  }
  return out;
}
function unitsIn(text) {
  return new Set((String(text || '').match(UNIT_RE) || []).map((u) => u.toLowerCase().replace(/^ohms?$/, 'Ω')));
}

/**
 * Compare a student's final answer with a stored key. Conservative: returns
 * 'mismatch' only when the key carries 1–3 plain numbers, the student's answer carries at
 * least one number, units do not conflict, and NONE of the key's numbers appears in the
 * student's answer. Everything else is 'match' or 'skip' (a skip never costs a mark).
 * @returns {'match'|'mismatch'|'skip'}
 */
function compareFinalAnswerBase(studentText, keyText) {
  const first = compareFinalAnswerRaw(studentText, keyText);
  if (first !== 'mismatch') return first;
  // GRADER-FIX (examiner gap): a "mismatch" read off the WRITTEN FORM is retried on the VALUE —
  // digit grouping ("1,21,000" / "9,696" for 121000 / 9696) and powers ("2 × 10^8", "2^2" for
  // 200000000, 4) — before half a mark goes. Only a mismatch is retried and only a 'match' replaces
  // it, so this can never take a mark the old comparison gave.
  // Review (#1207): only the FINAL VALUE (right of the last "=" on the last line) is re-read, so a
  // power or a grouped number in the WORKING ("HCF = 2^2 x 3 = 12", "x = 1,000 - 100 = 900") never
  // supplies the key's number; a final value that is still an expression is not re-read at all.
  // Review 2 (#1207): the retry is for a ONE-VALUE key and ONE student final value only — a key with
  // several values ("HCF = 4, LCM = 9696", "x = 4, y = 8") keeps the original comparison, so every
  // one of its values must still appear as written.
  const stu = finalValueOf(studentText);
  const tuple = hasTuple(stu) || hasTuple(keyText);
  // A single comma ("2,300") in the KEY may be a pair; only unambiguous grouping (2+ commas) is read there.
  const s = valueForm(stu, { grouping: !tuple, minCommas: 1 });
  const k = valueForm(keyText, { grouping: !tuple, minCommas: 2 });
  if (isExpression(s) || isExpression(k)) return first;
  if (numbersIn(k).length !== 1 || numbersIn(s).length !== 1) return first;
  return compareFinalAnswerRaw(s, k) === 'match' ? 'match' : first;
}
function finalValueOf(text) {
  const lines = String(text == null ? '' : text).split(/\n/).map((l) => l.trim()).filter(Boolean);
  const last = lines.length ? lines[lines.length - 1] : '';
  const parts = last.split(/=|≈/);
  return parts[parts.length - 1].trim();
}
const GROUPED = /(?<![\d.,])(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?![\d,])/g;
/** A comma that is not digit grouping, or any comma inside brackets: a pair/tuple/list, never one number. */
function hasTuple(text) {
  const t = String(text == null ? '' : text);
  if (/[([{][^)\]}]*,/.test(t)) return true;
  return t.replace(GROUPED, '').includes(',');
}
/** Still an arithmetic expression after the value form (a binary + − × between numbers). */
function isExpression(text) {
  return /\d\s*[-+×xX*·÷]\s*\d/.test(String(text == null ? '' : text).replace(/[−–—]/g, '-'));
}
const SUPERSCRIPT_RUN = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g;
function plainNumber(v) {
  if (!Number.isFinite(v)) return null;
  if (Number.isInteger(v) && Math.abs(v) < 1e21) return v.toFixed(0);
  return String(Number(v.toPrecision(12))).includes('e') ? null : String(Number(v.toPrecision(12)));
}
function valueForm(text, opts = {}) {
  let t = String(text == null ? '' : text).replace(/[−–—]/g, '-');
  t = t.replace(SUPERSCRIPT_RUN, (m) => '^(' + m.split('').map((c) => SUPERSCRIPT[c]).join('') + ')');
  // digit grouping — western 9,696 / 1,000,000 and Indian 1,21,000 — only when no tuple is in play
  if (opts.grouping) {
    t = t.replace(GROUPED, (m) => ((m.match(/,/g) || []).length >= (opts.minCommas || 1) ? m.replace(/,/g, '') : m));
  }
  const pow = (base, exp) => plainNumber(Math.pow(Number(base), Number(exp)));
  t = t.replace(/(?<![A-Za-z\d.])(\d+(?:\.\d+)?)\s*[×xX*·]\s*10\s*\^\s*\(?\s*(-?\d+)\s*\)?/g, (m, a, e) => {
    const p = pow(10, e);
    const v = p === null ? null : plainNumber(Number(a) * Number(p));
    return v === null ? m : v;
  });
  t = t.replace(/(?<![A-Za-z\d.])(\d+(?:\.\d+)?)\s*\^\s*\(?\s*(-?\d+)\s*\)?(?![\d.])/g, (m, a, e) => {
    const v = pow(a, e);
    return v === null ? m : v;
  });
  // a mixed number "3 1/2" is 3.5
  t = t.replace(/(?<![\d./])(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d./])/g, (m, w, n, d) => {
    if (!(Number(d) > 0) || Number(n) >= Number(d)) return m;
    const v = plainNumber(Number(w) + Number(n) / Number(d));
    return v === null ? m : v;
  });
  return t;
}
function compareFinalAnswerRawBase(studentText, keyText) {
  const key = String(keyText == null ? '' : keyText);
  const stu = String(studentText == null ? '' : studentText);
  if (!key.trim() || !stu.trim()) return 'skip';
  if (/±|∓|√|π|\bproved\b|\bhence\b/i.test(key)) return 'skip';
  const kn = numbersIn(key);
  const sn = numbersIn(stu);
  if (kn.length === 0 || kn.length > 3 || sn.length === 0) return 'skip';
  const ku = unitsIn(key);
  const su = unitsIn(stu);
  if (ku.size && su.size && ![...ku].some((u) => su.has(u))) return 'skip';
  const close = (a, b) => {
    const d = Math.min(a.decimals, b.decimals);
    const tol = Math.max(d > 0 ? 0.5 * Math.pow(10, -Math.min(d, 6)) : 1e-9, 1e-6 * Math.abs(a.value));
    return Math.abs(a.value - b.value) <= tol + 1e-12;
  };
  const found = kn.filter((k) => sn.some((s) => close(k, s)));
  if (found.length === kn.length) return 'match';
  if (found.length === 0) return 'mismatch';
  return 'skip';
}

/* ── GRADER-CREDIT-1 · EQUAL VALUE IN ANOTHER FORM (owner ruling B, 5 Nov 2026) ──────────────
   CBSE examiners tick an answer that is EQUAL to the key in another form — 45/48 for 15/16
   (2025 Maths 30/6/2 Q22, answer book p.7), 4.5 A for 4.54 A (2025 Science 31/1/3 Q37(b), p.28).
   `equivalentFinalValue` reads ONE final value from each text (the right of the last "=" on the
   last line), sets a trailing unit aside, and evaluates it with the same fixed grammar as the
   arithmetic check (numbers, + − × ÷ / ^ √ and π — no eval). It is used ONLY to GIVE BACK a mark
   (postprocess.cjs restoreEquivalentFinalAnswer), never to take one, so anything it is not sure
   of is 'skip':
     - a tuple / list / "or" / "±" (two roots, two values: shared credit is the prompt's job);
     - a unit on the key that the student's value does not carry, or two different units;
     - a value it cannot evaluate.
   'equivalent' needs EITHER exact equality (two exact forms: fractions, surds, π, integers) OR
   agreement within the rounding of the LESS precise decimal written (½ in its last place) AND
   within 1% of the key — so "5" is never 4.54, and "4.5" is. 'different' otherwise. */
const EQ_UNIT_TAIL = /\s*(?:km\s*\/\s*h|m\s*\/\s*s\^?2?|m\s*\/\s*s²|cm\s*\/\s*s|kmph|km|cm|mm|m|kg|mg|g|ml|mL|l|L|kJ|kW|kWh|Hz|ohms?|Ω|hrs?|h|min|sec|s|A|V|W|J|N|D|°C|°|K|Rs\.?|₹|rupees)(?:\s*(?:\^\s*\(?[23]\)?|[²³]))?\s*\.?\s*$/;
const EQ_UNIT_HEAD = /^\s*(?:Rs\.?|₹)\s*/;
function eqUnitOf(s) {
  const t = String(s == null ? '' : s);
  const head = EQ_UNIT_HEAD.exec(t);
  if (head) return { rest: t.slice(head[0].length), unit: '₹' };
  const m = EQ_UNIT_TAIL.exec(t);
  // a single LOWER-CASE letter glued to a number ("2x", "3m" written without a space) is a variable, not a unit
  if (!m || !/\d|\)|π/.test(t.slice(0, m.index).trim().slice(-1))) return { rest: t, unit: null };
  const raw = m[0].trim().replace(/\.$/, '');
  if (/^[a-z]$/.test(raw.replace(/\s/g, '')) && !/\s/.test(m[0][0] || '')) return { rest: t, unit: null };
  const unit = raw.replace(/\s+/g, '').replace(/^ohms?$/i, 'Ω').replace(/^(?:Rs\.?|rupees)$/i, '₹').replace(/\^\(?([23])\)?/, (x, d) => (d === '2' ? '²' : '³'));
  return { rest: t.slice(0, m.index), unit };
}
/** One final value: { value, exact, decimals, unit } or null. */
function finalValueParsed(text) {
  const lines = String(text == null ? '' : text).split(/\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return null;
  const last = lines[lines.length - 1];
  if (/±|∓|,|;|\bor\b|\band\b/i.test(last)) return null;
  const parts = last.split(/=|≈/);
  const { rest, unit } = eqUnitOf(parts[parts.length - 1].trim());
  let expr = rest.trim();
  if (!expr || /[A-Za-z]/.test(expr.replace(/π|pi/gi, ''))) return null;
  const exact = /\/|√|π|pi/i.test(expr) || !/\./.test(expr);
  expr = expr.replace(/π|\bpi\b/gi, '(' + Math.PI + ')');
  const n = normaliseExpr(expr);
  const value = evaluate(n);
  if (value === null) return null;
  return { value, exact, decimals: exact ? Infinity : decimalsOf(rest), unit };
}
/** The label a line's value is assigned to ("x", "I", "AB", "R₁"), or null. */
function valueLabelOf(text) {
  const lines = String(text == null ? '' : text).split(/\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return null;
  const parts = lines[lines.length - 1].split(/=|≈/);
  if (parts.length < 2) return null;
  const m = /^([A-Za-z][A-Za-z0-9₀-₉']{0,3})$/.exec(parts[0].trim());
  return m ? m[1] : null;
}
/* Review round 1 (#1583, item 1): the WORKING before the final value must itself give the key's value, so the
   only difference is the FORM or ROUNDING of the final number — "I = 900/200 = 4.5 A" (a wrong substitution)
   or "1000/222 = 4.5 A" is never given back for key 4.54 A, while "1000/220 = 4.5 A" is. Every side of the
   last line before the final value that holds a number must evaluate (unit set aside) and agree with the key:
   exactly for an exact key, within ONE unit of the key's last decimal place for a rounded key (a scheme's
   4·54 is 1000/220 = 4.545… truncated). A first-side label ("I", "P(E)") is passed over; no numeric side at all, or
   one that cannot be evaluated, is 'skip'. */
function workingGivesKey(studentText, k) {
  const lines = String(studentText == null ? '' : studentText).split(/\n/).map((l) => l.trim()).filter(Boolean);
  // the FIRST side may be a label ("I", "P(a 2digit no.)") when it is not plain arithmetic; it is passed over
  const all = lines[lines.length - 1].split(/=|≈/).slice(0, -1).map((x) => x.trim());
  const sides = all.filter((x, i) => /\d/.test(x) && !(i === 0 && /[A-Za-z]/.test(x.replace(/π|\bpi\b/gi, ''))));
  if (!sides.length) return 'skip';
  const tol = k.exact ? 1e-9 * Math.max(1, Math.abs(k.value)) : Math.pow(10, -k.decimals) + 1e-12;
  for (const side of sides) {
    const { rest } = eqUnitOf(side);
    const t = rest.trim();
    if (/[A-Za-z]/.test(t.replace(/π|\bpi\b/gi, ''))) return 'skip';
    const v = evaluate(normaliseExpr(t.replace(/π|\bpi\b/gi, '(' + Math.PI + ')')));
    if (v === null) return 'skip';
    if (Math.abs(v - k.value) > tol) return 'different';
  }
  return 'equivalent';
}
/**
 * @param {{ requireWorking?: boolean }} [opts] requireWorking: the student's own working on the final line must
 *   give the key's value too (workingGivesKey) — used for the step the guard gives back.
 * @returns {'equivalent'|'different'|'skip'}
 */
function equivalentFinalValueBase(studentText, keyText, opts = {}) {
  // Review round 1 (item 4): a key of more than one line ("x = 4\nx = −4") is several values — never one.
  if (String(keyText == null ? '' : keyText).split(/\n/).filter((l) => l.trim()).length !== 1) return 'skip';
  const s = finalValueParsed(studentText);
  const k = finalValueParsed(keyText);
  if (!s || !k) return 'skip';
  if (k.unit && s.unit !== k.unit) return 'skip';
  if (s.unit && k.unit && s.unit !== k.unit) return 'skip';
  // Review round 1 (item 5): "y = 2" is not the key's "x = 2" — where both name the variable, it must be the same one.
  const sl = valueLabelOf(studentText);
  const kl = valueLabelOf(keyText);
  if (sl && kl && sl !== kl) return 'skip';
  const diff = Math.abs(s.value - k.value);
  let verdict;
  if (diff <= 1e-9 * Math.max(1, Math.abs(k.value))) verdict = 'equivalent';
  else if (s.exact && k.exact) verdict = 'different';
  else {
    const d = Math.min(s.decimals, k.decimals);
    const tol = 0.5 * Math.pow(10, -d) + 1e-12;
    verdict = diff <= tol && diff <= 0.01 * Math.abs(k.value) ? 'equivalent' : 'different';
  }
  if (verdict !== 'equivalent' || !opts.requireWorking) return verdict;
  return workingGivesKey(studentText, k);
}

/* ── C12-TS-SERVER-1 · FU-C12-VERIFY-LATEX ─────────────────────────────────────────────────────────────
   Class 12 keys are LaTeX (`\frac{1}{2}`, `x^{2}`, `\sqrt{3}`, `\begin{pmatrix}…`), which the Class 10 comparisons above cannot read (they
   see "1", "2" inside braces, or skip a key with a backslash). `c12Plain` rewrites BOTH sides to one plain form, and ONLY a request graded as
   Class 12 (`opts.examClass === 12`, set server-side from the manifest family - never from the client) goes through it. Every function
   below is the old function untouched when `opts.examClass` is absent: Class 10 output is byte-identical. */
const SIMPLE_TOKEN = /^[A-Za-z0-9.]+$/;
const C12_SYMBOLS = Object.freeze({ times: '×', cdot: '·', div: '÷', pi: 'π', pm: '±', mp: '∓', infty: '∞', leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠', circ: '°', theta: 'θ', rightarrow: '→', Rightarrow: '⇒', therefore: '∴' });
function c12SuperscriptOf(run) {
  const body = run.split('').map((c) => SUPERSCRIPT[c]).join('');
  return /^-?\d$/.test(body) ? '^' + body : '^(' + body + ')';
}
/** PURE. LaTeX / unicode-math -> one plain form (see above). Idempotent. */
function c12Plain(text) {
  let t = String(text == null ? '' : text);
  if (!t) return t;
  t = t.replace(/\$+/g, '').replace(/\\[()[\]]/g, '').replace(/[−–]/g, '-');
  // matrices / vectors: \begin{pmatrix} a & b \\ c & d \end{pmatrix} -> [a,b;c,d]; [[a,b],[c,d]] -> [a,b;c,d]
  t = t.replace(/\\begin\{[pbvBV]?matrix\}([\s\S]*?)\\end\{[pbvBV]?matrix\}/g, (m, body) => '[' + body.trim().split(/\\\\/).map((r) => r.split('&').map((c) => c.trim()).join(',')).join(';') + ']');
  t = t.replace(/\\left|\\right/g, '').replace(/\\(?:quad|qquad)/g, ' ').replace(/\\[,;:! ]/g, ' ');
  t = t.replace(/\\(?:text|mathrm|mathbf|textbf|operatorname|mathit)\{([^{}]*)\}/g, '$1');
  t = t.replace(/\\(?:vec|overrightarrow|hat|bar|overline)\{([^{}]*)\}/g, '$1');
  t = t.replace(/\[\s*\[([^[\]]*(?:\]\s*,\s*\[[^[\]]*)*)\]\s*\]/g, (m, inner) => '[' + inner.replace(/\]\s*,\s*\[/g, ';') + ']');
  // fractions (innermost first) and roots
  for (let i = 0; i < 6; i += 1) {
    const before = t;
    t = t.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (m, a, b, off, whole) => {
      const f = `${SIMPLE_TOKEN.test(a.trim()) ? a.trim() : '(' + a.trim() + ')'}/${SIMPLE_TOKEN.test(b.trim()) ? b.trim() : '(' + b.trim() + ')'}`;
      // a coefficient fraction (`\\frac{1}{2}\\log|x|`, `\\frac{1}{2}x^{2}`) must stay ONE factor: "1/2log|x|" would read as 1/(2log|x|)
      return /^\s*(?:[A-Za-z(|\\[]|\d)/.test(whole.slice(off + m.length)) ? '(' + f + ')' : f;
    });
    t = t.replace(/\\sqrt\s*\[([^\]]*)\]\s*\{([^{}]*)\}/g, (m, n, x) => `(${x.trim()})^(1/${n.trim()})`);
    t = t.replace(/\\sqrt\s*\{([^{}]*)\}/g, (m, x) => (SIMPLE_TOKEN.test(x.trim()) ? '√' + x.trim() : '√(' + x.trim() + ')'));
    t = t.replace(/\^\s*\{([^{}]*)\}/g, (m, e) => (SIMPLE_TOKEN.test(e.trim()) ? '^' + e.trim() : '^(' + e.trim() + ')'));
    t = t.replace(/_\s*\{([^{}]*)\}/g, (m, e) => '_' + e.trim());
    if (t === before) break;
  }
  t = t.replace(/\\%/g, '%').replace(/\\([A-Za-z]+)/g, (m, w) => (Object.prototype.hasOwnProperty.call(C12_SYMBOLS, w) ? C12_SYMBOLS[w] : w));
  t = t.replace(/[{}]/g, '');
  t = t.replace(SUPERSCRIPT_RUN, (run) => c12SuperscriptOf(run));
  t = t.replace(/√\(\s*([A-Za-z0-9.]+)\s*\)/g, '√$1'); // √(3) = √3
  t = t.replace(/\bRs\.?\s*/g, '₹').replace(/₹\s+/g, '₹').replace(/\s+%/g, '%');
  return t.replace(/\s+/g, ' ').trim();
}
/* "When unsure, SKIP" - but keep the safety net. A Class 12 MISMATCH is reported when
   (1) both plain forms are purely numeric and the base comparison says they differ; or
   (2) the two forms have the SAME SKELETON (every number token replaced by #, simple numeric fractions folded to one value: `(1/2)log|x| + C` and
       `(2/4)log|x|+C` are one number) and DIFFERENT numbers: `(1/2)log|x| + C` vs `(1/3)log|x| + C`, `x = 5` vs `x = 4`, `(2, -3)` vs `(2, 3)`.
   Different skeletons are different-but-possibly-equal forms (`log|x|/2 + C`, `x²/2` vs `\frac{1}{2}x^{2}`): SKIP, never a mismatch. */
const C12_LHS = /^\s*[A-Za-z][A-Za-z0-9_']*(?:\([^)]*\))?\s*=\s*/;
const C12_NUMERIC = /^[\d\s.,+\-*×÷·/^()%₹√π±°=<>≤≥≠∞]*$/;
const c12IsNumeric = (plain) => C12_NUMERIC.test(String(plain).replace(C12_LHS, ''));
const C12_NUM = '(?:\\d{1,3}(?:,\\d{2,3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';
const c12Num = (x) => Number(String(x).replace(/,/g, ''));
const c12Canon = (n) => String(Number(n.toPrecision(10)));
/** { skeleton, nums } of a plain form; numbers are folded to values and a sign is part of the number only where it can not be an operator. */
function c12Skeleton(plain) {
  let t = String(plain).replace(/\s+/g, '').replace(/[−–]/g, '-');
  t = t.replace(new RegExp(`\\((-?${C12_NUM})/(${C12_NUM})\\)`, 'g'), (m, a, b) => (c12Num(b) ? c12Canon(c12Num(a) / c12Num(b)) : m));
  t = t.replace(new RegExp(`(^|[=(,;\\[])(-?${C12_NUM})/(${C12_NUM})(?![\\w.^/(√π])`, 'g'), (m, pre, a, b) => (c12Num(b) ? pre + c12Canon(c12Num(a) / c12Num(b)) : m));
  // unreduced fractions and ratios compare in lowest terms: 4x/6 = 2x/3, 6:4 = 3:2
  const gcd = (m, n) => (n ? gcd(n, m % n) : m);
  t = t.replace(/(?<![\d.])(\d+)([A-Za-z√π]*)\/(\d+)(?![\d.^(])/g, (m, a, v, b) => { const g = gcd(Number(a), Number(b)); return g > 1 ? `${Number(a) / g}${v}/${Number(b) / g}` : m; });
  t = t.replace(/(?<![\d.])(\d+):(\d+)(?![\d.])/g, (m, a, b) => { const g = gcd(Number(a), Number(b)); return g > 1 ? `${Number(a) / g}:${Number(b) / g}` : m; });
  const nums = [];
  const decs = [];
  const skeleton = t.replace(new RegExp(`(^|[=(,;\\[<>^])(-?)(${C12_NUM})|(${C12_NUM})`, 'g'), (m, pre, neg, n1, n2) => {
    const tok = n1 !== undefined && n1 !== '' ? n1 : n2;
    nums.push((neg ? -1 : 1) * c12Num(tok));
    decs.push((String(tok).split('.')[1] || '').length);
    return (pre || '') + '#';
  });
  return { skeleton, nums, decs };
}
// the SAME numbers in any order (`x = 4, x = -2` vs `x = -2, x = 4`) are not a different answer. So are numbers that differ only by rounding: within 1% (relative)
// or 1 unit in the last printed decimal place of a KEY that has decimals - applied finance / statistics keys accept rounded routes (₹2,82,800 vs ₹2,82,885; 0.2873 vs 0.2874).
const c12Tol = (x, y, dec) => Math.max(0.01 * Math.max(Math.abs(x), Math.abs(y)), dec > 0 ? Math.pow(10, -dec) : 0, 0.5 * Math.pow(10, -dec)) + 1e-9; // also: 2 vs 1.97, 26 vs 25.7, 8% vs 7.9% (within half a unit of the key's last printed digit)
const c12SameNums = (x, y, keyDecs) => {
  if (x.length !== y.length) return false;
  const idx = (arr) => arr.map((v, i) => i).sort((p, q) => arr[p] - arr[q]);
  const xi = idx(x);
  const yi = idx(y);
  return xi.every((i, n) => {
    const j = yi[n];
    return Math.abs(x[i] - y[j]) <= c12Tol(x[i], y[j], keyDecs && keyDecs[j] !== undefined ? keyDecs[j] : 0);
  });
};
/** Same shape, and the numbers that DIFFER are all in one ratio other than 1 (2,4,6 vs 1,2,3; `/4 /6 /8` vs `/2 /3 /4`; `6i + 8j` vs `3i + 4j`; `2x + 3y = 6` vs
    `4x + 6y = 12`; a reversed direction is ratio -1). Two or more differing numbers are needed (or one plus two shared zeros): one number alone is just a different number. */
const c12Proportional = (x, y, keyDecs) => {
  if (x.length !== y.length) return false;
  const diff = [];
  for (let i = 0; i < x.length; i += 1) if (Math.abs(x[i] - y[i]) > c12Tol(x[i], y[i], keyDecs && keyDecs[i] !== undefined ? keyDecs[i] : 0)) diff.push(i);
  // one differing number is proportional only inside a list that also holds zeros (direction ratios 0, 0, 1 vs 0, 0, 2); one number alone is just a different number
  const zeros = x.filter((v, i) => v === 0 && y[i] === 0).length;
  if (diff.length < 1 || (diff.length === 1 && zeros < 2) || diff.some((i) => !x[i] || !y[i])) return false;
  const r0 = x[diff[0]] / y[diff[0]];
  return diff.every((i) => Math.abs(x[i] / y[i] - r0) <= 0.01 * Math.abs(r0));
};
const c12Related = (a, b) => c12SameNums(a.nums, b.nums, b.decs) || c12Proportional(a.nums, b.nums, b.decs);
const C12_NUM_PRODUCT = /(?:^|[=(,;])#(?:[×·*]#)+(?:$|[),;])/; // a pure product of numbers (`2 × 6`): other numbers can be the same value
const C12_LISTLIKE = /^[#,()[\];=%₹°<>]*$/; // a point / tuple / list of numbers: no arithmetic between them
function c12SkipIfSymbolic(verdict, s, k) {
  if (verdict !== 'mismatch' && verdict !== 'skip') return verdict;
  const numeric = c12IsNumeric(s) && c12IsNumeric(k);
  const a = c12Skeleton(s);
  const b = c12Skeleton(k);
  if (verdict === 'mismatch' && numeric) return a.skeleton === b.skeleton && c12Related(a, b) ? 'skip' : verdict; // a rounding route or a scaled form is never capped
  const sameShape = a.skeleton === b.skeleton && a.skeleton.includes('#') && !c12Related(a, b);
  if (verdict === 'mismatch') return sameShape ? 'mismatch' : 'skip';
  if (!sameShape) return 'skip';
  // the base check could not read it (a tuple, a matrix, `2x + 3`): the same shape with other numbers is a different answer - except where different
  // numbers can be equal values (`sin 30°` = `sin 150°`, `2 × 6` = `3 × 4`), which stay SKIP
  const valueRisk = /(?:sin|cos|tan|cot|sec|csc)/i.test(a.skeleton) || C12_NUM_PRODUCT.test(a.skeleton) || C12_NUM_PRODUCT.test(b.skeleton);
  return numeric ? (C12_LISTLIKE.test(a.skeleton) ? 'mismatch' : 'skip') : (valueRisk ? 'skip' : 'mismatch');
}
/** A bare quantity with a unit: `26%`, `45°`, `π/4`, `3π/4`, `(1/2)`, `0.5`. -> { v (in the unit's own scale), unit } or null. */
function c12Quantity(plain) {
  const t = String(plain).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/^[A-Za-z]\w*=/, '');
  let m;
  if ((m = new RegExp(`^(-?${C12_NUM})%$`).exec(t))) return { v: c12Num(m[1]), unit: '%' };
  if ((m = new RegExp(`^(-?${C12_NUM})°$`).exec(t))) return { v: c12Num(m[1]), unit: 'deg' };
  if ((m = new RegExp(`^\\(?(-?(?:${C12_NUM})?)π\\)?(?:/(${C12_NUM}))?$`).exec(t))) {
    const k = m[1] === '' ? 1 : m[1] === '-' ? -1 : c12Num(m[1]);
    const d = m[2] ? c12Num(m[2]) : 1;
    return d ? { v: (k * Math.PI) / d, unit: 'rad' } : null;
  }
  if ((m = new RegExp(`^\\(?(-?${C12_NUM})(?:/(${C12_NUM}))?\\)?$`).exec(t))) {
    const d = m[2] ? c12Num(m[2]) : 1;
    return d ? { v: c12Num(m[1]) / d, unit: null } : null;
  }
  return null;
}
const c12Near = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); // equal within float noise
/** Percent <-> decimal and degrees <-> radians: equal when they convert equal; any other unit difference is SKIP. null = same unit / not a bare quantity. */
function c12UnitVerdict(s, k) {
  const a = c12Quantity(s);
  const b = c12Quantity(k);
  if (!a || !b || a.unit === b.unit) return null;
  const rad = (q) => (q.unit === 'deg' ? (q.v * Math.PI) / 180 : q.unit === 'rad' ? q.v : null);
  const frac = (q) => (q.unit === '%' ? q.v / 100 : q.unit === null ? q.v : null);
  if (rad(a) !== null && rad(b) !== null) return c12Near(rad(a), rad(b)) ? 'match' : 'skip';
  if (frac(a) !== null && frac(b) !== null) return c12Near(frac(a), frac(b)) ? 'match' : 'skip';
  return 'skip';
}
const c12Squash = (t) => String(t).replace(/\s+/g, '').toLowerCase();
const isC12 = (opts) => !!opts && opts.examClass === 12;

function compareFinalAnswerRaw(studentText, keyText, opts) {
  if (!isC12(opts)) return compareFinalAnswerRawBase(studentText, keyText);
  const s = c12Plain(studentText);
  const k = c12Plain(keyText);
  if (s && k && c12Squash(s) === c12Squash(k)) return 'match'; // the same plain form on both sides (covers √, π, ±, matrices the numeric read skips)
  const unit = c12UnitVerdict(s, k);
  if (unit) return unit;
  return c12SkipIfSymbolic(compareFinalAnswerRawBase(s, k), s, k);
}
/* C12-GRADER-RULES-1 (live r9 Q4, 12 Dec 2026): a key that NAMES its values ("A⁻¹ = [...]; x = 0, y = −5, z = −3") has more numbers
   than the numeric read takes (≤ 3), so a wrong solution "x = 24, y = 44, z = −77" was 'skip'. Read the single-letter assignments
   with a plain number (integer, decimal or a/b) on both sides: when the student assigns EVERY variable the key assigns, all equal ->
   'match', any different -> 'mismatch'; anything else (a variable missing, an expression, a matrix) stays 'skip'. The student's LAST
   assignment of a letter is the one read. Class 12 only, and only where the older comparison gave no verdict. */
// (c12TestSeries regressions 27/28/31/32 fixed): a ratio side ("x : y = 6 : 4") is not an assignment — no ':' before the letter or after the number.
// Review of #2083: a percent or a unit after the value is read with it ("i = 1%" = 0.01; "x = 2.5 km" = 2500 m) — never compared bare.
const C12_ASSIGN = /(?<![A-Za-z0-9_^'′.]|:\s*)(d[a-z]\/d[a-z]|[a-zA-Z])\s*=\s*(-?\s*(?:\d{1,3}(?:,\d{2,3})+(?![\d,])|\d+)(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?)(?:\s*(%)|\s*(lakhs?|crores?|years?|yrs?|months?|km|cm|mm|m|kg|mg|g|ml|mL|l|L|sec|s|min|hrs?|h)(?![A-Za-z0-9])|(?!\d|\.\d|[\/A-Za-z^(√]|\s*:))/g;
const C12_UNITS = { '%': ['pct', 0.01], km: ['len', 1000], m: ['len', 1], cm: ['len', 0.01], mm: ['len', 0.001], kg: ['mass', 1000], g: ['mass', 1], mg: ['mass', 0.001],
lakh: [null, 1e5], lakhs: [null, 1e5], crore: [null, 1e7], crores: [null, 1e7], year: ['period', 12], years: ['period', 12], yr: ['period', 12], yrs: ['period', 12], month: ['period', 1], months: ['period', 1],
  l: ['vol', 1], L: ['vol', 1], ml: ['vol', 0.001], mL: ['vol', 0.001], s: ['time', 1], sec: ['time', 1], min: ['time', 60], h: ['time', 3600], hr: ['time', 3600], hrs: ['time', 3600] };
function c12Assignments(text) {
  const out = new Map();
  const t = String(text == null ? '' : text);
  for (const m of t.matchAll(C12_ASSIGN)) {
    const raw = m[2].replace(/[\s,]+/g, '');
    const parts = raw.split('/');
    const v = parts.length === 2 ? Number(parts[0]) / Number(parts[1]) : Number(parts[0]);
    const dec = parts.length === 2 ? 0 : (raw.split('.')[1] || '').length;
    const u = C12_UNITS[m[3] || m[4]] || null;
    if (Number.isFinite(v)) out.set(m[1], u && u[0] === null ? { v: v * u[1], dec: 0, dim: null, f: 1 } : { v, dec, dim: u ? u[0] : null, f: u ? u[1] : 1 }); // 1.5 lakh = 150000
  }
  return out;
}
/* The named values respect the older comparison's invariants (c12TestSeries tests 27, 28, 31, 32):
   - a ROUNDED route is never a mismatch: values within c12Tol of the key (1%, or a unit / half a unit in the key's last printed place) are
     not a different answer ("x = 100.5" vs "x = 100", "x = 11.01" vs "x = 11") — exact everywhere = 'match', else 'skip';
   - a whole answer that is a PROPORTIONAL / same-number form of the key (same skeleton, c12Related) stays 'skip', as c12SkipIfSymbolic decided. */
/** Every number of the answer is the key's times ONE factor other than 1 (all equations and values scaled together) — read digit runs plainly,
 *  so a list separator is never taken for a thousands comma ("80, 10x"). Such a form stays 'skip' (the scaling invariant). */
function c12WholeScaled(s, k) {
  const nums = (t) => (String(t).replace(/[−–]/g, '-').match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const x = nums(s);
  const y = nums(k);
  if (x.length !== y.length || x.length < 2) return false;
  let r = null;
  for (let i = 0; i < x.length; i += 1) {
    if (x[i] === 0 && y[i] === 0) continue;
    if (!x[i] || !y[i]) return false;
    const q = x[i] / y[i];
    if (r === null) r = q;
    else if (Math.abs(q - r) > 0.01 * Math.abs(r)) return false;
  }
  return r !== null && Math.abs(r - 1) > 0.01;
}
function c12NamedOnce(s, k) {
  const count = (t) => { const c = new Map(); for (const m of String(t).matchAll(C12_ASSIGN)) c.set(m[1], (c.get(m[1]) || 0) + 1); return c; };
  const kc = count(k);
  const sc = count(s);
  if (kc.size < 1) return false;
  for (const [, n] of sc) if (n > 1) return false;
  for (const [name, n] of kc) if (n !== 1 || sc.get(name) !== 1) return false;
  return true;
}
function c12NamedValues(s, k) {
  const kv = c12Assignments(k);
  if (kv.size < 1) return 'skip';
  const sv = c12Assignments(s);
  for (const name of kv.keys()) if (!sv.has(name)) return 'skip';
  const equationForm = kv.size < (String(k).match(/\d+(?:\.\d+)?/g) || []).length; // the key has numbers beside its named values
  if (equationForm) {
    const a = c12Skeleton(s);
    const b = c12Skeleton(k);
    if (a.skeleton === b.skeleton && c12Related(a, b)) return 'skip';
    if (c12WholeScaled(s, k)) return 'skip'; // a scaled equation form, not bare values
  }
  // Re-review of #2101: three or more values all scaled by ONE common factor (−1 included) are a proportional form — direction ratios
  // (a, b, c / l, m, n), plane coefficients (a, b, c, d) — never a mismatch; so is any common scaling of those names. Only a 2-value
  // solution set under other names (x = 4, y = 6 for x = 2, y = 3) stays a mismatch.
  {
    const names = [...kv.keys()];
    let r = null;
    let scaled = names.length >= 2;
    for (const n of names) {
      const a = sv.get(n);
      const b = kv.get(n);
      if (a.dim !== b.dim) { scaled = false; break; }
      if (a.v === 0 && b.v === 0) continue;
      if (!a.v || !b.v) { scaled = false; break; }
      const q = a.v / b.v;
      if (r === null) r = q;
      else if (Math.abs(q - r) > 0.01 * Math.abs(r)) { scaled = false; break; }
    }
    if (scaled && r !== null && Math.abs(r - 1) > 0.01 && (names.length >= 3 || names.some((n) => /^[abcdlmn]$/.test(n)))) return 'skip';
  }
  let exact = true;
  let unsure = false;
  for (const [name, key] of kv) {
    const got = sv.get(name);
    if (got.dim !== key.dim && (got.dim === 'pct' || key.dim === 'pct') && !(got.dim && key.dim)) {
      const pv = got.dim === 'pct' ? got.v : key.v;
      const bare = got.dim === 'pct' ? key.v : got.v;
      if (c12Near(pv / 100, bare) || c12Near(pv, bare)) continue; // 1% = 0.01 (and "8%" for a key "8" in a percent context)
    }
    if (got.dim !== key.dim) {
      // a unit on one side only, or two different units: equal after converting (1% = 0.01; 2.5 km = 2500 m) is not a different answer;
      // anything else is not judged here (skip) — "r = 8%" against a key "r = 8" may be the same rate written two ways
      exact = false;
      unsure = true;
      continue;
    }
    const gv = got.v * got.f;
    const kvv = key.v * key.f;
    if (c12Near(kvv, gv)) continue;
    exact = false;
    if (Math.abs(kvv - gv) > c12Tol(kvv, gv, key.dec)) return 'mismatch';
  }
  if (unsure) return 'skip';
  return exact ? 'match' : 'skip';
}
function compareFinalAnswer(studentText, keyText, opts) {
  if (!isC12(opts)) return compareFinalAnswerBase(studentText, keyText);
  const s = c12Plain(studentText);
  const k = c12Plain(keyText);
  if (s && k && c12Squash(s) === c12Squash(k)) return 'match';
  const unit = c12UnitVerdict(s, k);
  if (unit) return unit;
  const v = c12SkipIfSymbolic(compareFinalAnswerBase(s, k), s, k);
  if (v === 'skip' && s && k) return c12NamedValues(s, k);
  // Review of #2083: the older comparison matches the SAME numbers in any order, so swapped coordinates ("Z = 2300 at x = 40, y = 50"
  // for "x = 50, y = 40") matched. When the key names its values and the student assigns every one of those names EXACTLY ONCE (and no
  // name twice), a named value that differs is a mismatch. A name assigned more than once ("minimum at x = 1 …; maximum at x = −1") is
  // never read here.
  if (v === 'match' && s && k && c12NamedOnce(s, k) && c12NamedValues(s, k) === 'mismatch') return 'mismatch';
  return v;
}
function equivalentFinalValue(studentText, keyText, opts = {}) {
  if (!isC12(opts)) return equivalentFinalValueBase(studentText, keyText, opts);
  return equivalentFinalValueBase(c12Plain(studentText), c12Plain(keyText), opts);
}

module.exports = { c12Plain, compareFinalAnswerRaw, normaliseExpr, evaluate, falseEqualities, slipThenCorrect, plainSymbol, compareFinalAnswer, numbersIn, fudgedFactorisation, parseQuadratic, parseFactorised, equivalentFinalValue };
