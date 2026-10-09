import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDot,
  Clock3,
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
import type { Attempt, FirestoreDate, Question, Week } from "../../types/models";
import { getWeekLifecycle, selectFeaturedWeek, type WeekLifecycle } from "./weekSelection.js";
import {
  useCompetitionWeeks,
  useMyWeekAttempts,
  useMyWeekRank,
  useWeekQuestions,
} from "./useWeeklyQuestions";

const difficultyTone = { easy: "signal", medium: "warning", hard: "danger" } as const;
const lifecycleTone = {
  active: "signal",
  upcoming: "warning",
  completed: "quiet",
  archived: "quiet",
} as const;
const lifecycleLabel = {
  active: "Live now",
  upcoming: "Upcoming",
  completed: "Completed",
  archived: "Archived",
} as const;
const languageNames = {
  rust: "Rust",
  cpp: "C++20",
  python: "Python 3",
  java: "Java",
  javascript: "Node.js",
} as const;
const emptyWeeks: Week[] = [];
const emptyQuestions: Question[] = [];
const emptyAttempts: Attempt[] = [];

function toMillis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

function useCompetitionClock(): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return now;
}

function formatDateTime(value: FirestoreDate): string {
  const date = value instanceof Date ? value : value.toDate();
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatRemaining(milliseconds: number): string {
  const totalMinutes = Math.max(0, Math.floor(milliseconds / 60_000));
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function countdownText(week: Week, lifecycle: WeekLifecycle, now: number): string {
  if (lifecycle === "active") return `Ends in ${formatRemaining(toMillis(week.endsAt) - now)}`;
  if (lifecycle === "upcoming")
    return `Starts in ${formatRemaining(toMillis(week.startsAt) - now)}`;
  if (lifecycle === "archived") return "Archived challenge";
  return "Challenge complete";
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

function CompanyMark({ week }: { week: Week }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="competition-company-mark" role="img" aria-label={`${week.company} logo`}>
      {week.companyLogoUrl && !imageFailed ? (
        <img
          src={week.companyLogoUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{week.company.slice(0, 1).toUpperCase()}</span>
      )}
    </div>
  );
}

function WeekSkeleton() {
  return (
    <div className="weekly-skeleton" role="status" aria-label="Loading weekly questions">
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
  const now = useCompetitionClock();
  const weeksQuery = useCompetitionWeeks();
  const weeks = weeksQuery.data ?? emptyWeeks;
  const featuredWeek = useMemo(() => selectFeaturedWeek(weeks, new Date(now)), [weeks, now]);
  const requestedWeekId = searchParams.get("week");
  const selectedWeek = weeks.find((week) => week.id === requestedWeekId) ?? featuredWeek ?? null;
  const lifecycle = selectedWeek ? getWeekLifecycle(selectedWeek, new Date(now)) : null;
  const weekIsUpcoming = lifecycle === "upcoming";
  const weekQuestions = useWeekQuestions(selectedWeek?.id, !weekIsUpcoming);
  const weekAttempts = useMyWeekAttempts(user?.uid, selectedWeek?.id, !weekIsUpcoming);
  const leaderboardEntry = useMyWeekRank(
    user?.uid,
    selectedWeek?.id,
    selectedWeek?.penaltyMinutes,
    !weekIsUpcoming,
  );
  const questions = weekQuestions.data ?? emptyQuestions;
  const attempts = weekAttempts.data ?? emptyAttempts;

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

  function selectWeek(weekId: string) {
    const next = new URLSearchParams(searchParams);
    next.set("week", weekId);
    setSearchParams(next);
  }

  async function refresh() {
    await weeksQuery.refetch();
    if (selectedWeek && !weekIsUpcoming) {
      await Promise.all([
        weekQuestions.refetch(),
        weekAttempts.refetch(),
        leaderboardEntry.refetch(),
      ]);
    }
  }

  const weekQueryError = weeksQuery.error ?? weekQuestions.error;

  return (
    <div className="page-content weekly-questions-page">
      <PageHeading
        title="Weekly Questions"
        description="One focused company set each week. Solve locally, track progress, and compare standings."
        actions={
          <>
            {weeks.length > 0 && (
              <label className="competition-week-picker">
                <span>Week</span>
                <select
                  aria-label="Choose a challenge week"
                  value={selectedWeek?.id ?? ""}
                  onChange={(event) => selectWeek(event.target.value)}
                >
                  {weeks.map((week) => {
                    const status = getWeekLifecycle(week, new Date(now));
                    return (
                      <option key={week.id} value={week.id}>
                        W{String(week.number).padStart(2, "0")} · {week.company} · {status}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>
            )}
            <Button variant="secondary" size="sm" onClick={() => void refresh()}>
              <RefreshCw size={14} /> Refresh
            </Button>
          </>
        }
      />

      {weekQueryError && (
        <ErrorState
          error={weekQueryError}
          retry={() => void (weeksQuery.isError ? weeksQuery.refetch() : weekQuestions.refetch())}
        />
      )}
      {weeksQuery.isPending && <WeekSkeleton />}

      {weeksQuery.isSuccess && !selectedWeek && (
        <EmptyState
          icon={<CalendarDays size={20} />}
          title="No challenge week is configured"
          description="Published weekly company sets will appear here when the IoT Lab schedules one."
        />
      )}

      {selectedWeek && lifecycle && !weeksQuery.isPending && (
        <>
          <section className={`competition-hero lifecycle-${lifecycle}`}>
            <div className="competition-hero-main">
              <CompanyMark key={selectedWeek.id} week={selectedWeek} />
              <div className="competition-identity">
                <div className="competition-eyebrow">
                  <span>WEEK {String(selectedWeek.number).padStart(2, "0")}</span>
                  <Badge tone={lifecycleTone[lifecycle]}>{lifecycleLabel[lifecycle]}</Badge>
                </div>
                <h2>{selectedWeek.title}</h2>
                <p>{selectedWeek.company}</p>
              </div>
              <div className={`competition-countdown countdown-${lifecycle}`}>
                <CalendarClock size={15} aria-hidden="true" />
                <span>{countdownText(selectedWeek, lifecycle, now)}</span>
              </div>
            </div>

            <div className="competition-schedule">
              <div>
                <span>Starts</span>
                <strong>{formatDateTime(selectedWeek.startsAt)}</strong>
              </div>
              <div>
                <span>Ends</span>
                <strong>{formatDateTime(selectedWeek.endsAt)}</strong>
              </div>
              <p>{selectedWeek.description || "Company challenge set"}</p>
            </div>

            <div className="competition-metrics" aria-label="Your weekly progress">
              <div className="competition-metric">
                <span className="metric-icon metric-solved">
                  <Check size={15} />
                </span>
                <span>
                  <strong>
                    {weekIsUpcoming || weekAttempts.isPending || weekAttempts.isError
                      ? "—"
                      : solvedCount}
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
                    {weekIsUpcoming || weekAttempts.isPending || weekAttempts.isError
                      ? "—"
                      : attemptedCount}
                  </strong>
                  <small>Attempted</small>
                </span>
              </div>
              <div className="competition-metric">
                <span className="metric-icon metric-total">
                  <CircleDot size={15} />
                </span>
                <span>
                  <strong>
                    {weekIsUpcoming || weekQuestions.isPending ? "—" : questions.length}
                  </strong>
                  <small>Questions</small>
                </span>
              </div>
              <div className="competition-metric">
                <span className="metric-icon metric-rank">
                  <Trophy size={15} />
                </span>
                <span>
                  <strong>
                    {weekIsUpcoming || leaderboardEntry.isPending
                      ? "—"
                      : (leaderboardEntry.data?.rank ?? "—")}
                  </strong>
                  <small>Current rank</small>
                </span>
              </div>
            </div>
          </section>

          {weekIsUpcoming ? (
            <div className="week-not-active-warning" role="status">
              <CalendarClock size={16} aria-hidden="true" />
              <span>
                This week isn&apos;t active yet, so no challenge data is available. It opens on{" "}
                {formatDateTime(selectedWeek.startsAt)}.
              </span>
            </div>
          ) : weekAttempts.isError ? (
            <div className="weekly-inline-error" role="status">
              Progress could not be loaded. Questions are still available.
              <button type="button" onClick={() => void weekAttempts.refetch()}>
                Retry
              </button>
            </div>
          ) : null}
          {leaderboardEntry.isError && (
            <div className="weekly-inline-note" role="status">
              Current rank could not be loaded. Your challenge progress is unaffected.
            </div>
          )}

          {weekIsUpcoming ? null : weekQuestions.isPending ? (
            <div className="weekly-questions-loading" role="status">
              <span className="context-signal" /> Loading questions for {selectedWeek.company}…
            </div>
          ) : weekQuestions.isError ? null : questions.length === 0 ? (
            <EmptyState
              icon={<Target size={20} />}
              title="No published questions in this week yet"
              description="Only published questions appear here. If you just created a question, check its Published status in Admin → Questions."
            />
          ) : (
            <section className="weekly-question-panel">
              <div className="weekly-question-panel-heading">
                <div>
                  <span className="panel-kicker">CHALLENGE SET</span>
                  <h2>{selectedWeek.company} questions</h2>
                </div>
                <span className="question-count-label">
                  {questions.length} {questions.length === 1 ? "question" : "questions"}
                </span>
              </div>
              <div className="weekly-question-table" aria-label={`${selectedWeek.title} questions`}>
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
                  const statusLabel = weekAttempts.isError
                    ? "Unavailable"
                    : weekAttempts.isPending
                      ? "Loading"
                      : progress.status === "solved"
                        ? "Solved"
                        : progress.status === "attempted"
                          ? "Attempted"
                          : "Not started";
                  const visibleStatus = weekAttempts.isSuccess ? progress.status : "unknown";
                  return (
                    <Link
                      className={`weekly-question-row question-${visibleStatus}`}
                      to={`/week/${encodeURIComponent(selectedWeek.id)}/question/${encodeURIComponent(question.id)}`}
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
                            {selectedWeek.company} ·{" "}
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
                        {progress.status === "solved" && weekAttempts.isSuccess ? (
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
              {weekAttempts.isPending && (
                <p className="weekly-progress-pending">Loading your saved progress…</p>
              )}
              <Link
                className="weekly-editor-link"
                to={`/arena?weekId=${encodeURIComponent(selectedWeek.id)}`}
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
