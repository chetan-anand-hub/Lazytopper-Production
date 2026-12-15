/**
 * NcertChapterPickerSlot (PERF3-TRIM-1) - a failed picker chunk must not break the page: the shell
 * stays rendered, nothing reaches an outer (global-style) boundary, the slot shows nothing and calls onClose.
 */
import { useState, Component, lazy, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

vi.mock("../../lib/lazyWithRetry", () => ({
  lazyWithRetry: () => lazy(() => Promise.reject(new Error("Importing a module script failed."))),
}));

import NcertChapterPickerSlot from "./NcertChapterPickerSlot";

class Outer extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p>Something went wrong</p> : this.props.children;
  }
}

function Shell() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        NCERT Hub
      </button>
      <span data-testid="state">{open ? "open" : "closed"}</span>
      {open && <NcertChapterPickerSlot open onClose={() => setOpen(false)} />}
    </div>
  );
}

afterEach(cleanup);

describe("NcertChapterPickerSlot", () => {
  it("a rejected import leaves the shell rendered, shows nothing and closes", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Outer>
        <Shell />
      </Outer>,
    );
    fireEvent.click(screen.getByRole("button", { name: "NCERT Hub" }));
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("closed"));
    expect(screen.queryByText("Something went wrong")).toBeNull();
    expect(screen.queryByTestId("ncert-picker")).toBeNull();
    expect(screen.getByRole("button", { name: "NCERT Hub" })).toBeTruthy();
    spy.mockRestore();
  });
});
