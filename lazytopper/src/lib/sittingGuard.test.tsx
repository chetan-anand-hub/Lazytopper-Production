import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { Component, type ReactNode } from "react";

/**
 * DEPLOY-MIDTEST-1 — a deploy never interrupts a sitting or an upload.
 *   sittingGuard: hold / release counting.
 *   sittingWarm:  the chunk warm-up (once per loader, a failure retried later, never rejects) and the hook (holds while active).
 *   ChunkQuietBoundary: a lost chunk during a sitting renders nothing and NEVER reloads; outside a sitting the existing one-reload
 *   recovery runs; any other error still reaches the parent boundary.
 */
import { holdSitting, isSittingActive, resetSittingGuardForTest } from "./sittingGuard";
import { SITTING_CHUNKS, useSittingGuard, warmSittingChunks, type ChunkLoader } from "./sittingWarm";
import { ChunkQuietBoundary } from "../components/ChunkQuietBoundary";

const chunkError = () =>
  new TypeError("Failed to fetch dynamically imported module: https://www.lazytopper.com/assets/BoardScoreBlock-B17beY6i.js");

function LostChunk(): never {
  throw chunkError();
}
function RealBug(): never {
  throw new Error("render bug");
}

class Parent extends Component<{ children: ReactNode }, { msg: string | null }> {
  state = { msg: null as string | null };
  static getDerivedStateFromError(e: Error) {
    return { msg: e.message };
  }
  render() {
    return this.state.msg ? <p>parent caught: {this.state.msg}</p> : this.props.children;
  }
}

afterEach(() => {
  cleanup();
  resetSittingGuardForTest();
  vi.restoreAllMocks();
});

describe("sittingGuard", () => {
  it("is active while any hold is open; release is idempotent", () => {
    expect(isSittingActive()).toBe(false);
    const a = holdSitting();
    const b = holdSitting();
    expect(isSittingActive()).toBe(true);
    a();
    a();
    expect(isSittingActive()).toBe(true);
    b();
    expect(isSittingActive()).toBe(false);
  });
});

describe("warmSittingChunks", () => {
  it("loads each loader once per page, swallows a failure and retries it next time", async () => {
    const ok = vi.fn(async () => ({}));
    let fail = true;
    const flaky = vi.fn(async () => {
      if (fail) throw chunkError();
      return {};
    });
    const throws = vi.fn((): Promise<unknown> => {
      throw chunkError();
    });
    const loaders: ChunkLoader[] = [ok, flaky, throws];
    await expect(warmSittingChunks(loaders)).resolves.toBe(1);
    fail = false;
    await expect(warmSittingChunks(loaders)).resolves.toBe(1); // only the flaky one ran again (and the sync thrower, still failing)
    expect(ok).toHaveBeenCalledTimes(1);
    expect(flaky).toHaveBeenCalledTimes(2);
    expect(throws).toHaveBeenCalledTimes(2);
    await expect(warmSittingChunks(loaders)).resolves.toBe(0);
    expect(flaky).toHaveBeenCalledTimes(2);
  });

  it("names the on-demand chunks of the upload -> grade -> scorecard path", () => {
    const src = SITTING_CHUNKS.map((l) => l.toString()).join("\n");
    for (const name of [
      "gradingJobs",
      "gradingTransport",
      "uploadLimits",
      "assemblePagesPdf",
      "BoardScoreBlock",
      "SectionTypeLens",
      "LockedDetail",
      "WrittenCheckGate",
      "PackPromoCard",
      "PaperCheckExtras",
      "TestAnalysisPanel",
      "MissingPageUploadDialog",
      "results/MissingPageDialog",
      "grading/MissingPagesDialog",
    ]) {
      expect(src).toContain(name);
    }
  });
});

describe("useSittingGuard", () => {
  it("holds the guard only while active and warms the chunks once the browser is idle", async () => {
    vi.useFakeTimers();
    try {
      const loader = vi.fn(async () => ({}));
      const loaders = [loader];
      const { rerender, unmount } = renderHook(({ on }) => useSittingGuard(on, loaders), { initialProps: { on: false } });
      expect(isSittingActive()).toBe(false);
      rerender({ on: true });
      expect(isSittingActive()).toBe(true);
      await vi.advanceTimersByTimeAsync(5000);
      expect(loader).toHaveBeenCalledTimes(1);
      rerender({ on: false });
      expect(isSittingActive()).toBe(false);
      rerender({ on: true });
      unmount();
      expect(isSittingActive()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("ChunkQuietBoundary", () => {
  it("during a sitting: a lost chunk renders nothing and starts NO reload", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const recover = vi.fn(() => true);
    render(
      <Parent>
        <p>scorecard</p>
        <ChunkQuietBoundary sittingActive={() => true} recover={recover}>
          <LostChunk />
        </ChunkQuietBoundary>
      </Parent>,
    );
    expect(screen.getByText("scorecard")).toBeTruthy();
    expect(screen.queryByText(/parent caught/)).toBeNull();
    expect(recover).not.toHaveBeenCalled();
  });

  it("reads the real guard by default", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const recover = vi.fn(() => true);
    const release = holdSitting();
    render(
      <ChunkQuietBoundary recover={recover}>
        <LostChunk />
      </ChunkQuietBoundary>,
    );
    expect(recover).not.toHaveBeenCalled();
    release();
  });

  it("outside a sitting: the existing one-reload recovery runs (unchanged behaviour)", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const recover = vi.fn(() => true);
    render(
      <ChunkQuietBoundary sittingActive={() => false} recover={recover}>
        <LostChunk />
      </ChunkQuietBoundary>,
    );
    expect(recover).toHaveBeenCalledTimes(1);
  });

  it("any other error still reaches the parent boundary", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const recover = vi.fn(() => true);
    render(
      <Parent>
        <ChunkQuietBoundary sittingActive={() => true} recover={recover}>
          <RealBug />
        </ChunkQuietBoundary>
      </Parent>,
    );
    expect(screen.getByText("parent caught: render bug")).toBeTruthy();
    expect(recover).not.toHaveBeenCalled();
  });

  it("renders its children when nothing fails", () => {
    render(
      <ChunkQuietBoundary>
        <p>board score</p>
      </ChunkQuietBoundary>,
    );
    expect(screen.getByText("board score")).toBeTruthy();
  });
});
