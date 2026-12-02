import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import Cc27Chip from "./Cc27Chip";
import Cc27DetailBlock from "./Cc27DetailBlock";
import Cc27Rows from "./Cc27Rows";
import CbqBookRows from "./CbqBookRows";
import { readBoardPassBooks } from "../../services/packs";
import CrashCourse2027Page from "../../pages/CrashCourse2027Page";
import { cc27FileLabel, groupCc27, isCc27FileKey } from "../../config/crashCourse";
import { SEO_PAGE_SPECS, CRASH_COURSE_PATH, SEO_PAGE_TITLE_CAP, SEO_PAGE_DESCRIPTION_CAP } from "../seoPages/seoPages";

afterEach(() => vi.unstubAllEnvs());

describe("CC27-SITE-1 chips and blocks", () => {
  it("a chip renders on every product with its scope, and nothing when VITE_CC27_DISABLED=1", () => {
    for (const [p, scope] of [["ts", "Maths & Science"], ["bundle", "Maths & Science"], ["cbq", "for your subject"], ["subject", "for your subject"], ["chapter", "chapter sheet"]] as const) {
      const { unmount } = render(<Cc27Chip product={p} />);
      expect(screen.getByTestId(`cc27-chip-${p}`).textContent).toContain(`+ Crash Course 2027 · ${scope}`);
      unmount();
    }
    // BP-CBQBOOKS-1: the Board Pass chip also names the CBQ books, still ONE short line (no price).
    const pass = render(<Cc27Chip product="pass" />);
    const chip = screen.getByTestId("cc27-chip-pass").textContent ?? "";
    expect(chip).toContain("+ Crash Course 2027 + CBQ books");
    expect(chip.length).toBeLessThanOrEqual(36);
    expect(chip).not.toMatch(/₹/);
    pass.unmount();
    vi.stubEnv("VITE_CC27_DISABLED", "1");
    const { container } = render(<Cc27Chip product="pass" />);
    expect(container.textContent).toBe("");
  });
  it("the detail block says included free with this purchase, shows no price and no 'AI'", () => {
    render(<Cc27DetailBlock product="pass" />);
    const t = screen.getByTestId("cc27-block-pass").textContent ?? "";
    expect(t).toContain("Bonus: Crash Course 2027");
    expect(t).toContain("Included free with the Board Pass");
    expect(t).not.toMatch(/₹|\bAI\b|answer key|solutions/i);
    expect(t.match(/free/gi)?.length).toBe(1);
  });
});

describe("BP-CBQBOOKS-1 Board Pass CBQ books", () => {
  it("only the Board Pass detail block carries the CBQ books sentence", () => {
    const { unmount } = render(<Cc27DetailBlock product="pass" />);
    expect(screen.getByTestId("cc27-block-pass-cbq-books").textContent).toBe("Also includes the complete CBQ books for Maths and Science (100+ CBQs per chapter).");
    unmount();
    for (const p of ["ts", "cbq", "bundle", "subject", "chapter"] as const) {
      const r = render(<Cc27DetailBlock product={p} />);
      expect(screen.queryByTestId("cc27-block-pass-cbq-books")).toBeNull();
      r.unmount();
    }
  });
  it("rows render only for the subjects the server listed; empty / absent -> nothing", () => {
    const a = render(<CbqBookRows subjects={undefined} />);
    expect(a.container.textContent).toBe("");
    a.unmount();
    const b = render(<CbqBookRows subjects={[]} />);
    expect(b.container.textContent).toBe("");
    b.unmount();
    render(<CbqBookRows subjects={["maths", "science"]} />);
    expect(screen.getByTestId("cbq-book-row-maths").textContent).toContain("Bonus: CBQ complete book \u2014 Maths (PDF)");
    expect(screen.getByTestId("cbq-book-row-science").textContent).toContain("Bonus: CBQ complete book \u2014 Science (PDF)");
  });
  it("readBoardPassBooks keeps only maths / science, de-duplicated, stable order", () => {
    expect(readBoardPassBooks(["science", "junk", "maths", "maths", 3])).toEqual(["maths", "science"]);
    expect(readBoardPassBooks(undefined)).toEqual([]);
    expect(readBoardPassBooks("maths")).toEqual([]);
  });
});

describe("CC27-SITE-1 rows", () => {
  it("rows appear only for keys the server listed; empty / malformed -> nothing", () => {
    const { container, unmount } = render(<Cc27Rows keys={undefined} />);
    expect(container.textContent).toBe("");
    unmount();
    const none = render(<Cc27Rows keys={["junk", "ch:maths-"]} />);
    expect(none.container.textContent).toBe("");
    none.unmount();
    render(<Cc27Rows keys={["book:maths", "ch:maths-triangles", "ch:science-electricity"]} />);
    expect(screen.getByTestId("cc27-row-book:maths")).toBeTruthy();
    expect(screen.getByTestId("cc27-row-ch:maths-triangles")).toBeTruthy();
    expect(screen.queryByTestId("cc27-row-book:science")).toBeNull();
  });
  it("key helpers", () => {
    expect(isCc27FileKey("book:science")).toBe(true);
    expect(isCc27FileKey("book:english")).toBe(false);
    expect(cc27FileLabel("ch:maths-trigonometry-intro")).toBe("Trigonometry intro (PDF)");
    expect(groupCc27(["ch:science-life-processes", "book:maths", "x"])).toEqual({ books: ["book:maths"], maths: [], science: ["ch:science-life-processes"] });
  });
});

describe("CC27-SITE-1 landing", () => {
  it("head strings fit the caps, carry no price, and the page links the samples and the ladder", () => {
    const spec = SEO_PAGE_SPECS[CRASH_COURSE_PATH];
    expect(spec.title.length).toBeLessThanOrEqual(SEO_PAGE_TITLE_CAP);
    expect(spec.description.length).toBeLessThanOrEqual(SEO_PAGE_DESCRIPTION_CAP);
    render(<MemoryRouter><CrashCourse2027Page /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Crash Course 2027");
    expect(screen.getByTestId("cc27-ladder-table")).toBeTruthy();
    expect(screen.getByTestId("cc27-sample-start").getAttribute("href")).toBe("/crash-course/cc27-start-here.pdf");
    expect(screen.getByTestId("cc27-sample-chapter").getAttribute("href")).toBe("/crash-course/cc27-maths-triangles-sample.pdf");
    expect(screen.getByTestId("cc27-sample-science").getAttribute("href")).toBe("/crash-course/cc27-science-electricity-sample.pdf");
    // FREE-DL-1: the free all-chapters keywords PDF, committed under public/ and open to everyone.
    expect(screen.getByTestId("cc27-keywords").getAttribute("href")).toBe("/crash-course/cc27-keywords-all-chapters.pdf");
    expect(existsSync(resolve(process.cwd(), "public/crash-course/cc27-keywords-all-chapters.pdf"))).toBe(true);
    const ladder = screen.getByTestId("cc27-sample-ladder");
    expect(Array.from(ladder.querySelectorAll("a")).map((a) => a.getAttribute("href"))).toEqual(["/board-pass", "/test-series", "/packs", "/cbq-packs"]);
    expect(ladder.textContent).not.toMatch(/₹|Rs\.?\s?\d|\d{3}/);
    expect(screen.getAllByText(/Made by an IITian/).length).toBeGreaterThan(0);
    expect(screen.getByTestId("cc27-buy-bundle").getAttribute("href")).toContain("buy=pack_bundle");
  });
});
