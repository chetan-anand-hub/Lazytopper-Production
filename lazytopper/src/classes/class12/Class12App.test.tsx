import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import Class12App from "./Class12App";
import { CLASS12_ROBOTS } from "./Class12Page";
import { C12_SEO_HEADS } from "./class12Seo";
import { setMatchMediaMatches } from "../../test/setup";

function LocationProbe() {
  const loc = useLocation();
  return <p data-testid="loc">{loc.pathname}</p>;
}

function renderAt(url: string) {
  setMatchMediaMatches(true); // desktop: App's DesktopShell owns the chrome, the page renders its body only
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
        <Route path="*" element={<p data-testid="outside">outside</p>} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.head.querySelectorAll('meta[name="robots"]').forEach((m) => m.remove());
});

describe("C12 S1 · /class-12 subject picker", () => {
  it("lists PCMB as Class 10 Start-here tiles: Maths open, the other three coming soon", () => {
    renderAt("/class-12");
    const grid = screen.getByTestId("c12-subject-grid");
    const tiles = [...grid.querySelectorAll("a.lt-home-card[data-subject]")];
    expect(tiles.map((c) => [c.getAttribute("data-subject"), c.getAttribute("data-status"), c.getAttribute("href"), c.querySelector(".lt-go")?.textContent])).toEqual([
      ["maths", "live", "/class-12/maths", "Open →"],
      ["physics", "coming-soon", "/class-12/physics", "Coming soon"],
      ["chemistry", "coming-soon", "/class-12/chemistry", "Coming soon"],
      ["biology", "coming-soon", "/class-12/biology", "Coming soon"],
    ]);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Class 12");
  });

  it("shows no price, no trial and no rupee figure", () => {
    const { container } = renderAt("/class-12");
    expect(container.textContent).not.toMatch(/₹|rs\.?\s*\d|price|trial|buy|pay/i);
  });

  it("draws no chrome of its own (the shared DesktopShell does)", () => {
    const { container } = renderAt("/class-12");
    expect(container.querySelector("header nav, aside")).toBeNull();
    expect(container.querySelector(".lt-et")).not.toBeNull();
  });
});

describe("C12 S1 · subject pages", () => {
  for (const subject of ["physics", "chemistry", "biology"]) {
    it(`/class-12/${subject} is a visible, honest coming-soon page`, () => {
      const { container } = renderAt(`/class-12/${subject}`);
      const page = screen.getByTestId("c12-coming-soon");
      expect(page.getAttribute("data-subject")).toBe(subject);
      expect(page.textContent).toMatch(/coming soon/i);
      expect(container.textContent).not.toMatch(/₹|price|trial/i);
    });
  }

  it("/class-12/maths asks which paper (Standard 041 / Applied 241), with nothing preselected the first time", () => {
    renderAt("/class-12/maths");
    expect(screen.getByTestId("c12-paper-chooser").getAttribute("data-subject")).toBe("maths");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Which Maths paper do you take?");
    const radios = [...screen.getByTestId("c12-paper-switch").querySelectorAll("input[type=radio]")] as HTMLInputElement[];
    expect(radios.map((r) => [r.value, r.checked])).toEqual([
      ["standard", false],
      ["applied", false],
    ]);
    expect(screen.queryByTestId("c12-paper-continue")).toBeNull();
  });

  it("choosing a paper remembers it and opens that paper; next time it is preselected with Continue", () => {
    const first = renderAt("/class-12/maths");
    fireEvent.click(screen.getByTestId("c12-paper-applied"));
    expect(screen.getByTestId("loc").textContent).toBe("/class-12/maths/applied");
    expect(localStorage.getItem("lt.c12.mathsPaper")).toBe("applied");
    first.unmount();
    renderAt("/class-12/maths");
    expect((screen.getByTestId("c12-paper-applied") as HTMLInputElement).checked).toBe(true);
    expect(screen.getByTestId("c12-paper-continue").getAttribute("href")).toBe("/class-12/maths/applied");
  });

  it("the chooser never implies one pass covers both papers, and shows no price", () => {
    const { container } = renderAt("/class-12/maths");
    expect(container.textContent).toMatch(/each has its own course/);
    expect(container.textContent).not.toMatch(/₹|price|both papers|one pass|trial/i);
  });

  it("/class-12/maths/standard is the Standard paper's home, with the paper switch", () => {
    renderAt("/class-12/maths/standard");
    expect(screen.getByTestId("c12-paper-home").getAttribute("data-paper")).toBe("standard");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Class 12 Standard Mathematics");
    fireEvent.click(screen.getByTestId("c12-paper-applied"));
    expect(screen.getByTestId("loc").textContent).toBe("/class-12/maths/applied");
  });

  it("the Class 10 segmented toggle lists all four subjects and marks the current one", () => {
    renderAt("/class-12/chemistry");
    const seg = screen.getByTestId("c12-subject-switcher").querySelector(".lt-et-seg")!;
    const buttons = [...seg.querySelectorAll("button")];
    expect(buttons.map((b) => b.getAttribute("data-subject"))).toEqual(["maths", "physics", "chemistry", "biology"]);
    expect(buttons.find((b) => b.getAttribute("aria-pressed") === "true")?.getAttribute("data-subject")).toBe("chemistry");
    fireEvent.click(buttons[0]);
    expect(screen.getByTestId("loc").textContent).toBe("/class-12/maths");
  });
});

describe("C12 S1 · unknown addresses fall back inside Class 12", () => {
  it.each([
    ["/class-12/english", "/class-12"],
    ["/class-12/Maths", "/class-12"],
    ["/class-12/maths/not-a-surface", "/class-12/maths"],
    ["/class-12/physics/exam-trends", "/class-12/physics"],
    ["/class-12/maths/exam-trends", "/class-12/maths/standard/exam-trends"],
    ["/class-12/maths/bogus", "/class-12/maths"],
    ["/class-12/maths/bogus/exam-trends", "/class-12/maths"],
    ["/class-12/physics/standard", "/class-12/physics"],
    ["/class-12/biology/exam-trends", "/class-12/biology"],
    ["/class-12/english/exam-trends", "/class-12"],
  ])("%s -> %s", (from, to) => {
    renderAt(from);
    expect(screen.getByTestId("loc").textContent).toBe(to);
  });
});

describe("C12 S1 · head tags", () => {
  it("writes robots noindex,follow and restores the previous value on leaving", () => {
    const meta = document.createElement("meta");
    meta.setAttribute("name", "robots");
    meta.setAttribute("content", "index, follow");
    document.head.appendChild(meta);
    const view = renderAt("/class-12/maths/standard");
    expect(document.head.querySelectorAll('meta[name="robots"]').length).toBe(1);
    expect(meta.getAttribute("content")).toBe(CLASS12_ROBOTS);
    expect(document.title).toBe("Class 12 Standard Mathematics | LazyTopper");
    view.unmount();
    expect(meta.getAttribute("content")).toBe("index, follow");
  });

  it("a robots tag that had NO content attribute gets none back on leaving (not a left-over noindex)", () => {
    const meta = document.createElement("meta");
    meta.setAttribute("name", "robots");
    document.head.appendChild(meta);
    const view = renderAt("/class-12");
    expect(meta.getAttribute("content")).toBe(CLASS12_ROBOTS);
    view.unmount();
    expect(meta.hasAttribute("content")).toBe(false);
    expect(document.head.querySelectorAll('meta[name="robots"]').length).toBe(1);
  });

  it("creates the robots tag when the head has none, and removes it on leaving", () => {
    const view = renderAt("/class-12");
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, follow");
    view.unmount();
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });
});

describe("C12 S2 · Maths Exam Trends per paper", () => {
  it("Standard (041): the merged Class 12 Maths Exam Trends view, with the paper switch inside it", async () => {
    renderAt("/class-12/maths/standard/exam-trends");
    const wrap = screen.getByTestId("c12-exam-trends");
    expect(wrap.getAttribute("data-paper")).toBe("standard");
    expect(await screen.findByText(/Every chapter ranked into three priority bands/)).toBeTruthy();
    const view = wrap.querySelector('[data-exam-trends="class12-maths"]')!;
    expect(view.querySelectorAll("[data-band]").length).toBeGreaterThan(0);
    // review #2171: one Exam Trends subject (Chemistry off) draws no switcher; the paper switch stays
    expect(view.querySelector('[data-testid="c12-subject-switcher"]')).toBeNull();
    expect((view.querySelector('[data-testid="c12-paper-standard"]') as HTMLInputElement).checked).toBe(true);
    expect(document.title).toBe("Class 12 Standard Mathematics Exam Trends | LazyTopper");
  });

  it("C12-AMATH-TRENDS-1 · Applied (241): its own bands and evidence chip, no coming-soon", async () => {
    renderAt("/class-12/maths/applied/exam-trends");
    expect(await screen.findByText(/4 full CBSE board papers, 2023 to 2026/)).toBeTruthy();
    const view = document.querySelector('[data-exam-trends="class12-applied-maths"]')!;
    expect(view.querySelectorAll("[data-band]").length).toBe(3);
    expect(view.querySelector('[data-topic-key="c12-amath-linear-programming"]')?.textContent).toMatch(/~8 marks/);
    expect((view.querySelector('[data-testid="c12-paper-applied"]') as HTMLInputElement).checked).toBe(true);
    expect(document.body.textContent).not.toMatch(/coming soon|on its way/i);
  });

  it("the paper switch on Exam Trends keeps Exam Trends", async () => {
    renderAt("/class-12/maths/standard/exam-trends");
    await screen.findByTestId("c12-paper-applied");
    fireEvent.click(screen.getByTestId("c12-paper-applied"));
    expect(screen.getByTestId("loc").textContent).toBe("/class-12/maths/applied/exam-trends");
  });

  it("each paper home links to its own Exam Trends", () => {
    for (const p of ["standard", "applied"]) {
      const v = renderAt(`/class-12/maths/${p}`);
      expect(document.querySelector('a[data-surface="exam-trends"]')?.getAttribute("href")).toBe(`/class-12/maths/${p}/exam-trends`);
      v.unmount();
    }
  });

  // CHIPS-2027-1 (owner ruling 19 Dec 2026, 12:03): the Exam Trends switcher lists only subjects whose Exam Trends is served.
  it("Chemistry off: Maths is the only Exam Trends subject, so no switcher is drawn (no lone button)", async () => {
    renderAt("/class-12/maths/standard/exam-trends");
    await screen.findByText(/Every chapter ranked/);
    expect(screen.queryByTestId("c12-subject-switcher")).toBeNull();
    expect(screen.getByTestId("c12-paper-switch")).toBeTruthy(); // the paper switch stays
  });

  it("with Chemistry on, the switcher is Maths | Chemistry, each to its own Exam Trends URL", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    renderAt("/class-12/maths/standard/exam-trends");
    const seg = (await screen.findByTestId("c12-subject-switcher")).querySelector(".lt-et-seg")!;
    expect([...seg.querySelectorAll("button")].map((b) => [b.textContent, b.getAttribute("data-to"), b.getAttribute("aria-pressed")])).toEqual([
      ["Maths", "/class-12/maths/standard/exam-trends", "true"],
      ["Chemistry", "/class-12/chemistry/exam-trends", "false"],
    ]);
    vi.unstubAllEnvs();
  });

  it("no link leaves Class 12 from Exam Trends (no per-chapter actions yet)", async () => {
    renderAt("/class-12/maths/standard/exam-trends");
    await screen.findByText(/Every chapter ranked/);
    const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "");
    expect(hrefs.filter((h) => !h.startsWith("/class-12"))).toEqual([]);
  });

  it("the Class 12 pages never import a Class 12 question bank, grading, payment or Firestore module", () => {
    for (const f of ["Class12App.tsx", "Class12Page.tsx", "Class12SubjectPicker.tsx", "Class12SubjectHome.tsx", "Class12ExamTrends.tsx", "trendsPages.ts", "paperPref.ts", "../registry.ts"]) {
      const src = readFileSync(resolve(__dirname, f), "utf8");
      expect(src, f).not.toMatch(/questionBanks|firebase|firestore|razorpay|grade(Structured|Service)|checkSolution|subscription/i);
    }
  });
});

describe("C12-SEO-1 · indexable at launch (VITE_TS_C12_ENABLED=1)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    document.head.querySelectorAll('link[rel="canonical"], meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]').forEach((m) => m.remove());
  });

  it("flag on: a listed page is index,follow with its own canonical, description and og tags; leaving restores the head", () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    const canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", "https://www.lazytopper.com/");
    document.head.appendChild(canonical);
    const view = renderAt("/class-12/maths");
    const head = C12_SEO_HEADS["/class-12/maths"];
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("index, follow");
    expect(canonical.getAttribute("href")).toBe("https://www.lazytopper.com/class-12/maths");
    expect(document.head.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe("https://www.lazytopper.com/class-12/maths");
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(head.description);
    expect(document.head.querySelector('meta[property="og:title"]')?.getAttribute("content")).toBe(head.title);
    expect(document.title).toBe(head.title);
    view.unmount();
    expect(canonical.getAttribute("href")).toBe("https://www.lazytopper.com/");
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it("flag on: a page not in the list (a paper's home) stays noindex and keeps its own title", () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/maths/standard");
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe(CLASS12_ROBOTS);
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.title).toBe("Class 12 Standard Mathematics | LazyTopper");
  });

  it("flag off: even a listed page stays noindex with no Class 12 canonical", () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "0");
    renderAt("/class-12");
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe(CLASS12_ROBOTS);
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
