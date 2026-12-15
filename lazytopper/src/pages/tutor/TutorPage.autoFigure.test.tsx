// TUTOR-AUTO-FIG-1 - no image but a known NCERT page: the reply carries ONE tap to the reader AT that page;
// the permanent "NCERT Ch N" button follows the concept's page; a gap concept gets no fake page.
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { TutorTurn } from "../../ai/tutorClient";

const H = vi.hoisted(() => ({ messages: [] as TutorTurn[] }));

vi.mock("./useTutorSession", () => ({
  useTutorSession: () => ({
    opener: { text: "Opener text", forks: [] },
    messages: H.messages,
    status: "idle",
    error: null,
    started: H.messages.length > 0,
    canRoundTrip: true,
    pending: null,
    returnFollow: null,
    send: () => {},
    retry: () => {},
    openCheckImproveOverlay: () => {},
    checkImproveOverlayOpen: false,
    closeCheckImprove: () => {},
    openQuickPracticeOverlay: () => {},
    quickPracticeOverlayOpen: false,
    closeQuickPractice: () => {},
    quickPracticeHref: "",
    recheckPending: () => {},
    dismissPending: () => {},
  }),
}));
vi.mock("../../lib/packs/packEntry", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/packs/packEntry")>()),
  chapterPackPriceTag: () => "₹49",
}));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
import TutorPage from "./TutorPage";

const mount = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/tutor/:grade/:subject/:topicKey" element={<TutorPage />} />
      </Routes>
    </MemoryRouter>,
  );
afterEach(() => cleanup());

const reply = (figure?: string): TutorTurn[] => [
  { role: "user", content: "explain this" },
  { role: "tutor", content: "Here is how it works.", ...(figure ? { figure } : {}) },
];
const params = (href: string | null) => new URL(`https://x${href}`).searchParams;

describe("TUTOR-AUTO-FIG-1 · page-only concepts show their NCERT figure INLINE (owner ruling 15 Dec 07:01)", () => {
  // [chapter route, concept, printed page, chapter file code, page within the file, crop file, caption]
  it.each([
    ["maths/triangles", "basic-proportionality-theorem-bpt", 80, "jemh106", 80 - 72, "ncert-fig-6-10-bpt", "NCERT Fig 6.10"],
    ["maths/coordinate-geometry", "distance-formula", 102, "jemh107", 102 - 98, "ncert-fig-7-5-distance-formula", "NCERT Fig 7.5"],
    ["maths/coordinate-geometry", "section-formula-internal-division", 106, "jemh107", 106 - 98, "ncert-fig-7-10-section-formula", "NCERT Fig 7.10"],
    ["maths/areas-related-to-circles", "area-of-a-sector", 155, "jemh111", 155 - 153, "ncert-fig-11-3-sector", "NCERT Fig 11.3"],
    ["maths/circles", "tangent-perp-radius-at-point-of-contact", 147, "jemh110", 147 - 143, "ncert-fig-10-5-tangent-radius", "NCERT Fig 10.5"],
    ["maths/trigonometry", "pythagorean-identities", 128, "jemh108", 128 - 112, "ncert-fig-8-21-right-triangle", "NCERT Fig 8.21"],
    ["maths/trigonometry", "ratios-at-standard-angles", 122, "jemh108", 122 - 112, "ncert-fig-8-14-45-degrees", "NCERT Fig 8.14"],
    ["science/electricity", "joules-heating", 189, "jesc111", 189 - 170, "ncert-fig-11-13-resistive-circuit", "NCERT Fig 11.13"],
    ["science/light-reflection-and-refraction", "lens-formula-and-magnification", 155, "jesc109", 155 - 133, "ncert-fig-9-16-convex-lens-images", "NCERT Fig 9.16"],
    ["science/light-reflection-and-refraction", "mirror-formula-and-magnification", 143, "jesc109", 143 - 133, "ncert-fig-9-9-sign-convention", "NCERT Fig 9.9"],
    // text-only pages: the NCERT section itself, honestly captioned as a page preview
    ["science/electricity", "electrical-power", 191, "jesc111", 191 - 170, "ncert-page-191-electric-power", "NCERT p.191 \u00b7 11.8 Electric Power (page preview)"],
    // a Human-Eye concept whose page is in the Light chapter opens THAT chapter, at that page
    ["science/human-eye-and-colourful-world", "lens-power-dioptre", 157, "jesc109", 157 - 133, "ncert-page-157-power-of-a-lens", "(page preview)"],
    ["science/human-eye-and-colourful-world", "scattering-of-light", 169, "jesc110", 169 - 160, "ncert-page-169-scattering-of-light", "(page preview)"],
    ["science/carbon-and-its-compounds", "reactions-of-ethanol-and-ethanoic-acid", 72, "jesc104", 72 - 57, "ncert-page-72-reactions-of-ethanol", "(page preview)"],
  ])("%s · %s: inline NCERT image + secondary one tap to the reader at p.%i (never page 1)", (route, key, printed, code, filePage, file, caption) => {
    H.messages = reply(key);
    mount(`/tutor/10/${route}`);
    const fig = screen.getByTestId("tutor-inline-figure");
    const img = fig.querySelector("img") as HTMLImageElement;
    expect(img.getAttribute("src")).toContain(file);
    expect(img.getAttribute("alt")).toMatch(new RegExp(`^NCERT p\\.${printed}: `));
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(fig.textContent).toContain(caption);
    const a = screen.getByTestId("tutor-inline-figure-ncert");
    // a text-only page never claims a figure: its link reads "Open NCERT p.N"
    expect(a.textContent).toBe(caption.includes("page preview") ? `Open NCERT p.${printed}` : `See Fig. on NCERT p.${printed}`);
    const sp = params(a.getAttribute("href"));
    expect(sp.get("read")).toBe(code);
    expect(sp.get("page")).toBe(String(filePage));
    expect(sp.get("page")).not.toBe("1");
    expect(sp.get("returnTo")).toBe(`/tutor/10/${route}`);
    expect(screen.queryByText(/See the diagram/)).toBeNull();
  });

  it("the permanent NCERT Ch button opens at the figure page once a page figure was shown", () => {
    H.messages = reply("electrical-power");
    mount("/tutor/10/science/electricity");
    expect(params(screen.getByTestId("tutor-tool-ncert-jesc111").getAttribute("href")).get("page")).toBe("21");
  });

  it("the permanent button follows the ARRIVAL concept's page before any figure is shown", () => {
    H.messages = [];
    mount(`/tutor/10/science/electricity?concept=${encodeURIComponent("Joule's heating (H = I²Rt)")}`);
    expect(params(screen.getByTestId("tutor-tool-ncert-jesc111").getAttribute("href")).get("page")).toBe("19");
  });

  it("gap concept (no image, no page): honest - no figure, no page chip, the chapter button opens the chapter", () => {
    H.messages = reply();
    mount(`/tutor/10/maths/areas-related-to-circles?concept=${encodeURIComponent("Radius from a given circumference, diameter or area")}`);
    expect(screen.queryByTestId("tutor-inline-figure")).toBeNull();
    expect(screen.queryByTestId("tutor-figure-ncert-page")).toBeNull();
    expect(params(screen.getByTestId("tutor-tool-ncert-jemh111").getAttribute("href")).get("page")).toBeNull();
  });

  it("an inline figure with no known page shows no 'Open the NCERT page' link (it used to open page 1)", () => {
    H.messages = reply("heights-and-distances-setup");
    mount("/tutor/10/maths/trigonometry");
    expect(screen.getByTestId("tutor-inline-figure")).toBeTruthy();
    expect(screen.queryByTestId("tutor-inline-figure-ncert")).toBeNull();
  });
});
