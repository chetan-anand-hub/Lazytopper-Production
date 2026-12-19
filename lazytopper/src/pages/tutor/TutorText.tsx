// src/pages/tutor/TutorText.tsx
//
// TUTOR-MIND-2 (F5) — the tutor bubble's text: MathText (KaTeX) plus `**bold**`.
// The model sometimes writes `**Step 6: ...**` although told not to; the student saw the literal
// asterisks. Bold is rendered as a real <strong> from a pure split of the string — no HTML is ever
// built from the text (React escapes it), so there is nothing to inject. A `**` that sits inside an
// open math span (\( ... \) or \[ ... \]) is left alone, so a product in a formula is never eaten.
// Pipe tables are not rendered: the prompt forbids them.
// TUTOR-BULLETS-1 — likewise a line that starts with a markdown bullet (`* ` or `- `) shows as `• `,
// so the student never sees a stray asterisk. Only at the start of a line, never inside a math span.

import React, { useMemo } from "react";
import katex from "katex";
import { MathText } from "../../components/question/MathText";

export interface TextPart {
  text: string;
  bold: boolean;
}

const BOLD = /\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*/g;

/** Is the position `at` inside an unclosed \( or \[ math span of `text`?
 *  TUTOR-FIX-1219 ([FU-TUTOR-INSIDEMATH-LINEBREAK]): a LaTeX line break `\\` (as in `\\[2pt]`) is one token, never the
 *  start of a `\[` delimiter — counting it as one left every later bullet and bold in the reply raw. */
export function insideMath(text: string, at: number): boolean {
  const head = text.slice(0, at);
  let open = 0;
  let openDisplay = 0;
  for (const m of head.matchAll(/\\\\|\\[()[\]]/g)) {
    const tok = m[0];
    if (tok === "\\(") open += 1;
    else if (tok === "\\)") open -= 1;
    else if (tok === "\\[") openDisplay += 1;
    else if (tok === "\\]") openDisplay -= 1;
  }
  return open > 0 || openDisplay > 0;
}

const LINE_BULLET = /^([ \t]*)[*-][ \t]+(?=\S)/gm;

/** `* point` / `- point` at the start of a line becomes `• point`. Pure; math spans are left alone. */
export function tidyBullets(text: string): string {
  return text.replace(LINE_BULLET, (m: string, indent: string, at: number) =>
    insideMath(text, at) ? m : `${indent}\u2022 `,
  );
}

/** Split `text` into plain and bold parts. Pure; concatenating the parts' text (with `**` restored) gives the input. */
export function splitBold(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const m of text.matchAll(BOLD)) {
    const at = m.index ?? 0;
    if (insideMath(text, at)) continue;
    if (at > last) parts.push({ text: text.slice(last, at), bold: false });
    parts.push({ text: m[1], bold: true });
    last = at + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), bold: false });
  return parts.length ? parts : [{ text, bold: false }];
}

// TUTOR-FIX-1219 (item 2) — `*weaker*` showed with its asterisks. One star on each side of a word run, outside maths, is
// emphasis. Never: a `**` (bold is split first), a line bullet (tidyBullets turns `* ` into `• ` first), a product
// (`2*3*4`, `a * b`: the star must touch a word on the inside and must NOT touch a word, digit or backslash outside).
const ITALIC = /(?<![*\w\\)\]])\*(?![\s*(\[])([^*\n]+?)(?<![\s*\\)\]])\*(?![*\w(\[])/g;

export interface ItalicPart {
  text: string;
  italic: boolean;
}

/** Split plain (non-bold) text into plain and italic parts. Pure; a star inside an open math span is left alone. */
export function splitItalic(text: string): ItalicPart[] {
  const parts: ItalicPart[] = [];
  let last = 0;
  for (const m of text.matchAll(ITALIC)) {
    const at = m.index ?? 0;
    if (insideMath(text, at)) continue;
    if (at > last) parts.push({ text: text.slice(last, at), italic: false });
    parts.push({ text: m[1], italic: true });
    last = at + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), italic: false });
  return parts.length ? parts : [{ text, italic: false }];
}

// TUTOR-FIX-1219 (item 3) — the model put a whole sentence in a displayed formula:
// `\[ \text{Let AB be the tower of height } 50 \text{ m, and C be the point on the ground at a distance } x ... \]`.
// KaTeX drew it as one unbreakable line that ran off the bubble with a sideways scrollbar. A formula whose \text{}
// holds a sentence (SIX words or more) is prose: it is rewritten as ordinary text, with any real maths between the
// \text{} groups kept as small inline formulas \( ... \), so it wraps like the rest of the reply. A short label
// (`\text{ cm}`, `\text{area of } \triangle ABC`) is untouched. Display only: the stored message is unchanged.
const TEXT_GROUP = /\\(?:text|mathrm|textrm)\{([^{}]*)\}/g;
const PROSE_WORDS = 6;

function proseOfFormula(latex: string): string | null {
  const words = [...latex.matchAll(TEXT_GROUP)].map((m) => m[1]).join(" ").trim().split(/\s+/).filter(Boolean);
  if (words.length < PROSE_WORDS) return null;
  // Review of #2167: only a SENTENCE is prose. Every \text{} must sit at the top level (never inside \frac / \sqrt
  // arguments), and outside the \text{} groups there may be only plain numbers, single letters and punctuation — no
  // ^, _, =, operators or commands (tan 30° = \frac{\text{height}}{...}, "56 \text{ cm}^2" and "= \text{RHS}" stay maths).
  for (const m of latex.matchAll(TEXT_GROUP)) {
    const head = latex.slice(0, m.index ?? 0);
    if ((head.match(/\{/g) ?? []).length !== (head.match(/\}/g) ?? []).length) return null;
  }
  const rest = latex.replace(TEXT_GROUP, " ").replace(/\\[,;:! ]|\\q?quad\b|~/g, " ");
  if (!/^[\sA-Za-z0-9.,;:'()]*$/.test(rest)) return null;
  let out = "";
  let last = 0;
  const addMath = (chunk: string) => {
    const parts = chunk.split(/\\\\(?:\[[^\]]*\])?/);
    parts.forEach((p, i) => {
      if (i > 0) out += "\n";
      const m = p.replace(/\\[,;:! ]|\\q?quad\b|~/g, " ").replace(/^[\s&]+|[\s&]+$/g, "");
      if (m) out += /^[.,;:!?]+$/.test(m) ? m : `\\(${m}\\)`;
    });
  };
  for (const m of latex.matchAll(TEXT_GROUP)) {
    const at = m.index ?? 0;
    addMath(latex.slice(last, at));
    if (out && !/\s$/.test(out) && !/^\s/.test(m[1]) && last !== at) out += " ";
    out += m[1];
    last = at + m[0].length;
  }
  const tail = latex.slice(last);
  if (tail.trim()) {
    if (out && !/\s$/.test(out)) out += " ";
    addMath(tail);
  }
  return out.replace(/[ \t]{2,}/g, " ").trim();
}

/** Rewrite a \[ ... \] or \( ... \) formula that holds a sentence as wrapping text. Pure; anything else is unchanged. */
export function unwrapProseMath(text: string): string {
  if (!/\\(?:text|mathrm|textrm)\{/.test(text)) return text;
  let out = "";
  let i = 0;
  let copied = 0;
  while (i < text.length) {
    if (text[i] !== "\\") {
      i += 1;
      continue;
    }
    const kind = text[i + 1];
    if (kind !== "[" && kind !== "(") {
      i += 2; // any other escape, "\\" included: "\\[2pt]" is not a delimiter
      continue;
    }
    const closeTok = kind === "[" ? "\\]" : "\\)";
    let j = i + 2;
    let close = -1;
    while (j < text.length) {
      if (text[j] === "\\") {
        if (text.startsWith(closeTok, j)) {
          close = j;
          break;
        }
        j += 2;
        continue;
      }
      j += 1;
    }
    if (close === -1) break;
    const prose = proseOfFormula(text.slice(i + 2, close));
    if (prose !== null) {
      out += text.slice(copied, i) + prose;
      copied = close + 2;
    }
    i = close + 2;
  }
  return copied === 0 ? text : out + text.slice(copied);
}

/** TUTOR-MATH-NEST-1 - the model sometimes wraps one formula twice: `\(\[x\]\)`, `\[\(x\)\]`, `$\[x\]$`, `\[$x$\]`. KaTeX
 *  cannot read delimiters inside a formula, so the student saw raw red code (live, 16 Dec 2026). Only the OUTERMOST pair
 *  is kept, and dollars touching it are dropped. Unbalanced delimiters leave the text exactly as written. */
export function unnestMath(text: string): string {
  if (!text.includes("\\(") && !text.includes("\\[")) return text;
  // Math inside \text{...} is valid nesting (KaTeX reads it): leave such a reply as written.
  if (/\\text\{[^{}]{0,200}\\[([]/.test(text)) return text;
  let out = "";
  let last = 0;
  let depth = 0;
  let outer = "";
  for (const m of text.matchAll(/\\\\|\\[()[\]]/g)) {
    const tok = m[0];
    if (tok === "\\\\") continue; // a LaTeX line break ("\\[2pt]" is not a delimiter)
    const opens = tok === "\\(" || tok === "\\[";
    if (!opens && depth === 0) return text;
    if (opens) depth += 1;
    const keep = depth === 1;
    if (keep && opens) outer = tok;
    if (keep && !opens && tok !== (outer === "\\(" ? "\\)" : "\\]")) return text;
    if (!opens) depth -= 1;
    out += text.slice(last, m.index) + (keep ? tok : "");
    last = m.index + tok.length;
  }
  if (depth !== 0) return text;
  return (out + text.slice(last))
    .replace(/\\([([]) ?\${1,2}([^$\n]{1,400})\${1,2} ?\\([)\]])/g, "\\$1$2\\$3")
    .replace(/(?<![^\s(:])\${1,2} ?(\\\([^$\n]{1,400}\\\)|\\\[[^$\n]{1,400}\\\]) ?\${1,2}(?![A-Za-z0-9\\])/g, "$1");
}

/** Does KaTeX draw this as a displayed block? A formula it cannot read shows as inline red text, so its newlines must stay. */
function drawsAsBlock(latex: string): boolean {
  if (!latex.trim()) return false;
  try {
    katex.renderToString(latex, { displayMode: true, throwOnError: true, output: "html", trust: false, strict: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/** TUTOR-FORMULA-BREAKS-1 (owner, 17 Dec 2026) - a displayed formula \[ ... \] is its own block with its own spacing, and the
 *  bubble keeps newlines (pre-wrap), so the newline the model writes after it showed as an extra empty line. Newlines touching a
 *  displayed formula that really draws are dropped; every other newline stays. Display only: the stored message is untouched. */
export function tidyFormulaBreaks(text: string): string {
  if (!text.includes("\\[")) return text;
  let out = "";
  let i = 0;
  let afterBlock = false;
  const addGap = (gap: string, beforeBlock: boolean): void => {
    let g = gap;
    if (afterBlock) {
      const lead = /^\s*/.exec(g)?.[0] ?? "";
      const nl = lead.lastIndexOf("\n");
      if (nl !== -1) g = g.slice(nl + 1);
    }
    if (beforeBlock) {
      const body = g.trimEnd();
      if (g.indexOf("\n", body.length) !== -1) g = body;
    }
    out += g;
  };
  let gapStart = 0;
  while (i < text.length) {
    if (text[i] !== "\\") {
      i += 1;
      continue;
    }
    if (text[i + 1] !== "[") {
      i += 2; // any other escape, "\\" included: "\\[2pt]" is not a delimiter
      continue;
    }
    const close = text.indexOf("\\]", i + 2);
    if (close === -1) break;
    if (!drawsAsBlock(text.slice(i + 2, close))) {
      i = close + 2;
      continue;
    }
    addGap(text.slice(gapStart, i), true);
    out += text.slice(i, close + 2);
    afterBlock = true;
    i = close + 2;
    gapStart = i;
  }
  addGap(text.slice(gapStart), false);
  return out;
}

export function TutorText({ text: raw }: { text: string }): React.ReactElement {
  const parts = useMemo(
    () =>
      splitBold(tidyBullets(unwrapProseMath(unnestMath(String(raw ?? ""))))).map((p) =>
        p.bold ? p : { ...p, text: tidyFormulaBreaks(p.text) },
      ),
    [raw],
  );
  const plain = (text: string, key: number) => {
    const it = splitItalic(text);
    if (it.length === 1 && !it[0].italic) return <MathText key={key} text={text} />;
    return (
      <React.Fragment key={key}>
        {it.map((q, j) => (q.italic ? <em key={j}><MathText text={q.text} /></em> : <MathText key={j} text={q.text} />))}
      </React.Fragment>
    );
  };
  if (parts.length === 1 && !parts[0].bold) return plain(parts[0].text, 0);
  return (
    <>
      {parts.map((p, i) =>
        p.bold ? (
          <strong key={i}>
            <MathText text={p.text} />
          </strong>
        ) : (
          plain(p.text, i)
        ),
      )}
    </>
  );
}
