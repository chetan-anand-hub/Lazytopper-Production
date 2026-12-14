// TUTOR-INLINE-FIG-1 - the NCERT figure renders INLINE in the reply bubble (no panel needed).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { TutorTurn } from "../../ai/tutorClient";
import { setMatchMediaMatches } from "../../test/setup";

const H = vi.hoisted(() => ({ messages: [] as TutorTurn[], send: vi.fn() }));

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
    send: H.send,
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
// The price tag reads the clock (GST-EXCL-1); this file is about the composer, so pin it and leave the CI clock manifest alone.
vi.mock("../../lib/packs/packEntry", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/packs/packEntry")>()),
  chapterPackPriceTag: () => "\u20b949",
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

const thread = (ask: string, figure: string): TutorTurn[] => [
  { role: "user", content: ask },
  { role: "tutor", content: "Here's the NCERT diagram: the heart has four chambers.", figure },
];

describe("tutor inline NCERT figure", () => {
  it.each([
    ["Show me diagram of heart", "transportation-heart-and-double-circulation", "ncert-fig-5-10-human-heart.webp", "NCERT Fig 5.10 \u00b7 Human heart"],
    ["show the double circulation diagram", "transportation-heart-and-double-circulation", "ncert-fig-5-11-double-circulation.webp", "NCERT Fig 5.11"],
    ["draw the nephron", "excretion-nephron", "ncert-fig-5-14-nephron.webp", "NCERT Fig 5.14"],
    ["show me stomata", "transport-in-plants-xylem-phloem", "ncert-fig-5-3a-open-stomatal-pore.webp", "NCERT Fig 5.3(a)"],
    ["show alimentary canal", "nutrition-in-humans", "ncert-fig-5-6-alimentary-canal.webp", "NCERT Fig 5.6"],
  ])("%s renders an <img> with the right src and caption, and restores on reload", (ask, key, file, cap) => {
    H.messages = thread(ask, key);
    const first = mount("/tutor/10/science/life-processes");
    const img = screen.getByTestId("tutor-inline-figure").querySelector("img") as HTMLImageElement;
    expect(img.getAttribute("src")).toContain(`/figures/solutions/ncert-science/life-processes/${file}`);
    expect(img.getAttribute("alt")).toBeTruthy();
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(screen.getByTestId("tutor-inline-figure").textContent).toContain(cap);
    expect(screen.getByTestId("tutor-inline-figure-ncert").textContent).toBe("Open the NCERT page");
    expect(screen.queryByText(/See the diagram/)).toBeNull();
    // reload: a fresh mount from the same stored thread shows the same image, no panel open
    first.unmount();
    mount("/tutor/10/science/life-processes");
    expect((screen.getByTestId("tutor-inline-figure").querySelector("img") as HTMLImageElement).getAttribute("src")).toContain(file);
    expect(document.querySelector(".lt-exp")).toBeNull();
  });

  it("a concept with no image asset falls back honestly: no <img>, the button stays", () => {
    H.messages = thread("show the mirror formula", "mirror-formula-and-magnification");
    mount("/tutor/10/science/light-reflection-and-refraction");
    expect(screen.queryByTestId("tutor-inline-figure")).toBeNull();
    expect(screen.getByText(/See the diagram/)).toBeTruthy();
  });

  it("a Maths drawing turn is unaffected (no inline NCERT figure)", () => {
    H.messages = [
      { role: "user", content: "draw it" },
      { role: "tutor", content: "Here you go.", drawing: { kind: "right-triangle" } as never },
    ];
    mount("/tutor/10/maths/trigonometry");
    expect(screen.queryByTestId("tutor-inline-figure")).toBeNull();
  });
});
