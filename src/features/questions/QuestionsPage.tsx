import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Check,
  CircleDot,
  Clock3,
  Search,
  RefreshCw,
  Target,
  Trophy,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { PageHeading } from "../../components/PageHeading";
import type { Attempt, CompanySheet, FirestoreDate, Question } from "../../types/models";
import { selectFeaturedSheet } from "./weekSelection.js";
import {
  useCompanySheets,
  useMySheetAttempts,
  useMySheetRank,
  useSheetQuestions,
} from "./useWeeklyQuestions";

const difficultyTone = { easy: "signal", medium: "warning", hard: "danger" } as const;
const languageNames = {
  rust: "Rust",
  cpp: "C++20",
  python: "Python 3",
  java: "Java",
  javascript: "Node.js",
} as const;
const emptySheets: CompanySheet[] = [];
const emptyQuestions: Question[] = [];
const emptyAttempts: Attempt[] = [];

function toMillis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

function elapsedLabel(milliseconds: number | null): string {
  if (milliseconds === null) return "—";
  const minutes = Math.floor(milliseconds / 60_000);
  if (minutes < 1) return "<1 min";
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours > 0) return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
  return `${minutes}m`;
}

function questionState(questionId: string, attempts: Attempt[], now: number) {
  const matching = attempts.filter((attempt) => attempt.questionId === questionId);
  const solved = matching.find((attempt) => attempt.status === "solved");
  const inProgress = matching.find((attempt) => attempt.status === "in_progress");

  if (solved) {
    const duration =
      typeof solved.elapsedMs === "number"
        ? solved.elapsedMs
        : solved.solvedAt && solved.startedAt
          ? Math.max(0, toMillis(solved.solvedAt) - toMillis(solved.startedAt))
          : null;
    return { status: "solved" as const, elapsedMs: duration };
  }
  if (matching.length === 0) return { status: "not_started" as const, elapsedMs: null };
  if (inProgress) {
    return {
      status: "attempted" as const,
      elapsedMs:
        typeof inProgress.elapsedMs === "number"
          ? inProgress.elapsedMs
          : inProgress.startedAt
            ? Math.max(0, now - toMillis(inProgress.startedAt))
            : null,
    };
  }
  return { status: "attempted" as const, elapsedMs: null };
}

function CompanyMark({ sheet }: { sheet: CompanySheet }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="competition-company-mark" role="img" aria-label={`${sheet.company} logo`}>
      {sheet.companyLogoUrl && !imageFailed ? (
        <img
          src={sheet.companyLogoUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{sheet.company.slice(0, 1).toUpperCase()}</span>
      )}
    </div>
  );
}

function CompanySheetResultMark({ sheet }: { sheet: CompanySheet }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <span className="company-sheet-result-mark" aria-hidden="true">
      {sheet.companyLogoUrl && !imageFailed ? (
        <img
          src={sheet.companyLogoUrl}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        sheet.company.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}

function SheetSkeleton() {
  return (
    <div className="weekly-skeleton" role="status" aria-label="Loading company sheets">
      <div className="weekly-skeleton-hero" />
      <div className="weekly-skeleton-row" />
      <div className="weekly-skeleton-row" />
      <div className="weekly-skeleton-row" />
    </div>
  );
}

export function QuestionsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const sheetsQuery = useCompanySheets();
  const sheets = sheetsQuery.data ?? emptySheets;
  const featuredSheet = useMemo(() => selectFeaturedSheet(sheets), [sheets]);
  const requestedSheetId = searchParams.get("sheet") ?? searchParams.get("week");
  const selectedSheet =
    sheets.find((sheet) => sheet.id === requestedSheetId) ?? featuredSheet ?? null;
  const lifecycle = selectedSheet
    ? selectedSheet.status === "archived"
      ? "archived"
      : "active"
    : null;
  const questionsQuery = useSheetQuestions(selectedSheet?.id);
  const attemptsQuery = useMySheetAttempts(user?.uid, selectedSheet?.id);
  const leaderboardQuery = useMySheetRank(user?.uid, selectedSheet?.id);
  const questions = questionsQuery.data ?? emptyQuestions;
  const attempts = attemptsQuery.data ?? emptyAttempts;
  const visibleSheets = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    if (!needle) return sheets;
    return sheets.filter((sheet) =>
      `${sheet.company} ${sheet.title}`.toLocaleLowerCase().includes(needle),
    );
  }, [search, sheets]);
  const questionProgress = useMemo(
    () =>
      new Map(
        questions.map((question) => [question.id, questionState(question.id, attempts, now)]),
      ),
    [attempts, now, questions],
  );
  const solvedCount = [...questionProgress.values()].filter(
    (item) => item.status === "solved",
  ).length;
  const attemptedCount = [...questionProgress.values()].filter(
    (item) => item.status !== "not_started",
  ).length;

  function selectSheet(sheetId: string) {
    const next = new URLSearchParams(searchParams);
    next.set("sheet", sheetId);
    next.delete("week");
    setSearchParams(next);
  }

  async function refresh() {
    await sheetsQuery.refetch();
    if (selectedSheet) {
      await Promise.all([
        questionsQuery.refetch(),
        attemptsQuery.refetch(),
        leaderboardQuery.refetch(),
      ]);
    }
  }

  return (
    <div className="page-content weekly-questions-page">
      <PageHeading
        title="Company Sheets"
        description="Explore interview question sets by company. Work at your own pace; active coding time breaks leaderboard ties."
        actions={
          <Button variant="secondary" size="sm" onClick={() => void refresh()}>
            <RefreshCw size={14} /> Refresh
          </Button>
        }
      />

      {sheetsQuery.isError && (
        <ErrorState error={sheetsQuery.error} retry={() => void sheetsQuery.refetch()} />
      )}
      {sheetsQuery.isPending && <SheetSkeleton />}

      {sheetsQuery.isSuccess && sheets.length > 0 && (
        <section className="company-sheet-browser" aria-label="Find a company sheet">
          <label className="company-sheet-search">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search company sheets</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search companies or sheets…"
              autoComplete="off"
            />
            <kbd>
              {visibleSheets.length} {visibleSheets.length === 1 ? "sheet" : "sheets"}
            </kbd>
          </label>
          {visibleSheets.length > 0 ? (
            <div className="company-sheet-results" aria-label="Company sheet results">
              {visibleSheets.map((sheet) => {
                const isSelected = selectedSheet?.id === sheet.id;
                return (
                  <button
                    className={`company-sheet-result${isSelected ? " selected" : ""}`}
                    type="button"
                    key={sheet.id}
                    aria-pressed={isSelected}
                    onClick={() => selectSheet(sheet.id)}
                  >
                    <CompanySheetResultMark sheet={sheet} />
                    <span className="company-sheet-result-copy">
                      <strong>{sheet.company}</strong>
                      <small>{sheet.title}</small>
                    </span>
                    {sheet.status === "archived" && <Badge tone="quiet">Archived</Badge>}
                    {isSelected && (
                      <span className="company-sheet-selection-mark" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="company-sheet-search-empty" role="status">
              No company sheets match “{search.trim()}”. Try a company name or sheet title.
            </p>
          )}
        </section>
      )}

      {sheetsQuery.isSuccess && !selectedSheet && (
        <EmptyState
          icon={<Building2 size={20} />}
          title="No company sheets yet"
          description="Published company interview sets will appear here when an administrator adds them."
        />
      )}

      {selectedSheet && lifecycle && !sheetsQuery.isPending && (
        <>
          <section className={`competition-hero lifecycle-${lifecycle}`}>
            <div className="competition-hero-main">
              <CompanyMark key={selectedSheet.id} sheet={selectedSheet} />
              <div className="competition-identity">
                <div className="competition-eyebrow">
                  <span>{selectedSheet.company.toUpperCase()} INTERVIEW SHEET</span>
                  <Badge tone={lifecycle === "archived" ? "quiet" : "signal"}>
                    {lifecycle === "archived" ? "Archived · practice" : "Available"}
                  </Badge>
                </div>
                <h2>{selectedSheet.title}</h2>
                <p>{selectedSheet.company}</p>
              </div>
              <div className="competition-countdown countdown-active">
                <Clock3 size={15} aria-hidden="true" />
                <span>No deadline · time tracked while coding</span>
              </div>
            </div>

            <div className="competition-schedule company-sheet-summary">
              <div>
                <span>Company</span>
                <strong>{selectedSheet.company}</strong>
              </div>
              <div>
                <span>Sheet status</span>
                <strong>
                  {lifecycle === "archived" ? "Archived for practice" : "Open anytime"}
                </strong>
              </div>
              <p>{selectedSheet.description || "Company interview question set"}</p>
            </div>

            <div className="competition-metrics" aria-label="Your company sheet progress">
              <div className="competition-metric">
                <span className="metric-icon metric-solved">
                  <Check size={15} />
                </span>
                <span>
                  <strong>
                    {attemptsQuery.isPending || attemptsQuery.isError ? "—" : solvedCount}
                  </strong>
                  <small>Solved</small>
                </span>
              </div>
              <div className="competition-metric">
                <span className="metric-icon metric-attempted">
                  <Target size={15} />
                </span>
                <span>
                  <strong>
                    {attemptsQuery.isPending || attemptsQuery.isError ? "—" : attemptedCount}
                  </strong>
                  <small>Attempted</small>
                </span>
              </div>
              <div className="competition-metric">
                <span className="metric-icon metric-total">
                  <CircleDot size={15} />
                </span>
                <span>
                  <strong>{questionsQuery.isPending ? "—" : questions.length}</strong>
                  <small>Questions</small>
                </span>
              </div>
              <div className="competition-metric">
                <span className="metric-icon metric-rank">
                  <Trophy size={15} />
                </span>
                <span>
                  <strong>
                    {leaderboardQuery.isPending ? "—" : (leaderboardQuery.data?.rank ?? "—")}
                  </strong>
                  <small>Sheet rank</small>
                </span>
              </div>
            </div>
          </section>

          {attemptsQuery.isError && (
            <div className="weekly-inline-error" role="status">
              Progress could not be loaded. Questions are still available.
              <button type="button" onClick={() => void attemptsQuery.refetch()}>
                Retry
              </button>
            </div>
          )}
          {leaderboardQuery.isError && (
            <div className="weekly-inline-note" role="status">
              Your current sheet rank could not be loaded. Your questions are unaffected.
            </div>
          )}

          {questionsQuery.isPending ? (
            <div className="weekly-questions-loading" role="status">
              <span className="context-signal" /> Loading questions for {selectedSheet.company}…
            </div>
          ) : questionsQuery.isError ? null : questions.length === 0 ? (
            <EmptyState
              icon={<Target size={20} />}
              title="No published questions in this sheet yet"
              description="Only published questions appear here. Check its question publication state in Admin → Questions."
            />
          ) : (
            <section className="weekly-question-panel">
              <div className="weekly-question-panel-heading">
                <div>
                  <span className="panel-kicker">INTERVIEW PRACTICE</span>
                  <h2>{selectedSheet.company} questions</h2>
                </div>
                <span className="question-count-label">
                  {questions.length} {questions.length === 1 ? "question" : "questions"}
                </span>
              </div>
              <div
                className="weekly-question-table"
                aria-label={`${selectedSheet.title} questions`}
              >
                <div className="weekly-question-header" aria-hidden="true">
                  <span>Question</span>
                  <span>Difficulty</span>
                  <span>Status</span>
                  <span>Elapsed</span>
                  <span>Points</span>
                  <span />
                </div>
                {questions.map((question) => {
                  const progress = questionProgress.get(question.id) ?? {
                    status: "not_started" as const,
                    elapsedMs: null,
                  };
                  const statusLabel = attemptsQuery.isError
                    ? "Unavailable"
                    : attemptsQuery.isPending
                      ? "Loading"
                      : progress.status === "solved"
                        ? "Solved"
                        : progress.status === "attempted"
                          ? "Attempted"
                          : "Not started";
                  const visibleStatus = attemptsQuery.isSuccess ? progress.status : "unknown";
                  return (
                    <Link
                      className={`weekly-question-row question-${visibleStatus}`}
                      to={`/sheet/${encodeURIComponent(selectedSheet.id)}/question/${encodeURIComponent(question.id)}`}
                      key={question.id}
                      aria-label={`${question.order}. ${question.title}, ${question.difficulty}, ${statusLabel}`}
                    >
                      <span className="weekly-question-title">
                        <span className="weekly-question-number">
                          {String(question.order).padStart(2, "0")}
                        </span>
                        <span>
                          <strong>{question.title}</strong>
                          <small>
                            {selectedSheet.company} ·{" "}
                            {question.allowedLanguages
                              .map((language) => languageNames[language])
                              .join(" · ")}
                          </small>
                        </span>
                      </span>
                      <span className="weekly-question-difficulty">
                        <Badge tone={difficultyTone[question.difficulty]}>
                          {question.difficulty}
                        </Badge>
                      </span>
                      <span className={`weekly-question-status state-${visibleStatus}`}>
                        {progress.status === "solved" && attemptsQuery.isSuccess ? (
                          <Check size={13} />
                        ) : (
                          <CircleDot size={13} />
                        )}
                        {statusLabel}
                      </span>
                      <span className="weekly-question-elapsed">
                        {progress.elapsedMs !== null && <Clock3 size={13} aria-hidden="true" />}
                        {elapsedLabel(progress.elapsedMs)}
                      </span>
                      <span className="weekly-question-points">
                        {question.points > 0 ? `${question.points} pts` : "—"}
                      </span>
                      <ArrowUpRight className="weekly-question-open" size={15} aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
              {attemptsQuery.isPending && (
                <p className="weekly-progress-pending">Loading your saved progress…</p>
              )}
              <Link
                className="weekly-editor-link"
                to={`/arena?sheetId=${encodeURIComponent(selectedSheet.id)}`}
              >
                Open the full editor workspace <ArrowUpRight size={14} />
              </Link>
            </section>
          )}
        </>
      )}
    </div>
  );
}
