import { ProblemLink } from "../../app/DesktopProblemHandoff";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRightIcon,
  ArrowsClockwiseIcon,
  BookmarkSimpleIcon,
  BuildingsIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import type { Attempt, CompanySheet, FirestoreDate } from "../../types/models";
import {
  canonicalQuestionKey,
  companyQuestionPacks,
  questionIdsForSheet,
} from "../../data/companyQuestionPacks";
import {
  buildCompanyGroups,
  companyPath,
  filterCompanyGroups,
  problemCountForGroup,
  problemLabel,
  sheetCompanyPath,
} from "./companyBank.js";
import { CompanyResultMark, SheetSkeleton } from "./QuestionsBankParts";
import { problemBookmarkKey, problemBookmarksStorageKey, readProblemBookmarks } from "./bookmarks";
import { useCompanySheets, useMyAttempts, useSheetQuestionCounts } from "./useWeeklyQuestions";

const emptySheets: CompanySheet[] = [];
const emptyAttempts: Attempt[] = [];

function toMillis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

export function QuestionsPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const userUid = user?.uid;
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  useEffect(() => {
    if (!userUid) {
      setBookmarks([]);
      return;
    }
    const key = problemBookmarksStorageKey(userUid);
    const refreshBookmarks = () => setBookmarks(readProblemBookmarks(userUid));
    const handleStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) refreshBookmarks();
    };
    refreshBookmarks();
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [userUid]);
  const sheetsQuery = useCompanySheets();
  const sheets = sheetsQuery.data ?? emptySheets;
  const groups = useMemo(() => buildCompanyGroups(sheets), [sheets]);
  const visibleGroups = useMemo(() => filterCompanyGroups(groups, search), [groups, search]);
  // Counts cover every sheet, not only the visible ones, so searching never refetches them.
  const sheetIds = useMemo(
    () => groups.flatMap((group) => group.sheets.map((sheet) => sheet.id)),
    [groups],
  );
  const sheetCounts = useSheetQuestionCounts(sheetIds);
  const countBySheet = useMemo(
    () => new Map(sheetIds.map((sheetId, index) => [sheetId, sheetCounts[index]] as const)),
    [sheetIds, sheetCounts],
  );
  // One attempts query for the whole page; it feeds every card's solved percentage.
  const attemptsQuery = useMyAttempts(user?.uid);
  const attempts = attemptsQuery.isSuccess ? attemptsQuery.data : emptyAttempts;
  const solvedQuestionKeys = useMemo(
    () =>
      new Set(
        attempts
          .filter((attempt) => attempt.status === "solved")
          .map((attempt) => canonicalQuestionKey(attempt.weekId, attempt.questionId)),
      ),
    [attempts],
  );
  const resumeAttempt = useMemo(
    () =>
      attempts
        .filter(
          (attempt) =>
            attempt.status === "in_progress" &&
            sheetIds.includes(attempt.weekId) &&
            questionIdsForSheet(attempt.weekId).includes(attempt.questionId) &&
            !solvedQuestionKeys.has(canonicalQuestionKey(attempt.weekId, attempt.questionId)),
        )
        .sort((left, right) => {
          const leftTime = left.updatedAt ?? left.startedAt;
          const rightTime = right.updatedAt ?? right.startedAt;
          return (rightTime ? toMillis(rightTime) : 0) - (leftTime ? toMillis(leftTime) : 0);
        })[0],
    [attempts, sheetIds, solvedQuestionKeys],
  );
  const resumeQuestion = resumeAttempt
    ? companyQuestionPacks
        .find((sheet) => sheet.id === resumeAttempt.weekId)
        ?.questions.find((question) => question.id === resumeAttempt.questionId)
    : null;
  const bookmarkedProblems = useMemo(() => {
    const saved = new Set(bookmarks);
    return companyQuestionPacks.flatMap((sheet) =>
      sheet.questions
        .filter((question) => saved.has(problemBookmarkKey(sheet.id, question.id)))
        .map((question) => ({ ...question, sheetId: sheet.id, company: sheet.company })),
    );
  }, [bookmarks]);
  const progressByCompany = useMemo(() => {
    const solvedQuestionKeys = new Set(
      attempts
        .filter((attempt) => attempt.status === "solved")
        .map((attempt) => canonicalQuestionKey(attempt.weekId, attempt.questionId)),
    );

    return new Map(
      groups.map((group) => {
        const total = problemCountForGroup(group, (sheetId) => countBySheet.get(sheetId));
        let solved = 0;
        for (const sheet of group.sheets) {
          solved += questionIdsForSheet(sheet.id).filter((questionId) =>
            solvedQuestionKeys.has(canonicalQuestionKey(sheet.id, questionId)),
          ).length;
        }
        const percentage =
          typeof total === "number" && total > 0
            ? Math.max(0, Math.min(100, Math.round((100 * solved) / total)))
            : 0;
        return [group.slug, { percentage, solved, total }] as const;
      }),
    );
  }, [attempts, countBySheet, groups]);

  // Old /questions?sheet=<id> links move to the company page that owns the sheet.
  const legacySheetId = searchParams.get("sheet") ?? searchParams.get("week");
  const legacyPath = sheetsQuery.isSuccess ? sheetCompanyPath(groups, legacySheetId) : null;
  if (legacyPath) return <Navigate to={legacyPath} replace />;

  const resumeSheet = resumeAttempt
    ? sheets.find((sheet) => sheet.id === resumeAttempt.weekId)
    : undefined;

  return (
    <div className="page-content bank-page">
      <header className="page-header">
        <h1>Problems Bank</h1>
        <div className="page-search">
          <MagnifyingGlassIcon size={16} aria-hidden="true" />
          <input
            type="search"
            id="company-search"
            aria-keyshortcuts="Control+k Meta+k"
            title="Search companies and sheets (Ctrl+K)"
            aria-label="Search companies and sheets"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search companies or sheets"
            autoComplete="off"
          />
        </div>
        <button
          type="button"
          className="page-icon-button"
          aria-label="Refresh the Problems Bank"
          title="Refresh"
          onClick={() => void sheetsQuery.refetch()}
        >
          <ArrowsClockwiseIcon
            size={16}
            aria-hidden="true"
            className={sheetsQuery.isFetching ? "is-refreshing" : undefined}
          />
        </button>
      </header>

      {sheetsQuery.isError && (
        <ErrorState error={sheetsQuery.error} retry={() => void sheetsQuery.refetch()} />
      )}
      {sheetsQuery.isPending && <SheetSkeleton label="Loading the Problems Bank" />}

      {resumeAttempt && resumeQuestion && (
        <ProblemLink
          className="bank-resume"
          to={`/sheet/${encodeURIComponent(resumeAttempt.weekId)}/question/${encodeURIComponent(resumeAttempt.questionId)}`}
        >
          {resumeSheet && (
            <CompanyResultMark company={resumeSheet.company} logoUrl={resumeSheet.companyLogoUrl} />
          )}
          <span className="bank-resume-copy">
            <strong>{resumeQuestion.title}</strong>
            <small>{resumeSheet?.company}</small>
          </span>
          <span className="bank-resume-action">
            Resume
            <ArrowRightIcon size={14} aria-hidden="true" />
          </span>
        </ProblemLink>
      )}

      {bookmarkedProblems.length > 0 && (
        <ul className="bank-saved" aria-label="Saved problems">
          {bookmarkedProblems.map((question) => (
            <li key={`${question.sheetId}/${question.id}`}>
              <ProblemLink
                to={`/sheet/${encodeURIComponent(question.sheetId)}/question/${encodeURIComponent(question.id)}`}
                title={`Saved problem from ${question.company}`}
              >
                <BookmarkSimpleIcon size={14} weight="fill" aria-hidden="true" />
                {question.title}
              </ProblemLink>
            </li>
          ))}
        </ul>
      )}

      {sheetsQuery.isSuccess && groups.length > 0 && (
        <section aria-label="Companies">
          {visibleGroups.length > 0 ? (
            <ul className="bank-grid">
              {visibleGroups.map((group) => {
                const progress = progressByCompany.get(group.slug);
                const percentage = progress?.percentage ?? 0;
                return (
                  <li key={group.slug}>
                    <Link className="bank-card" to={companyPath(group.slug)}>
                      <CompanyResultMark company={group.company} logoUrl={group.logoUrl} />
                      <strong>{group.company}</strong>
                      <small>
                        {progress?.solved
                          ? `${progress.solved} of ${progress.total} solved`
                          : problemLabel(
                              problemCountForGroup(group, (sheetId) => countBySheet.get(sheetId)),
                            )}
                      </small>
                      <span
                        className="bank-progress"
                        role="progressbar"
                        aria-label={`${group.company} solved progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percentage}
                        data-empty={percentage === 0 || undefined}
                      >
                        <span style={{ width: `${percentage}%` }} />
                      </span>
                      {group.archived && (
                        <span className="bank-card-status">
                          <Badge tone="quiet">Archived</Badge>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="bank-empty" role="status">
              No companies match “{search.trim()}”. Try a company name or a sheet title.
            </p>
          )}
        </section>
      )}

      {sheetsQuery.isSuccess && groups.length === 0 && (
        <EmptyState
          icon={<BuildingsIcon size={20} />}
          title="No companies in the bank yet"
          description="Published company problem sets will appear here when an administrator adds them."
        />
      )}
    </div>
  );
}
