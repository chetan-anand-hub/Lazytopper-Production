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

/** Is the position `at` inside an unclosed \( or \[ math span of `text`? */
function insideMath(text: string, at: number): boolean {
  const head = text.slice(0, at);
  const open = (head.match(/\\\(/g) ?? []).length - (head.match(/\\\)/g) ?? []).length;
  const openDisplay = (head.match(/\\\[/g) ?? []).length - (head.match(/\\\]/g) ?? []).length;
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
    () => splitBold(tidyBullets(unnestMath(String(raw ?? "")))).map((p) => (p.bold ? p : { ...p, text: tidyFormulaBreaks(p.text) })),
    [raw],
  );
  if (parts.length === 1 && !parts[0].bold) return <MathText text={parts[0].text} />;
  return (
    <>
      {parts.map((p, i) =>
        p.bold ? (
          <strong key={i}>
            <MathText text={p.text} />
          </strong>
        ) : (
          <MathText key={i} text={p.text} />
        ),
      )}
    </>
  );
}
