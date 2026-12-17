import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import FreeStudyMaterialClass10Page from "./FreeStudyMaterialClass10Page";
import { FREE_STUDY_PATH, SEO_PAGE_DESCRIPTION_CAP, SEO_PAGE_SPECS, SEO_PAGE_TITLE_CAP } from "../components/seoPages/seoPages";
import { faqItemsForPath } from "../components/seo/faqContent";
import { canonicalPathFor } from "../config/canonicalUrl";
import { sitemapPaths } from "../config/sitemapUrls";

/** FREE-DL-1 (owner, 2 Dec 2026) - the free downloads page. */
const page = () =>
  render(
    <MemoryRouter initialEntries={[FREE_STUDY_PATH]}>
      <FreeStudyMaterialClass10Page />
    </MemoryRouter>,
  );

describe("FREE-DL-1 /free-study-material-class-10", () => {
  it("is advertised, canonical to itself, has an FAQ, and its head fits the caps", () => {
    const spec = SEO_PAGE_SPECS[FREE_STUDY_PATH];
    expect(spec.title.length).toBeLessThanOrEqual(SEO_PAGE_TITLE_CAP);
    expect(spec.description.length).toBeLessThanOrEqual(SEO_PAGE_DESCRIPTION_CAP);
    expect(sitemapPaths()).toContain(FREE_STUDY_PATH);
    expect(canonicalPathFor(FREE_STUDY_PATH)).toBe(FREE_STUDY_PATH);
    expect(faqItemsForPath(FREE_STUDY_PATH)?.length).toBeGreaterThan(2);
  });

  it("every download is a committed file under public/, saved with the download attribute", () => {
    const { container } = page();
    const downloads = [...container.querySelectorAll("a[download]")].map((a) => a.getAttribute("href") as string);
    expect(downloads.length).toBe(8 + 26);
    for (const href of downloads) {
      expect(href.startsWith("/")).toBe(true);
      expect(existsSync(resolve(process.cwd(), "public", href.slice(1))), href).toBe(true);
    }
    for (const id of ["free-dl-formula-maths", "free-dl-formula-physics", "free-dl-syllabus", "free-dl-keywords", "free-dl-rubric"]) expect(screen.getByTestId(id)).toBeTruthy();
  });

  it("FREE-PYQ-2: 26 chapter PYQ files are open; the two whole-subject files go through a free sign-in back to this page", () => {
    page();
    expect(screen.getByTestId("free-pyq-list-maths").querySelectorAll("a[download]").length).toBe(13);
    expect(screen.getByTestId("free-pyq-list-science").querySelectorAll("a[download]").length).toBe(13);
    for (const subject of ["maths", "science"]) {
      const a = screen.getByTestId(`free-pyq-all-${subject}`);
      expect(a.getAttribute("data-state")).toBe("sign-in");
      expect(a.hasAttribute("download")).toBe(false);
      const href = a.getAttribute("href") as string;
      expect(href.startsWith("/login?reason=login&redirect=")).toBe(true);
      expect(decodeURIComponent(href.split("redirect=")[1])).toBe(`${FREE_STUDY_PATH}?pyq=${subject}`);
      expect(existsSync(resolve(process.cwd(), "public", `free/pyq/lazytopper-class-10-${subject}-all-chapters-pyqs.pdf`))).toBe(true);
    }
  });

  it("FREE-CHANNELS-1: names all three channels, what each gives, and links them by our short links", () => {
    page();
    const list = screen.getByTestId("free-channels");
    expect([...list.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(["/whatsapp", "/telegram", "/discord"]);
    expect(list.textContent).toMatch(/formula sheets/);
  });

  it("sells nothing, claims no affiliation, and uses none of the banned words", () => {
    const { container } = page();
    const text = container.textContent || "";
    expect(text).not.toMatch(/₹|Rs\.?\s?\d/);
    expect(text).not.toMatch(/\bAI\b/);
    expect(text.toLowerCase()).not.toContain("answer key");
    expect(text.toLowerCase()).not.toMatch(/guarantee|predicted|leaked/);
    expect(text).toContain("not affiliated with CBSE");
    expect(text).toContain("Answer Checker");
  });
});
