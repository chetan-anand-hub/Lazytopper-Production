import { Link } from "react-router-dom";
import SeoLandingShell from "../components/seoPages/SeoLandingShell";
import { FREE_STUDY_PATH } from "../components/seoPages/seoPages";
import { FORMULA_SHEET_MATHS_PDF, FORMULA_SHEET_PHYSICS_PDF, GRADING_RUBRIC_PDF, SYLLABUS_2027_PDF } from "../config/freeDownloads";
import { FREE_STUDY_FAQ } from "../components/seo/faqContent";
import FreePyqBundleLink from "../components/seoPages/FreePyqBundleLink";
import { FREE_PYQ_YEARS, freePyqChapters } from "../lib/packs/freePyq";
import { CC27_CREDIT, CC27_KEYWORDS_PDF, CC27_SAMPLE_CHAPTER, CC27_SAMPLE_SCIENCE_CHAPTER, CC27_SAMPLE_START_HERE } from "../config/crashCourse";

/**
 * FreeStudyMaterialClass10Page - `/free-study-material-class-10` (FREE-DL-1, owner ruling 2 Dec 2026).
 *
 * The ONE page that collects LazyTopper's free downloads (no sign-up) and the free practice pages, so a student searching for free
 * Class 10 material lands somewhere useful and meets the Answer Checker and the packs. Same signed-out, prerendered shell as the
 * other search landings. Sells nothing itself (no price, no Buy): every file is free and committed under public/. Each PDF's facts
 * were checked before it was published (the syllabus sheet against the CBSE 2026-27 curriculum and the 2027 date sheet); the
 * rubric says on its face that it is a LazyTopper guide, not a CBSE document. No "AI", no "answer key".
 */
interface FreePdf {
  href: string;
  title: string;
  what: string;
  pages: string;
  testId: string;
}

/** The free channels (short links on our domain: vercel.json redirects to the WhatsApp channel, Telegram and Discord). */
const CHANNELS: ReadonlyArray<{ label: string; href: string; what: string }> = [
  { label: "WhatsApp channel", href: "/whatsapp", what: "the Important Question of the Day every morning, with its step-marked answer, and links to new free PDFs." },
  { label: "Telegram channel", href: "/telegram", what: "the same daily question, plus free PDFs you can save and print." },
  {
    label: "Discord server",
    href: "/discord",
    what: "the freebies sorted into rooms: daily question, free Maths MCQs, free Science MCQs, formula sheets, the official CBSE sample papers, and a room to ask doubts.",
  },
];

const PDFS: readonly FreePdf[] = [
  {
    href: FORMULA_SHEET_MATHS_PDF,
    title: "Maths formula sheet: every unit",
    what: "All Class 10 Maths formulas for 2026-27, one page per unit: algebra, coordinate geometry, trigonometry values and identities, areas, volumes, statistics and probability, with board tips.",
    pages: "7 pages",
    testId: "free-dl-formula-maths",
  },
  {
    href: FORMULA_SHEET_PHYSICS_PDF,
    title: "Physics formula sheet: all 4 chapters",
    what: "Light, the Human Eye, Electricity and Magnetic Effects: formulas, sign convention, units and rules, one page per chapter.",
    pages: "4 pages",
    testId: "free-dl-formula-physics",
  },
  {
    href: SYLLABUS_2027_PDF,
    title: "Syllabus 2027: unit weightage and high-yield portions",
    what: "How many of the 80 marks each Maths and Science unit carries, the chapters in each unit, the portions most often asked in past CBSE papers, and the 2027 exam dates.",
    pages: "2 pages",
    testId: "free-dl-syllabus",
  },
  {
    href: CC27_KEYWORDS_PDF,
    title: "Must-write keywords for all 27 chapters",
    what: "The exact terms examiners look for in every Maths and Science chapter, the NCERT terms you may be asked to define, and common slips to avoid.",
    pages: "15 pages",
    testId: "free-dl-keywords",
  },
  {
    href: GRADING_RUBRIC_PDF,
    title: "Examiner-style grading rubric and self-check scorecard",
    what: "Where the step marks are in each type of Maths and Science answer, what earns full marks, where marks get cut, and a 10-point check to run on your own paper.",
    pages: "3 pages",
    testId: "free-dl-rubric",
  },
];

export default function FreeStudyMaterialClass10Page() {
  const chapters = freePyqChapters();
  const total = chapters.reduce((n, c) => n + c.count, 0);
  return (
    <SeoLandingShell
      path={FREE_STUDY_PATH}
      testId="free-study-page"
      eyebrow="CBSE Class 10 · Maths and Science · 2026-27"
      sub="Free PDFs for the 2027 boards: Maths and Physics formula sheets, chapter-wise previous year questions with solutions, the syllabus with unit marks, the must-write keywords of every chapter, an examiner-style grading rubric and sample Crash Course chapters. No sign-up needed to download."
      cta={{ to: "#free-pdfs", label: "Download the free PDFs", testId: "free-cta-hero" }}
      faq={FREE_STUDY_FAQ}
    >
      <section aria-labelledby="free-pdfs-h" id="free-pdfs">
        <h2 id="free-pdfs-h">Free PDFs to download</h2>
        <ul className="lt-seol__cards" data-testid="free-pdf-list">
          {PDFS.map((p) => (
            <li key={p.href}>
              <b>{p.title}</b> ({p.pages}). {p.what}
              <div className="lt-seol__actions">
                <a className="lt-seol__btn" href={p.href} download data-testid={p.testId}>
                  Download PDF
                </a>
              </div>
            </li>
          ))}
        </ul>
        <p className="lt-seol__fine">{CC27_CREDIT}</p>
      </section>

      <section aria-labelledby="free-pyqs-h" id="free-pyqs">
        <h2 id="free-pyqs-h">Chapter-wise PYQs with solutions (free PDFs)</h2>
        <p>
          {total} real CBSE board questions from the {FREE_PYQ_YEARS} papers, up to 30 per chapter, most-asked first. Every question is
          followed by its worked solution with CBSE step marks, and only questions on the 2026-27 syllabus are included. Each chapter
          file is free to download, no sign-up needed.
        </p>
        {(["maths", "science"] as const).map((subject) => (
          <div key={subject}>
            <h3 id={`free-pyqs-${subject}`}>{subject === "maths" ? "Maths" : "Science"} PYQs, chapter-wise</h3>
            <ul data-testid={`free-pyq-list-${subject}`}>
              {chapters
                .filter((c) => c.subject === subject)
                .map((c) => (
                  <li key={c.slug}>
                    <a href={c.href} download data-testid={`free-pyq-${c.slug}`}>
                      {c.label} PYQs (PDF)
                    </a>{" "}
                    · {c.count} questions
                  </li>
                ))}
            </ul>
            <div className="lt-seol__actions">
              <FreePyqBundleLink subject={subject} pathname={FREE_STUDY_PATH} />
            </div>
          </div>
        ))}
        <p className="lt-seol__fine">
          Want every chapter in one file? Sign in free and download all Maths or all Science PYQs as a single PDF.
        </p>
      </section>

      <section aria-labelledby="free-cc27-h">
        <h2 id="free-cc27-h">Free Crash Course 2027 sample chapters</h2>
        <p>
          One full revision sheet from each subject of the <Link to="/class-10-crash-course-2027">Class 10 Crash Course 2027</Link>, plus
          the Start Here guide with the revision plan.
        </p>
        <div className="lt-seol__actions">
          <a className="lt-seol__btn" href={CC27_SAMPLE_START_HERE} download data-testid="free-dl-cc27-start">
            Start Here guide (PDF)
          </a>
          <a className="lt-seol__btn" href={CC27_SAMPLE_CHAPTER} download data-testid="free-dl-cc27-maths">
            Maths: Triangles (PDF)
          </a>
          <a className="lt-seol__btn" href={CC27_SAMPLE_SCIENCE_CHAPTER} download data-testid="free-dl-cc27-science">
            Science: Electricity (PDF)
          </a>
        </div>
      </section>

      <section aria-labelledby="free-practice-h">
        <h2 id="free-practice-h">Free practice online</h2>
        <ul data-testid="free-practice-links">
          <li>
            <Link to="/free-mcq-class-10">Free chapter-wise MCQs</Link> for every Maths and Science chapter.
          </li>
          <li>
            <Link to="/important-question-of-the-day">Important question of the day</Link>, with its step-marked answer.
          </li>
          <li>
            <Link to="/sample-paper-class-10">Class 10 sample papers</Link> in the 2026-27 board pattern.
          </li>
          <li>
            <Link to="/cbse-marking-scheme-class-10">How the CBSE marking scheme works</Link>: section marks, step marks and where marks are lost.
          </li>
          <li>
            <Link to="/packs">PDF packs</Link> and <Link to="/cbq-packs">CBQ packs</Link>: each has a free sample.
          </li>
        </ul>
      </section>

      <section aria-labelledby="free-channels-h">
        <h2 id="free-channels-h">Free WhatsApp, Telegram and Discord channels for Class 10</h2>
        <p>LazyTopper runs three free channels for CBSE Class 10 Maths and Science. Joining costs nothing. Pick the app you already use:</p>
        <ul data-testid="free-channels">
          {CHANNELS.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noopener">
                {l.label}
              </a>
              : {l.what}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="free-check-h">
        <h2 id="free-check-h">Get your own answer marked</h2>
        <p>
          Write any answer on paper, photograph it and upload it to the <Link to="/check-improve">Answer Checker</Link>. It marks your
          answer step by step, the way a CBSE examiner marks, and shows exactly where the marks were cut. Your first check is free.
        </p>
      </section>
    </SeoLandingShell>
  );
}
