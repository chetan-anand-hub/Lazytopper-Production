// C12-TRENDS-PAGE-1: render guards for the Class 12 Maths Exam Trends view.
// Band membership is an independent transcription of the owner's 11 Dec 2026 ruling (order = unit-scaled marks, desc).

import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import ExamTrendsClass12Maths from "./ExamTrendsClass12Maths";
import { class12MathTopicTrends } from "../data/class12MathTopicTrends";

afterEach(cleanup);

const EXPECTED: Record<string, string[]> = {
  "must-crack": ["Integrals", "Application of Derivatives", "Three Dimensional Geometry", "Continuity and Differentiability"],
  "high-roi": [
    "Probability",
    "Vector Algebra",
    "Differential Equations",
    "Determinants",
    "Application of Integrals",
    "Linear Programming",
    "Relations and Functions",
    "Matrices",
  ],
  "good-to-do": ["Inverse Trigonometric Functions"],
};

const band = (b: string) => document.querySelector<HTMLElement>(`[data-band="${b}"]`)!;
const head = (b: string) => band(b).querySelector<HTMLElement>("button[aria-expanded]")!;
const titles = (b: string) =>
  Array.from(band(b).querySelectorAll(".lt-et-title")).map((n) => n.textContent?.trim() ?? "");

function openAll() {
  for (const b of Object.keys(EXPECTED)) {
    if (head(b).getAttribute("aria-expanded") === "false") fireEvent.click(head(b));
  }
}

describe("ExamTrendsClass12Maths - bands", () => {
  it("renders three bands in order with only Must-crack open", () => {
    render(<ExamTrendsClass12Maths />);
    const order = Array.from(document.querySelectorAll("[data-band]")).map((n) => n.getAttribute("data-band"));
    expect(order).toEqual(["must-crack", "high-roi", "good-to-do"]);
    expect(head("must-crack").getAttribute("aria-expanded")).toBe("true");
    expect(head("high-roi").getAttribute("aria-expanded")).toBe("false");
    expect(head("good-to-do").getAttribute("aria-expanded")).toBe("false");
    expect(titles("high-roi")).toEqual([]);
  });

  it("band membership matches the owner ruling exactly", () => {
    render(<ExamTrendsClass12Maths />);
    openAll();
    for (const [b, names] of Object.entries(EXPECTED)) {
      expect([...titles(b)].sort()).toEqual([...names].sort());
    }
  });

  it("within a band, chapters run from most to fewest marks", () => {
    render(<ExamTrendsClass12Maths />);
    openAll();
    const marks = (b: string) =>
      Array.from(band(b).querySelectorAll(".lt-et-marks")).map((n) => Number(/~([\d.]+)/.exec(n.textContent ?? "")![1]));
    for (const b of Object.keys(EXPECTED)) {
      const m = marks(b);
      expect([...m].sort((a, c) => c - a)).toEqual(m);
    }
  });
});

describe("ExamTrendsClass12Maths - honest copy", () => {
  it("the hero says it rests on the 10-exam analysis (chip), with no separate built-from block; no four-year wording or competency claim", () => {
    const { container } = render(<ExamTrendsClass12Maths />);
    openAll();
    const text = container.textContent ?? "";
    // Owner ruling 11 Dec 2026 (21:01): the "What this is built from" block is gone; the chip carries the 10-year basis.
    expect(container.querySelector(".lt-et-hero .lt-et-cred")?.textContent).toMatch(/10 CBSE board exams, 2016 to 2026/);
    expect(text).not.toMatch(/Based on 10 CBSE board exams/);
    expect(text).not.toMatch(/What this is built from/);
    expect(container.querySelector(".lt-et-basis")).toBeNull();
    expect(text).not.toMatch(/2023 to 2026|Older papers|four exam years|21 real/);
    expect(text).not.toMatch(/competency/i);
  });

  it("never prints an invented percentage as a trend or likelihood", () => {
    const { container } = render(<ExamTrendsClass12Maths />);
    openAll();
    expect(container.textContent).not.toMatch(/likely|chance|probability of/i);
    // C12 parity: the chip is worded and styled as Class 10's ("High" / "Medium", the lt-et-tier chip), never a percentage.
    const chips = [...container.querySelectorAll(".lt-et-card .lt-et-tier")].map((c) => c.textContent);
    expect(chips).toHaveLength(13);
    expect(chips.every((t) => t === "High" || t === "Medium")).toBe(true);
    expect(container.textContent).not.toMatch(/Evidence: |\bLow\b/);
  });

  it("Probability shows the random-variable removal note", () => {
    render(<ExamTrendsClass12Maths />);
    openAll();
    const card = document.querySelector<HTMLElement>('[data-topic-key="c12-math-probability"]')!;
    expect(within(card).getByText(/Random variable, probability distribution and mean left the CBSE syllabus/)).toBeTruthy();
  });

  it("the three former bank-incomplete chapters show no internal bank note (removed, C12 S2 review)", () => {
    render(<ExamTrendsClass12Maths />);
    openAll();
    for (const k of ["inverse-trigonometric-functions", "continuity-and-differentiability", "application-of-integrals"]) {
      const card = document.querySelector<HTMLElement>(`[data-topic-key="c12-math-${k}"]`)!;
      expect(card, k).not.toBeNull();
      expect(card.textContent, k).not.toMatch(/question bank|11 Dec 2026|unplaced/);
    }
  });

  it("Integrals says the slide is gentle; volatile chapters get the swing caution", () => {
    render(<ExamTrendsClass12Maths />);
    openAll();
    const integrals = document.querySelector<HTMLElement>('[data-topic-key="c12-math-integrals"]')!;
    expect(within(integrals).getByText(/Read the slide as gentle, not a rule/)).toBeTruthy();
    const aod = document.querySelector<HTMLElement>('[data-topic-key="c12-math-applications-of-derivatives"]')!;
    expect(within(aod).getByText(/Marks swing a lot from paper to paper/)).toBeTruthy();
    const three = document.querySelector<HTMLElement>('[data-topic-key="c12-math-three-dimensional-geometry"]')!;
    expect(within(three).queryByText(/Marks swing a lot/)).toBeNull();
  });
});

describe("ExamTrendsClass12Maths - structure", () => {
  it("has no actions unless the routing lane supplies them, and renders them when it does", () => {
    const { rerender } = render(<ExamTrendsClass12Maths />);
    expect(document.querySelector(".lt-et-actions")).toBeNull();
    rerender(<ExamTrendsClass12Maths renderActions={(t) => <button type="button">Learn {t.name}</button>} />);
    expect(screen.getByRole("button", { name: "Learn Integrals" })).toBeTruthy();
  });

  it("honest empty state when there is no data", () => {
    render(<ExamTrendsClass12Maths topics={{}} />);
    expect(screen.getByText("No chapter trends to show yet.")).toBeTruthy();
    expect(document.querySelector("[data-band]")).toBeNull();
  });

  it("bars use width classes, not inline style", () => {
    render(<ExamTrendsClass12Maths />);
    const fill = document.querySelector<HTMLElement>(".lt-et-barfill")!;
    expect(fill.getAttribute("style")).toBeNull();
    expect(fill.className).toMatch(/lt-et-w-\d+/);
  });

  it("does not import the Class 12 question bank or any router", () => {
    for (const f of ["ExamTrendsClass12Maths.tsx", "../data/class12MathTopicTrends.ts"]) {
      const src = readFileSync(resolve(__dirname, f), "utf8");
      expect(src).not.toMatch(/questionBanks/);
      expect(src).not.toMatch(/react-router/);
    }
  });

  it("uses every Class 12 chapter exactly once", () => {
    render(<ExamTrendsClass12Maths />);
    openAll();
    expect(document.querySelectorAll("[data-topic-key]").length).toBe(Object.keys(class12MathTopicTrends.topics).length);
  });

});

describe("ExamTrendsClass12Maths - brand look is the Class 10 look", () => {
  it("the copied lt-et stylesheet is byte-identical to ExamTrendsRanked's STYLES block", () => {
    const grab = (file: string, marker: string) => {
      const src = readFileSync(resolve(__dirname, file), "utf8").replace(/\r\n/g, "\n");
      const start = src.indexOf(marker) + marker.length;
      return src.slice(start, src.indexOf("\n`;", start));
    };
    const c10 = grab("ExamTrendsRanked.tsx", "const STYLES = `");
    const c12 = grab("examTrendsClass12.styles.ts", "const EXAM_TRENDS_BASE_STYLES = `");
    expect(c10.length).toBeGreaterThan(5000);
    expect(c12).toBe(c10);
  });

  it("C12 parity: the copied lt-ss (paper switch) stylesheet is byte-identical to subjectSwitch.css", async () => {
    const { SUBJECT_SWITCH_STYLES } = await import("./examTrendsClass12.styles");
    const c10 = readFileSync(resolve(__dirname, "../components/packs/subjectSwitch.css"), "utf8").replace(/\r\n/g, "\n");
    expect(c10.length).toBeGreaterThan(500);
    expect(SUBJECT_SWITCH_STYLES.replace(/\r\n/g, "\n")).toBe(c10);
  });
});

describe("C12 parity · the closed chapter card has the Class 10 structure", () => {
  it("title + chip, one description line, marks bar, Expect, note; the detail lines live in the collapsible", () => {
    render(<ExamTrendsClass12Maths />);
    openAll();
    const card = document.querySelector<HTMLElement>('[data-topic-key="c12-math-integrals"]')!;
    const main = card.querySelector(".lt-et-cardmain")!;
    const outside = [...main.children].filter((el) => !el.matches("details")).map((el) => el.className);
    expect(outside).toEqual(["lt-et-name", "lt-et-blurb", "lt-et-weight", "lt-et-expect", "lt-et-note"]);
    expect(card.querySelector(".lt-et-blurb")!.textContent).toBe(class12MathTopicTrends.topics.integrals.description);
    const details = card.querySelector("details.lt-et-within")!;
    expect(details.textContent).toMatch(/Unit III: Calculus \(35 marks/);
    expect(details.textContent).toMatch(/In the current paper pattern, a paper has on average/);
    expect(details.textContent).toMatch(/Over the 10 exams it averaged/);
    expect(card.querySelector(".lt-et-actions")).toBeNull();
  });
});
