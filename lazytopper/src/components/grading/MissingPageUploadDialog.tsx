/**
 * GRADE-INTERRUPT-1 — the one dialog the Worksheet / Chapter Test / Full Mock hosts open for "Upload the missing page":
 *   • no `multiPageMax` → the ONE-PHOTO dialog (results/MissingPageDialog), exactly as before, same props;
 *   • `multiPageMax` given (Worksheet, Chapter Test, Full Mock: ALL listed rows, a missed answer often spans pages) → the
 *     SEVERAL-PAGE dialog (MissingPagesDialog), capped at the host surface's own tray; same 10 Dec wording unless a row was interrupted.
 * Each is its own chunk, fetched only when opened.
 */
import { lazy, Suspense } from "react";
import type { MissingPageDialogProps } from "../results/MissingPageDialog";
import type { MissingPagesDialogProps } from "./MissingPagesDialog";

const OnePageDialog = lazy(() => import("../results/MissingPageDialog"));
const SeveralPagesDialog = lazy(() => import("./MissingPagesDialog"));

export type MissingPageUploadDialogProps = MissingPageDialogProps & {
  /** Set by the paper surfaces: the several-page dialog, up to this many photos (the surface's own tray cap). Absent: the one-photo dialog. */
  multiPageMax?: number;
  /** The list includes questions an interrupted check never marked (wording only). */
  hasInterrupted?: boolean;
  trayOptions?: MissingPagesDialogProps["trayOptions"];
};

export default function MissingPageUploadDialog({ multiPageMax, hasInterrupted, trayOptions, ...props }: MissingPageUploadDialogProps) {
  const several = multiPageMax !== undefined && multiPageMax >= 1 && !props.single;
  return (
    <Suspense fallback={null}>
      {several ? (
        <SeveralPagesDialog
          lines={props.lines}
          maxPages={multiPageMax as number}
          hasInterrupted={!!hasInterrupted}
          busy={props.busy}
          error={props.error}
          notice={props.notice}
          usesCheckLine={props.usesCheckLine}
          onSubmit={props.onSubmit}
          onClose={props.onClose}
          {...(trayOptions ? { trayOptions } : {})}
        />
      ) : (
        <OnePageDialog {...props} />
      )}
    </Suspense>
  );
}
