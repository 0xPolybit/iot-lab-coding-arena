import { useEffect, useMemo, useState } from "react";
import { Bookmark, Building2, RefreshCw, Search } from "lucide-react";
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

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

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
        return [group.slug, percentage] as const;
      }),
    );
  }, [attempts, countBySheet, groups]);

  // Old /questions?sheet=<id> links move to the company page that owns the sheet.
  const legacySheetId = searchParams.get("sheet") ?? searchParams.get("week");
  const legacyPath = sheetsQuery.isSuccess ? sheetCompanyPath(groups, legacySheetId) : null;
  if (legacyPath) return <Navigate to={legacyPath} replace />;

  return (
    <div className="page-content weekly-questions-page">
      <div className="problems-bank-toolbar">
        <button
          type="button"
          className="problems-bank-refresh"
          aria-label="Refresh the Problems Bank"
          title="Refresh"
          onClick={() => void sheetsQuery.refetch()}
        >
          <RefreshCw
            size={14}
            strokeWidth={1.6}
            aria-hidden="true"
            className={sheetsQuery.isFetching ? "is-refreshing" : undefined}
          />
        </button>
      </div>

      {sheetsQuery.isError && (
        <ErrorState error={sheetsQuery.error} retry={() => void sheetsQuery.refetch()} />
      )}
      {sheetsQuery.isPending && <SheetSkeleton label="Loading the Problems Bank" />}

      {resumeAttempt && resumeQuestion && (
        <Link
          className="resume-problem-link"
          to={`/sheet/${encodeURIComponent(resumeAttempt.weekId)}/question/${encodeURIComponent(resumeAttempt.questionId)}`}
        >
          <span>Resume last problem</span>
          <strong>{resumeQuestion.title}</strong>
          <small>
            {companyQuestionPacks.find((sheet) => sheet.id === resumeAttempt.weekId)?.company}
          </small>
        </Link>
      )}

      {bookmarkedProblems.length > 0 && (
        <section className="saved-problems-section" aria-labelledby="saved-problems-title">
          <header>
            <h2 id="saved-problems-title">
              <Bookmark size={14} aria-hidden="true" /> Saved problems
            </h2>
            <span>{bookmarkedProblems.length}</span>
          </header>
          <ul>
            {bookmarkedProblems.map((question) => (
              <li key={`${question.sheetId}/${question.id}`}>
                <Link
                  to={`/sheet/${encodeURIComponent(question.sheetId)}/question/${encodeURIComponent(question.id)}`}
                >
                  <strong>{question.title}</strong>
                  <span>{question.company}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {sheetsQuery.isSuccess && groups.length > 0 && (
        <section className="company-sheet-browser" aria-label="Find a company">
          <div className="company-sheet-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search companies and sheets"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search companies or sheets…"
              autoComplete="off"
            />
            <span className="company-sheet-search-count" aria-live="polite">
              {countLabel(visibleGroups.length, "company", "companies")}
            </span>
          </div>
          {visibleGroups.length > 0 ? (
            <ul className="company-sheet-results" aria-label="Companies">
              {visibleGroups.map((group) => {
                const percentage = progressByCompany.get(group.slug) ?? 0;
                return (
                  <li key={group.slug}>
                    <Link className="company-sheet-result" to={companyPath(group.slug)}>
                      <span
                        className="company-sheet-result-progress"
                        role="progressbar"
                        aria-label={`${group.company} solved progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percentage}
                      >
                        <span
                          className="company-sheet-result-progress-fill"
                          aria-hidden="true"
                          style={{ width: `${percentage}%` }}
                        />
                      </span>
                      <CompanyResultMark company={group.company} logoUrl={group.logoUrl} />
                      <span className="company-sheet-result-copy">
                        <strong>{group.company}</strong>
                        <small>
                          {problemLabel(
                            problemCountForGroup(group, (sheetId) => countBySheet.get(sheetId)),
                          )}
                        </small>
                      </span>
                      {group.archived && (
                        <span className="company-sheet-result-status">
                          <Badge tone="quiet">Archived</Badge>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="company-sheet-search-empty" role="status">
              No companies match “{search.trim()}”. Try a company name or a sheet title.
            </p>
          )}
        </section>
      )}

      {sheetsQuery.isSuccess && groups.length === 0 && (
        <EmptyState
          icon={<Building2 size={20} />}
          title="No companies in the bank yet"
          description="Published company problem sets will appear here when an administrator adds them."
        />
      )}
    </div>
  );
}
