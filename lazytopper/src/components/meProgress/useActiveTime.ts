import { useEffect } from "react";
import { startActiveTracking } from "../../services/activeTimeTrack";

/** Note this graded session's ACTIVE time while the page is open (see services/activeTime). `null` = no session yet. */
export function useActiveTime(key: string | null | undefined): void {
  useEffect(() => {
    if (!key) return undefined;
    return startActiveTracking(key);
  }, [key]);
}
