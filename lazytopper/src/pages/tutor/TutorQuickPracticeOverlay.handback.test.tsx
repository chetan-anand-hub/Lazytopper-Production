// TUTOR-PRACTICE-RETURN-1 — every way the Quick Practice panel closes hands the tutor what the student did
// (the page's handback getter), in memory. PracticePage is stubbed (as in the integration test); the stub
// registers a getter the way the real page does and closes through overlay.onClose, a stray navigation and Esc.
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import type { PracticeHandback } from "./practiceHandback";

const HANDBACK: PracticeHandback = {
  questionIds: ["sci-light-ar-01"],
  items: [{ q: 1, pick: "(c) A is true but R is false.", correct: false, key: "(a) Both A and R are true", work: "incidence along the normal is 90 degrees", workMarked: false }],
  graded: null,
};

vi.mock("../PracticePage", () => ({
  default: ({ overlay }: { overlay?: { onClose: () => void; handback?: { current: (() => PracticeHandback | null) | null } } }) => {
    const navigate = useNavigate();
    useEffect(() => {
      if (!overlay?.handback) return;
      overlay.handback.current = () => HANDBACK;
      return () => {
        if (overlay.handback) overlay.handback.current = null;
      };
    }, [overlay]);
    return (
      <div>
        <button data-testid="back" onClick={() => overlay?.onClose()}>Back to your tutor</button>
        <button data-testid="stray-nav" onClick={() => navigate("/practice/worksheets")}>stray</button>
      </div>
    );
  },
}));

import TutorQuickPracticeOverlay from "./TutorQuickPracticeOverlay";

const tree = (onClose: (h?: PracticeHandback | null) => void) => (
  <MemoryRouter initialEntries={["/tutor/10/science/light-reflection-and-refraction"]}>
    <Routes>
      <Route
        path="/tutor/:grade/:subject/:topicKey"
        element={<TutorQuickPracticeOverlay open onClose={onClose} seedUrl="/practice/10/science?source=tutor&topic=light-reflection-and-refraction" />}
      />
    </Routes>
  </MemoryRouter>
);

afterEach(cleanup);

describe("TutorQuickPracticeOverlay — the handback rides every close", () => {
  it('"Back to your tutor" hands back the picks + working', async () => {
    const onClose = vi.fn();
    render(tree(onClose));
    fireEvent.click(await screen.findByTestId("back"));
    expect(onClose).toHaveBeenCalledWith(HANDBACK);
  });

  it("a contained stray navigation hands it back too", async () => {
    const onClose = vi.fn();
    render(tree(onClose));
    fireEvent.click(await screen.findByTestId("stray-nav"));
    await waitFor(() => expect(onClose).toHaveBeenCalledWith(HANDBACK));
  });

  it("Esc hands it back too", async () => {
    const onClose = vi.fn();
    render(tree(onClose));
    await screen.findByTestId("back");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledWith(HANDBACK);
  });
});
