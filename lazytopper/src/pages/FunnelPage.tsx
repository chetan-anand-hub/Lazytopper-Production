import { useMemo } from "react";
import { Link } from "react-router-dom";
import { getUxTelemetryEvents } from "../services/uxTelemetry";

/**
 * TRACK-1B (FU-ADMIN-FUNNEL-STALE). This page reads `getUxTelemetryEvents()`: the LAST 200 events written to THIS BROWSER's localStorage
 * (`lazytopper.ux.telemetry.v1`, services/uxTelemetry.ts). It never read the server, so it can only ever show what the admin's own device
 * did - which is why it showed "Landing 0" and a newest event from the last day the owner used this device. `tracked: false` = no code
 * emits that event at all (landing_page_visit, onboarding_*, first_practice_complete have no sender), so a "0" there was never a measurement;
 * it now says "not recorded". The real, server-side numbers are on /admin/students. FunnelPage.test.tsx pins `tracked` to the senders.
 */
export const FUNNEL_STEPS = [
  { key: "landing_page_visit", label: "Landing Page Visit", color: "#3b82f6", tracked: false },
  { key: "login_start", label: "Login Started", color: "#6366f1", tracked: true },
  { key: "login_complete", label: "Login Completed", color: "#8b5cf6", tracked: true },
  { key: "onboarding_start", label: "Onboarding Started", color: "#a855f7", tracked: false },
  { key: "onboarding_complete", label: "Onboarding Completed", color: "#d946ef", tracked: false },
  { key: "first_practice_start", label: "First Practice Started", color: "#ec4899", tracked: true },
  { key: "first_practice_complete", label: "First Practice Completed", color: "#f43f5e", tracked: false },
] as const;

export default function FunnelPage() {
  const events = useMemo(() => getUxTelemetryEvents(), []);

  const stepCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const step of FUNNEL_STEPS) {
      counts[step.key] = 0;
    }
    for (const evt of events) {
      if (counts[evt.name] !== undefined) {
        counts[evt.name]++;
      }
    }
    return counts;
  }, [events]);

  const maxCount = Math.max(1, ...Object.values(stepCounts));
  // The newest funnel event this browser holds (events are stored oldest-first), so a stale page says HOW stale.
  const newestTs = useMemo(() => {
    const last = [...events].reverse().find((e) => FUNNEL_STEPS.some((s) => s.key === e.name));
    return last ? new Date(last.ts).toLocaleString() : null;
  }, [events]);

  const recentEvents = useMemo(() => {
    return events
      .filter(e => FUNNEL_STEPS.some(s => s.key === e.name))
      .slice(-50)
      .reverse();
  }, [events]);

  return (
    <div className="dark-page">
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "16px 16px 100px" }}>

        <h1 className="font-display" style={{ fontSize: "1.4rem", fontWeight: 900, color: "var(--text)", marginTop: 20, marginBottom: 8 }}>
          Onboarding Funnel
        </h1>
        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 24 }}>
          This device only: the last 200 events recorded in THIS browser. It is not a count of students.
          {" "}Newest event here: {newestTs ?? "none"}.
          {" "}Real sign-up and activity numbers are on <Link to="/admin/students">Students</Link>.
        </p>

        <div style={{
          borderRadius: 20, padding: "24px",
          background: "var(--bg-card)",
          border: "1px solid var(--bg-card-border)",
          marginBottom: 24,
        }}>
          <h2 style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--text)", marginBottom: 20 }}>
            Conversion Funnel
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {FUNNEL_STEPS.map((step, i) => {
              const count = stepCounts[step.key];
              const prev = i > 0 ? FUNNEL_STEPS[i - 1] : null;
              const prevCount = prev ? stepCounts[prev.key] : count;
              // A step (or its predecessor) no code records has no honest rate.
              const showRate = i > 0 && step.tracked && Boolean(prev?.tracked);
              const convRate = prevCount > 0 ? Math.round((count / prevCount) * 100) : 0;
              const barWidth = step.tracked && maxCount > 0 ? Math.max(4, (count / maxCount) * 100) : 4;

              return (
                <div key={step.key}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: "0.82rem", color: "var(--text)", fontWeight: 600 }}>
                      {i + 1}. {step.label}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {showRate && (
                        <span style={{
                          fontSize: "0.68rem", fontWeight: 700,
                          color: convRate >= 70 ? "#22c55e" : convRate >= 40 ? "#f59e0b" : "#ef4444",
                        }}>
                          {convRate}%
                        </span>
                      )}
                      <span style={{ fontSize: "0.88rem", fontWeight: 800, color: step.color, minWidth: 30, textAlign: "right" }} data-testid={`funnel-count-${step.key}`}>
                        {step.tracked ? count : "not recorded"}
                      </span>
                    </div>
                  </div>
                  <div style={{ height: 8, borderRadius: 999, background: "var(--bg-card-border)", overflow: "hidden" }}>
                    <div style={{
                      height: "100%", borderRadius: 999, width: `${barWidth}%`,
                      background: step.color, transition: "width 0.5s ease",
                    }} />
                  </div>
                  {i < FUNNEL_STEPS.length - 1 && (
                    <div style={{ display: "flex", justifyContent: "center", padding: "2px 0" }}>
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>↓</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{
          borderRadius: 20, padding: "24px",
          background: "var(--bg-card)",
          border: "1px solid var(--bg-card-border)",
        }}>
          <h2 style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--text)", marginBottom: 16 }}>
            Recent Funnel Events ({recentEvents.length})
          </h2>
          {recentEvents.length === 0 ? (
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              No funnel events recorded yet. Events are tracked as users navigate through the onboarding flow.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {recentEvents.map((evt, i) => {
                const step = FUNNEL_STEPS.find(s => s.key === evt.name);
                return (
                  <div key={`${evt.ts}-${i}`} style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "6px 10px",
                    borderRadius: 8, background: "var(--bg-card-border)",
                  }}>
                    <span style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: step?.color || "#666", flexShrink: 0,
                    }} />
                    <span style={{ fontSize: "0.78rem", color: "var(--text)", flex: 1 }}>
                      {step?.label || evt.name}
                    </span>
                    <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                      {new Date(evt.ts).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
