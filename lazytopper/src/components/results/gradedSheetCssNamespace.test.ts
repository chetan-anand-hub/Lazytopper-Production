// PDF-LIGHT-1 (live finding on trunk 790a9730, 9 Dec 2026): the reopened Answer Checker paper's graded-sheet PDF came out as a
// narrow card. Cause: the Answer Checker's grading-wait panel (GRADE-PROGRESS-1, gradeProgress.css) styled the SAME class name the
// graded sheet's root uses - `.lt-gp { max-width: 520px; padding; border; ... }` at >= 720 px - and its stylesheet is loaded on
// /check-improve. Every graded sheet printed after that page had loaded (the PDF host is 760 px wide) was squeezed to 520 px.
// The panel's classes are now `lt-gprog`. This test keeps the graded sheet's class namespace owned by its ONE stylesheet
// (GRADED_SHEET_CSS in GradedSheetParts.tsx): no other stylesheet or CSS string in src may define a `.lt-gp` rule (nor a `.lt-gsp` rule outside GradeStateParts.tsx).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "..", "..");
/** Each namespace of the graded sheet and the ONE file whose stylesheet defines it. */
const OWNERS: Array<{ ns: string; owner: string; rule: RegExp }> = [
  { ns: "lt-gp", owner: join("components", "results", "GradedSheetParts.tsx"), rule: /\.lt-gp(?:__[\w-]+|--[\w-]+)?(?![\w-])[^{};\n"'()]*\{/ },
  { ns: "lt-gsp", owner: join("components", "results", "GradeStateParts.tsx"), rule: /\.lt-gsp(?:__[\w-]+|--[\w-]+)?(?![\w-])[^{};\n"'()]*\{/ },
];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(css|ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

/** Lines outside a namespace's owner that define a CSS rule in it (`.lt-gp`, `.lt-gp__x`, `.lt-gp--x` ... then `{`). */
function namespaceIntruders(files: Array<{ path: string; text: string }>): string[] {
  const out: string[] = [];
  for (const f of files) {
    f.text.split("\n").forEach((line, i) => {
      for (const o of OWNERS) if (f.path !== o.owner && o.rule.test(line)) out.push(`${f.path.split(sep).join("/")}:${i + 1}: [${o.ns}] ${line.trim()}`);
    });
  }
  return out;
}

describe("graded-sheet CSS namespace (PDF-LIGHT-1 live finding)", () => {
  it("only the owning file defines .lt-gp (GradedSheetParts.tsx) / .lt-gsp (GradeStateParts.tsx) rules", () => {
    const files = walk(SRC).map((p) => ({ path: relative(SRC, p), text: readFileSync(p, "utf8") }));
    expect(files.length).toBeGreaterThan(100); // the walk really read the source tree
    // and each matcher fires on its owner's own rules (a dead matcher would pass anything)
    for (const o of OWNERS) expect(files.some((f) => f.path === o.owner && o.rule.test(f.text)), o.ns).toBe(true);
    expect(namespaceIntruders(files)).toEqual([]);
  });

  it("the matcher catches the exact rule that squeezed the sheet (and leaves querySelector strings alone)", () => {
    const old = "@media (min-width: 720px) { .lt-gp { max-width: 520px; } }\n.lt-gp__note { margin: 8px 0 0; }";
    expect(namespaceIntruders([{ path: "components/grading/gradeProgress.css", text: old }])).toHaveLength(2);
    expect(namespaceIntruders([{ path: "components/grading/gradeProgress.css", text: ".lt-gprog { max-width: 520px; }" }])).toEqual([]);
    expect(namespaceIntruders([{ path: "x.ts", text: 'const SEL = ".lt-gp__hero, .lt-gp__secrow";' }])).toEqual([]);
    expect(namespaceIntruders([{ path: "x.ts", text: 'host.querySelectorAll(".lt-gp__model, .lt-gp__qbox").forEach((box) => {' }])).toEqual([]);
  });
});
