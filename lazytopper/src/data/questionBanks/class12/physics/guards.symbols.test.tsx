// PHYS-SYMBOLS-1 (20 Dec 2026): physics symbols stay intact in every Class 12 Physics row (question, options, steps, answer, notes,
// figure description). Rules: scripts/c12phys/symbols.mjs, the SAME function the generator runs (rowsToTs.mjs normaliseRow) and the
// one-shot fixSymbols.mjs ran over the bank, so this guard and the fixer cannot disagree.
//   1. every row is a fixed point of the fixer (nothing left to repair: micro sign, ASCII-digit subscripts, "ohm", "theta", hyphen /
//      en dash used as a minus, "x" as a times sign, flat X_L / V_C, LaTeX braces, subscripts MathText would print as "X_L");
//   2. no mojibake, replacement character, control character or glyph that no PDF face carries;
//   3. rendered through the real <MathText>, no literal "_x" / "\cmd" is left on screen (the ")^(3/2)" plain-text exponent is the one
//      accepted residue: it has no promoted form and reads as written);
//   4. self-tests: each rule bites on a dirty sample.
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { MathText, loadKatex } from "../../../../components/question/MathText";
import { class12PhysicsBank } from "./index";
import { fixPhysicsRowText, fixRowSymbols, RARE_GLYPHS, TEXT_FIELDS, LIST_FIELDS } from "../../../../../scripts/c12phys/symbols.mjs";

await loadKatex();

type Field = [id: string, field: string, text: string];
const fieldsOf = (r: Record<string, unknown>): Field[] => {
  const out: Field[] = [];
  for (const k of TEXT_FIELDS as string[]) if (typeof r[k] === "string") out.push([String(r.id), k, r[k] as string]);
  for (const k of LIST_FIELDS as string[]) if (Array.isArray(r[k])) (r[k] as unknown[]).forEach((x, i) => typeof x === "string" && out.push([String(r.id), `${k}[${i}]`, x]));
  return out;
};
const ALL = (class12PhysicsBank as unknown as Record<string, unknown>[]).flatMap(fieldsOf);

// escapes only: the repo mojibake checker must not see mojibake sequences in this file
const MOJIBAKE = /\u00c3|\u00c2|\u00e2\u20ac|\u00d0|\u00ef\u00bf\u00bd|\u00e2\u201a|\u00e2\u2020|\u00e2\u02c6|\\u00[0-9a-f]{2}/;
// eslint-disable-next-line no-control-regex
const BAD_CHAR = /[\ufffd\u25a1\u200b\u00ad\ufeff\u00b5\u2126\u212b\x00-\x08\x0b\x0c\x0e-\x1f]/;

describe("Class 12 Physics symbols (PHYS-SYMBOLS-1)", () => {
  it("the bank has rows to check", () => expect(ALL.length).toBeGreaterThan(10000));

  it("every row is a fixed point of the symbol fixer", () => {
    const bad = (class12PhysicsBank as unknown as Record<string, unknown>[]).filter((r) => JSON.stringify(fixRowSymbols(r)) !== JSON.stringify(r)).map((r) => r.id);
    expect(bad.slice(0, 20)).toEqual([]);
  });

  it("no mojibake, replacement character, control character, micro sign or glyph missing from every PDF face", () => {
    const rare = new RegExp(`[${RARE_GLYPHS}]`);
    const hits = ALL.filter(([, , t]) => MOJIBAKE.test(t) || BAD_CHAR.test(t) || rare.test(t)).map(([id, f]) => `${id} ${f}`);
    expect(hits.slice(0, 20)).toEqual([]);
  });

  it("no subscript word is split across a maths span (I_r followed by a stray Unicode subscript)", () => {
    const split = /_\{[a-z]\}\\\)[\u2090-\u209c\u1d62-\u1d65\u2c7c]/;
    expect(split.test("\\(I_{r}\\)\u2098\u209b")).toBe(true);
    expect(ALL.filter(([, , t]) => split.test(t)).map(([id, f]) => `${id} ${f}`)).toEqual([]);
  });

  it("renders no literal subscript shorthand or LaTeX source on screen", () => {
    const bad: string[] = [];
    for (const [id, f, t] of ALL) {
      if (!/_|\\\(|\\[a-z]|\^\{/.test(t)) continue;
      const { container, unmount } = render(<MathText text={t} />);
      const clone = container.cloneNode(true) as HTMLElement;
      clone.querySelectorAll(".katex").forEach((e) => e.remove());
      const plain = (clone.textContent ?? "").replace(/[)\]]\^\(/g, "");
      if (/[A-Za-zα-ωΑ-Ωℓ′]_[\w{]|\\[a-zA-Z]+|\^\{|\^\(/.test(plain.replace(/(\S)\^\(/g, (m, c) => (/[A-Za-z0-9]/.test(c) ? m : "")))) bad.push(`${id} ${f}: ${plain.slice(0, 80)}`);
      unmount();
    }
    // a base with a plain-text "^(" exponent (")^(3/2)") is the accepted residue; anything else is a defect
    expect(bad.filter((b) => !/\^\(/.test(b)).slice(0, 20)).toEqual([]);
  }, 120000);

  describe("self-tests: each rule bites", () => {
    const cases: [string, string][] = [
      ["1 µF", "1 μF"],
      ["μ0 and V0 and I1R2", "μ₀ and V₀ and I₁R₂"],
      ["50 ohm and 3 ohms", "50 Ω and 3 Ω"],
      ["the slope theta", "the slope θ"],
      ["1.01 x 10⁻¹⁰ m", "1.01 × 10⁻¹⁰ m"],
      ["E = -27.2 eV", "E = −27.2 eV"],
      ["E = –p/2 and (2 – 1.996)", "E = −p/2 and (2 − 1.996)"],
      ["range 0–5 s and I–V curve", "range 0–5 s and I–V curve"],
      ["n = 4", "n = 4"],
      ["a meter of range (0 – 1 A) and (10 – 2) = 8", "a meter of range (0 – 1 A) and (10 − 2) = 8"],
      ["– 8 V", "− 8 V"],
      ["R_equivalent and E_nc", "\\(R_{\\mathrm{equivalent}}\\) and E_nc"],
      ["lies in Q1 and Q2 = 5", "lies in Q1 and Q₂ = 5"],
      ["XL = 400", "\\(X_{L}\\) = 400"],
      ["δ_m and λ_p", "\\(δ_{m}\\) and \\(λ_{p}\\)"],
      ["the nᵗʰ orbit", "the nth orbit"],
      ["Iᵣₘₛ = 2 A", "\\(I_{\\mathrm{rms}}\\) = 2 A"],
      ["Pᵢₙ and rᵢⱼ", "\\(P_{\\mathrm{in}}\\) and \\(r_{\\mathrm{ij}}\\)"],
      ["σ4πR² and Σ1/R", "σ4πR² and Σ1/R"],
    ];
    for (const [dirty, clean] of cases) it(JSON.stringify(dirty), () => expect(fixPhysicsRowText(dirty)).toBe(clean));
    it("is idempotent and leaves existing maths spans alone", () => {
      const s = "\\(X_{L}\\) and μ0 and 10 ohm";
      const once = fixPhysicsRowText(s);
      expect(fixPhysicsRowText(once)).toBe(once);
      expect(once.startsWith("\\(X_{L}\\)")).toBe(true);
    });
  });
});
