import { Component, type ReactNode } from "react";
import { isChunkLoadError } from "../lib/lazyWithRetry";
import { recoverFromChunkError } from "../lib/chunkReload";
import { isSittingActive } from "../lib/sittingGuard";

/**
 * DEPLOY-MIDTEST-1 — wraps an OPTIONAL lazy part of a grading screen (a scorecard block, the results extras).
 *
 * A lost chunk (a deploy went live mid-sitting) used to travel to the global ErrorBoundary, which replaced the whole sitting with
 * "Updating LazyTopper…" / "Something went wrong — Reload App". Here it stops at the part:
 *   - during a sitting (sittingGuard held): the part renders nothing, and NO reload is started or claimed - the one automatic
 *     reload per tab (chunkReload.ts) stays unspent for later;
 *   - outside a sitting: the part renders nothing and the existing one-reload recovery runs, exactly as before (same 60 s guard,
 *     same cached-404 refresh), so nothing changes off a sitting.
 * Any other error is not ours: it is re-thrown to the parent boundary unchanged.
 */
interface Props {
  children: ReactNode;
  /** Tests only. */
  sittingActive?: () => boolean;
  /** Tests only. */
  recover?: (error: unknown) => boolean;
}

interface State {
  error: unknown;
  chunk: boolean;
}

export class ChunkQuietBoundary extends Component<Props, State> {
  state: State = { error: null, chunk: false };

  static getDerivedStateFromError(error: unknown): State {
    return { error, chunk: isChunkLoadError(error) };
  }

  componentDidCatch(error: unknown) {
    if (!isChunkLoadError(error)) return;
    const active = (this.props.sittingActive ?? isSittingActive)();
    if (active) return; // deferred: never reload a sitting
    (this.props.recover ?? recoverFromChunkError)(error);
  }

  render() {
    if (this.state.error !== null) {
      if (!this.state.chunk) throw this.state.error;
      return null;
    }
    return this.props.children;
  }
}

export default ChunkQuietBoundary;
