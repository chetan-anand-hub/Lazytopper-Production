import { useState } from "react";
import { recoverFromChunkError } from "../../lib/chunkReload";
import type { BoardPassBookSubject } from "../../services/packs";
import "./crashCourse.css";

const LABEL: Record<BoardPassBookSubject, string> = { maths: "Maths", science: "Science" };

function Row({ subject }: { subject: BoardPassBookSubject }) {
  const [phase, setPhase] = useState<"idle" | "busy" | "saved" | "failed" | "off">("idle");
  async function get() {
    if (phase === "busy") return;
    setPhase("busy");
    try {
      const { downloadBonusBookFromServer } = await import("../../lib/packs/serverPdfDownload");
      const res = await downloadBonusBookFromServer({ packId: `pack_cbq:${subject}` });
      if (res.ok) setPhase("saved");
      else setPhase(res.reason === "disabled" || res.reason === "unavailable" ? "off" : "failed");
    } catch (err) {
      if (!recoverFromChunkError(err)) setPhase("failed");
    }
  }
  if (phase === "off") return null;
  const label = `Bonus: CBQ complete book \u2014 ${LABEL[subject]} (PDF)`;
  return (
    <li className="lt-cc27-row" data-testid={`cbq-book-row-${subject}`}>
      <span>{label}</span>
      <button type="button" className="lt-cc27-btn" disabled={phase === "busy"} aria-label={`Download ${label}`} data-testid={`cbq-book-download-${subject}`} onClick={() => void get()}>
        {phase === "busy" ? "Preparing PDF\u2026" : phase === "failed" ? "Retry" : phase === "saved" ? "Saved \u2713" : "Download"}
      </button>
      {phase === "failed" && <span className="lt-cc27-note--bad" role="alert">That didn&rsquo;t work. Try again.</span>}
    </li>
  );
}

/**
 * BP-CBQBOOKS-1 (owner 29 Nov 2026) - a Board Pass holder's bonus: the two CBQ complete books. `subjects` is the SERVER's own list
 * (GET /api/packs/mine `boardPassBooks`: a running paid pass and the book uploaded), so nothing renders for anyone else. The server
 * checks the same entitlement again on the tap.
 */
export default function CbqBookRows({ subjects }: { subjects: readonly BoardPassBookSubject[] | undefined }) {
  if (!subjects || subjects.length === 0) return null;
  return (
    <section className="lt-cc27-block" aria-labelledby="cbq-books-h" data-testid="cbq-books-section">
      <h2 id="cbq-books-h" className="lt-cc27-block__title">Bonus: CBQ complete books</h2>
      <ul className="lt-cc27-rows">
        {subjects.map((s) => (
          <Row key={s} subject={s} />
        ))}
      </ul>
    </section>
  );
}
