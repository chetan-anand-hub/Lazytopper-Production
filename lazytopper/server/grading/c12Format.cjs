'use strict';
// server/grading/c12Format.cjs — C12-GRADER-RULES-1 follow-up (coordinator, live eval of 12 Dec 2026). Applied ONLY to a Class 12
// result (postprocess.cjs, q.examClass === 12 — stamped server-side); a Class 10 result never reaches this file.
//
// (1) delimitLatex — the ONE place Class 12 maths gets its \( \) (the prompt does not ask for it: a prompt paragraph asking for it
//     pushed a live 5-question paper past its time budget, coordinator 12 Dec 2026). The live eval returned studentWork /
//     correctedWorking / teacherNote with raw LaTeX and no \( \) ("y = x^{\log x} + …", "\begin{bmatrix} … \end{bmatrix}", "A^T"),
//     which the scorecard and the graded sheet print as source. The app's MathText renders \( … \) spans; a text that already has
//     one (or a \[ … \] / $ … $ span) is left exactly as it is. Otherwise every maximal run of mathematics that carries a LaTeX
//     marker (a \command, x^…, x_…) is wrapped in \( \); prose words stay outside; plain-unicode maths with no marker is untouched.
// (2) statusContradiction — a step the model marked "correct" whose own comment says it is wrong, and/or that carries a
//     correctedWorking (COMMENTS_TRUTH: correctedWorking is for incorrect/partial steps ONLY). See postprocess.cjs for the action.

// Function names that are maths, not prose, inside a run.
const MATH_WORDS = new Set(['sin', 'cos', 'tan', 'cot', 'sec', 'cosec', 'csc', 'log', 'ln', 'exp', 'lim', 'max', 'min', 'det', 'adj', 'mod']);
// Two-letter English words; any other two-letter word (dx, dy, xy, ab) is read as maths.
const PROSE_2 = new Set(['is', 'of', 'to', 'in', 'on', 'at', 'by', 'so', 'as', 'an', 'be', 'we', 'it', 'if', 'or', 'no', 'do', 'up', 'us', 'my', 'he', 'me', 'am', 'go', 'ok']);
/** A prose word starting at j (letters only, not after a backslash / ^ / _), or null. */
function proseWordAt(line, j) {
  if (j > 0 && /[A-Za-z\\^_]/.test(line[j - 1])) return null;
  const m = line.slice(j).match(/^[A-Za-z]+/);
  if (!m) return null;
  const w = m[0]; const lw = w.toLowerCase();
  if (w.length === 1 || MATH_WORDS.has(lw)) return null;
  if (w.length === 2 && !PROSE_2.has(lw)) return null;
  return w;
}
const HAS_DELIMITED = /\\\(|\\\[|(^|[^\\])\$[^$\n]+\$/;
const LATEX_MARKER = /\\[A-Za-z]+|[A-Za-z0-9)}\]]\s*[\^_]\s*[-−+]?\s*[{A-Za-z0-9(\\]/;
const RUN_CHAR = /[0-9A-Za-z+\-−=*/×·÷<>≤≥≠≈±∓()[\]|,.'′&!%\s√∞πθαβγλμσΣ∫∂⁻⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉^_]/;

/** Wrap undelimited LaTeX in \( \). Unchanged when it has no LaTeX marker; spans already delimited are never touched. */
function delimitLatex(text) {
  if (typeof text !== 'string' || !text || !LATEX_MARKER.test(text)) return text;
  if (!HAS_DELIMITED.test(text)) return text.split('\n').map(delimitLine).join('\n');
  // Partly delimited (live: "\\(X\\) … but A^-1 …"): the spans already delimited stay exactly as written; only the text BETWEEN
  // them is scanned.
  return text.split(DELIMITED_SPAN).map((seg, i) => (i % 2 === 1 ? seg : seg.split('\n').map(delimitLine).join('\n'))).join('');
}
const DELIMITED_SPAN = /(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|(?<!\\)\$[^$\n]+\$)/;

function delimitLine(line) {
  if (!LATEX_MARKER.test(line)) return line;
  let out = '';
  let i = 0;
  while (i < line.length) {
    const prose = proseWordAt(line, i);
    if (prose) { out += prose; i += prose.length; continue; }
    const end = mathRunEnd(line, i);
    if (end > i) {
      const run = line.slice(i, end);
      const lead = run.match(/^\s*/)[0];
      const trail = run.match(/[\s,.;:]*$/)[0];
      const core = run.slice(lead.length, run.length - trail.length);
      out += core && LATEX_MARKER.test(core) ? lead + '\\(' + braceScripts(core) + '\\)' + trail : run;
      i = end;
    } else {
      out += line[i];
      i += 1;
    }
  }
  return out;
}

/** End index of the maths run starting at `i` (== i when line[i] does not start one). A run stops at a prose word. */
function mathRunEnd(line, i) {
  let j = i;
  let sawMath = false;
  while (j < line.length) {
    const ch = line[j];
    if (ch === '\\') {
      const m = line.slice(j).match(/^\\([A-Za-z]+|\\|.)/);
      j += m ? m[0].length : 1;
      sawMath = true;
      continue;
    }
    if (ch === '{') { j = braceEnd(line, j); sawMath = true; continue; }
    if (/[A-Za-z]/.test(ch)) {
      const w = line.slice(j).match(/^[A-Za-z]+/)[0];
      if (proseWordAt(line, j)) break;
      j += w.length;
      sawMath = true;
      continue;
    }
    if (!RUN_CHAR.test(ch)) break;
    if (!/\s/.test(ch)) sawMath = true;
    j += 1;
  }
  return sawMath ? j : i;
}

/** Inside a run we wrap: a signed or multi-digit exponent/subscript gets braces, so it typesets whole ("A^-1" → "A^{-1}",
 *  "2^10" → "2^{10}"). A single letter ("A^T") and an existing brace group are left alone. */
function braceScripts(core) {
  return core.replace(/([\^_])\s*([-−+]?\d+(?:\.\d+)?)/g, (m, op, v) => (v.length > 1 ? op + '{' + v.replace('−', '-') + '}' : m));
}

function braceEnd(line, j) {
  let depth = 0;
  for (let k = j; k < line.length; k += 1) {
    if (line[k] === '\\') { k += 1; continue; }
    if (line[k] === '{') depth += 1;
    else if (line[k] === '}') { depth -= 1; if (depth === 0) return k + 1; }
  }
  return line.length;
}

/* (2) A step marked "correct" whose OWN comment gives the verdict that it is wrong. Live (df719ebb, Q4 step 5, 1.5/1.5):
   "✓ Incorrect final values due to solving AX = B instead of \(A^T X = B\), along with an arithmetic slip in y".
   - VERDICT: a word that judges THIS step wrong (incorrect, wrong, error, mistake, slip, miscalculated, not correct) once negated
     phrases are taken out ("no error", "avoided the common mistake", "error-free", "not wrong") — and so are phrases where the STUDENT
     finds the error the question asks about ("Clearly explained the sign error", "complete explanation of the sign error": long-sheet
     TS12S-FM-01 Q24, both heavy runs, where the server itself turned the model's ✓ into × and 0).
   - ECF: the comment explains a carried-forward value ("correct working from your earlier value", "carried forward", "ECF",
     "step 2", "previous step") — a genuine ECF tick keeps its marks: the error it names belongs to another step.
   - WEAK: "should be", "instead of", "does not match" without a verdict word — wrongness only implied. */
const VERDICT = /\b(incorrect(?:ly)?|wrong(?:ly)?|erroneous|errors?|mistakes?|mistaken|slips?|miscalculat\w*|not correct|inaccurate|invalid|not valid|flawed|faulty|misappl\w+|misus\w+|miscop\w+)\b/i;
const WEAK = /\b(should (?:be|have been)|instead of|does not (?:match|follow|equal))\b/i;
const NEGATED = /\b(?:no|not an?|without(?: any)?|free of|avoid(?:s|ed|ing)?|avoiding)\s+(?:the\s+|any\s+|a\s+)?(?:common\s+|usual\s+|typical\s+)?(?:errors?|mistakes?|slips?)\b|\bnot (?:incorrect|wrong)\b|\berror-free\b|\bcommon (?:errors?|mistakes?|slips?)\b|\b(?:a |the )?common (?:wrong|incorrect) [\w-]+|\b(?:correct(?:ed|s|ing)|fix(?:ed|es|ing)|rectif(?:ied|ies|ying)|spott(?:ed|ing)|caught|notic(?:ed|ing)|identif(?:ied|ies|ying))\s+(?:(?:the|an?|their|your|his|her|own|earlier|previous|initial|its)\s+)*(?:wrong|incorrect|erroneous|errors?|mistakes?|slips?)\b|\b(?:explain(?:ed|s|ing)?|point(?:ed|s|ing)? out|found|locat(?:ed|es|ing)|describ(?:ed|es|ing)|recogni[sz](?:ed|es|ing)|diagnos(?:ed|es|ing)|highlight(?:ed|s|ing)?|detect(?:ed|s|ing)?|pinpoint(?:ed|s|ing)?|identif(?:ied|ies|ying)|spott(?:ed|ing)|(?:explanation|identification|diagnosis|description|detection) of)\s+(?:(?:the|an?|their|your|his|her|its|this|that)\s+)?(?:(?!(?:but|and|with|made|makes|has|had|is|was|were|in|then|yet)\b)[\w'’-]+\s+){0,2}?(?:errors?|mistakes?|slips?)\b/gi;
/* C12-GRADER-RULES-1 (owner ruling 12 Dec 2026 (1)): a step that rests on a WRONG SET-UP — a wrong formula / method / matrix / system /
   equation / model / limits / region — is not a carried value, so its comment is never a genuine ECF tick ("✓ Calculated from wrong
   matrix formula", live r9 Q4 step 5). A wrong VALUE carried ("from your wrong value of |A|") is still ECF. */
const SETUP_WRONG = /\b(?:wrong(?:ly)?|incorrect(?:ly)?|erroneous|invalid|flawed)\s+(?:[\w⁻¹ᵀ^()'-]+\s+){0,2}?(?:set[- ]?ups?|formula[es]?|formulae|methods?|matri(?:x|ces)|systems?|equations?|models?|limits?|regions?|integrands?|substitutions?|approach(?:es)?|relations?|configurations?)\b|\b(?:set[- ]?up|formula|method|system|equation|matrix)\s+(?:is|was)\s+(?:wrong|incorrect)\b/i;
const ECF = /\b(ECF|carr(?:y|ies|ied|ying)\b[^.;]{0,20}\bforward|carried-forward|follows? (?:correctly )?from|(?:from|using|with|on|of) (?:your|the) (?:own )?(?:earlier|previous|wrong|incorrect|carried)\b|(?:earlier|previous) (?:step|part|line|value|result|answer|error|slip|mistake)s?|consistent with your|step \d+|part \(?[ivx\d]+\)?)/i;
/* Long-sheet Q29: "✓ Z evaluated correctly for listed points (ECF), but the resulting maximum is incorrect" — an ECF signal does not cover a
   contrast clause that judges THIS step's own result (resulting / final maximum, minimum, answer, value, conclusion) wrong; such a tick is a
   verdict, not a genuine ECF tick. A clause that points back to an earlier step / part / value keeps the ECF reading. */
const OWN_RESULT_WRONG = /\b(?:but|however|yet|although|though)\b(?![^.;]*\b(?:earlier|previous|above|step \d|part \(?[ivx\d]))[^.;]*?\b(?:result(?:ing|s)?|final|maximum|minimum|max|min|optimum|optimal|answer|conclusion|value of [A-Za-z])\b[^.;]*?\b(?:incorrect|wrong|not correct|erroneous|invalid)\b/i;
const SAYS_WRONG = VERDICT;

/* Independent review of #2083 (12 Dec 2026): a ✓ full-marks step was zeroed because its comment merely CONTAINED an error word ("no arithmetic
   errors", "rightly rejects the incorrect root", "the standard error s/√n", "Type I error", "the invalid case x = 0 is correctly excluded").
   A downgrade now needs an EXPLICIT verdict about THIS step's own work; a verdict word anywhere else is only flagged (marks unchanged):
   - the comment OPENS with the verdict ("✓ Incorrect final values due to …", "✓ Sign error in expanding …", "✓ This step is wrong");
   - its own work is the subject of the verdict ("the value obtained is wrong", "the final answer is incorrect", "wrong final values");
   - a contrast clause judges it ("correct method, but the answer is wrong", "(ECF), but the resulting maximum is incorrect") — unless the
     clause points back to an earlier step / part / value, or says the earlier error does not affect this step;
   - it rests on a wrong set-up (SETUP_WRONG: "from wrong matrix formula").
   Statistics / approximation terms (standard error, Type I error, sum of squared errors, percentage error, error probability, the error
   using differentials) are taken out first: they are topics, never verdicts. */
const STAT_TERMS = /\b(?:standard|type[- ]?(?:i{1,2}|1|2)|squared|sampling|margin of|percentage|percent|relative|absolute|approximate|approximation|rounding|probable|mean|random|experimental|measurement)\s+errors?\b|\berrors?\s+(?:probability|of approximation|in (?:measurement|approximation)|using differentials|tolerance|term|bound)\b|\bsum of (?:the )?squared errors\b|\berrors? of\s+[-−]?[\d.]+|\bthe error\b(?=\s+(?:using|is approximately|is about|≈|=))/gi;
const V_WORD = '(?:incorrect(?:ly)?|wrong(?:ly)?|not correct|erroneous|invalid|inaccurate|miscalculat\\w*|miscop\\w*|misappl\\w*)';
const EXPLICIT = [
  new RegExp('^\\s*(?:(?:this|the) (?:step|working|line) (?:is|was) )?' + V_WORD + '\\b', 'i'),
  /^\s*(?:[\w-]+\s+){0,2}(?:errors?|slips?|mistakes?)\s+(?:in|while|when|on)\b/i,
  new RegExp('\\b(?:this|the|your|its|their|his|her) (?:[\\w-]+ ){0,2}?(?:step|working|answer|values?|results?|calculation|simplification|substitution|expansion|expression|equation|solution|maximum|minimum|integral|derivative|determinant|final answer|conclusion|computation|area|value obtained|values obtained)(?: [\\w-]+){0,2}? (?:is|are|was|were) ' + V_WORD + '\\b', 'i'),
  new RegExp('\\b' + V_WORD + ' (?:final )?(?:values?|answers?|results?|maximum|minimum|simplification|calculation|computation|substitution|expansion)\\b', 'i'),
  new RegExp('\\b(?:but|however|yet|although|though)\\b(?![^.;]*\\b(?:earlier|previous|above|step \\d|part \\(?[ivx\\d]|does not affect|doesn\'t affect|carried))[^.;]*?\\b' + V_WORD + '\\b', 'i'),
  new RegExp('\\b(?:used|uses|using|took|takes|wrote|writes|obtained|found|got|gave|applied|substituted|chose|picked)\\s+(?:an?\\s+|the\\s+)?' + V_WORD + '\\b', 'i'),
  /\b(?:but|however|yet)\b(?![^.;]*\b(?:earlier|previous|above|step \d|part \(?[ivx\d]|does not affect|doesn't affect|carried))[^.;]*?\b(?:made|makes|making|has|have|with|contains?)\s+(?:an?\s+|some\s+|another\s+)?(?:[\w-]+\s+)?(?:errors?|mistakes?|slips?)\b/i,
];
function explicitVerdict(live) {
  return EXPLICIT.some((re) => re.test(live)) || SETUP_WRONG.test(live);
}

/** For a step with status "correct" and marks: which contradictions it carries (null = none).
 *  verdict: a verdict word anywhere (flag); explicit: a verdict about THIS step (downgrade). */
function statusContradiction(step) {
  if (!step || step.status !== 'correct' || !(Number(step.marksAwarded) > 0)) return null;
  const ann = String(step.teacherAnnotation || '');
  const live = ann.replace(/^\s*[✓✔√]\s*/, '').replace(STAT_TERMS, ' ').replace(NEGATED, ' ');
  const verdict = VERDICT.test(live);
  const explicit = verdict && explicitVerdict(live);
  const weak = !verdict && WEAK.test(live);
  const setUp = SETUP_WRONG.test(live);
  const ecf = !setUp && ECF.test(ann) && !(verdict && OWN_RESULT_WRONG.test(live));
  const corrected = typeof step.correctedWorking === 'string' && step.correctedWorking.trim().length > 0;
  if (!verdict && !weak && !corrected) return null;
  return { verdict, explicit, weak, ecf, setUp, corrected, saysWrong: verdict || weak };
}

/* (2b) The OTHER direction (long-sheet TS12S-FM-01 Q24): a step at 0 / × whose own comment is a FULL positive judgement of the STUDENT'S work.
   Review of #2083: "× The correct value here is 12", "× Correct expression would be …", "× The correct integrating factor is e^{2x}",
   "× A complete justification is required" are CORRECTIONS, not judgements — never restored. full = the comment OPENS with a judgement
   ("Correct.", "Correctly shown", "Clearly explained …", "Valid", "Accurate explanation …") and carries no correction clause ("the correct X
   is / would be", "should", "required", "missing", "=") and no qualifier. Anything else positive is { full: false } (flag only).
   Re-review of #2101: the opening judgement must be about the step's own RESULT or WORKING (found, computed, derived, solved, explained,
   shown …) — not a sub-action such as "Correctly copied the given data" or "Correctly stated the formula", which never restore. */
const POSITIVE = /\b(?:correct(?:ly)?|valid(?:ly)?|accurate(?:ly)?|right(?:ly)?|perfect(?:ly)?|excellent(?:ly)?|spot on|well done|complete(?:ly)?)\b/i;
const JUDGEMENT_START = /^\s*(?:(?:clearly|correctly|accurately|fully|neatly|properly|completely|validly|rightly)\s+(?:found|computed|calculated|derived|obtained|evaluated|solved|explained|shown|showed|shows|proved|proven|integrated|differentiated|simplified|applied|substituted|formed|identified|concluded|determined|worked|done|answered|expanded|factori[sz]ed|reasoned|justified)\b|(?:correct|valid|accurate|right|perfect|excellent|spot on|well done)\s*(?:[.!;]|$)|(?:correct|valid|accurate|complete|clear)(?:\s+and\s+(?:complete|clear|accurate|correct))?\s+(?:explanation|working|identification|proof|derivation|reasoning|justification|steps?|method and answer)\b)/i;
const CORRECTION = /\b(?:would be|would have|should|is required|required|needs?|must|missing|instead|ought|expected)\b|\b(?:the|a|an)\s+(?:correct|right|valid|proper|complete|accurate)\s+(?:[^\s.;,]+\s+){0,3}?(?:is|are|was|were)\b|=|:\s*\S/i;
const QUALIFIER = /\b(?:but|however|although|though|yet|except|only|partly|partial(?:ly)?|incomplete|missing|miss(?:ed|es|ing)|omit\w*|lacks?|lacking|without|not|no|never|forg[eo]t\w*|should|instead|needs?|unclear|insufficient|half|almost|nearly|mostly|idea|method|approach|concept|attempt\w*|tried|start(?:ed|s)?|set[- ]?up|wrong|incorrect|errors?|mistakes?|slips?|invalid|unjustified|unsupported|cannot)\b|n['’]t\b|½|\?/i;
function positiveComment(step) {
  if (!step || step.status !== 'incorrect' || Number(step.marksAwarded) > 0) return null;
  const ann = String(step.teacherAnnotation || '').replace(/^\s*[×✗✘xX]\s+/, '');
  const live = ann.replace(NEGATED, ' ');
  if (!POSITIVE.test(live) || VERDICT.test(live)) return null;
  return { full: JUDGEMENT_START.test(ann) && !CORRECTION.test(live) && !QUALIFIER.test(live) && !WEAK.test(live) };
}

/* (3) The model may still delimit some maths of its own accord. Every server check (inventory first-line
   match, key comparison, arithmetic, wording scrubs) was written for — and tested on — undelimited text, so on a Class 12 result the
   delimiters are taken off the model's reply BEFORE post-processing (undelimitRaw), and put back on the way out (display): a text the
   server did not change is emitted as the model delimited it; a text the server wrote or changed goes through delimitLatex. */
const DELIM = /(?<!\\)\\[()[\]]/g;
const undelimit = (t) => (typeof t === 'string' ? t.replace(DELIM, '') : t);
const TEXT_FIELDS = ['studentWork', 'correctedWorking', 'teacherAnnotation'];

function undelimitRaw(raw) {
  const restore = new Map();
  const keep = (orig) => { const u = undelimit(orig); if (typeof orig === 'string' && u !== orig) restore.set(u, orig); return u; };
  const out = { ...raw };
  if (Array.isArray(raw.annotatedSteps)) {
    out.annotatedSteps = raw.annotatedSteps.map((st) => {
      if (!st || typeof st !== 'object') return st;
      const c = { ...st };
      for (const k of TEXT_FIELDS) if (typeof c[k] === 'string') c[k] = keep(c[k]);
      return c;
    });
  }
  for (const k of ['teacherNote', 'studentFinalAnswer']) if (typeof out[k] === 'string') out[k] = keep(out[k]);
  if (Array.isArray(raw.pageInventory)) {
    out.pageInventory = raw.pageInventory.map((p) => (p && Array.isArray(p.questionsSeen)
      ? { ...p, questionsSeen: p.questionsSeen.map((x) => (x && typeof x.firstLine === 'string' ? { ...x, firstLine: undelimit(x.firstLine) } : x)) } : p));
  }
  return { raw: out, restore };
}

/** The display form of a Class 12 text: the model's own delimited text when the server left it unchanged (its spans kept, the raw LaTeX
 *  between them wrapped too — live: "A^-1" in the prose of a partly delimited annotation), else the server's text through delimitLatex. */
function display(text, restore) {
  if (typeof text !== 'string' || !text) return text;
  return delimitLatex(restore && restore.has(text) ? restore.get(text) : text); // the model's own spans kept; gaps between them scanned too
}

module.exports = { delimitLatex, statusContradiction, positiveComment, SAYS_WRONG, SETUP_WRONG, undelimit, undelimitRaw, display };
