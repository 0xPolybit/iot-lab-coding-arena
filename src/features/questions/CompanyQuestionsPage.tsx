import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Check,
  CircleDot,
  Clock3,
  RefreshCw,
  Target,
  Trophy,
} from "lucide-react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { usePageTitleTrail } from "../../app/titleTrailContext";
import { bankTrail } from "../../app/titleTrail.js";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { DifficultyBadge } from "../../components/ui/DifficultyBadge";
import { Button } from "../../components/ui/Button";
import { PageHeading } from "../../components/PageHeading";
import type { Attempt, CompanySheet, FirestoreDate, Question } from "../../types/models";
import { buildCompanyGroups, companyPath, resolveCompanyPage } from "./companyBank.js";
import { CompanyMark, SheetSkeleton } from "./QuestionsBankParts";
import {
  useCompanySheets,
  useMySheetAttempts,
  useMySheetRank,
  useSheetQuestions,
} from "./useWeeklyQuestions";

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

export function CompanyQuestionsPage() {
  const { user } = useAuth();
  const { companySlug } = useParams();
  const [searchParams] = useSearchParams();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const sheetsQuery = useCompanySheets();
  const sheets = sheetsQuery.data ?? emptySheets;
  const groups = useMemo(() => buildCompanyGroups(sheets), [sheets]);
  const requestedSheetId = searchParams.get("sheet") ?? searchParams.get("week");
  const resolution = useMemo(
    () => resolveCompanyPage({ groups, slug: companySlug, sheetId: requestedSheetId }),
    [companySlug, groups, requestedSheetId],
  );
  const group = resolution.status === "found" ? resolution.group : null;
  const selectedSheet = resolution.status === "found" ? resolution.sheet : null;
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
  usePageTitleTrail(group ? bankTrail({ company: group.company }) : null);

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

  if (sheetsQuery.isSuccess && resolution.status === "redirect") {
    return <Navigate to={resolution.to} replace />;
  }

  return (
    <div className="page-content weekly-questions-page">
      <PageHeading
        title="Problems Bank"
        description="Work through this company's problem set at your own pace. Active coding time breaks leaderboard ties."
        actions={
          <Button
            variant="secondary"
            size="icon"
            aria-label="Refresh"
            title="Refresh"
            onClick={() => void refresh()}
          >
            <RefreshCw size={14} aria-hidden="true" />
          </Button>
        }
      />

      {sheetsQuery.isError && (
        <ErrorState error={sheetsQuery.error} retry={() => void sheetsQuery.refetch()} />
      )}
      {sheetsQuery.isPending && <SheetSkeleton label="Loading this company" />}
      {sheetsQuery.isSuccess && resolution.status === "unknown" && (
        <EmptyState
          icon={<Building2 size={20} />}
          title="This company is not in the Problems Bank"
          description="It may have been removed, or the link may be out of date."
          action={
            <Link className="text-action" to="/questions">
              Back to the Problems Bank <ArrowLeft size={13} />
            </Link>
          }
        />
      )}

      {group && selectedSheet && lifecycle && (
        <>
          {group.sheets.length > 1 && (
            <nav className="company-sheet-switcher" aria-label={`${group.company} sheets`}>
              {group.sheets.map((item) => {
                const current = item.id === selectedSheet.id;
                return (
                  <Link
                    key={item.id}
                    className="company-sheet-tab"
                    to={companyPath(group.slug, item.id)}
                    aria-current={current ? "true" : undefined}
                  >
                    <span>{item.title}</span>
                    {item.status === "archived" && <Badge tone="quiet">Archived</Badge>}
                  </Link>
                );
              })}
            </nav>
          )}

          <section className={`competition-hero lifecycle-${lifecycle}`}>
            <div className="competition-hero-main">
              <CompanyMark company={group.company} logoUrl={group.logoUrl} />
              <div className="competition-identity">
                <div className="competition-eyebrow">
                  <span>{group.company.toUpperCase()} INTERVIEW SHEET</span>
                  <Badge tone={lifecycle === "archived" ? "quiet" : "strong"}>
                    {lifecycle === "archived" ? "Archived · practice" : "Available"}
                  </Badge>
                </div>
                <h2>{selectedSheet.title}</h2>
                <p>{group.company}</p>
              </div>
              <div className="competition-countdown countdown-active">
                <Clock3 size={15} aria-hidden="true" />
                <span>No deadline · time tracked while coding</span>
              </div>
            </div>

            <div className="competition-schedule company-sheet-summary">
              <div>
                <span>Company</span>
                <strong>{group.company}</strong>
              </div>
              <div>
                <span>Sheet status</span>
                <strong>
                  {lifecycle === "archived" ? "Archived for practice" : "Open anytime"}
                </strong>
              </div>
              <p>{selectedSheet.description || "Company interview problem set"}</p>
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
                  <small>Problems</small>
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
              Progress could not be loaded. Problems are still available.
              <button type="button" onClick={() => void attemptsQuery.refetch()}>
                Retry
              </button>
            </div>
          )}
          {leaderboardQuery.isError && (
            <div className="weekly-inline-note" role="status">
              Your current sheet rank could not be loaded. Your problems are unaffected.
            </div>
          )}

          {questionsQuery.isPending ? (
            <div className="weekly-questions-loading" role="status">
              <span className="context-signal" /> Loading problems for {group.company}…
            </div>
          ) : questionsQuery.isError ? null : questions.length === 0 ? (
            <EmptyState
              icon={<Target size={20} />}
              title="No published problems in this sheet yet"
              description="Only published problems appear here. Check its problem publication state in Admin → Problems."
            />
          ) : (
            <section className="weekly-question-panel">
              <div className="weekly-question-panel-heading">
                <div>
                  <span className="panel-kicker">INTERVIEW PRACTICE</span>
                  <h2>{group.company} problems</h2>
                </div>
                <span className="question-count-label">
                  {questions.length} {questions.length === 1 ? "problem" : "problems"}
                </span>
              </div>
              <div className="weekly-question-table" aria-label={`${selectedSheet.title} problems`}>
                <div className="weekly-question-header" aria-hidden="true">
                  <span>Problem</span>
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
                            {group.company} ·{" "}
                            {question.allowedLanguages
                              .map((language) => languageNames[language])
                              .join(" · ")}
                          </small>
                        </span>
                      </span>
                      <span className="weekly-question-difficulty">
                        <DifficultyBadge difficulty={question.difficulty} />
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
