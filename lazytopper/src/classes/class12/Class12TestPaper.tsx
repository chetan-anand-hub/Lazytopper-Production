import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { MathText } from "../../components/question/MathText";
import type { C12Product } from "../../lib/testSeriesC12/c12Catalogue";
import { c12PaperDef, loadC12Bank, resolveC12Paper, type C12ResolvedPaper } from "../../lib/testSeriesC12/c12Paper";
import { C12_PRODUCT_INFO, c12ProductOfPaper, c12SeriesPath, c12TestSeriesEnabled } from "../../lib/testSeriesC12/c12Products";
import { findPaper, findSubject } from "../registry";
import Class12Page, { useClass12Title } from "./Class12Page";

/**
 * `/class-12/maths/:paper/test-series/(ct|fm)/:n` (C12-TS-UI-1): ONE pinned Class 12 Test Series paper, resolved from its own
 * product's Class 12 bank (lazy chunk), every stem and option through MathText.
 *
 * ⚠ This is the paper VIEW only. The timed sitting, the upload, the scorecard, the graded sheet and My results are the Class 10
 * runner (FullMockPage / ChapterTestPage); wiring a Class 12 paper into it needs Class 12 record / session namespaces in
 * services/sessionRecords, worksheetSessionStore, progressStore and the MI front door, which this lane may not edit
 * (C12-TS-UI-1 report, [FU-C12-TS-RUNNER-RECORDS]). Until then the page says so plainly, and the flag must stay off.
 */
const SECTION_HEAD: Record<string, string> = {
  A: "Section A · MCQ and Assertion-Reason · 1 mark each",
  B: "Section B · Very short answer · 2 marks each",
  C: "Section C · Short answer · 3 marks each",
  D: "Section D · Long answer · 5 marks each",
  E: "Section E · Case studies · 4 marks each",
};
const CT_SECTION_HEAD: Record<string, string> = { ...SECTION_HEAD, D: "Section D · Long answer or case study · 4-5 marks each" };

const CSS = `
.lt-c12-q{padding:.75rem;margin:.5rem 0}
.lt-c12-q__n{font-weight:700;margin-right:.35rem}
.lt-c12-q__m{float:right;font-size:.8rem;opacity:.75}
.lt-c12-q__opts{list-style:upper-alpha;margin:.5rem 0 0 1.5rem;padding:0}
.lt-c12-q__opts li{margin:.2rem 0}
.lt-c12-q .katex-display{overflow-x:auto;overflow-y:hidden;max-width:100%}
`;

export default function Class12TestPaper() {
  const { subject, paper: paperSlug, kind: kindSeg, n: nSeg } = useParams();
  const entry = findSubject("12", subject);
  const paper = entry ? findPaper(entry, paperSlug) : null;
  const product: C12Product | null = c12ProductOfPaper(paper?.slug);
  const kind = kindSeg === "ct" ? "chapter" : kindSeg === "fm" ? "mock" : null;
  const def = product && kind ? c12PaperDef(product, kind, Number(nSeg)) : null;
  const [state, setState] = useState<{ key: string; resolved: C12ResolvedPaper | null } | null>(null);
  useClass12Title(def ? `${def.title} · Class 12 Test Series` : "Class 12 Test Series");
  const enabled = c12TestSeriesEnabled();
  useEffect(() => {
    if (!def || !product || !enabled) return undefined;
    let live = true;
    void loadC12Bank(product).then((bank) => {
      if (!live) return;
      // The view mints no sitting: a fixed tail keeps the id inside the paper's manifest prefix.
      setState({ key: def.key, resolved: resolveC12Paper(def, bank, "view", new Date(0).toISOString()) });
    });
    return () => {
      live = false;
    };
    // def is derived from the route params; its key identifies it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def?.key, product, enabled]);
  const grouped = useMemo(() => {
    const qs = state?.resolved?.paper.questions ?? [];
    const out: Array<{ section: string; items: typeof qs }> = [];
    for (const q of qs) {
      const last = out[out.length - 1];
      if (last && last.section === q.section) last.items.push(q);
      else out.push({ section: q.section, items: [q] });
    }
    return out;
  }, [state]);

  if (!entry) return <Navigate to="/class-12" replace />;
  if (!product || !def) return <Navigate to={product ? c12SeriesPath(product) : `/class-12/${entry.slug}`} replace />;
  if (!enabled) return <Navigate to={c12SeriesPath(product)} replace />;
  const info = C12_PRODUCT_INFO[product];
  const resolved = state?.key === def.key ? state.resolved : undefined;
  const heads = def.kind === "chapter" ? CT_SECTION_HEAD : SECTION_HEAD;
  return (
    <Class12Page title={def.kind === "chapter" ? "Chapter test" : "Full paper"} subtitle={`Class 12 ${info.label}`} extraCss={CSS}>
      <section data-testid="c12-ts-paper" data-key={def.key}>
        <header className="lt-et-hero">
          <span className="lt-et-cred">
            {info.shortLabel} · {def.paperCode}
          </span>
          <h1>{def.title}</h1>
          {resolved && (
            <p data-testid="c12-ts-paper-facts">
              {resolved.paper.questions.length} questions · {resolved.paper.totalMarks} marks
              {def.kind === "mock" ? " · 3 hours" : ""}
            </p>
          )}
          <p className="lt-et-note" data-testid="c12-ts-paper-note">
            Paper preview. Taking this paper with the timer, uploading your answer sheet and getting it marked open with the Class 12
            Test Series launch.
          </p>
          <Link className="lt-et-btn lt-et-btn--ghost" to={c12SeriesPath(product)}>
            ← All {info.shortLabel} tests
          </Link>
        </header>
        {resolved === undefined && <div className="lt-et-empty">Building your paper…</div>}
        {resolved === null && <div className="lt-et-empty">This paper could not be opened. Please go back and pick another.</div>}
        {resolved &&
          grouped.map((g) => (
            <div key={g.section} data-testid="c12-ts-section" data-section={g.section}>
              <h2 className="lt-et-title">{heads[g.section] ?? `Section ${g.section}`}</h2>
              {g.items.map((q) => (
                <article className="lt-et-card lt-c12-q" key={q.id} data-testid="c12-ts-q" data-id={q.id}>
                  <span className="lt-c12-q__m">
                    {q.marks} {q.marks === 1 ? "mark" : "marks"}
                  </span>
                  <span className="lt-c12-q__n">Q{q.qNumber}.</span>
                  <MathText text={q.questionText} />
                  {q.options && q.options.length > 0 && (
                    <ol className="lt-c12-q__opts">
                      {q.options.map((o, i) => (
                        <li key={i}>
                          <MathText text={o} />
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              ))}
            </div>
          ))}
      </section>
    </Class12Page>
  );
}
