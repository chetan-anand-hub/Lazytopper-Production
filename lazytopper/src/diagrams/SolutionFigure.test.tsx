/**
 * DIAGRAMS-1 PR-2a — SolutionFigure: a bound row shows its computed figure with an
 * honest caption and an enlarge lightbox; an unbound row (CONTROL) and a binding the
 * builder refuses both render NOTHING — no placeholder, never a lookalike.
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.doUnmock("./registry");
  vi.resetModules();
});

const BOUND = "TRIG-N-NCERT-9-SA-001"; // 15 m, 60° — bound in the Trig registry
const UNBOUND = "TRIG-N-EXMPLR-9-SA-001"; // read and refused (no numbers)

describe("SolutionFigure", () => {
  it("a bound question shows its figure, drawn from its own numbers, with the honest caption", async () => {
    const { SolutionFigure, SOLUTION_FIGURE_CAPTION } = await import("./SolutionFigure");
    const { container } = render(<SolutionFigure questionId={BOUND} />);
    const svg = container.querySelector("figure.lt-solfig svg[role='img']");
    expect(svg).not.toBeNull();
    const text = Array.from(container.querySelectorAll("svg text")).map((t) => t.textContent);
    expect(text).toEqual(expect.arrayContaining(["15 m", "60°"]));
    expect(container.querySelector("figcaption")!.textContent).toContain(SOLUTION_FIGURE_CAPTION);
  });

  it("a STATED-POSITION ray diagram (optics.case, no numbers) never claims to be drawn from the question's numbers", async () => {
    const { SolutionFigure, SOLUTION_FIGURE_CAPTION, SOLUTION_CASE_CAPTION } = await import("./SolutionFigure");
    const { container } = render(<SolutionFigure questionId="GDR-L-MER-04" />);
    const cap = container.querySelector("figcaption")!.textContent!;
    expect(cap).toContain(SOLUTION_CASE_CAPTION);
    expect(cap).not.toContain(SOLUTION_FIGURE_CAPTION);
    expect(cap).toMatch(/not to scale/);
    cleanup();
    // CONTROL: a numeric ray diagram keeps the "drawn from this question's numbers" caption.
    const num = render(<SolutionFigure questionId="GDR-L-CBJ-031" />);
    expect(num.container.querySelector("figcaption")!.textContent).toContain(SOLUTION_FIGURE_CAPTION);
  });

  it("CONTROL: an unbound question renders nothing at all", async () => {
    const { SolutionFigure } = await import("./SolutionFigure");
    const { container } = render(<SolutionFigure questionId={UNBOUND} />);
    expect(container.innerHTML).toBe("");
  });

  it("a binding the builder REFUSES (θ = 90°) renders nothing — CONTROL: the same mock with 60° renders", async () => {
    const binding = (questionId: string, theta: number) => ({
      kind: "computed" as const,
      questionId,
      slot: "solution" as const,
      builder: "heightsDistances" as const,
      params: { template: "single" as const, view: "shadow" as const, unit: "m" as const, theta, h: "2" },
      provenance: [],
      expect: [],
      confirmedBy: "test",
    });
    vi.doMock("./registry", async () => {
      const real = await vi.importActual<typeof import("./registry")>("./registry");
      return {
        ...real,
        getSolutionFigures: (id: string) => (id === "X-90" ? [binding("X-90", 90)] : id === "X-60" ? [binding("X-60", 60)] : []),
      };
    });
    const { SolutionFigure } = await import("./SolutionFigure");
    const refused = render(<SolutionFigure questionId="X-90" />);
    expect(refused.container.innerHTML).toBe("");
    const control = render(<SolutionFigure questionId="X-60" />);
    expect(control.container.querySelector("figure.lt-solfig svg")).not.toBeNull();
  });

  it("enlarges into the accessible lightbox with a data:image/svg URL that carries its own styles", async () => {
    const { SolutionFigure } = await import("./SolutionFigure");
    render(<SolutionFigure questionId={BOUND} />);
    fireEvent.click(screen.getByRole("button", { name: /Enlarge figure/ }));
    const dialog = screen.getByRole("dialog");
    // Portalled to <body>: never inside the card, so a transformed ancestor cannot trap it.
    expect(dialog.parentElement).toBe(document.body);
    expect(dialog.closest("figure")).toBeNull();
    const img = dialog.querySelector("img")!;
    const src = img.getAttribute("src")!;
    expect(src.startsWith("data:image/svg+xml")).toBe(true);
    const markup = decodeURIComponent(src.split(",").slice(1).join(","));
    expect(markup).toContain("<style>");
    expect(markup).toContain("15 m");
    expect(img.getAttribute("alt")).toMatch(/15 m/);
    fireEvent.click(screen.getByRole("button", { name: /Close enlarged figure/ }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("a CROP entry renders the official image with its alt text and enlarges it", async () => {
    vi.doMock("./registry", async () => {
      const real = await vi.importActual<typeof import("./registry")>("./registry");
      return {
        ...real,
        getSolutionFigures: (id: string) =>
          id === "CROP-1"
            ? [
                {
                  kind: "crop" as const,
                  questionId: "CROP-1",
                  slot: "solution" as const,
                  filePath: "/figures/solutions/test/CROP-1.webp",
                  alt: "Labelled diagram of the human heart",
                  source: { file: "ncert.pdf", page: 1, figure: "6.10" },
                  eyeConfirm: "test",
                  confirmedBy: "test",
                },
              ]
            : [],
      };
    });
    const { SolutionFigure, SOLUTION_CROP_CAPTION } = await import("./SolutionFigure");
    const { container } = render(<SolutionFigure questionId="CROP-1" />);
    const img = container.querySelector("figure.lt-solfig img") as HTMLImageElement;
    expect(img).not.toBeNull();
    expect(img.getAttribute("alt")).toBe("Labelled diagram of the human heart");
    expect(img.getAttribute("src")).toMatch(/\/figures\/solutions\/test\/CROP-1\.webp$/);
    expect(container.querySelector("figcaption")!.textContent).toContain(SOLUTION_CROP_CAPTION);
    expect(container.querySelector("figure svg")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Enlarge figure/ }));
    const dialogImg = screen.getByRole("dialog").querySelector("img")!;
    expect(dialogImg.getAttribute("src")).toBe(img.getAttribute("src"));
    expect(dialogImg.getAttribute("alt")).toBe("Labelled diagram of the human heart");
  });

  // SOLUTION-DIAGRAMS-1 — a reference diagram FILE (asset): the real registry, a real seeded Class 12 LPP row.
  it("an ASSET entry (kit-authored LPP graph) renders its file with alt text, an honest 'authored' caption and its step", async () => {
    const { SolutionFigure, SOLUTION_AUTHORED_CAPTION } = await import("./SolutionFigure");
    const { container } = render(<SolutionFigure questionId="C12M-NCERT-12-1-5" />);
    const fig = container.querySelector("figure.lt-solfig[data-figure-kind='asset']")!;
    expect(fig.getAttribute("data-figure-source")).toBe("authored");
    const img = fig.querySelector("img")!;
    expect(img.getAttribute("src")).toMatch(/\/figures\/solutions\/c12-maths\/linear-programming\/C12M-NCERT-12-1-5\.svg$/);
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(img.getAttribute("alt")).toMatch(/corner points O\(0, 0\), \(5, 0\), \(4, 3\) and \(0, 5\)/);
    const cap = fig.querySelector("figcaption")!.textContent!;
    expect(cap).toContain(SOLUTION_AUTHORED_CAPTION);
    expect(cap).toContain("(step 1)");
    expect(cap).not.toMatch(/official|NCERT|CBSE/i);
    fireEvent.click(screen.getByRole("button", { name: /Enlarge figure/ }));
    expect(screen.getByRole("dialog").querySelector("img")!.getAttribute("src")).toBe(img.getAttribute("src"));
  });

  it("an ASSET source figure names its source in the caption (NCERT / CBSE marking scheme)", async () => {
    const { assetFigureCaption } = await import("./SolutionFigure");
    const base = { kind: "asset" as const, questionId: "X", slot: "solution" as const, filePath: "/figures/solutions/x.png", alt: "a", caption: "Ray diagram", verifiedBy: "t" };
    expect(assetFigureCaption({ ...base, source: { kind: "ncert", ref: "NCERT Physics XII, Fig 9.16" } }).main).toBe("Source figure: NCERT Physics XII, Fig 9.16");
    expect(assetFigureCaption({ ...base, source: { kind: "cbse-ms", ref: "MS 2024 55/1/1 Q27" } }).main).toBe("CBSE marking scheme figure: MS 2024 55/1/1 Q27");
    expect(assetFigureCaption({ ...base, source: { kind: "authored", kit: "lpp" }, step: 2 }).extra).toBe("Ray diagram (step 2)");
  });

  it("the PRINT renderer (answer key + graded sheet PDFs) draws the asset as an eager <img>; CONTROL: an unbound id prints nothing", async () => {
    const { renderPrintSolutionFigure } = await import("./printSolutionFigure");
    const { container } = render(<>{renderPrintSolutionFigure("C12M-PYQ-2024-65-4-2-30")}</>);
    const img = container.querySelector(".lt-pfig__fig[data-figure-kind='asset'] img")!;
    expect(img.getAttribute("src")).toMatch(/C12M-PYQ-2024-65-4-2-30\.svg$/);
    expect(img.getAttribute("loading")).toBeNull();
    expect(container.querySelector(".lt-pfig__cap")!.textContent).toMatch(/Reference diagram.*Feasible region and corner points \(step 1\)/);
    expect(renderPrintSolutionFigure(UNBOUND)).toBeNull();
  });

  // BIO-SOLUTION-FIGURES-2 — only a binding marked `help` gets the help line; every other figure keeps the line it had.
  it("the help line is shown for help figures only: every other file figure keeps its caption exactly", async () => {
    const { assetFigureCaption, SOLUTION_HELP_CAPTION } = await import("./SolutionFigure");
    const { ALL_ASSET_FIGURE_BINDINGS } = await import("./registry");
    const before = (b: (typeof ALL_ASSET_FIGURE_BINDINGS)[number]) => ({
      main: b.source.kind === "ncert" ? `Source figure: ${b.source.ref}` : b.source.kind === "cbse-ms" ? `CBSE marking scheme figure: ${b.source.ref}` : "Reference diagram, drawn exactly from this question's data",
      extra: [b.caption, b.step ? `(step ${b.step})` : ""].filter(Boolean).join(" "),
    });
    const rest = ALL_ASSET_FIGURE_BINDINGS.filter((b) => !b.help);
    const help = ALL_ASSET_FIGURE_BINDINGS.filter((b) => b.help);
    expect(rest.length).toBeGreaterThan(0);
    expect(help.length).toBeGreaterThan(0);
    for (const b of rest) expect(assetFigureCaption(b), b.questionId).toEqual(before(b));
    for (const b of help) expect(assetFigureCaption(b), b.questionId).toEqual({ main: "Extra help: you don't need to draw this for marks", extra: b.caption });
    expect(SOLUTION_HELP_CAPTION).toBe("Extra help: you don't need to draw this for marks");
  });
});
