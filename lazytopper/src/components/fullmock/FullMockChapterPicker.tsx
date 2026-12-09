/**
 * FM-CUSTOM-1 - the "Choose chapters" picker on the Full Mock page (lazy chunk). One subject per paper, at least three chapters;
 * the paper is still the full 80-mark board blueprint (A-E, 3 hours), drawn only from the chosen chapters.
 *
 * HONEST SHORTFALL (the cleaner of the two options the owner allowed): if the chosen chapters cannot fill a section's board count,
 * the picker says WHICH section is short and how many questions it has, and asks for another chapter - "Build my paper" stays off.
 * A custom paper is therefore always a full 80-mark paper; nothing is padded or invented. (On today's bank every 3-chapter
 * combination fills every section - fullMockCustom.test.ts - so this only guards a thinner bank.)
 *
 * Responsive by CSS alone (one component, 360px -> desktop): a one-column checklist on a phone, two columns from 640px.
 */
import { useEffect, useMemo, useState } from "react";
import { fullMockChapterWeights, type FMSection, type FMSubject } from "./fullMockBlueprint";
import { MIN_CUSTOM_CHAPTERS } from "../../lib/fullmock/customPaper";

export interface FullMockChapterPickerProps {
  subject: FMSubject;
  /** The chapters chosen before (e.g. "Change chapters"), canonical slugs. */
  initial?: readonly string[];
  onSubject: (subject: FMSubject) => void;
  onConfirm: (chapters: string[]) => void;
  onFullSyllabus: () => void;
  /** Injected for tests; the page passes the lazy customDraw.customAvailability. */
  availability: (
    subject: FMSubject,
    chapters: readonly string[],
  ) => Promise<Array<{ section: FMSection; label: string; available: number; target: number }>>;
}

type Avail = { key: string; rows: Array<{ section: FMSection; label: string; available: number; target: number }> | null; failed: boolean };

export default function FullMockChapterPicker(props: FullMockChapterPickerProps) {
  const { subject, availability } = props;
  const chapters = useMemo(() => fullMockChapterWeights(subject), [subject]);
  const [chosen, setChosen] = useState<string[]>(() => (props.initial ?? []).filter((s) => chapters.some((c) => c.slug === s)));
  const [avail, setAvail] = useState<Avail | null>(null);
  const ordered = chapters.filter((c) => chosen.includes(c.slug)).map((c) => c.slug);
  const key = `${subject}|${ordered.join(",")}`;
  const enough = ordered.length >= MIN_CUSTOM_CHAPTERS;

  useEffect(() => {
    if (!enough) return undefined;
    let live = true;
    setAvail({ key, rows: null, failed: false });
    availability(subject, ordered)
      .then((rows) => live && setAvail({ key, rows, failed: false }))
      .catch(() => live && setAvail({ key, rows: null, failed: true }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enough]);

  const current = avail && avail.key === key ? avail : null;
  const short = current?.rows ? current.rows.filter((r) => r.available < r.target) : [];
  const ready = enough && !!current?.rows && short.length === 0;
  const toggle = (slug: string) => setChosen((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]));

  return (
    <div className="lt-fmc" data-testid="fm-custom-picker">
      <div className="lt-fmc__seg" role="group" aria-label="Subject">
        {(["Maths", "Science"] as const).map((s) => (
          <button key={s} type="button" aria-pressed={subject === s} data-testid={`fm-custom-subject-${s}`} onClick={() => s !== subject && props.onSubject(s)}>
            {s}
          </button>
        ))}
      </div>
      <p className="lt-fmc__lede">
        Pick at least {MIN_CUSTOM_CHAPTERS} {subject} chapters. You still get a full board paper — 80 marks, Sections A–E, 3 hours — with every
        question from your chapters. Good for a unit test, a mid-term or a half-yearly.
      </p>
      <fieldset className="lt-fmc__list">
        <legend className="lt-fmc__legend">Chapters</legend>
        {chapters.map((c) => (
          <label key={c.slug} className={`lt-fmc__item${chosen.includes(c.slug) ? " lt-fmc__item--on" : ""}`}>
            <input type="checkbox" checked={chosen.includes(c.slug)} onChange={() => toggle(c.slug)} data-testid={`fm-custom-ch-${c.slug}`} />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="lt-fmc__status" role="status" data-testid="fm-custom-status">
        {!enough
          ? `${ordered.length} chosen · choose at least ${MIN_CUSTOM_CHAPTERS}`
          : current?.failed
            ? "We couldn’t check these chapters just now. Check your connection and try again."
            : !current?.rows
              ? `${ordered.length} chosen · checking the questions…`
              : short.length > 0
                ? null
                : `${ordered.length} chosen · a full 80-mark paper is ready`}
      </div>
      {short.length > 0 && (
        <div className="lt-fmc__short" role="alert" data-testid="fm-custom-short">
          {short.map((r) => (
            <div key={r.section}>
              Section {r.section} ({r.label.toLowerCase()}): these chapters have {r.available} of the {r.target} questions a board paper needs.
            </div>
          ))}
          <div>Add another chapter to make a full 80-mark paper.</div>
        </div>
      )}
      <div className="lt-fmc__actions">
        <button type="button" className="lt-ct__btn lt-ct__btn--primary" disabled={!ready} onClick={() => props.onConfirm(ordered)} data-testid="fm-custom-build">
          Build my paper →
        </button>
        <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={props.onFullSyllabus} data-testid="fm-custom-full">
          Full syllabus instead
        </button>
      </div>
    </div>
  );
}
