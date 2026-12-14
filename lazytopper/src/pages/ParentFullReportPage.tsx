import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { marksWithUnit } from "../lib/mistakeDisplay";
import {
  ParentFullReportError,
  readParentFullReportToken,
  viewParentFullReport,
  type ParentFullReportView,
} from "../components/parentReport/parentFullReportLink";
import "./parentFullReportPage.css";

/**
 * PARENT-REPORT-LINK-1 - `/r#t=<token>`: a parent's READ-ONLY copy of the student's Progress report.
 * Public (no sign-in), bare full-screen, noindex. It renders only the snapshot the server returns
 * (readParentFullReportView whitelists it again): scores, concepts, effort - no questions or answers.
 * Unknown, expired and revoked links all show the same friendly "no longer active" page.
 *
 * Kept lazy in App.tsx: it never enters the entry bundle.
 */

/** Keep the page out of every index, whatever shell served it. */
function useNoindex(): void {
  useEffect(() => {
    if (typeof document === "undefined") return;
    let meta = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    const previous = meta ? meta.getAttribute("content") : null;
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "noindex,nofollow");
    return () => {
      if (!meta) return;
      if (created) meta.remove();
      else if (previous !== null) meta.setAttribute("content", previous);
    };
  }, []);
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "21 Jan 2027" in the parent's own locale-independent form. */
function validTillLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

export const INACTIVE_HEADING = "This link is no longer active";

function Inactive({ failed }: { failed: boolean }) {
  return (
    <div className="lt-pfr">
      <div className="lt-pfr__col">
        <div className="lt-pfr__msg" data-testid="pfr-inactive" role="status">
          <h1>{failed ? "We couldn’t open this report" : INACTIVE_HEADING}</h1>
          <p>
            {failed
              ? "Please check your internet connection and open the link again."
              : "The student may have stopped sharing it, or it has expired. You can ask them to share a new one."}
          </p>
          <Link to="/for-parents">What is LazyTopper?</Link>
        </div>
      </div>
    </div>
  );
}

export default function ParentFullReportPage() {
  const token = readParentFullReportToken(useLocation().hash) ?? "";
  useNoindex();
  const [state, setState] = useState<{ kind: "loading" } | { kind: "ok"; view: ParentFullReportView } | { kind: "inactive" } | { kind: "failed" }>({ kind: "loading" });

  useEffect(() => {
    let alive = true;
    viewParentFullReport(token)
      .then((view) => alive && setState({ kind: "ok", view }))
      .catch((e) => alive && setState({ kind: e instanceof ParentFullReportError && e.reason === "invalid" ? "inactive" : "failed" }));
    return () => {
      alive = false;
    };
  }, [token]);

  if (state.kind === "loading") {
    return (
      <div className="lt-pfr">
        <div className="lt-pfr__col">
          <div className="lt-pfr__msg" role="status" data-testid="pfr-loading">
            <p>Opening the report…</p>
          </div>
        </div>
      </div>
    );
  }
  if (state.kind !== "ok") return <Inactive failed={state.kind === "failed"} />;

  const { report: r, sharedBy, expiresAt } = state.view;
  const maxQ = Math.max(1, ...r.week.bars.map((b) => b.questions));
  const till = validTillLabel(expiresAt);
  const subject = r.title.split(" · ")[0];
  return (
    <div className="lt-pfr" data-testid="pfr-page">
      <div className="lt-pfr__col">
        <header className="lt-pfr__head">
          <div className="lt-pfr__brandrow">
            <span className="lt-pfr__brand">LazyTopper</span>
            <span className="lt-pfr__class">Class 10 CBSE</span>
          </div>
          <h1 className="lt-pfr__h1">Progress report</h1>
          <p className="lt-pfr__meta" data-testid="pfr-meta">
            {r.title}
            <br />
            Shared by {sharedBy || "a LazyTopper student"}
            {till ? ` · valid till ${till}` : ""}
          </p>
        </header>

        <div className="lt-pfr__body">
          <section className="lt-pfr__card" data-testid="pfr-stand">
            <h2 className="lt-pfr__h2">Where {subject} stands</h2>
            {r.estimate ? (
              <div>
                <span className="lt-pfr__big">
                  {r.estimate.low}–{r.estimate.high}
                </span>{" "}
                <span className="lt-pfr__of">/ 80 predicted board score</span>
              </div>
            ) : (
              <p className="lt-pfr__sub">{r.estimateLockedLine ?? "Board estimate unlocks after 2 full mocks"}</p>
            )}
            {r.lastMock !== null && <p className="lt-pfr__sub">Last full mock: {r.lastMock} / 80</p>}
            {r.tests.length > 0 && (
              <ol className="lt-pfr__list" data-testid="pfr-tests">
                {r.tests.map((t, i) => (
                  <li className="lt-pfr__row" key={`${t.name}-${i}`}>
                    <span>{t.name}</span>
                    <b>{t.score}</b>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {r.fix.length > 0 && (
            <section className="lt-pfr__card lt-pfr__card--fix" data-testid="pfr-fix">
              <h2 className="lt-pfr__h2">Fix these first</h2>
              <ul className="lt-pfr__list">
                {r.fix.map((f, i) => (
                  <li className="lt-pfr__row" key={`${f.concept}-${i}`}>
                    <span>
                      {f.concept}
                      {f.chapter && <span className="lt-pfr__chap">{f.chapter}</span>}
                    </span>
                    <b>{marksWithUnit(f.marks)}</b>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {r.easyMarks && (
            <section className="lt-pfr__card" data-testid="pfr-easy">
              <h2 className="lt-pfr__h2">Easy marks being lost</h2>
              <div className="lt-pfr__big">{marksWithUnit(r.easyMarks.marks)}</div>
              <p className="lt-pfr__sub">
                {plural(r.easyMarks.calculation, "mark", "marks")} calculation · {plural(r.easyMarks.silly, "mark", "marks")} silly
              </p>
            </section>
          )}

          {r.leftBlank !== null && r.leftBlank > 0 && (
            <section className="lt-pfr__card" data-testid="pfr-blank">
              <h2 className="lt-pfr__h2">Left blank</h2>
              <div className="lt-pfr__big">{marksWithUnit(r.leftBlank)}</div>
            </section>
          )}

          {r.coverage && (
            <section className="lt-pfr__card" data-testid="pfr-coverage">
              <h2 className="lt-pfr__h2">Chapter coverage</h2>
              <p className="lt-pfr__sub">
                {r.coverage.practised} of {r.coverage.total} chapters practised · {r.coverage.strong} strong · {r.coverage.needsWork} need work
              </p>
            </section>
          )}

          <section className="lt-pfr__card" data-testid="pfr-week">
            <h2 className="lt-pfr__h2">Effort</h2>
            <p className="lt-pfr__sub">
              {plural(r.week.questions, "question", "questions")} · {plural(r.week.tests, "test graded", "tests graded")} · {plural(r.week.days, "day practised", "days practised")}
            </p>
            {r.week.bars.length > 0 && (
              <div className="lt-pfr__days" aria-hidden="true">
                {r.week.bars.map((b, i) => (
                  <div className="lt-pfr__day" key={i}>
                    <div className={`lt-pfr__bar lt-pfr__bar--${b.tone} lt-pfr__bar--h${Math.round((b.questions / maxQ) * 10)}`} />
                    <span>{b.label}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <footer className="lt-pfr__foot">
          A read-only report from the student. No questions or answers are shared.
          <br />
          <Link to="/for-parents">What is LazyTopper?</Link>
        </footer>
      </div>
    </div>
  );
}
