const crypto = require('crypto');
const { isThinkingRejected } = require('../grading/modelConfig.cjs');

let _pool = null;
function getPool() {
  if (_pool) return _pool;
  if (!process.env.DATABASE_URL) return null;
  try {
    const pg = require('pg');
    const Pool = pg.Pool || pg.default?.Pool;
    _pool = new Pool({ connectionString: process.env.DATABASE_URL });
    _pool.on('error', (err) => console.warn('[step-solution-cache] pool error:', err.message));
  } catch (e) {
    console.warn('[step-solution-cache] pg unavailable:', e.message);
    return null;
  }
  return _pool;
}

// TEST-ONLY seam: inject a fake pool so vitest can exercise the cache round-trip
// (hit / quality-gated write / eviction) without pg or DATABASE_URL. Production
// code never calls this.
function __setPoolForTests(pool) {
  _pool = pool;
}

// Increment this when the prompt structure changes to automatically bypass stale cache entries.
// v3 (CI-CACHE-BANKMATCH-1 PR-1): the key text is normalised (normalizeQuestionForKey); old v2
// entries simply miss and regenerate under the new key.
// v4 (SCHEME-CACHE-V4, owner 25 Nov 2026, [FU-SCHEME-CACHE-VERSION]): schemes cached before #1822
// (SCHEME-GEN-1, 23 Nov: no truncated schemes, prompt rules 13-15) were written by the old prompt and
// stayed in use on every cache hit. Bumping makes every keyless question regenerate ONCE under the
// current generator (golden eval for #1822: truncated schemes 73 -> 0; targeted re-check 5 equal,
// 1 better, 0 worse). Cost: one scheme generation per distinct question, spread over use; the first
// check of a previously cached question waits for its scheme again (p95 ~9.5 s at #1822).
// v5 (SCHEME-SCOPE-1, owner 9 Dec 2026): Science value points now follow the question's marks and the items it asks
// (rules 12/16 + the value-point example below). Schemes generated under the v4 prompt (e.g. "Source of sunlight AND
// chlorophyll" as ONE 1-mark point that the grader then docked for detail never asked) must not be served after the fix,
// so the key moves to v5 — every keyless question regenerates ONCE. Rows are never deleted: the old v4 rows stay in
// step_solutions untouched and simply stop being looked up. BANK schemes are not in this cache's key path at all (the
// grader reads q.solutionSteps directly; the display endpoint rebuilds bank steps from the request). The kill switch
// (SCHEME_SCOPE_1_DISABLED=1) — and SCHEME_GEN_LEGACY=1, which also drops the new rules — returns to 'v4', so a rollback
// serves the old prompt's cached schemes again with no regeneration.
const CACHE_VERSION = 'v5';
const CACHE_VERSION_PRE_SCHEME_SCOPE = 'v4';

/** SCHEME-SCOPE-1 kill switch: SCHEME_SCOPE_1_DISABLED=1 (or true/yes/on) -> the generator prompt is byte-identical to trunk 04aeb6a3. */
function schemeScopeDisabled(env = process.env) {
  return ['1', 'true', 'yes', 'on'].includes(String((env && env.SCHEME_SCOPE_1_DISABLED) || '').trim().toLowerCase());
}
function schemeGenLegacy(env = process.env) {
  return ['1', 'true', 'yes', 'on'].includes(String((env && env.SCHEME_GEN_LEGACY) || '').trim().toLowerCase());
}
/** The cache-key version in force NOW (read at call time, like the generator config): v5 with the new rules, v4 without. */
function activeCacheVersion(env = process.env) {
  return schemeScopeDisabled(env) || schemeGenLegacy(env) ? CACHE_VERSION_PRE_SCHEME_SCOPE : CACHE_VERSION;
}

// CI-CACHE-BANKMATCH-1 PR-1 — the same question typed or photographed with different spacing,
// width/ligature forms, minus/hyphen or times glyphs, or sentence case hits the same cache entry.
// ★ It must NEVER merge two different questions: digits, decimal points, signs, variables,
// units, exponents, genotypes and chemical formulas are never changed. So EVERY fold is an
// ALLOWLIST — no blanket rule (independent verifier, round 1, found each of these false hits):
//   * NO blanket NFKC: it turns x² / x₂ / 2ˣ / aᵐ into x2 / x2 / 2x / am (exponent loss).
//     Only the folds in KEY_CHAR_FOLDS plus full-width ASCII (Ｆ７ → F7) are applied.
//   * NO blanket lower-casing: "Rryy" vs "rryy" (genotypes), R vs r, mA vs MA, Hz… differ.
//     Only the instruction / function words in KEY_LOWER_WORDS are lower-cased.
//   * minus sign and hyphens → "-", but NOT en/em dashes ("10–3" may be a range);
//     "*", "∗", "✕", "✖" → "×", but NOT "⋅" (CuSO₄⋅5H₂O, or an OCR'd decimal point).
const KEY_CHAR_FOLDS = Object.freeze({
  '\u2212': '-', '\u2010': '-', '\u2011': '-', // minus sign, hyphen, non-breaking hyphen
  '*': '\u00D7', '\u2217': '\u00D7', '\u2715': '\u00D7', '\u2716': '\u00D7', // * ∗ ✕ ✖ → ×
  '\u2126': '\u03A9', // ohm sign → Greek capital omega (same glyph)
  '\u00B5': '\u03BC', // micro sign → Greek small mu (same glyph)
  '\u212A': 'K', // kelvin sign → K
  '\uFB00': 'ff', '\uFB01': 'fi', '\uFB02': 'fl', '\uFB03': 'ffi', '\uFB04': 'ffl', // ligatures
});
const KEY_LOWER_WORDS = new Set([
  'find', 'prove', 'show', 'calculate', 'solve', 'evaluate', 'determine', 'simplify', 'explain',
  'state', 'define', 'write', 'draw', 'name', 'give', 'list', 'describe', 'compare', 'identify',
  'what', 'which', 'why', 'how', 'when', 'where', 'who', 'the', 'this', 'that', 'these', 'those',
  'if', 'is', 'are', 'was', 'were', 'an', 'and', 'or', 'of', 'for', 'from', 'with', 'using', 'also',
  'hence', 'then', 'given', 'consider', 'answer', 'question', 'statement', 'assertion', 'reason',
  'read', 'study', 'observe', 'look', 'based', 'following', 'choose', 'select', 'correct',
]);
function normalizeQuestionForKey(question) {
  let out = '';
  for (const ch of String(question == null ? '' : question)) {
    const cp = ch.codePointAt(0);
    if (cp >= 0xff01 && cp <= 0xff5e) out += String.fromCodePoint(cp - 0xfee0); // full-width ASCII
    else if (Object.prototype.hasOwnProperty.call(KEY_CHAR_FOLDS, ch)) out += KEY_CHAR_FOLDS[ch];
    else out += ch;
  }
  return out
    .replace(/\s+/g, ' ')
    .trim()
    // Only lower-case or Title-case tokens fold; ALL-CAPS tokens are labels (OR, AN, OF, WHO) and keep their case.
    .replace(/\b[A-Za-z]+\b/g, (w) => (/^[A-Z]?[a-z]+$/.test(w) && KEY_LOWER_WORDS.has(w.toLowerCase()) ? w.toLowerCase() : w));
}

// The version prefix applies to EVERY hash (objective and multi-mark alike) so a
// CACHE_VERSION bump genuinely busts ALL stale entries. Pre-PR-3 only objective
// hashes carried the prefix, so a bump left stale subjective entries live — a
// latent staleness bug. Extending it cold-starts the old unprefixed subjective
// entries: they simply miss, regenerate and re-cache under the versioned key.
function computeQuestionHash(question, marks) {
  return crypto
    .createHash('sha256')
    .update(activeCacheVersion() + '|' + normalizeQuestionForKey(question) + '|' + marks)
    .digest('hex');
}

async function getCachedSolution(hash) {
  const pool = getPool();
  if (!pool) return null;
  try {
    const result = await pool.query(
      'SELECT solution_json FROM step_solutions WHERE question_hash = $1 LIMIT 1',
      [hash]
    );
    return result.rows.length > 0 ? result.rows[0].solution_json : null;
  } catch (e) {
    console.warn('[step-solution-cache] cache read failed:', e.message);
    return null;
  }
}

async function saveSolution(hash, solutionJson) {
  const pool = getPool();
  if (!pool) return;
  try {
    await pool.query(
      'INSERT INTO step_solutions (question_hash, solution_json) VALUES ($1, $2) ON CONFLICT (question_hash) DO NOTHING',
      [hash, JSON.stringify(solutionJson)]
    );
  } catch (e) {
    console.warn('[step-solution-cache] cache write failed:', e.message);
  }
}

async function saveSolutionForce(hash, solutionJson) {
  const pool = getPool();
  if (!pool) return;
  try {
    await pool.query(
      'INSERT INTO step_solutions (question_hash, solution_json) VALUES ($1, $2) ON CONFLICT (question_hash) DO UPDATE SET solution_json = EXCLUDED.solution_json',
      [hash, JSON.stringify(solutionJson)]
    );
  } catch (e) {
    console.warn('[step-solution-cache] cache force-write failed:', e.message);
  }
}

// C&I PR-3 (Gate 2b primitive): evict one cached solution by its question_hash —
// the "a bad answer slipped through, pull it now" lever. Returns true when a row
// was actually deleted. Exposed ONLY through the admin-gated route.
async function deleteSolution(hash) {
  const pool = getPool();
  if (!pool) return false;
  try {
    const result = await pool.query(
      'DELETE FROM step_solutions WHERE question_hash = $1',
      [hash]
    );
    return (result.rowCount || 0) > 0;
  } catch (e) {
    console.warn('[step-solution-cache] cache delete failed:', e.message);
    return false;
  }
}

// ── Gate 2a — QUALITY GATE ON WRITE (C&I PR-3) ─────────────────────────────────
// A solution may be CACHED only if it passes every check below. A cached wrong or
// garbled solution is served to EVERY student who hits that question-hash — a
// systematic lie, far worse than a one-off live error — so the bar is honest-or-
// regenerate, never cache-garbage. On FAIL the caller serves the fresh solution
// to that one request but does NOT persist it (the next request regenerates).
// Applied at EVERY write path to the cache: the display endpoint (model-generated
// AND prewritten-bank writes), the grader's scheme-first hook, and the admin
// regenerate path. Returns { ok, reasons } so failures are loggable for review.
function validateSolutionQuality(solution, marks, isObjective) {
  const total = Number(marks) || 1;
  const steps = solution && Array.isArray(solution.steps) ? solution.steps : null;
  if (!steps || steps.length === 0) {
    return { ok: false, reasons: ['no-steps'] };
  }

  const reasons = [];
  // Control chars / U+FFFD are truncation-or-encoding damage — never valid content.
  const GARBLE_RE = new RegExp('[' + String.fromCharCode(0xfffd) + String.fromCharCode(0) + '-' + String.fromCharCode(8) + String.fromCharCode(11) + String.fromCharCode(12) + String.fromCharCode(14) + '-' + String.fromCharCode(31) + ']');

  let scoredSum = 0;
  let scoredCount = 0;
  let badMarks = false;
  for (const s of steps) {
    const description = String((s && s.description) || '').trim();
    const working = String((s && s.working) || '').trim();
    if (!description || !working) {
      if (!reasons.includes('empty-step-content')) reasons.push('empty-step-content');
    }
    if (GARBLE_RE.test(description) || GARBLE_RE.test(working)) {
      if (!reasons.includes('garbled-content')) reasons.push('garbled-content');
    }
    const m = Number(s && s.marks);
    if (!Number.isFinite(m) || m < 0 || Math.round(m * 2) !== m * 2) {
      badMarks = true;
    } else if (m === 0) {
      // A zero-mark step is legitimate only as the objective explanatory why-step;
      // in a subjective marking scheme a step carrying no marks is degenerate.
      if (!isObjective && !reasons.includes('zero-mark-step-non-objective')) {
        reasons.push('zero-mark-step-non-objective');
      }
    } else {
      scoredSum += m;
      scoredCount += 1;
    }
  }
  if (badMarks) reasons.push('bad-step-marks');
  if (!badMarks && Math.abs(scoredSum - total) > 0.01) reasons.push('marks-sum-mismatch');

  if (Number(solution.totalMarks) !== total) reasons.push('total-marks-mismatch');

  if (isObjective) {
    // Objective doctrine: the WHOLE mark on one scored step, never step-distributed.
    if (scoredCount !== 1) reasons.push('objective-not-single-scored-step');
  } else if (total >= 2 && steps.length < 2) {
    // A one-line "solution" for a 2+ marker cannot be a real marking scheme.
    reasons.push('too-few-steps-for-marks');
  }

  // Size sanity: anything hugely over this serialized is runaway/duplicated content,
  // not a solution (the generation cap is SCHEME_GEN_MAX_OUTPUT_TOKENS, default 8192).
  try {
    if (JSON.stringify(solution).length > 20000) reasons.push('oversized');
  } catch (e) {
    reasons.push('unserializable');
  }

  return { ok: reasons.length === 0, reasons };
}

function buildFromPrewrittenSteps(stepsArr, finalAnswer, totalMarks, qType, section, isObjectiveTypeFn) {
  const isObj = isObjectiveTypeFn ? isObjectiveTypeFn(qType, section) : false;
  totalMarks = Number(totalMarks) || 1;
  const n = stepsArr.length;

  // Distribute marks: first/last get 0.5 each when totalMarks >= 2; middle steps share the rest.
  const rawMarks = stepsArr.map((_, i) => {
    if (n === 1) return totalMarks;
    if (totalMarks < 2) return totalMarks / n;
    if (i === 0 || i === n - 1) return 0.5;
    const middleCount = Math.max(1, n - 2);
    return (totalMarks - 1) / middleCount;
  }).map(m => Math.round(m * 2) / 2);

  // Normalize: adjust last step so sum equals totalMarks exactly.
  const currentSum = rawMarks.reduce((a, b) => a + b, 0);
  const diff = Math.round((totalMarks - currentSum) * 2) / 2;
  if (diff !== 0 && rawMarks.length > 0) {
    rawMarks[rawMarks.length - 1] = Math.max(0.5, rawMarks[rawMarks.length - 1] + diff);
  }

  const steps = stepsArr.map((stepText, i) => {
    let description;
    if (i === 0) {
      description = isObj ? 'Correct answer' : 'Approach and setup';
    } else if (i === n - 1 && finalAnswer) {
      description = '∴ ' + finalAnswer;
    } else if (i === n - 1) {
      description = 'Final answer';
    } else {
      description = 'Step ' + (i + 1);
    }
    return { stepNumber: i + 1, description, working: stepText, marks: rawMarks[i] };
  });

  return {
    totalMarks,
    steps,
    commonMistakes: isObj
      ? ['Not reading all options before marking — similar-sounding options trap you']
      : ['Skipping intermediate working steps — board examiners award marks for method, not just the final answer'],
    examTip: isObj
      ? 'For MCQs: read all 4 options first, eliminate obviously wrong ones, then pick. No negative marking in CBSE — never leave blank.'
      : 'Write each step on a new line. Method marks are awarded even if the final answer has a calculation error.',
  };
}

// SCHEME-GEN-1 (23 Nov 2026): the scheme generator's model config. gemini-2.5-flash THINKS by default and its thinking
// tokens count against maxOutputTokens, so the old 1800 cap was eaten by thinking and the JSON was cut off
// (finishReason MAX_TOKENS -> unparseable -> "no usable scheme"). Now: a bounded thinking budget AND room for the JSON.
// Env-overridable integers; anything invalid -> the defaults. SCHEME_GEN_LEGACY=1 -> the exact pre-fix config (kill switch).
const SCHEME_GEN_DEFAULT_MAX_OUTPUT_TOKENS = 8192;
const SCHEME_GEN_DEFAULT_THINKING_BUDGET = 1024;
const SCHEME_GEN_LEGACY_CONFIG = Object.freeze({ temperature: 0.2, maxOutputTokens: 1800 });

function parseEnvInt(raw, min, max) {
  const t = String(raw === undefined || raw === null ? '' : raw).trim();
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return Number.isSafeInteger(n) && n >= min && n <= max ? n : null;
}

/** The generator's config, read from `env` at call time (so the kill switch needs no redeploy-time import order). */
function resolveSchemeGenConfig(env = process.env) {
  const legacy = ['1', 'true', 'yes', 'on'].includes(String((env && env.SCHEME_GEN_LEGACY) || '').trim().toLowerCase());
  if (legacy) return { legacy: true, config: { ...SCHEME_GEN_LEGACY_CONFIG } };
  let maxOutputTokens = parseEnvInt(env && env.SCHEME_GEN_MAX_OUTPUT_TOKENS, 1024, 65536);
  let thinkingBudget = parseEnvInt(env && env.SCHEME_GEN_THINKING_BUDGET, 0, 24576);
  if (maxOutputTokens === null) maxOutputTokens = SCHEME_GEN_DEFAULT_MAX_OUTPUT_TOKENS;
  if (thinkingBudget === null) thinkingBudget = SCHEME_GEN_DEFAULT_THINKING_BUDGET;
  // A cap that leaves the JSON no room beyond the thinking budget re-creates the bug: fall back to the defaults for both.
  if (maxOutputTokens < thinkingBudget + 1024) {
    maxOutputTokens = SCHEME_GEN_DEFAULT_MAX_OUTPUT_TOKENS;
    thinkingBudget = SCHEME_GEN_DEFAULT_THINKING_BUDGET;
  }
  return { legacy: false, config: { temperature: 0.2, maxOutputTokens, thinkingConfig: { thinkingBudget } } };
}

// SCHEME-GEN-1 follow-up (paid eval, 23 Nov 2026): rules that keep a generated scheme's marks on what the question asks for.
// Rule 13 applies to every non-objective question; 14 and 15 are Science-only (Maths keeps its method-step marking untouched).
const PART_MARKS_RULE_13 = '\n13. If the question prints marks for its parts (e.g. "[1½]", "(1 mark)", "[2]", "1 mark"), the steps for each part MUST sum to exactly that part\'s printed marks; never move marks to working the question does not ask for.';
const PART_MARKS_RULE_14 = '\n14. Marks go to what the question explicitly asks for (each asked value, ratio, decision, reason). Working the question does not ask for (for example a cross or Punnett diagram) earns at most 0.5. In a numerical, the correct formula still earns 0.5 and correct substitution/calculation steps earn their usual credit.';
const PART_MARKS_RULE_15 = '\n15. For "Can/Should/Is ... ? Give reason" questions, the decision plus the reason together carry at least half the marks; each supporting calculated value carries at most 0.5.';

// SCHEME-SCOPE-1 (owner 9 Dec 2026, Science non-objective only; Maths and objective prompts are untouched). Live defect:
// "Where do plants get each of the raw materials required for photosynthesis?" [2] was generated as 0.5 CO2 + 0.5 water +
// 1.0 "sunlight AND chlorophyll", and the grader docked that lumped point for detail the question never asked ("name the
// Sun", "chlorophyll is in chloroplasts"). Rule 12 (Science variant) sizes the value points by the question's marks and
// the items it asks; rule 16 keeps each point to what the question asks. SCHEME_SCOPE_1_DISABLED=1 -> trunk prompt.
const SCIENCE_VALUE_POINTS_RULE_12 = '12. Value points follow the question\'s MARKS and the items it asks for, as in CBSE marking schemes. ' +
  'Each separately asked item gets its OWN point, and the points sum to the total marks. ' +
  'Typical shapes: 1 mark = one item; 2 marks = two 1-mark items, or 0.5-mark points one per item when it asks for more items (for example 1 + 0.5 + 0.5); ' +
  '3 marks = three; 4-mark case = the marks printed for each part; 5 marks = five. ' +
  'A point may be split into 0.5 halves where CBSE marks them separately: balanced equation 0.5 + state symbols/conditions 0.5; ' +
  'diagram 0.5–1 + labels 0.5 each; formula 0.5 + substitution + answer with unit 0.5. ' +
  'NEVER lump two separately asked items into one point. ' +
  'A question worth 1 mark (and any MCQ, assertion-reason or other objective item) gets ONE value point of 1 mark, never 0.5 splits: ' +
  'the 0.5 splits above apply only to questions of 2 marks or more.';
const SCIENCE_ASKED_ONLY_RULE_16 = '\n16. Each point asks ONLY for what the question asks. A point is earned by what a full-marks CBSE answer of this mark value writes for that item; ' +
  'NEVER require detail the question does not ask for (for example where a source comes from, the organelle or location of a process, or an example) unless the question asks for it, ' +
  'and add a chemical equation only when the question asks for one or asks what happens in a reaction. ' +
  'The "working" of a point states the answer that earns it and adds no further fact a student would have to write; rule 8 never adds requirements to a point.';
// With the value-point rules on, the two worked Science examples follow rule 12 themselves (review of #1987, item C):
// Fe + CuSO4 asks two items -> equation 1 (balanced 0.5 + state symbols 0.5) + type 1; the zinc question asks a decision
// and a reason -> 1 + 1, with no unasked reactivity-series point and no unasked equation.
const SCIENCE_FE_EXAMPLE_VALUE_POINTS =
  'Step 1: desc="Balanced chemical equation", working="Fe + CuSO₄ → FeSO₄ + Cu", marks=0.5\n' +
  'Step 2: desc="State symbols", working="Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)", marks=0.5\n' +
  'Step 3: desc="Type of reaction", working="Displacement reaction.", marks=1\n';
const SCIENCE_ZINC_EXAMPLE_VALUE_POINTS =
  '--- Example: 2-mark question "Can zinc displace iron from iron sulphate solution? Give reason." ---\n' +
  'Step 1: desc="Stating the decision", working="Yes, zinc displaces iron from iron sulphate solution.", marks=1\n' +
  'Step 2: desc="Giving the reason", working="Zinc is more reactive than iron.", marks=1\n';
const SCIENCE_VALUE_POINTS_EXAMPLE =
  '--- Example: 2-mark question "State the function of each of the following in human digestion: (i) salivary amylase (ii) hydrochloric acid in the stomach (iii) bile juice (iv) villi" ---\n' +
  'Step 1: desc="Function of salivary amylase", working="Salivary amylase breaks down starch into sugar.", marks=0.5\n' +
  'Step 2: desc="Function of hydrochloric acid", working="Hydrochloric acid makes the medium in the stomach acidic, which activates pepsin.", marks=0.5\n' +
  'Step 3: desc="Function of bile juice", working="Bile juice emulsifies fats (breaks large fat globules into smaller ones).", marks=0.5\n' +
  'Step 4: desc="Function of villi", working="Villi increase the surface area for absorption of digested food.", marks=0.5\n';

function schemeGenCount(deps, name) {
  try {
    const t = (deps && deps.telemetry) || require('../telemetry.cjs');
    if (t && typeof t.increment === 'function') t.increment(name, 1);
  } catch { /* a counter never fails a generation */ }
}

/** ONE log line + one counter for a generation that yielded no usable scheme. Logs LENGTHS and counts only, never the text. */
function noteSchemeGenFailure(reply, cfg, deps) {
  const finish = (reply && reply.finishReason) || (reply && reply.raw && reply.raw.candidates && reply.raw.candidates[0] && reply.raw.candidates[0].finishReason) || 'none';
  const usage = (reply && reply.raw && reply.raw.usageMetadata) || {};
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 'na');
  const textLen = reply && typeof reply.text === 'string' ? reply.text.length : 0;
  schemeGenCount(deps, finish === 'MAX_TOKENS' ? 'scheme_gen.max_tokens' : 'scheme_gen.parse_fail');
  console.warn('[scheme-gen] no usable scheme finish=' + finish + ' candidates_tokens=' + num(usage.candidatesTokenCount) + ' thoughts_tokens=' + num(usage.thoughtsTokenCount) +
    ' text_len=' + textLen + ' max_output=' + cfg.config.maxOutputTokens + ' thinking_budget=' + (cfg.config.thinkingConfig ? cfg.config.thinkingConfig.thinkingBudget : 'default') + ' legacy=' + (cfg.legacy ? 1 : 0));
}

// ── Shared model-solution generation core (C&I PR-3) ───────────────────────────
// Generates an official-marking-scheme-style solution from the QUESTION ALONE.
// The student's answer/image/PII never enters this prompt, so the artifact is
// student-agnostic and safe to share across students by question-hash (Gate 3 by
// construction). Extracted verbatim from handleStepSolution's generation block so
// the display endpoint, the grader's scheme-first hook and the admin regenerate
// path all run ONE prompt + normalisation. Returns { solution, cacheable } or
// null when the model reply is unusable (the caller falls back / degrades).
// cacheable:false is the pre-existing MCQ missing-why-step guard — serve once,
// never persist.
async function generateModelSolution(fields, deps) {
  const question = String(fields.question || '').trim();
  const marks = Number(fields.marks) || 1;
  const subject = String(fields.subject || 'Maths').trim();
  const topic = String(fields.topic || '').trim();
  const qType = String(fields.qType || '').trim();
  const section = String(fields.section || '').trim();
  const existingAnswer = String(fields.existingAnswer || '').trim();
  const existingExplanation = String(fields.existingExplanation || '').trim();
  const isObj = fields.isObjective === true;
  const { callGemini, GEMINI_MODEL, ACTIVE_PROVIDER, extractJsonObjectFromText } = deps;

  const isMaths = /math/i.test(subject);
  const genCfg = resolveSchemeGenConfig();
  // SCHEME-GEN-1 follow-up: the part-marks rules + example below exist only when NOT on the SCHEME_GEN_LEGACY kill switch.
  const partMarkRules = !genCfg.legacy;
  // SCHEME-SCOPE-1: Science non-objective only, and only when neither kill switch is set.
  const valuePointRules = partMarkRules && !isMaths && /science/i.test(subject) && !isObj && !schemeScopeDisabled();
  const systemPrompt =
    'You are a CBSE Class 10 board exam evaluator who authors the OFFICIAL marking scheme for ' +
    subject + ' (Subject Code: ' + (isMaths ? '041' : '086') + '). ' +
    'You have access to CBSE marking scheme PDFs from 2020-2025 and follow their EXACT format. ' +
    'You produce step-by-step solutions identical to what CBSE publishes in their official marking scheme documents. ' +
    'You must respond ONLY with valid JSON, no markdown fences.';

  const mathsExample =
    'CBSE MARKING SCHEME FORMAT EXAMPLES (Maths):\n' +
    '--- Example: 3-mark question "Solve 2x² − 5x + 3 = 0 using quadratic formula" ---\n' +
    'Step 1: desc="Writing the quadratic formula", working="For ax² + bx + c = 0, x = (−b ± √(b²−4ac)) / 2a. Here a = 2, b = −5, c = 3", marks=0.5\n' +
    'Step 2: desc="Computing the discriminant", working="D = b² − 4ac = (−5)² − 4(2)(3) = 25 − 24 = 1", marks=1\n' +
    'Step 3: desc="Substituting in the formula", working="x = (5 ± √1) / 4 = (5 ± 1) / 4", marks=1\n' +
    'Step 4: desc="Writing both roots", working="x = (5+1)/4 = 3/2 or x = (5−1)/4 = 1 ∴ x = 3/2, 1", marks=0.5\n' +
    '--- Example: 2-mark question "Find the 10th term of AP: 2, 7, 12, ..." ---\n' +
    'Step 1: desc="Identifying a, d and writing formula", working="Here a = 2, d = 7 − 2 = 5. Using aₙ = a + (n−1)d", marks=0.5\n' +
    'Step 2: desc="Substituting n = 10", working="a₁₀ = 2 + (10−1)(5) = 2 + 45 = 47", marks=1\n' +
    'Step 3: desc="Stating the answer", working="∴ The 10th term of the AP is 47.", marks=0.5\n';

  const scienceExample =
    'CBSE MARKING SCHEME FORMAT EXAMPLES (Science):\n' +
    (partMarkRules
      ? '--- Example: 2-mark question "Write the balanced chemical equation and name the type of reaction when iron reacts with copper sulphate" ---\n'
      : '--- Example: 2-mark question "Write the balanced chemical equation when iron reacts with copper sulphate" ---\n') +
    (valuePointRules ? SCIENCE_FE_EXAMPLE_VALUE_POINTS : (
    'Step 1: desc="Writing reactants and products", working="Fe + CuSO₄ → FeSO₄ + Cu", marks=0.5\n' +
    'Step 2: desc="Balanced equation with state symbols", working="Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)", marks=1\n' +
    'Step 3: desc="Identifying type of reaction", working="This is a displacement reaction (Fe displaces Cu).", marks=0.5\n')) +
    '--- Example: 3-mark question "What is refraction? State Snell\'s law with formula" ---\n' +
    'Step 1: desc="Defining refraction", working="Refraction is the change in direction of light when it passes from one transparent medium to another.", marks=1\n' +
    'Step 2: desc="Stating Snell\'s law", working="The ratio of sine of angle of incidence to sine of angle of refraction is constant for a given pair of media. This constant is called refractive index.", marks=1\n' +
    'Step 3: desc="Writing the formula", working="sin i / sin r = n₂₁ (refractive index of medium 2 w.r.t. medium 1)", marks=1\n' +
    (valuePointRules ? SCIENCE_ZINC_EXAMPLE_VALUE_POINTS : partMarkRules ? (
      '--- Example: 2-mark question "Can zinc displace iron from iron sulphate solution? Give reason." ---\n' +
      'Step 1: desc="Stating the positions in the reactivity series", working="Zinc is placed above iron in the reactivity series.", marks=0.5\n' +
      'Step 2: desc="Stating the decision", working="Yes, zinc displaces iron from iron sulphate solution.", marks=0.5\n' +
      'Step 3: desc="Giving the reason", working="Zinc is more reactive than iron, so it displaces iron: Zn(s) + FeSO₄(aq) → ZnSO₄(aq) + Fe(s).", marks=1\n'
    ) : '') +
    (valuePointRules ? SCIENCE_VALUE_POINTS_EXAMPLE : '');

  const mcqInstructions = isObj ? (
    '\n\nIMPORTANT — THIS IS AN OBJECTIVE/MCQ QUESTION (Section A, ' + marks + ' mark):\n' +
    '- Do NOT use step patterns like "Writing given data" or "Stating the formula" — these don\'t apply to MCQs.\n' +
    '- Structure: ONE step with the correct answer + clear justification. Then one BONUS step (marks=0) explaining WHY this is correct, to help the student learn.\n' +
    '- The "description" for step 1 should be "Correct answer" (not "Writing given data").\n' +
    '- The "working" for step 1 should state: "Option (X) is correct: [brief reason]".\n' +
    '- Step 2 (marks=0): "description"="Why this is correct", "working"="[detailed conceptual explanation that helps the student understand and remember]".\n' +
    '- commonMistakes: what wrong option students commonly pick and why.\n' +
    '- examTip: MCQ-specific tip (e.g., elimination strategy, common traps).\n' +
    '- For Assertion-Reason: evaluate A and R independently, then check if R explains A.\n'
  ) : '';

  const answerContext = (existingAnswer || existingExplanation) ? (
    '\n\nKNOWN ANSWER (use this to build your detailed solution — expand on this, don\'t just repeat it):\n' +
    (existingAnswer ? 'Answer: ' + existingAnswer + '\n' : '') +
    (existingExplanation ? 'Explanation: ' + existingExplanation + '\n' : '') +
    'IMPORTANT: Your solution must EXPAND on this answer to create a full, self-explanatory CBSE marking scheme solution.\n' +
    'Show the complete working/derivation that leads to this answer. A student reading your solution should LEARN how to solve this type of question.\n'
  ) : '';

  const userPrompt =
    'Generate the OFFICIAL CBSE board marking scheme solution for this Class 10 question.\n\n' +
    'Question: ' + question + '\n' +
    'Total marks: ' + marks + '\n' +
    'Subject: ' + subject + '\n' +
    (topic ? 'Chapter/Topic: ' + topic + '\n' : '') +
    (qType ? 'Question type: ' + qType + '\n' : '') +
    (section ? 'Section: ' + section + '\n' : '') +
    answerContext +
    mcqInstructions +
    '\n' + (isObj ? '' : (isMaths ? mathsExample : scienceExample)) + '\n' +
    'RESPOND with this exact JSON structure:\n' +
    '{\n' +
    '  "totalMarks": ' + marks + ',\n' +
    '  "steps": [\n' +
    '    { "stepNumber": 1, "description": "what the student must write (e.g. Writing the formula)", "working": "the EXACT content to write in the answer sheet — formulas, equations, calculations, with proper notation", "marks": 0.5 }\n' +
    '  ],\n' +
    '  "commonMistakes": ["specific mistake that loses marks in CBSE board evaluation"],\n' +
    '  "examTip": "specific board exam writing tip for this type of question"\n' +
    '}\n\n' +
    'STRICT CBSE MARKING SCHEME RULES:\n' +
    '1. The marks of all steps MUST sum to EXACTLY ' + marks + '\n' +
    (isObj ? '2. For MCQ/Objective: only 1 scored step + 1 explanatory step (marks=0)\n' :
    '2. Use HALF MARKS (0.5) — CBSE marking schemes use ½ marks extensively for setup steps (writing given/formula) and final answer steps\n') +
    '3. The "description" field = what the examiner looks for (e.g. "Writing the formula", "Substituting values", "Computing discriminant")\n' +
    '4. The "working" field = the EXACT content a student should write in their answer sheet — show real formulas, real numbers, real calculations\n' +
    '5. For Maths: show actual mathematical working with symbols (√, ², ±, ∴, ∵) — not descriptions of what to do\n' +
    '6. For Science: use NCERT-standard terminology, balanced equations with state symbols (s/l/g/aq), proper scientific notation\n' +
    (isObj ? '' : '7. Follow CBSE step pattern: Given/Definition → Formula/Law → Substitution/Application → Simplification → Final Answer\n') +
    '8. Each "working" must be self-contained and DETAILED ENOUGH that a student can LEARN from it — not just see the answer\n' +
    '9. commonMistakes must be SPECIFIC to this question (not generic advice)\n' +
    '10. examTip must reference the CBSE board marking pattern for this question type\n' +
    (isObj ? '' : '11. For word problems: include step for framing the equation AND step for rejecting invalid values with reason\n') +
    (valuePointRules ? SCIENCE_VALUE_POINTS_RULE_12 :
    '12. Total steps: ' + (isObj ? '1-mark MCQ → 2 steps (1 scored + 1 explanatory)' : '2-mark Q → 3 steps, 3-mark Q → 4 steps, 5-mark Q → 5-6 steps (matching CBSE scheme density)')) +
    (partMarkRules && !isObj ? PART_MARKS_RULE_13 + (isMaths ? '' : PART_MARKS_RULE_14 + PART_MARKS_RULE_15) : '') +
    (valuePointRules ? SCIENCE_ASKED_ONLY_RULE_16 : '');

  const contents = [
    { role: 'user', parts: [{ text: systemPrompt + '\n\n' + userPrompt }] },
  ];

  let reply;
  try {
    try {
      reply = await callGemini(GEMINI_MODEL, contents, genCfg.config);
    } catch (e0) {
      // A rejected thinking budget is not a failed generation: retry ONCE on the same model without it (as grading/core.cjs does).
      if (genCfg.config.thinkingConfig && isThinkingRejected(e0)) {
        schemeGenCount(deps, 'scheme_gen.thinking_retry');
        console.warn('[scheme-gen] thinking rejected, retried without');
        const cfgNoThinking = { ...genCfg.config };
        delete cfgNoThinking.thinkingConfig;
        reply = await callGemini(GEMINI_MODEL, contents, cfgNoThinking);
      } else {
        throw e0;
      }
    }
  } catch (e) {
    schemeGenCount(deps, 'scheme_gen.error');
    console.warn('[scheme-gen] model call failed: ' + String((e && e.message) || e).slice(0, 120) + ' legacy=' + (genCfg.legacy ? 1 : 0));
    throw e;
  }

  const parsed = extractJsonObjectFromText(reply.text);
  if (!(parsed && Array.isArray(parsed.steps) && parsed.steps.length > 0)) {
    noteSchemeGenFailure(reply, genCfg, deps);
    return null;
  }

  let steps = parsed.steps
    .filter((s) => s && (s.description || s.working))
    .map((s, i) => ({
      stepNumber: i + 1,
      description: String(s.description || '').trim(),
      working: String(s.working || '').trim(),
      marks: Math.max(0, Math.round(Number(s.marks) * 2) / 2),
    }));

  if (steps.length === 0) {
    noteSchemeGenFailure(reply, genCfg, deps);
    return null;
  }

  const maxSteps = Math.floor(marks / 0.5);
  if (steps.length > maxSteps) {
    steps = steps.slice(0, maxSteps);
    for (let i = 0; i < steps.length; i++) steps[i].stepNumber = i + 1;
  }

  const rawSum = steps.reduce((acc, s) => acc + s.marks, 0);
  if (Math.abs(rawSum - marks) > 0.01) {
    if (rawSum > 0) {
      for (let i = 0; i < steps.length; i++) {
        steps[i].marks = Math.max(0.5, Math.round((steps[i].marks / rawSum) * marks * 2) / 2);
      }
    } else {
      const perStep = Math.round((marks / steps.length) * 2) / 2;
      for (let i = 0; i < steps.length; i++) {
        steps[i].marks = Math.max(0.5, perStep);
      }
    }
    let currentSum = steps.reduce((a, s) => a + s.marks, 0);
    let idx = 0;
    while (Math.abs(currentSum - marks) > 0.01 && idx < steps.length * 20) {
      const j = idx % steps.length;
      if (currentSum < marks) {
        steps[j].marks += 0.5;
        currentSum += 0.5;
      } else if (currentSum > marks && steps[j].marks > 0.5) {
        steps[j].marks -= 0.5;
        currentSum -= 0.5;
      }
      idx++;
    }
    if (Math.abs(currentSum - marks) > 0.01) {
      while (steps.length > 1 && currentSum > marks) {
        const removed = steps.pop();
        currentSum -= removed.marks;
      }
      if (steps.length > 0) {
        steps[steps.length - 1].marks += (marks - currentSum);
        steps[steps.length - 1].marks = Math.round(steps[steps.length - 1].marks * 2) / 2;
      }
      for (let i = 0; i < steps.length; i++) steps[i].stepNumber = i + 1;
    }
  }

  // SCHEME-SCOPE-1 (owner ruling 9 Dec 04:42, CLAUDE.md §13 objective invariant): a 1-mark question scores 0 or FULL, so
  // its generated scheme is ONE 1-mark point. Rule 12 says so; this makes it deterministic should the model still split it.
  // Science non-objective only (where rule 12 applies); objective schemes already have exactly one scored step.
  if (valuePointRules && marks === 1) {
    const scored = steps.filter((s) => s.marks > 0);
    if (scored.length > 1) {
      steps = [{
        stepNumber: 1,
        description: scored.map((s) => s.description).filter(Boolean).join('; '),
        working: scored.map((s) => s.working).filter(Boolean).join(' '),
        marks: 1,
      }];
    }
  }

  // MCQ guard: if the AI omitted the explanatory step, append one from
  // existingExplanation so students always see the conceptual reasoning.
  // Detection is loose: any marks===0 step OR any description matching /why/i
  // counts as an explanatory step to avoid false-positives.
  // Runs after normalization so it cannot be clipped.
  let skipCache = false;
  if (isObj) {
    const hasWhyStep = steps.some(
      (s) => s.marks === 0 || /why/i.test(s.description || '')
    );
    if (!hasWhyStep) {
      if (existingExplanation) {
        steps.push({
          stepNumber: steps.length + 1,
          description: 'Why this is correct',
          working: existingExplanation,
          marks: 0,
        });
      } else {
        // No fallback available — don't cache this incomplete response so the
        // next request gets a fresh AI call with a chance of including Step 2.
        skipCache = true;
      }
    }
  }

  schemeGenCount(deps, 'scheme_gen.ok');
  const solution = {
    totalMarks: marks,
    steps,
    commonMistakes: Array.isArray(parsed.commonMistakes) ? parsed.commonMistakes.map(String) : [],
    examTip: String(parsed.examTip || '').trim() || undefined,
    provider: ACTIVE_PROVIDER,
    model: GEMINI_MODEL,
  };

  return { solution, cacheable: !skipCache };
}

// Render a model solution as marking-scheme step strings for the grader's
// EXISTING scheme slot. The "[x mark(s)]" suffix matches the grading prompt's
// bracket-weight convention ("Award marks according to the weights shown in
// [brackets]"). Zero-mark explanatory steps are display-only teaching content —
// never part of the marking scheme.
function renderSolutionSchemeSteps(solution) {
  const steps = (solution && Array.isArray(solution.steps) ? solution.steps : [])
    .filter((s) => s && Number(s.marks) > 0);
  return steps
    .map((s) => {
      const description = String(s.description || '').trim();
      const working = String(s.working || '').trim();
      const marks = Number(s.marks);
      if (!working && !description) return '';
      return (description ? description + ': ' : '') + working + ' [' + marks + ' mark' + (marks === 1 ? '' : 's') + ']';
    })
    .filter(Boolean);
}

// AC-SOLUTION-1 · DISPLAY ONLY. The same scored steps renderSolutionSchemeSteps keeps (marks > 0, something to
// show), as structured data for the student's "Complete correct solution" card. Never reaches the grading prompt.
function solutionDisplaySteps(solution) {
  return (solution && Array.isArray(solution.steps) ? solution.steps : [])
    .filter((s) => s && Number(s.marks) > 0)
    .map((s) => ({
      description: String(s.description || '').trim(),
      working: String(s.working || '').trim(),
      marks: Number(s.marks),
    }))
    .filter((s) => s.working || s.description);
}

// ── C&I PR-3: the cache-first model-solution entry point for the GRADER ────────
// hash -> read -> on miss generate from the question text alone -> Gate-2a quality
// check -> write-if-pass. Returns { schemeSteps, fromCache, hash } ready for the
// grader's existing marking-scheme slot, or null when unavailable (no DB pool, a
// failed/unusable generation, an error) — the caller then grades exactly as
// before, with the empty scheme slot. Never throws: grading must never block on
// the cache. Student-agnostic by construction: fields carry ONLY question
// metadata; existingAnswer/existingExplanation are forced empty.
// GRADE-SPEED-1 S2 · in-flight de-dupe. The scheme for a question may be requested twice within seconds:
// once by the early prepare (checkSolution.cjs, right after detect) and once by the grade's own pre-phase.
// Per PROCESS (a Map; one Railway replica does not see another's): the second caller awaits the first
// caller's promise instead of starting a second generation. The entry is removed the moment the work
// settles, so nothing is ever served from this Map after that — the cache (Postgres) is the store.
// Never rejects (the work below returns null on any failure), so a joiner can never be left hanging.
const inflightSolutions = new Map();

/** TEST seam: how many generations are in flight right now. */
function __inflightSolutionCount() {
  return inflightSolutions.size;
}

async function getOrCreateModelSolution(fields, deps) {
  try {
    if (!getPool()) return null; // cache-gated: with no cache there is nothing to amortize
    const question = String((fields && fields.question) || '').trim();
    const marks = Number(fields && fields.marks) || 0;
    if (!question || marks < 1) return null;

    const hash = computeQuestionHash(question, marks);
    const pending = inflightSolutions.get(hash);
    if (pending) {
      const joined = await pending;
      // Each caller gets its OWN array: the grade writes it onto its question.
      // `joined: true` tells the caller it waited for ANOTHER caller's in-flight generation (telemetry: schemeJoined).
      return joined && Array.isArray(joined.schemeSteps) ? { ...joined, schemeSteps: [...joined.schemeSteps], ...(Array.isArray(joined.solutionSteps) ? { solutionSteps: joined.solutionSteps.map((x) => ({ ...x })) } : {}), joined: true } : joined;
    }
    const work = readOrGenerateModelSolution(fields, deps, hash, question, marks)
      .finally(() => { if (inflightSolutions.get(hash) === work) inflightSolutions.delete(hash); });
    inflightSolutions.set(hash, work);
    return await work;
  } catch (e) {
    console.warn('[solution-cache] getOrCreateModelSolution failed:', e.message);
    return null;
  }
}

/** The body of getOrCreateModelSolution after the hash: read, else generate + quality-gate + write-if-pass. Never rejects. */
async function readOrGenerateModelSolution(fields, deps, hash, question, marks) {
  try {
    const cached = await getCachedSolution(hash);
    if (cached) {
      const schemeSteps = renderSolutionSchemeSteps(cached);
      if (schemeSteps.length === 0) console.warn('[solution-cache] stored row renders no scheme steps hash=' + hash.slice(0, 8));
      return schemeSteps.length > 0 ? { schemeSteps, solutionSteps: solutionDisplaySteps(cached), fromCache: true, hash } : null;
    }

    const isObj = fields.isObjective === true;
    const gen = await generateModelSolution(
      {
        question,
        marks,
        subject: fields.subject,
        topic: fields.topic,
        qType: fields.qType,
        section: fields.section,
        existingAnswer: '',
        existingExplanation: '',
        isObjective: isObj,
      },
      deps
    );
    if (!gen) {
      // GRADE-SPEED-1b: a generation that yields no usable scheme was SILENT (nothing stored, so the next caller regenerates).
      console.warn('[solution-cache] generation returned no usable scheme — nothing stored hash=' + hash.slice(0, 8));
      return null;
    }

    const quality = validateSolutionQuality(gen.solution, marks, isObj);
    if (gen.cacheable && quality.ok) {
      await saveSolution(hash, gen.solution);
    } else if (quality.ok) {
      console.warn('[solution-cache] generated scheme is not cacheable — served once, not stored hash=' + hash.slice(0, 8));
    } else if (!quality.ok) {
      console.warn('[solution-cache] quality-gate FAIL — served once, not cached:', hash, quality.reasons.join(','));
    }

    const schemeSteps = renderSolutionSchemeSteps(gen.solution);
    return schemeSteps.length > 0 ? { schemeSteps, solutionSteps: solutionDisplaySteps(gen.solution), fromCache: false, hash } : null;
  } catch (e) {
    console.warn('[solution-cache] getOrCreateModelSolution failed:', e.message);
    return null;
  }
}

function createStepSolutionRoute(deps) {
  const {
    sendJson,
    readJson,
    callGemini,
    GEMINI_MODEL,
    ACTIVE_PROVIDER,
    isStubMode,
    buildFallbackSteps,
    buildStubStepSolution,
    isObjectiveType,
    extractJsonObjectFromText,
  } = deps;

  async function handleStepSolution(req, res) {
    let payload;
    try {
      payload = await readJson(req);
    } catch (e) {
      return sendJson(res, 400, { error: 'Invalid JSON' });
    }

    const question = String(payload.question || '').trim();
    const marks = Number(payload.marks) || 1;
    const subject = String(payload.subject || 'Maths').trim();
    const topic = String(payload.topic || '').trim();
    const qType = String(payload.type || '').trim();
    const section = String(payload.section || '').trim();
    const existingAnswer = String(payload.answer || '').trim();
    const existingExplanation = String(payload.explanation || '').trim();
    const prewrittenSteps = Array.isArray(payload.solutionSteps)
      ? payload.solutionSteps.map(s => String(s).trim()).filter(Boolean)
      : [];
    const finalAnswer = String(payload.finalAnswer || '').trim();

    if (!question) {
      return sendJson(res, 400, { error: 'Missing question text' });
    }

    if (isStubMode()) {
      if (prewrittenSteps.length > 0) {
        return sendJson(res, 200, buildFromPrewrittenSteps(prewrittenSteps, finalAnswer, marks, qType, section, isObjectiveType));
      }
      if (existingAnswer || existingExplanation) {
        return sendJson(res, 200, buildFallbackSteps(existingAnswer, existingExplanation, marks, qType, section, subject));
      }
      return sendJson(res, 200, buildStubStepSolution(question, marks, subject, qType, section));
    }

    const isObj = isObjectiveType(qType, section);
    const questionHash = computeQuestionHash(question, marks);

    // Short-circuit: pre-written steps from the question bank — no AI call needed.
    if (prewrittenSteps.length > 0) {
      const solution = buildFromPrewrittenSteps(prewrittenSteps, finalAnswer, marks, qType, section, isObjectiveType);
      // Gate 2a: every write path to the cache is quality-checked. A failing
      // build is still served to this request — just never persisted.
      const quality = validateSolutionQuality(solution, marks, isObj);
      if (quality.ok) {
        void saveSolution(questionHash, solution);
      } else {
        console.warn('[step-solution] quality-gate FAIL (prewritten) — not cached:', questionHash, quality.reasons.join(','));
      }
      return sendJson(res, 200, solution);
    }

    const cached = await getCachedSolution(questionHash);
    if (cached) {
      return sendJson(res, 200, cached);
    }

    // ── GATE-1 §4: the GENERATION branch, and ONLY the generation branch ──────
    // Everything above this line stays free for every tier, forever: pre-written
    // steps from the bank (the common case — PracticeQuestionCard renders
    // q.solutionSteps directly) and a cache hit both returned already. Reaching
    // here means the bank had nothing AND the cache missed, so this one request is
    // about to spend money at Gemini. That is the only part students do not
    // rightly expect for free.
    //
    // ★ The resolver is attached by index.cjs at the route boundary and is LAZY —
    // no Firestore read happens on the free paths above. Absent resolver => serve,
    // which is the same fail-open posture as every other branch here: an
    // unwired gate must never cost a student their steps. The wiring is proven by
    // a real HTTP request in entitlement.test.cjs rather than assumed.
    const entitlement = req && req.lazytopperEntitlement;
    if (entitlement && typeof entitlement.requireForGeneration === 'function') {
      const denial = await entitlement.requireForGeneration();
      if (denial) return sendJson(res, 402, denial);
    }

    try {
      const gen = await generateModelSolution(
        { question, marks, subject, topic, qType, section, existingAnswer, existingExplanation, isObjective: isObj },
        { callGemini, GEMINI_MODEL, ACTIVE_PROVIDER, extractJsonObjectFromText }
      );

      if (gen) {
        // Gate 2a: never persist a solution that fails the sanity check — serve it
        // to this one request and let the next request regenerate (honest-or-
        // regenerate, never cache-garbage). cacheable:false is the pre-existing
        // MCQ missing-why-step guard with the same serve-once semantics.
        const quality = validateSolutionQuality(gen.solution, marks, isObj);
        if (gen.cacheable && quality.ok) {
          await saveSolution(questionHash, gen.solution);
        } else if (!quality.ok) {
          console.warn('[step-solution] quality-gate FAIL — not cached:', questionHash, quality.reasons.join(','));
        }
        return sendJson(res, 200, gen.solution);
      }

      if (existingAnswer || existingExplanation) {
        return sendJson(res, 200, buildFallbackSteps(existingAnswer, existingExplanation, marks, qType, section, subject));
      }
      return sendJson(res, 200, buildStubStepSolution(question, marks, subject, qType, section));
    } catch (err) {
      console.error('[step-solution]', err);
      if (existingAnswer || existingExplanation) {
        return sendJson(res, 200, buildFallbackSteps(existingAnswer, existingExplanation, marks, qType, section, subject));
      }
      return sendJson(res, 200, buildStubStepSolution(question, marks, subject, qType, section));
    }
  }

  return { handleStepSolution };
}

module.exports = {
  createStepSolutionRoute,
  saveSolutionForce,
  // C&I PR-3 — the shared solution-cache surface (grader hook + admin Gate-2b):
  computeQuestionHash,
  normalizeQuestionForKey,
  getCachedSolution,
  saveSolution,
  deleteSolution,
  validateSolutionQuality,
  generateModelSolution,
  resolveSchemeGenConfig,
  schemeScopeDisabled,
  activeCacheVersion,
  renderSolutionSchemeSteps,
  getOrCreateModelSolution,
  __setPoolForTests,
  __inflightSolutionCount,
};
