/**
 * C12-MARKED-SAMPLE-1 (owner 25 Dec 2026) - one REAL marked answer beside the Class 12 price: Question 14 (5 marks) of a graded
 * Class 12 Physics chapter test (CT-C12P-18-S2, Ray Optics, graded 21 Dec 2026, 27.5 / 33). Every mark, the written lines and the
 * mistake type are that sheet's own; steps 1-3 are shown as one row. It is our own test account's paper, never a student's, and the
 * card says so. Static text: no fetch, no image.
 */
const ROWS = [
  { id: "a", ok: true, step: "Steps 1 to 3", mark: "3/3", wrote: "M = (10/2.5)(1 + 25/6.25) = 4 × 5 = 20", note: "Correct" },
  { id: "b", ok: false, step: "Step 4", mark: "0/1", wrote: "15 − 6.25 = 9.75 cm", note: "Calculation slip: 15 − 6.25 is 8.75 cm" },
  { id: "c", ok: true, step: "Step 5", mark: "1/1", wrote: "M = (9.75/2.52) × (25/6.25) = 15.5", note: "Method correct on the carried-forward value" },
] as const;

export function C12MarkedSample() {
  return (
    <section className="lt-c12-sample" aria-labelledby="c12-sample-h" data-testid="c12-marked-sample">
      <div className="lt-c12-sample__head">
        <h2 id="c12-sample-h" className="lt-c12-sample__h">
          How a written answer is marked
        </h2>
        <strong className="lt-c12-sample__score">4/5</strong>
      </div>
      <p className="lt-c12-sample__src">Class 12 Physics, compound microscope, 5 marks. A real result from our own test paper.</p>
      <ol className="lt-c12-sample__rows">
        {ROWS.map((r) => (
          <li key={r.id} className={`lt-c12-sample__row${r.ok ? "" : " lt-c12-sample__row--lost"}`}>
            <span className="lt-c12-sample__step">{r.step}</span>
            <strong className="lt-c12-sample__mark">{r.mark}</strong>
            <span className="lt-c12-sample__wrote">{r.wrote}</span>
            <span className="lt-c12-sample__note">{r.note}</span>
          </li>
        ))}
      </ol>
      <p className="lt-c12-sample__foot">One slip cost 1 mark. The next step still earned full marks.</p>
    </section>
  );
}
