import { useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import {
  awayNoticeLine,
  dismissAwayNotice,
  getAwayNotices,
  subscribeAwayNotices,
  type AwayNotice,
} from "../../services/gradedWhileAway";
import "./gradedWhileAway.css";

/**
 * DURABLE-RESULTS-1 (owner request 10 Dec 2026) — Home's honest return notice: a paper graded while the student was away
 * ("Your Maths · Mock #2 is graded — see results"), or one sent from this device that is still being graded. The notices
 * come from services/gradedWhileAway.ts (run on app open); nothing shows when there is nothing to say. Display only.
 */
export default function GradedWhileAwayNotice({ uid, spaced = false }: { uid: string | null | undefined; spaced?: boolean }) {
  // Only THIS student's notices (a shared phone never shows another student's paper).
  const read = () => getAwayNotices(uid);
  const notices = useSyncExternalStore(subscribeAwayNotices, read, read);
  if (notices.length === 0) return null;
  return (
    <section className={spaced ? "lt-away lt-away--spaced" : "lt-away"} data-testid="graded-while-away" aria-label="Your results">
      <ul className="lt-away-list">
        {notices.slice(0, 3).map((n: AwayNotice) => (
          <li key={n.code} className={`lt-away-row lt-away-row--${n.state}`} data-testid={`graded-while-away-${n.state}`}>
            <span className="lt-away-txt">{awayNoticeLine(n)}</span>
            {n.state === "grading" ? null : (
              <Link to={n.href} className="lt-away-go" onClick={() => dismissAwayNotice(n.code)}>
                See results
              </Link>
            )}
            <button type="button" className="lt-away-x" aria-label="Dismiss" onClick={() => dismissAwayNotice(n.code)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
