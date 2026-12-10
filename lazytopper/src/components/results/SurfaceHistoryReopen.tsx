/**
 * SPEED-PH-1 - the read-only re-opened scorecard of SurfaceHistory, split into its own lazy
 * chunk. SurfaceHistory is mounted on /practice-hub; statically importing ResultsScorecard +
 * scorecardVariants here dragged ~40 KB gz of scorecard code into that page's first load for a
 * card that only shows after a student taps a history row. Loaded via `lazySheet` (retry +
 * failure boundary) the moment `reopen` is set. Behaviour is unchanged from the inline block.
 */
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import type { SessionRecord } from "../../services/sessionRecords";
import { practiceSetPaperKey } from "../../services/limitsClient";
import ResultsScorecard from "./ResultsScorecard";
import { storedCheckImproveScorecardVariant, storedWorksheetScorecardVariant, withMissingPage } from "./scorecardVariants";
import { buildGradedAnswersFromWorksheetResponse } from "../../services/gradedAnswerAssembly";

type WorksheetQuestions = NonNullable<Parameters<typeof storedWorksheetScorecardVariant>[1]["questions"]>;

export interface SurfaceHistoryReopenProps {
  record: SessionRecord;
  gradedDateLabel: string;
  onClose: () => void;
  onDownload: (() => void) | undefined;
  downloading: boolean;
  response: WorksheetGradeResponse | null;
  questions: WorksheetQuestions | undefined;
  onUploadSheet: (() => void) | undefined;
  /** PDF-FEEDBACK-1 - the download's "page X of N" and its honest failure line. */
  pdfProgress?: string | null;
  pdfError?: string | null;
  /** IQ-RESULTS-2 - an Important Questions check re-opened from that page's "My results": the Answer
   *  Checker's stored card (`storedCheckImproveScorecardVariant`, one question) from the stored grade, and
   *  NO detail lock - the live check on that page has none, and it is not an Answer Checker paper, so it
   *  must never spend (or be held by) the Answer Checker's free first-of-kind. Absent -> unchanged. */
  importantQuestion?: boolean;
  /** IQ-RESULTS-3 (Important Questions mode only) - the line under the title, in the student's words
   *  ("Real Numbers · Important question · 2 marks · graded 9 Dec 2026"), instead of the stored id. */
  subtitle?: string;
}

export default function SurfaceHistoryReopen({
  record,
  gradedDateLabel,
  onClose,
  onDownload,
  downloading,
  response,
  questions,
  onUploadSheet,
  pdfProgress,
  pdfError,
  importantQuestion,
  subtitle,
}: SurfaceHistoryReopenProps) {
  if (importantQuestion) {
    // IQ-RESULTS-3 - the step-by-step result ON SCREEN: the scorecard's own "Your graded answers" block
    // (steps with their marks and annotations, "How this was marked", where the marks went, the examiner
    // note), built by the SAME assembler the Chapter Test / Full Mock cards use, from the stored grade.
    // One question, so it is "Your answer", not "Question 1". Nothing is generated.
    const single = (response?.results?.length ?? 0) === 1;
    const gradedAnswers = buildGradedAnswersFromWorksheetResponse(response).map((a) => (single ? { ...a, label: "Your answer" } : a));
    const base = storedCheckImproveScorecardVariant(record, {
      gradedDateLabel,
      onDone: onClose,
      response,
      ...(onDownload ? { onDownloadGraded: onDownload, downloading } : {}),
    });
    return (
      <ResultsScorecard
        reopened
        variant={{
          ...base,
          ...(subtitle ? { subtitle } : {}),
          ...(gradedAnswers.length > 0 ? { gradedAnswers } : {}),
        }}
        onClose={onClose}
        pdfProgress={pdfProgress}
        pdfError={pdfError}
      />
    );
  }
  return (
    <ResultsScorecard
      // LIMITS-1 PR-2 - a stored re-open obeys the same server lock as the live card; the free
      // first-of-kind stays open (same key as when it was graded), the rest stay locked.
      limitKey={{
        kind: record.surface,
        resultKey: record.surface === "quick-practice" ? practiceSetPaperKey(record.questionIds) : record.id,
      }}
      reopened
      // MISSING-PAGE-1 (owner rulings A): a re-opened paper names what was missing / unreadable in the box's own words. From this
      // history list it only LISTS (the paper's own page — Worksheet / Practice — offers the upload).
      variant={withMissingPage(storedWorksheetScorecardVariant(record, {
        gradedDateLabel,
        onDone: onClose,
        onDownload,
        downloading,
        response,
        questions,
        onUploadSheet,
      }), response)}
      onClose={onClose}
      pdfProgress={pdfProgress}
      pdfError={pdfError}
    />
  );
}
