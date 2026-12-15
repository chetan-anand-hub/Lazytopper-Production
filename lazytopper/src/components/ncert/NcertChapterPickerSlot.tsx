/**
 * NcertChapterPickerSlot (PERF3-TRIM-1) - mounts the lazily loaded NCERT chapter picker for the
 * desktop rail, following the SettingsModalSlot pattern (CHUNK-RESILIENCE-1): a rejected chunk
 * import must NOT bubble to the global ErrorBoundary.
 *   - loads through `lazyWithRetry`;
 *   - a small boundary with a null fallback calls `onFailed` (the shell closes the picker);
 *   - the lazy component is REBUILT on failure, because React.lazy caches a rejection for good.
 * The picker module has a `default` export so lazyWithRetry's URL-retry path works.
 * Type-only import below: the picker itself is never statically imported.
 */
import { Component, Suspense, type ReactNode } from "react";
import { lazyWithRetry } from "../../lib/lazyWithRetry";
import type { NcertChapterPickerProps } from "./NcertChapterPicker";

const load = () =>
  lazyWithRetry(() => import("./NcertChapterPicker"));
let LazyNcertChapterPicker = load();

class PickerLoadBoundary extends Component<{ onFailed: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  componentDidCatch(): void {
    LazyNcertChapterPicker = load();
    this.props.onFailed();
  }
  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

export default function NcertChapterPickerSlot(props: NcertChapterPickerProps) {
  return (
    <PickerLoadBoundary onFailed={props.onClose}>
      <Suspense fallback={null}>
        <LazyNcertChapterPicker {...props} />
      </Suspense>
    </PickerLoadBoundary>
  );
}
