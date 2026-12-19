/**
 * CHIPS-2027-1 - the Class 12 "Asked in" + "Important for 2027" chips: shown for a tagged id, hidden for an untagged one,
 * the reason text present, and Class 10 untouched (no chip, no data load, print source line unchanged).
 */
import { afterEach, describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

import { C12TrendChips } from "./C12TrendChips";
import { PaperClassContext, type C12PaperClass } from "./paperClassContext";
import {
  __setC12TrendRowsForTest,
  askedInLabel,
  c12TrendTagFor,
  isC12TrendLoaded,
  loadC12TrendTags,
  preloadC12TrendTagsFor,
  trendSubjectOf,
} from "../../lib/testSeriesC12/c12TrendTags";
import { WorksheetPrintDoc } from "../worksheet/WorksheetPrintDoc";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";

const ROWS = {
  "C12M-T-1": [["2019", "2023", "Comptt 2024", "SQP 2026-27"], "Same type asked in 2023 · 2025 board papers"],
  "C12M-T-2": [["2024"]],
  "C12M-T-3": [[], "Top-10% sub-topic and in SQP 2025-26"],
} as const;

afterEach(() => {
  __setC12TrendRowsForTest("maths", null);
});

describe("CHIPS-2027-1 · lookup", () => {
  it("maps only Class 12 bank prefixes to a subject; a Class 10 id maps to none", () => {
    expect(trendSubjectOf("C12C-PYQ-2024-1")).toBe("chemistry");
    expect(trendSubjectOf("C12M-PYQ-2024-1")).toBe("maths");
    expect(trendSubjectOf("C12A-PYQ-2024-1")).toBe("applied");
    for (const id of ["MATH-PYQ-2024-1", "SCI-1", "c12m-x", "", null, undefined, 42]) expect(trendSubjectOf(id)).toBeNull();
  });

  it("formats the Asked-in chip exactly, and none for an empty list", () => {
    expect(askedInLabel(["2019", "2023", "Comptt 2024", "SQP 2026-27"])).toBe("Asked in 2019 · 2023 · Comptt 2024 · SQP 2026-27");
    expect(askedInLabel([])).toBe("");
  });

  it("names the row's own paper set where the bank has it (board, else compartment of that year); never invents one", () => {
    const ys = ["2019", "2023", "Comptt 2024", "SQP 2026-27"];
    expect(askedInLabel(ys, { year: "2023", set: "56/1/1" })).toBe("Asked in 2019 · 2023 (Set 56/1/1) · Comptt 2024 · SQP 2026-27");
    expect(askedInLabel(ys, { year: 2024, set: "56/S/1" })).toBe("Asked in 2019 · 2023 · Comptt 2024 (Set 56/S/1) · SQP 2026-27");
    expect(askedInLabel(ys, { year: "2023" })).toBe("Asked in 2019 · 2023 · Comptt 2024 · SQP 2026-27");
    expect(askedInLabel(ys, { year: "2025", set: "56/1/1" })).toBe("Asked in 2019 · 2023 · Comptt 2024 · SQP 2026-27");
  });

  it("a Class 10 id preloads nothing", async () => {
    await preloadC12TrendTagsFor(["MATH-1", "SCI-2"]);
    expect(isC12TrendLoaded("maths")).toBe(false);
  });
});

describe("CHIPS-2027-1 · chips", () => {
  it("shows both chips and the reason for a tagged id", () => {
    __setC12TrendRowsForTest("maths", ROWS);
    const { getByTestId } = render(<C12TrendChips questionId="C12M-T-1" />);
    expect(getByTestId("c12-chip-asked").textContent).toBe("Asked in 2019 · 2023 · Comptt 2024 · SQP 2026-27");
    expect(getByTestId("c12-chip-important").textContent).toBe("Important for 2027");
    expect(getByTestId("c12-chip-important").getAttribute("title")).toBe("Same type asked in 2023 · 2025 board papers");
    expect(getByTestId("c12-chip-important").getAttribute("aria-label")).toContain("Same type asked in 2023 · 2025 board papers");
    expect(getByTestId("c12-chip-reason").textContent).toBe("Same type asked in 2023 · 2025 board papers");
  });

  it("asked-only and important-only rows show only their own chip", () => {
    __setC12TrendRowsForTest("maths", ROWS);
    const a = render(<C12TrendChips questionId="C12M-T-2" />);
    expect(a.queryByTestId("c12-chip-asked")?.textContent).toBe("Asked in 2024");
    expect(a.queryByTestId("c12-chip-important")).toBeNull();
    expect(a.queryByTestId("c12-chip-reason")).toBeNull();
    a.unmount();
    const b = render(<C12TrendChips questionId="C12M-T-3" />);
    expect(b.queryByTestId("c12-chip-asked")).toBeNull();
    expect(b.queryByTestId("c12-chip-important")).not.toBeNull();
  });

  it("hides for an untagged Class 12 id and for every Class 10 id", () => {
    __setC12TrendRowsForTest("maths", ROWS);
    expect(render(<C12TrendChips questionId="C12M-NOT-TAGGED" />).container.innerHTML).toBe("");
    expect(render(<C12TrendChips questionId="MATH-PYQ-2023-1" />).container.innerHTML).toBe("");
    expect(c12TrendTagFor("MATH-PYQ-2023-1")).toBeNull();
  });

  it("loads the real data lazily and shows a chip once it arrives", async () => {
    const data = JSON.parse(readFileSync(resolve(__dirname, "../../lib/testSeriesC12/trendTags/maths.json"), "utf8")) as {
      rows: Record<string, [string[], string?]>;
    };
    const id = Object.keys(data.rows).find((k) => data.rows[k][0].length > 0 && typeof data.rows[k][1] === "string")!;
    expect(id).toBeTruthy();
    const pc = { classLevel: "12" } as C12PaperClass;
    const { findByTestId } = render(
      <PaperClassContext.Provider value={pc}>
        <C12TrendChips questionId={id} />
      </PaperClassContext.Provider>,
    );
    expect((await findByTestId("c12-chip-asked")).textContent).toBe(askedInLabel(data.rows[id][0]));
    expect((await findByTestId("c12-chip-reason")).textContent).toBe(data.rows[id][1]);
  });
});

describe("CHIPS-2027-1 · print paper", () => {
  const ws = (id: string, extra: Record<string, unknown> = {}): PersistedWorksheet =>
    ({
      worksheetId: "w",
      title: "T",
      subject: "Maths",
      grade: "12",
      sectionFilter: "A-E",
      totalMarks: 2,
      createdAt: "2026-12-19T00:00:00.000Z",
      questions: [{ qNumber: 1, id, section: "B", marks: 2, questionText: "Find x.", answer: "1", ...extra }],
    }) as unknown as PersistedWorksheet;

  it("a tagged Class 12 question prints the chips in place of the plain source line", async () => {
    await loadC12TrendTags("maths");
    __setC12TrendRowsForTest("maths", ROWS);
    const { container } = render(<WorksheetPrintDoc ws={ws("C12M-T-1", { pyqYear: 2023, pyqSet: "65/1/1" })} kind="questions" />);
    // review #2171: the row's own set code is kept on print (it was on the old source line)
    expect(container.querySelector("[data-testid=c12-chip-asked]")?.textContent).toBe("Asked in 2019 · 2023 (Set 65/1/1) · Comptt 2024 · SQP 2026-27");
    expect(container.querySelector("[data-testid=c12-chip-reason]")).not.toBeNull();
    expect(container.querySelector(".lt-wsp__src")).toBeNull();
  });

  it("a Class 10 question prints exactly as before: its source line, no chip", () => {
    __setC12TrendRowsForTest("maths", ROWS);
    const { container } = render(<WorksheetPrintDoc ws={ws("MATH-PYQ-2023-1", { pyqYear: 2023 })} kind="questions" />);
    expect(container.querySelector(".lt-wsp__src")?.textContent).toBe("Asked in CBSE Board 2023");
    expect(container.querySelector("[data-testid=c12-trend-chips]")).toBeNull();
  });
});

describe("CHIPS-2027-1 · data integrity", () => {
  it("every subject file holds only its own prefix, and every row has a chip to show", async () => {
    for (const [subject, prefix] of [["chemistry", "C12C-"], ["maths", "C12M-"], ["applied", "C12A-"]] as const) {
      const data = JSON.parse(readFileSync(resolve(__dirname, `../../lib/testSeriesC12/trendTags/${subject}.json`), "utf8")) as {
        rows: Record<string, [string[], string?]>;
      };
      const ids = Object.keys(data.rows);
      expect(ids.length, subject).toBeGreaterThan(100);
      for (const id of ids) {
        expect(id.startsWith(prefix), id).toBe(true);
        const [years, reason] = data.rows[id];
        expect(years.length > 0 || (typeof reason === "string" && reason.length > 0), id).toBe(true);
        if (reason) expect(reason, id).not.toMatch(/C12[CMA]-/);
      }
    }
  });

  it("every tagged id exists in its Class 12 bank on trunk (no orphan tag)", () => {
    const BANKS = resolve(__dirname, "../../data/questionBanks/class12");
    for (const [subject, folder] of [["chemistry", "chemistry"], ["maths", "maths"], ["applied", "applied-maths"]] as const) {
      const bankIds = new Set<string>();
      const walk = (dir: string) => {
        for (const e of readdirSync(dir, { withFileTypes: true })) {
          const p = resolve(dir, e.name);
          if (e.isDirectory()) walk(p);
          else if (e.name.endsWith(".ts") && !e.name.includes(".test.")) {
            for (const m of readFileSync(p, "utf8").matchAll(/(?<![A-Za-z])"?id"?\s*:\s*"(C12[CMA]-[^"]+)"/g)) bankIds.add(m[1]);
          }
        }
      };
      walk(resolve(BANKS, folder));
      const data = JSON.parse(readFileSync(resolve(__dirname, `../../lib/testSeriesC12/trendTags/${subject}.json`), "utf8")) as { rows: Record<string, unknown> };
      const orphans = Object.keys(data.rows).filter((id) => !bankIds.has(id));
      expect(orphans, subject).toEqual([]);
    }
  });

  it("waitFor sanity: the loaded flag is set by a real load", async () => {
    await loadC12TrendTags("applied");
    await waitFor(() => expect(isC12TrendLoaded("applied")).toBe(true));
  });
});
